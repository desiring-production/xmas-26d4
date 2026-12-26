// the laptop's side: shows a code, and turns what the phone sends into the arrow keys and Enter of the page in the frame
import { link } from './link.js';
const KEY = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
export function host(frame, who) {
  const hex = () => [...crypto.getRandomValues(new Uint8Array(10))].map((b) => b.toString(16).padStart(2, '0')).join('');
  let room = sessionStorage.steer; if (!room) room = sessionStorage.steer = hex();
  const box = document.createElement('div'); box.innerHTML = `<style>@font-face{font-family:HG;src:url(${new URL('font.woff2', import.meta.url)});font-weight:100 900}#st{position:fixed;left:18px;bottom:18px;z-index:9;font:600 16px/1.3 HG,system-ui,sans-serif;color:#1d1a17}#st button{font:inherit;border:0;border-radius:99px;padding:12px 18px;background:#fffdf8ee;color:inherit;box-shadow:0 4px 18px #0005;cursor:pointer}#st .c{display:none;background:#fffdf8;border-radius:20px;padding:18px 18px 14px;margin-bottom:10px;width:236px;text-align:center;box-shadow:0 10px 40px #0007}#st.o .c{display:block}#st svg{width:200px;height:200px;display:block;margin:0 auto 10px}</style><div id="st"><div class="c"><i></i><span>Scan to steer</span></div><button type="button">Steer with a phone</button></div>`;
  document.body.append(box); const st = box.querySelector('#st'), pill = st.querySelector('button'), code = st.querySelector('i'); let seen = 0, held = 0, taps = -1, quiet;
  const doc = () => frame.contentDocument, win = () => frame.contentWindow;
  const key = (type, k, code = k) => { try { doc().body.dispatchEvent(new (win().KeyboardEvent)(type, { key: k, code, bubbles: true, cancelable: true })); } catch {} };
  const hold = (m) => { for (let i = 0; i < 4; i++) if ((m ^ held) >> i & 1) key(m >> i & 1 ? 'keydown' : 'keyup', KEY[i]); held = m; };
  const shown = (e) => !!e && !e.hidden && e.getClientRects().length > 0;
  const press = (k, code = k) => { key('keydown', k, code); key('keyup', k, code); };
  const what = {
    mom: { now(d) { const go = d.getElementById('go'), say = d.getElementById('say')?.textContent || '', left = d.getElementById('score'); return shown(go) ? { do: go.textContent.trim().slice(0, 40) } : /mess/i.test(say) ? { move: 'Slide the gold knob to vacuum' } : say ? { do: say.replace(/^(Click|Tap) the (.)/, (_, a, b) => 'Tap the ' + b).slice(0, 40) } : shown(left) && /left/.test(left.textContent) ? { move: 'Slide the gold knob to vacuum' } : {}; },
      tap() { const go = doc().getElementById('go'); if (shown(go)) go.click(); else press('Enter'); } },
    james: { now(d) { if (!d.getElementById('ui')?.classList.contains('on')) return opener(d) ? { do: 'Open the present' } : {}; const pede = d.getElementById('p').classList.contains('pick'); return { move: 'Drive', do: pede ? 'Curl up, then burst' : 'Jump', more: [pede ? 'Drive the Gecko' : 'Drive the Explodapede', 'Lights'] }; },
      tap(w) { const d = doc(); if (!d.getElementById('ui')?.classList.contains('on')) return opener(d)?.click(); if (w === 1) press('Tab'); else if (w === 2) press('n', 'KeyN'); else press(' ', 'Space'); },
      only: (m) => (doc().getElementById('p')?.classList.contains('pick') ? m & 13 : m) },
  }[who];
  const opener = (d) => [...d.querySelectorAll('button')].find((b) => /open/i.test(b.textContent + (b.ariaLabel || '')) && shown(b));
  const now = () => { try { return what.now(doc()); } catch { return {}; } };
  const l = link({ hear: `xs/${room}/p`, tell: `xs/${room}/l`, state(up, at) {
    if (!up) return; const url = new URL('./', import.meta.url).href + '#' + at + room; const q = window.qrcode(0, 'M'); q.addData(url); q.make(); code.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }, on(m) {
    if (!Number.isInteger(m.k) || !Number.isInteger(m.t)) return; const first = !seen || performance.now() - seen > 4000; seen = performance.now(); if (first) { l.settle(); st.classList.remove('o'); pill.textContent = 'Phone connected'; }
    hold(what.only ? what.only(m.k & 15) : m.k & 15); clearTimeout(quiet); if (held) quiet = setTimeout(() => hold(0), 900);
    if (taps < 0 || m.t < taps) taps = m.t; else if (m.t > taps) { taps = m.t; try { what.tap(m.w | 0); } catch {} }
    if (first) l.send(now());
  } });
  pill.onclick = () => { st.classList.toggle('o'); win().focus(); }; let last = '', at = 0;
  setInterval(() => { const o = now(), s = JSON.stringify(o); if (s !== last || ++at % 5 === 0) { last = s; if (seen) l.send(o); } if (seen && performance.now() - seen > 8000) { seen = 0; taps = -1; hold(0); pill.textContent = 'Steer with a phone'; } }, 400);
}
