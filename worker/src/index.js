import { DurableObject } from "cloudflare:workers";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname === "/health" || url.pathname === "/") {
      return new Response(JSON.stringify({ ok: true, service: "jet-relay" }), {
        headers: { "Content-Type": "application/json", ...CORS_HEADERS }
      });
    }

    if (url.pathname === "/ws") {
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader.toLowerCase() !== "websocket") {
        return new Response("Expected WebSocket upgrade", { status: 426, headers: CORS_HEADERS });
      }

      const rawRoom = (url.searchParams.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      const role = url.searchParams.get("role") === "phone" ? "phone" : "tv";
      const rawPid = (url.searchParams.get("pid") || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 16);
      if (!rawRoom || rawRoom.length < 3) {
        return new Response("Missing valid room code", { status: 400, headers: CORS_HEADERS });
      }

      const id = env.ROOMS.idFromName(rawRoom);
      const stub = env.ROOMS.get(id);
      const forwardUrl = new URL(request.url);
      forwardUrl.searchParams.set("room", rawRoom);
      forwardUrl.searchParams.set("role", role);
      if (rawPid) forwardUrl.searchParams.set("pid", rawPid);
      return stub.fetch(new Request(forwardUrl.toString(), request));
    }

    return new Response("Not Found", { status: 404, headers: CORS_HEADERS });
  }
};

export class RoomDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async fetch(request) {
    const url = new URL(request.url);
    const role = url.searchParams.get("role") === "phone" ? "phone" : "tv";
    const room = url.searchParams.get("room") || "";
    const pid = (url.searchParams.get("pid") || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 16);

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    // Tutup koneksi lama agar tidak menumpuk:
    // - Untuk TV: selalu ganti koneksi TV lama.
    // - Untuk Phone dengan pid (multiplayer): hanya ganti koneksi dengan pid yang sama.
    // - Untuk Phone tanpa pid (legacy Jet Tempur): ganti koneksi phone lama.
    if (role === "phone" && pid) {
      const existingSamePid = this.ctx.getWebSockets(`pid:${pid}`);
      for (const oldWs of existingSamePid) {
        try {
          oldWs.close(1000, "Replaced by newer connection");
        } catch (err) {}
      }
      this.ctx.acceptWebSocket(server, ["phone", `pid:${pid}`]);
    } else {
      const existingSameRole = this.ctx.getWebSockets(role);
      for (const oldWs of existingSameRole) {
        try {
          oldWs.close(1000, "Replaced by newer connection");
        } catch (err) {}
      }
      this.ctx.acceptWebSocket(server, [role]);
    }

    const otherRole = role === "tv" ? "phone" : "tv";
    const otherSockets = this.ctx.getWebSockets(otherRole);

    // Kumpulkan daftar pid phone yang sudah aktif jika TV baru masuk
    const connectedPids = [];
    if (role === "tv") {
      for (const ps of otherSockets) {
        const pTag = this.ctx.getTags(ps).find((t) => t.startsWith("pid:"));
        if (pTag) connectedPids.push(pTag.slice(4));
      }
    }

    // Beri tahu klien baru apakah pasangannya sudah terhubung
    try {
      server.send(JSON.stringify({
        type: "welcome",
        room,
        role,
        pid: pid || undefined,
        peerConnected: otherSockets.length > 0,
        peerCount: otherSockets.length,
        connectedPids: role === "tv" ? connectedPids : undefined
      }));
    } catch (err) {}

    // Beri tahu pasangan yang sudah ada bahwa klien ini baru masuk
    const joinNotice = JSON.stringify({
      type: "peer",
      role,
      pid: pid || undefined,
      connected: true
    });
    for (const peer of otherSockets) {
      try {
        peer.send(joinNotice);
      } catch (err) {}
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, message) {
    if (typeof message !== "string") return;
    if (message.length > 8192) return;

    const tags = this.ctx.getTags(ws);
    const role = tags.includes("phone") ? "phone" : "tv";
    const pidTag = tags.find((t) => t.startsWith("pid:"));
    const pid = pidTag ? pidTag.slice(4) : null;

    if (role === "phone") {
      const targets = this.ctx.getWebSockets("tv");
      let out = message;
      if (pid) {
        try {
          const parsed = JSON.parse(message);
          if (parsed && typeof parsed === "object" && !parsed.pid) {
            parsed.pid = pid;
            out = JSON.stringify(parsed);
          }
        } catch (err) {}
      }
      for (const peer of targets) {
        try {
          peer.send(out);
        } catch (err) {}
      }
    } else {
      // TV -> Phone: dukung target spesifik (msg.to) atau broadcast ke semua HP
      let targetPid = null;
      try {
        const parsed = JSON.parse(message);
        if (parsed && typeof parsed.to === "string" && parsed.to) {
          targetPid = parsed.to;
        }
      } catch (err) {}

      const targets = targetPid
        ? this.ctx.getWebSockets(`pid:${targetPid}`)
        : this.ctx.getWebSockets("phone");

      for (const peer of targets) {
        try {
          peer.send(message);
        } catch (err) {}
      }
    }
  }

  webSocketClose(ws) {
    this.notifyDisconnect(ws);
  }

  webSocketError(ws) {
    this.notifyDisconnect(ws);
  }

  notifyDisconnect(ws) {
    const tags = this.ctx.getTags(ws);
    const role = tags.includes("phone") ? "phone" : "tv";
    const pidTag = tags.find((t) => t.startsWith("pid:"));
    const pid = pidTag ? pidTag.slice(4) : null;

    if (role === "phone" && pid) {
      const remainingSamePid = this.ctx.getWebSockets(`pid:${pid}`).filter((s) => s !== ws);
      if (remainingSamePid.length > 0) return;
      const notice = JSON.stringify({ type: "peer", role: "phone", pid, connected: false });
      for (const peer of this.ctx.getWebSockets("tv")) {
        try {
          peer.send(notice);
        } catch (err) {}
      }
      return;
    }

    const remainingSame = this.ctx.getWebSockets(role).filter((s) => s !== ws);
    if (remainingSame.length > 0) return;

    const targetRole = role === "tv" ? "phone" : "tv";
    const notice = JSON.stringify({ type: "peer", role, connected: false });
    for (const peer of this.ctx.getWebSockets(targetRole)) {
      try {
        peer.send(notice);
      } catch (err) {}
    }
  }
}
