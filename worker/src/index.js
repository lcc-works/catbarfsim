// Online co-op rooms for Cat Barf Simulator 3D.
// Each code is one Durable Object that passes messages between up to four players
// and decides whose browser runs the house (the human, the dog and so on).
import { DurableObject } from 'cloudflare:workers';

const MAX = 4, MAX_BYTES = 16384, SILENT = 4000;
const okOrigin = o => { try { const u = new URL(o); return u.hostname === 'localhost' || u.origin === 'https://lucasso-picasso.github.io' } catch { return false } };

export default {
  async fetch(req, env) {
    const m = new URL(req.url).pathname.match(/^\/room\/([A-Z0-9]{3,12})$/);
    if (!m) return new Response('Cat Barf Simulator 3D online rooms\n', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket\n', { status: 426 });
    if (!okOrigin(req.headers.get('Origin'))) return new Response('Not allowed from this site\n', { status: 403 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  }
};

export class Room extends DurableObject {
  last = new Map(); // player id -> time of their latest message

  players() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()).map(ws => ({ ws, ...ws.deserializeAttachment() })) }
  save({ ws, ...a }) { ws.serializeAttachment(a) }
  tell(list, msg) { const s = JSON.stringify(msg); for (const p of list) try { p.ws.send(s) } catch {} }

  async fetch(req) {
    const [client, ws] = Object.values(new WebSocketPair()), here = this.players();
    this.ctx.acceptWebSocket(ws);
    if (here.length >= MAX) { ws.send('{"t":"full"}'); ws.close(4001, 'full'); return new Response(null, { status: 101, webSocket: client }) }
    let id = 1; while (here.some(p => p.id === id)) id++;
    const skin = (new URL(req.url).searchParams.get('skin') || '').replace(/[^A-Za-z]/g, '').slice(0, 16);
    const me = { ws, id, skin, vis: true, host: !here.some(p => p.host) };
    this.save(me); this.last.set(id, Date.now());
    const host = me.host ? id : here.find(p => p.host).id;
    this.tell([me], { t: 'hi', id, host, peers: here.map(p => ({ id: p.id, skin: p.skin })) });
    this.tell(here, { t: 'join', id, skin });
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_BYTES) return;
    const all = this.players(), me = all.find(p => p.ws === ws);
    if (!me) return;
    this.last.set(me.id, Date.now());
    if (msg.startsWith('{"t":')) {
      let m; try { m = JSON.parse(msg) } catch { return }
      if (m.t === 'vis') { me.vis = !!m.v; this.save(me); this.elect(all) }
      if (m.t === 'silent') { const h = all.find(p => p.host); if (!h || Date.now() - (this.last.get(h.id) || 0) > SILENT) this.promote(all, me) }
      return;
    }
    const out = `{"f":${me.id},"d":${msg}}`;
    for (const p of all) if (p !== me) try { p.ws.send(out) } catch {}
  }

  // a hidden tab stops drawing, so it cannot run the house for everyone else
  elect(all) { const h = all.find(p => p.host); if (h && h.vis) return; const next = all.find(p => p.vis) || (h ? null : all[0]); if (next) this.promote(all, next) }
  promote(all, next) { for (const p of all) { const host = p === next; if (p.host !== host) { p.host = host; this.save(p) } } this.tell(all, { t: 'host', id: next.id }) }

  gone(ws) {
    const a = ws.deserializeAttachment(); if (!a) return;
    ws.serializeAttachment(null); this.last.delete(a.id);
    const rest = this.players().filter(p => p.ws !== ws);
    this.tell(rest, { t: 'leave', id: a.id });
    if (a.host && rest.length) this.elect(rest);
  }
  webSocketClose(ws, code) { this.gone(ws); try { ws.close(code === 1005 || code === 1006 ? 1000 : code) } catch {} }
  webSocketError(ws) { this.gone(ws) }
}
