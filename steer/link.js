// two pages talk through a public relay: MQTT 3.1.1 over a websocket, messages nobody needs to keep
const RELAY = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], enc = new TextEncoder(), dec = new TextDecoder();
const str = (s) => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const pack = (head, body) => { const l = []; let n = body.length; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; l.push(d); } while (n); return new Uint8Array([head, ...l, ...body]); };
export function link({ at = 0, fixed = false, hear, tell, on, state }) {
  let ws, up = false, ping, buf = new Uint8Array(0), dead = false, wait;
  const open = () => {
    clearTimeout(wait); buf = new Uint8Array(0); const mine = ws = new WebSocket(RELAY[at], 'mqtt'); mine.binaryType = 'arraybuffer';
    const slow = setTimeout(() => mine.close(), 6000);
    mine.onopen = () => mine.send(pack(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str('x' + crypto.getRandomValues(new Uint32Array(2)).join(''))]));
    mine.onmessage = (e) => {
      if (mine !== ws) return; const a = new Uint8Array(buf.length + e.data.byteLength); a.set(buf); a.set(new Uint8Array(e.data), buf.length); buf = a;
      for (;;) {
        let n = 0, m = 1, i = 1, d; do { if (i >= buf.length) return; d = buf[i++]; n += (d & 127) * m; m *= 128; } while (d & 128 && i < 5);
        if (buf.length < i + n) return; const kind = buf[0] >> 4, b = buf.slice(i, i + n); buf = buf.slice(i + n);
        if (kind === 2) { if (b[1]) return mine.close(); mine.send(pack(0x82, [0, 1, ...str(hear), 0])); }
        else if (kind === 9) { clearTimeout(slow); up = true; ping = setInterval(() => mine.readyState === 1 && mine.send(new Uint8Array([0xc0, 0])), 20000); state?.(true, at); }
        else if (kind === 3) { const t = (b[0] << 8) | b[1]; if (b.length < 400) try { on(JSON.parse(dec.decode(b.slice(2 + t)))); } catch {} }
      }
    };
    mine.onclose = () => { if (mine !== ws) return; clearTimeout(slow); clearInterval(ping); const was = up; up = false; if (dead) return; if (!was && !fixed) at = (at + 1) % RELAY.length; state?.(false, at); wait = setTimeout(open, 900); };
  };
  open(); addEventListener('online', () => !up && open());
  return { send(o) { if (up && ws.readyState === 1) ws.send(pack(0x30, [...str(tell), ...enc.encode(JSON.stringify(o))])); }, settle() { fixed = true; }, get up() { return up; }, close() { dead = true; ws.close(); } };
}
