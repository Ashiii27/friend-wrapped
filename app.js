// The engine. It reads config.js, so you don't need to change anything here.
// Each scene is one function in `scenes`. To add a scene, write a function with
// a new name and put that name in the `scenes` list in config.js.
{
  const C = window.CONFIG;
  const stage = document.getElementById('stage');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- helpers ----------
  const fill = s => String(s ?? '').replace(/\{(friend|me)\}/g, (_, k) => C[k] ?? '');

  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in n ? (n[k] = v) : n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };
  const text = (tag, s, className = '') => el(tag, { textContent: fill(s), className });
  const button = (label, onclick, className = '') => el('button', { type: 'button', textContent: label, onclick, className });
  const title = s => el('h1', { textContent: fill(s), tabIndex: -1 });
  const terminal = (...kids) => el('section', { className: 'term' },
    el('header', {}, el('i'), el('i'), el('i')), el('div', { className: 'body' }, ...kids));

  // Resolves only while the scene is still on screen.
  const wait = (ms, signal) => new Promise(done => setTimeout(() => signal.aborted || done(), ms));

  // Whole characters, so Hindi, accents and emoji are never cut in half.
  const letters = s => Intl.Segmenter ? [...new Intl.Segmenter().segment(s)].map(x => x.segment) : [...s];

  // Browser storage that keeps working when the browser blocks it.
  const spare = {};
  const place = 'gift:' + location.pathname + ':' + (C?.friend ?? '') + ':';
  const load = k => { try { return localStorage.getItem(place + k); } catch { return spare[k]; } };
  const save = (k, v) => { spare[k] = v; try { localStorage.setItem(place + k, v); } catch {} };

  const plain = s => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const matches = (typed, answers) => {
    const t = ` ${plain(typed)} `;
    return t.trim() !== '' && answers.some(a => plain(a) && t.includes(` ${plain(a)} `));
  };

  // ---------- scenes ----------
  const scenes = {
    async boot(root, signal) {
      const lines = el('div');
      root.append(terminal(lines), el('nav', {}, button('Open it', () => step('boot', 1))));
      for (const line of C.boot ?? []) {
        const p = text('p', '', line.startsWith('$') ? '' : 'dim');
        lines.append(p);
        if (still) { p.textContent = fill(line); continue; }
        for (const c of letters(fill(line))) { p.textContent += c; await wait(line.startsWith('$') ? 55 : 18, signal); }
        await wait(350, signal);
      }
    },

    quiz(root) {
      let at = Math.min(Number(load('question')) || 0, C.quiz.length - 1), misses = 0;
      const count = el('p', { className: 'dim' });
      const label = el('label', { htmlFor: 'answer' });
      const input = el('input', { id: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: false });
      const say = el('p', { className: 'say', role: 'status' });
      const pass = button('Let me in anyway', () => advance(), 'quiet');
      const ask = () => {
        misses = 0;
        pass.hidden = true;
        count.textContent = `Question ${at + 1} of ${C.quiz.length}`;
        label.textContent = fill(C.quiz[at].question);
        input.value = '';
        input.focus({ preventScroll: true });
      };
      const advance = () => {
        if (++at < C.quiz.length) { save('question', at); say.textContent = 'Correct. Next one.'; return ask(); }
        save('question', 0);
        save('open', 'yes');
        step('quiz', 1);
      };
      const form = el('form', {
        onsubmit(e) {
          e.preventDefault();
          if (matches(input.value, C.quiz[at].answers)) return advance();
          misses++;
          const hint = fill(C.quiz[at].hint);
          say.textContent = 'Not quite.' + (hint ? ' Hint: ' + hint : ' Try again.');
          pass.hidden = misses < 3;
          input.select();
        },
      }, input, el('button', { textContent: 'Answer' }));
      root.append(terminal(count, label, form, say, pass));
      ask();
    },

    stats(root, signal) {
      const list = el('dl', { className: 'figures' });
      for (const s of C.stats) {
        const dd = el('dd', { textContent: typeof s.value === 'number' ? s.value.toLocaleString() : fill(s.value) });
        list.append(el('div', {}, text('dt', s.label), dd));
        if (typeof s.value !== 'number' || !Number.isInteger(s.value) || still) continue;
        const begin = performance.now();
        const tick = now => {
          if (signal.aborted) return;
          const k = Math.min(Math.max((now - begin) / 1300, 0), 1);
          dd.textContent = Math.round(s.value * (1 - (1 - k) ** 3)).toLocaleString();
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
      root.append(title(C.statsTitle ?? 'The year in numbers'), list, moves('stats'));
    },

    memories(root, signal) {
      const art = (m, i) => el('div', { className: 'pic art', style: `--x:${[44, 14, 58, 30][i % 4]}%` }, text('span', m.date));
      const reel = el('ul', { className: 'reel', tabIndex: 0, 'aria-label': 'Memories' });
      C.memories.forEach((m, i) => {
        let pic = art(m, i);
        if (m.photo) {
          pic = el('img', { className: 'pic', src: 'photos/' + encodeURIComponent(m.photo), alt: fill(m.alt ?? m.title) });
          pic.onerror = () => { console.warn(`Photo not found: photos/${m.photo}`); pic.replaceWith(art(m, i)); };
        }
        const words = el('div', { className: 'words' }, text('h2', m.title), text('p', m.text));
        if (m.photo && m.date) words.prepend(text('small', m.date));
        reel.append(el('li', {}, pic, words));
      });
      const slide = d => reel.scrollBy({ left: d * (reel.firstChild.offsetWidth + 18), behavior: still ? 'auto' : 'smooth' });
      addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); slide(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1); }
      }, { signal });
      const arrows = el('nav', {}, button('Previous', () => slide(-1), 'quiet'), button('Next memory', () => slide(1), 'quiet'));
      root.append(title(C.memoriesTitle ?? 'Memories'), reel, arrows, moves('memories'));
      const fit = () => { arrows.hidden = reel.scrollWidth <= reel.clientWidth + 1; };
      fit();
      addEventListener('resize', fit, { signal });
    },

    async note(root, signal) {
      const paper = el('article', { className: 'paper' }, title(C.noteTitle ?? 'Dear {friend},'));
      const parts = C.note.map(p => {
        const seen = el('span'), rest = el('span', { className: 'rest', textContent: fill(p) });
        paper.append(el('p', {}, seen, rest));
        return { seen, rest, all: letters(fill(p)) };
      });
      paper.append(text('p', C.noteEnd ?? '{me}', 'end'));
      let hurry = still;
      const all = button('Show it all', () => { hurry = true; all.hidden = true; }, 'quiet');
      all.hidden = still;
      const nav = moves('note');
      nav.append(all);
      root.append(paper, nav);
      for (const { seen, rest, all: chars } of parts) {
        for (let i = 1; i <= chars.length && !hurry; i++) {
          seen.textContent = chars.slice(0, i).join('');
          rest.textContent = chars.slice(i).join('');
          await wait(/[.!?।]/.test(chars[i - 1]) ? 260 : 30, signal);
        }
        seen.textContent = chars.join('');
        rest.textContent = '';
        if (!hurry) await wait(400, signal);
      }
      all.hidden = true;
    },

    countdown(root, signal) {
      const end = new Date(C.countdownTo);
      if (Date.now() >= end) return scenes.party(root, signal);
      const units = [['days', 86400, Infinity], ['hours', 3600, 24], ['minutes', 60, 60], ['seconds', 1, 60]];
      const cells = units.map(() => el('b'));
      const clock = el('div', { className: 'clock', role: 'timer' },
        ...units.map(([name], i) => el('div', {}, cells[i], el('span', { textContent: name }))));
      root.append(title(C.countdownTitle ?? 'Not long now'), clock, moves('countdown'));
      const tick = () => {
        if (signal.aborted) return;
        const left = Math.ceil((end - Date.now()) / 1000);
        if (left <= 0) return show('countdown');
        units.forEach(([, size, wrap], i) => { cells[i].textContent = String(Math.floor(left / size) % wrap).padStart(2, '0'); });
        setTimeout(tick, 200);
      };
      tick();
    },

    // Fireworks that spell the name. Open index.html#party to preview it early.
    async party(root, signal) {
      stage.className = 'party';
      const name = fill('{friend}');
      const canvas = el('canvas', { role: 'img', 'aria-label': `Fireworks spelling ${name}` });
      root.append(canvas, title(C.finale ?? 'Happy New Year!'), text('p', C.finaleText), moves('countdown'));
      const font = px => `800 ${px}px Gabarito, "Baloo 2", system-ui, sans-serif`;
      await Promise.race([document.fonts.load(font(80), name).catch(() => {}), wait(1500, signal)]);
      if (signal.aborted) return;

      const g = canvas.getContext('2d');
      const colours = getComputedStyle(document.documentElement).getPropertyValue('--fireworks').split(',').map(s => s.trim());
      const any = (a, b) => a + Math.random() * (b - a);
      const pick = () => colours[Math.floor(Math.random() * colours.length)];
      let W, H, dots = [], sparks = [], rockets = [], named = still, last = 0, due = 0;

      // Draw the name off screen, then keep one dot for every few pixels of it.
      const spell = () => {
        const off = el('canvas', { width: W, height: Math.ceil(H * 0.34) }), c = off.getContext('2d');
        c.font = font(100);
        const px = Math.min(86 * W / c.measureText(name).width, H * 0.26, 220);
        c.font = font(px);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(name, W / 2, off.height / 2);
        const data = c.getImageData(0, 0, W, off.height).data, gap = px < 80 ? 3 : Math.max(4, Math.round(px / 26));
        dots = [];
        for (let y = 0; y < off.height; y += gap) for (let x = 0; x < W; x += gap) {
          if (data[(y * W + x) * 4 + 3] < 128) continue;
          const a = any(0, 7), v = any(80, 620), home = { tx: x, ty: y + H * 0.09, r: gap * 0.38, colour: pick() };
          dots.push(named ? { ...home, x: home.tx, y: home.ty, vx: 0, vy: 0 }
            : { ...home, x: W / 2, y: H * 0.26, vx: Math.cos(a) * v, vy: Math.sin(a) * v });
        }
      };
      const size = () => {
        const r = Math.min(devicePixelRatio || 1, 2);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * r; canvas.height = H * r;
        g.setTransform(r, 0, 0, r, 0, 0);
        spell();
        if (still) { g.clearRect(0, 0, W, H); dots.forEach(d => dot(d.x, d.y, d.r, d.colour)); }
      };
      const dot = (x, y, r, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      const burst = (x, y) => {
        if (sparks.length > 1400) return;
        const colour = pick(), other = pick(), power = any(120, 300);
        for (let i = 0; i < 80; i++) {
          const a = any(0, 7), v = power * Math.sqrt(Math.random());
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: any(0.9, 1.8), colour: i % 3 ? colour : other });
        }
      };
      const launch = (x, y, first = false) => rockets.push({ from: x + any(-60, 60), x, y, k: 0, first });

      size();
      addEventListener('resize', size, { signal });
      if (still) return;
      addEventListener('pointerdown', e => e.target.closest('button') || launch(e.clientX, e.clientY), { signal });
      launch(W / 2, H * 0.26, true);

      const frame = now => {
        if (signal.aborted) return;
        const dt = Math.min((now - last) / 1000, 0.08);
        last = now;
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = 'rgba(0,0,0,.2)';
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'source-over';

        if (named && now > due) { launch(any(W * 0.08, W * 0.92), any(H * 0.06, H * 0.5)); due = now + any(500, 1300); }
        rockets = rockets.filter(r => {
          r.k += dt / 0.9;
          const k = 1 - (1 - Math.min(r.k, 1)) ** 2;
          dot(r.from + (r.x - r.from) * k, H + (r.y - H) * k, 2.4, colours[1]);
          if (r.k < 1) return true;
          if (r.first) named = true;
          burst(r.x, r.y);
          return false;
        });
        sparks = sparks.filter(s => {
          s.age += dt;
          const drag = Math.exp(-1.3 * dt);
          s.vx *= drag; s.vy = s.vy * drag + 90 * dt;
          s.x += s.vx * dt; s.y += s.vy * dt;
          g.globalAlpha = Math.max(0, 1 - s.age / s.life);
          dot(s.x, s.y, 1.9, s.colour);
          return s.age < s.life;
        });
        g.globalAlpha = 1;
        if (named) for (const d of dots) {
          const drag = Math.exp(-5 * dt);
          d.vx = (d.vx + (d.tx - d.x) * 20 * dt) * drag;
          d.vy = (d.vy + (d.ty - d.y) * 20 * dt) * drag;
          d.x += d.vx * dt; d.y += d.vy * dt;
        }
        // One fill per colour, not per dot, keeps slower phones smooth.
        if (named) for (const colour of colours) {
          g.fillStyle = colour;
          g.beginPath();
          for (const d of dots) if (d.colour === colour) { g.moveTo(d.x + d.r, d.y); g.arc(d.x, d.y, d.r, 0, 7); }
          g.fill();
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
  };

  // ---------- moving between scenes ----------
  let order = [], current = new AbortController(), first = true;
  const open = () => !order.includes('quiz') || load('open') === 'yes';

  const step = (from, by) => {
    let i = order.indexOf(from) + by;
    while (order[i] === 'quiz' && open()) i += by;
    if (order[i]) go(order[i]);
  };
  const go = name => { location.hash.slice(1) === name ? show(name) : (location.hash = name); };
  const moves = from => {
    const nav = el('nav'), i = order.indexOf(from);
    if (order[i + 1]) nav.append(button('Continue', () => step(from, 1)));
    if (i > 0) nav.append(button('Back', () => step(from, -1), 'quiet'));
    return nav;
  };
  const show = name => {
    const i = order.indexOf(name);
    if (name !== 'party' && (i < 0 || (!open() && i > order.indexOf('quiz')))) name = order[0];
    current.abort();
    current = new AbortController();
    stage.replaceChildren();
    stage.className = name;
    scrollTo(0, 0);
    scenes[name](stage, current.signal);
    if (!first) stage.querySelector('h1')?.focus({ preventScroll: true });
    first = false;
  };

  // ---------- the rooftop ----------
  const drawSky = () => {
    let seed = 7;
    const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
    const row = (low, high, colour, lit) => {
      let shape = '', lights = '';
      for (let x = -20; x < 1620;) {
        const w = rnd(60, 130), top = 500 - rnd(low, high);
        shape += `M${x} 500V${top}H${x + w}V500Z`;
        if (lit) for (let wy = top + 16; wy < 480; wy += 24) for (let wx = x + 12; wx < x + w - 16; wx += 20)
          if (rnd(0, 1) < lit) lights += `M${wx} ${wy}h8v11h-8Z`;
        x += w + rnd(-4, 10);
      }
      return `<path d="${shape}" fill="var(--${colour})"/><path d="${lights}" fill="var(--window)" opacity=".75"/>`;
    };
    const person = (x, coat, hair, extra) => `<g transform="translate(${x} 372)">
      <path d="M-27 0V-34Q-27-60 0-60T27-34V0Z" fill="${coat}"/><path d="M8-59Q27-56 27-34V0H12Z" fill="#000" opacity=".22"/>
      <circle cy="-76" r="18" fill="${hair}"/>${extra}</g>`;
    const bulbs = Array.from({ length: 13 }, (_, i) => {
      const t = (i + 1) / 14;
      return `<circle cx="${590 + 420 * t}" cy="${262 + 4 * 66 * t * (1 - t) + 5}" r="5" fill="var(--window)"/>`;
    }).join('');
    document.getElementById('sky').innerHTML = `<i></i><svg viewBox="0 0 1600 500" preserveAspectRatio="xMidYMax slice">
      ${row(200, 390, 'far', 0)}${row(120, 270, 'mid', 0.3)}
      <path d="M590 262Q800 394 1010 262" fill="none" stroke="var(--near)" stroke-width="3"/>${bulbs}
      <path d="M586 256h8v130h-8ZM1006 256h8v130h-8Z" fill="var(--near)"/>
      ${person(766, 'var(--accent)', 'var(--near)', '<circle cx="0" cy="-98" r="9" fill="var(--near)"/>')}
      ${person(836, 'var(--window)', 'var(--near)', '<path d="M-19-78Q-19-99 0-99T19-78Z" fill="var(--sky2)"/><circle cy="-100" r="6" fill="var(--moon)"/>')}
      <path d="M540 372H1060V500H540ZM-20 440H540V500H-20ZM1060 424H1620V500H1060Z" fill="var(--near)"/></svg>`;
  };

  // ---------- start ----------
  // Say what is wrong in plain words instead of showing a blank page.
  const problems = [];
  if (!C) problems.push("config.js couldn't be read. The usual cause is a missing comma or quote mark near your last edit.");
  else {
    if (!C.friend) problems.push('Add your friend\'s name: friend: "Sam",');
    const has = { boot: true, quiz: C.quiz?.length, stats: C.stats?.length, memories: C.memories?.length, note: C.note?.length, countdown: C.countdownTo };
    const wanted = C.scenes ?? Object.keys(has);
    for (const s of wanted) if (!Object.hasOwn(scenes, s)) problems.push(`There is no scene called "${s}". Check the scenes list.`);
    order = wanted.filter(s => Object.hasOwn(scenes, s) && (!(s in has) || has[s]));
    if (!order.length) problems.push('The scenes list is empty.');
    if (order.includes('countdown') && isNaN(new Date(C.countdownTo))) problems.push('countdownTo should look like "2027-01-01T00:00".');
    C.quiz?.forEach((q, i) => { if (!q.answers?.some(a => plain(a))) problems.push(`Quiz question ${i + 1} needs at least one answer.`); });
    document.documentElement.dataset.look = C.look ?? 'rosewood';
    document.getElementById('demo').hidden = !C.demo;
    if (C.friend) document.title = fill(C.tabTitle ?? 'For {friend}');
  }
  drawSky();
  if (problems.length) stage.append(terminal(el('p', { textContent: 'Fix this in config.js:' }), ...problems.map(p => el('p', { className: 'dim', textContent: p }))));
  else {
    addEventListener('hashchange', () => show(location.hash.slice(1)));
    show(location.hash.slice(1) || order[0]);
  }
}
