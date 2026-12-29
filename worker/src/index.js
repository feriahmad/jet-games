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
      if (!rawRoom || rawRoom.length < 3) {
        return new Response("Missing valid room code", { status: 400, headers: CORS_HEADERS });
      }

      const id = env.ROOMS.idFromName(rawRoom);
      const stub = env.ROOMS.get(id);
      const forwardUrl = new URL(request.url);
      forwardUrl.searchParams.set("room", rawRoom);
      forwardUrl.searchParams.set("role", role);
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

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    // Tutup koneksi lama dengan role yang sama jika reconnect agar tidak menumpuk
    const existingSameRole = this.ctx.getWebSockets(role);
    for (const oldWs of existingSameRole) {
      try {
        oldWs.close(1000, "Replaced by newer connection");
      } catch (err) {
        // Abaikan
      }
    }

    this.ctx.acceptWebSocket(server, [role]);

    const otherRole = role === "tv" ? "phone" : "tv";
    const otherSockets = this.ctx.getWebSockets(otherRole);

    // Beri tahu klien baru apakah pasangannya sudah terhubung
    try {
      server.send(JSON.stringify({
        type: "welcome",
        room,
        role,
        peerConnected: otherSockets.length > 0
      }));
    } catch (err) {}

    // Beri tahu pasangan yang sudah ada bahwa klien ini baru masuk
    const joinNotice = JSON.stringify({ type: "peer", role, connected: true });
    for (const peer of otherSockets) {
      try {
        peer.send(joinNotice);
      } catch (err) {}
    }

    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, message) {
    if (typeof message !== "string") return;
    if (message.length > 4096) return;

    const tags = this.ctx.getTags(ws);
    const role = tags.includes("phone") ? "phone" : "tv";
    const targetRole = role === "tv" ? "phone" : "tv";
    const targets = this.ctx.getWebSockets(targetRole);

    for (const peer of targets) {
      try {
        peer.send(message);
      } catch (err) {}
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
