// Shared tools: text helpers, storage, sounds and screen effects.
window.Gift = (() => {
  const C = window.CONFIG;
  const $ = id => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const any = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];

  // ---------- text and elements ----------
  const year = Number(C?.year) || new Date().getFullYear(), names = { friend: C?.friend, me: C?.me, year, next: year + 1 };
  const fill = s => String(s ?? '').replace(/\{(friend|me|year|next)\}/g, (_, k) => names[k] ?? '');
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in n ? (n[k] = v) : n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const text = (tag, s, className = '') => el(tag, { textContent: fill(s), className });
  const button = (label, onclick, className = '') => el('button', { type: 'button', textContent: fill(label), onclick, className });
  // Whole characters, so Hindi, accents and emoji are never cut in half.
  const letters = s => Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [...s];

  // A heading whose letters bounce in one by one.
  const title = s => {
    const full = fill(s), h = el('h1', { tabIndex: -1 });
    if (still) { h.textContent = full; return h; }
    h.setAttribute('aria-label', full);
    let i = 0;
    full.split(' ').forEach((w, n) => {
      const word = el('span', { className: 'word', 'aria-hidden': 'true' });
      for (const c of letters(w)) word.append(el('span', { className: 'ch', textContent: c, style: `--i:${i++}` }));
      h.append(n ? ' ' : '', word);
    });
    return h;
  };
  const terminal = (...kids) => el('section', { className: 'term' },
    el('header', {}, el('i'), el('i'), el('i')), el('div', { className: 'body' }, ...kids));

  // Resolves only while the scene is still on screen.
  const wait = (ms, signal) => new Promise(done => setTimeout(() => signal.aborted || done(), ms));

  // ---------- storage that keeps working when the browser blocks it ----------
  const spare = {};
  const place = 'gift:' + location.pathname + ':' + (GiftLink.id || (C?.friend ?? '')) + ':';
  const load = k => { if (GiftLink.preview) return spare[k]; try { return localStorage.getItem(place + k) ?? spare[k]; } catch { return spare[k]; } };
  const save = (k, v) => { spare[k] = v; if (GiftLink.preview) return; try { localStorage.setItem(place + k, v); } catch {} };
  // Previews hand over photos and recordings that aren't in a folder yet.
  const file = (folder, name) => name.startsWith('blob:') ? name : folder + '/' + encodeURIComponent(name);

  // ---------- sounds, made in the browser with no audio files ----------
  let audio, muted = load('muted') === 'yes', touched = false;
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = true; }, { capture: true });
  const out = () => {
    if (muted || !touched) return null;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      return audio;
    } catch { return null; }
  };
  const tone = (from, to, secs, type = 'sine', vol = 0.12, delay = 0) => {
    const a = out(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + secs);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + secs);
  };
  const hiss = (secs, freq, vol = 0.12, type = 'lowpass') => {
    const a = out(); if (!a) return;
    const b = a.createBuffer(1, Math.ceil(a.sampleRate * secs), a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination);
    s.start();
  };
  const snd = {
    key: () => hiss(0.025, 2600, 0.06, 'highpass'),
    pop: () => tone(260, 720, 0.1),
    tick: () => tone(900, 700, 0.05, 'triangle', 0.08),
    whoosh: () => hiss(0.35, 900, 0.14, 'bandpass'),
    wrong: () => { tone(190, 110, 0.28, 'square', 0.05); },
    right: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.1, i * 0.08)),
    error: () => tone(440, 330, 0.16, 'square', 0.04),
    thud: () => { tone(130, 45, 0.25, 'sine', 0.3); hiss(0.1, 500, 0.15); },
    crash: () => { hiss(0.9, 5200, 0.22, 'highpass'); hiss(0.5, 700, 0.3); tone(110, 35, 0.6, 'sine', 0.3); },
    boom: () => { hiss(0.9, 420, 0.22); tone(90, 32, 0.5, 'sine', 0.16); },
    ring: () => [0, 0.5].forEach(d => { tone(440, 440, 0.38, 'sine', 0.08, d); tone(480, 480, 0.38, 'sine', 0.08, d); }),
    fanfare: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, i === 4 ? 0.8 : 0.2, 'triangle', 0.12, i * 0.13)),
  };
  const soundButton = $('sound');
  const label = () => { soundButton.textContent = muted ? 'Sound off' : 'Sound on'; soundButton.setAttribute('aria-pressed', String(!muted)); };
  soundButton.onclick = () => {
    muted = !muted;
    save('muted', muted ? 'yes' : 'no');
    label();
    document.querySelectorAll('audio').forEach(a => { a.muted = muted; });
    if (muted) audio?.suspend(); else snd.pop();
  };
  label();

  // ---------- confetti and things falling from the sky ----------
  const fx = (() => {
    const canvas = $('fx'), g = canvas.getContext('2d');
    const colours = ['#ff5a5f', '#ffc93c', '#1fd1c1', '#6ea8ff', '#ff8fd0', '#ffffff'];
    const stamps = {};
    let bits = [], running = false, last = 0, W = 0, H = 0;
    const stamp = s => stamps[s] ??= (() => {
      const c = document.createElement('canvas'), q = c.getContext('2d'), font = '64px system-ui, sans-serif';
      q.font = font;
      c.width = Math.ceil(q.measureText(s).width) + 16; c.height = 88;
      q.font = font; q.textBaseline = 'middle'; q.fillText(s, 8, 48);
      return c;
    })();
    const frame = now => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      g.clearRect(0, 0, W, H);
      bits = bits.filter(b => {
        b.vy += b.weight * dt;
        b.vx *= Math.exp(-b.drag * dt); b.vy *= Math.exp(-b.drag * dt);
        b.x += b.vx * dt; b.y += b.vy * dt; b.turn += b.spin * dt;
        if (b.bounce && b.y > H - 30 && b.vy > 0) { b.bounce = false; b.vy *= -0.55; b.vx += any(-90, 90); }
        g.save();
        g.translate(b.x, b.y); g.rotate(b.turn);
        if (b.pic) g.drawImage(b.pic, -b.size * b.pic.width / b.pic.height / 2, -b.size / 2, b.size * b.pic.width / b.pic.height, b.size);
        else { g.fillStyle = b.colour; g.scale(1, Math.cos(b.turn * 2.3)); g.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.66); }
        g.restore();
        return b.y < H + 80;
      });
      if (bits.length) return requestAnimationFrame(frame);
      canvas.hidden = true;
      running = false;
    };
    const start = () => {
      if (running) return;
      canvas.hidden = false;
      const r = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      canvas.width = W * r; canvas.height = H * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      running = true; last = performance.now();
      requestAnimationFrame(frame);
    };
    return {
      confetti(x = innerWidth / 2, y = innerHeight / 2, n = 90) {
        if (still) return;
        for (let i = 0; i < n; i++) {
          const a = any(0, 7), v = any(150, 900);
          bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, weight: 900, drag: 1.6, turn: any(0, 6), spin: any(-9, 9), size: any(8, 16), colour: pick(colours) });
        }
        start();
      },
      rain(s, n = 34) {
        if (still || !s) return;
        const pic = stamp(s);
        for (let i = 0; i < n; i++) bits.push({ pic, x: any(0, innerWidth), y: any(-innerHeight * 1.3, -40), vx: any(-30, 30), vy: any(120, 260), weight: 520, drag: 0.5, turn: any(-1, 1), spin: any(-3, 3), size: any(30, 68), bounce: true });
        start();
      },
      clear() { bits = []; },
    };
  })();

  const shake = (power = 8, ms = 400) => {
    if (still) return;
    const steps = Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${any(-power, power) * (1 - i / 8)}px, ${any(-power, power) * (1 - i / 8)}px)` }));
    for (const n of [$('stage'), $('sky')]) n.animate(steps, ms);
  };

  return { C, $, still, any, pick, fill, el, text, button, letters, title, terminal, wait, load, save, file, snd, fx, shake, isMuted: () => muted };
})();
