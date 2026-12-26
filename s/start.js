// a computer gets a start screen: the present loads behind it, and Start fills the screen and lets the sound play
const { to, press, wake } = window.present;
if (matchMedia('(pointer: coarse)').matches) location.replace(to);
else {
  const [who, from] = document.title.match(/^For (.+), from (.+)$/).slice(1), here = new URL('.', import.meta.url).href, f = document.createElement('iframe');
  f.allow = 'autoplay; fullscreen; accelerometer; gyroscope; magnetometer; xr-spatial-tracking; clipboard-write'; f.src = to + location.search; f.title = document.title;
  const css = document.createElement('style'); css.textContent = `@font-face{font-family:Tag;src:url(${here}tag.woff2)}@font-face{font-family:Text;src:url(${here}text.woff2);font-weight:100 900}#s{position:fixed;inset:0;z-index:2;display:grid;place-content:center;justify-items:center;gap:7vh;background:radial-gradient(circle at 50% 42%,#1f5140,#0b1f18 72%);transition:opacity .9s}#s.off{opacity:0;pointer-events:none}#s div{position:relative;font:600 clamp(44px,8.5vh,92px)/1.15 Tag,cursive;color:#1d1a17;background:#fbf6ea;padding:.55em 1.1em .6em 1.5em;border-radius:.16em;transform:rotate(-3deg);box-shadow:0 1.4vh 5vh #0007;clip-path:polygon(9% 0,100% 0,100% 100%,9% 100%,0 72%,0 28%)}#s div:before{content:"";position:absolute;left:.55em;top:50%;width:.3em;height:.3em;margin-top:-.15em;border-radius:50%;background:#143a2d;box-shadow:0 0 0 .07em #c9a35a}#s i{display:block;font-style:normal;font-size:.72em}#s button{font:650 clamp(22px,3.2vh,34px)/1 Text,system-ui,sans-serif;color:#fff;background:#c22a35;border:0;border-radius:99px;padding:.85em 2.6em;cursor:pointer;box-shadow:0 1vh 3.4vh #0006;transition:transform .15s}#s button:hover{transform:scale(1.04)}#s button:focus-visible{outline:3px solid #f3d9a0;outline-offset:5px}`;
  const s = document.createElement('main'); s.id = 's'; const tag = document.createElement('div'), by = document.createElement('i'), go = document.createElement('button'); tag.append('For ' + who, by); by.textContent = 'From ' + from; go.type = 'button'; go.textContent = 'Start'; s.append(tag, go);
  document.head.append(css); document.body.append(f, s); go.focus();
  go.onclick = async () => {
    go.onclick = null; try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch {}
    s.classList.add('off'); setTimeout(() => s.remove(), 1000); f.focus(); f.contentWindow.focus();
    if (press) for (let i = 0; i < 150; i++) { const b = [...(f.contentDocument?.querySelectorAll('button') || [])].find((b) => press.test(b.textContent) && b.getClientRects().length); if (b) { b.click(); break; } await new Promise((r) => setTimeout(r, 200)); }
    if (wake) for (const t of ['pointerdown', 'pointerup', 'click']) f.contentDocument.body.dispatchEvent(new f.contentWindow.PointerEvent(t, { bubbles: true }));
  };
}
