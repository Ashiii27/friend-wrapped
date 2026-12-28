// Every scene is one function: (root, signal) => fill the screen.
// `signal` is aborted when the scene leaves. To add a scene, write a function
// here and put its name in the `scenes` list in config.js.
{
  const { C, $, still, any, pick, fill, el, text, button, letters, title, terminal, wait, load, save, file, snd, fx, shake } = Gift;
  const list = v => (Array.isArray(v) ? v : v ? [v] : []);
  const step = (...a) => Gift.step(...a), moves = (...a) => Gift.moves(...a);
  const { plain } = GiftLink;
  const matches = (typed, answers) => {
    const t = ` ${plain(typed)} `;
    return t.trim() !== '' && answers.some(a => plain(a) && t.includes(` ${plain(a)} `));
  };
  const fall = (n, delay = 0) => n.animate(
    [{ transform: 'none' }, { transform: `translate(${any(-120, 120)}px, ${innerHeight * 1.25}px) rotate(${any(-300, 300)}deg)` }],
    { duration: any(700, 1300), delay, easing: 'cubic-bezier(.5,0,.9,.55)', fill: 'forwards' });

  Gift.scenes = {
    // ---------- the most boring note in the world ----------
    async decoy(root, signal) {
      const D = C.decoy;
      document.title = fill(D.tab ?? 'note.txt');
      const memo = el('div', { className: 'memo' }, ...list(D.lines).map(l => text('p', l)));
      const thanks = button(D.button ?? 'Oh. Thanks.', async () => {
        thanks.disabled = true;
        const ps = [...memo.querySelectorAll('p')];
        memo.append(text('p', D.wait ?? 'Wait.', 'wait'));
        await wait(still ? 900 : 1500, signal);
        if (still) return step('decoy', 1, true);

        // The letters fall off the page...
        for (const p of ps) {
          const chars = letters(p.textContent);
          p.replaceChildren(...chars.map(c => el('span', { textContent: c, className: 'loose' })));
          for (const s of p.children) fall(s, any(0, 500));
        }
        snd.whoosh();
        await wait(900, signal);

        // ...and then the page itself breaks.
        const cols = 5, rows = 5, W = innerWidth, H = innerHeight, glass = el('div', { className: 'glass' });
        const at = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols + 1 }, (_, c) => [
          (c / cols + (c % cols ? any(-0.06, 0.06) : 0)) * W, (r / rows + (r % rows ? any(-0.06, 0.06) : 0)) * H]));
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
          for (const tri of [[at[r][c], at[r][c + 1], at[r + 1][c]], [at[r][c + 1], at[r + 1][c + 1], at[r + 1][c]]]) {
            const x = Math.min(...tri.map(p => p[0])), y = Math.min(...tri.map(p => p[1]));
            const w = Math.max(...tri.map(p => p[0])) - x, h = Math.max(...tri.map(p => p[1])) - y;
            glass.append(el('i', { style: `left:${x}px;top:${y}px;width:${w + 1}px;height:${h + 1}px;clip-path:polygon(${tri.map(p => `${p[0] - x}px ${p[1] - y}px`).join(',')});background:${pick(['#fff', '#f6f6f6', '#ececec'])}` }));
          }
        document.documentElement.dataset.scene = 'broken';
        root.classList.add('broken');
        root.replaceChildren(glass);
        snd.crash();
        shake(16, 600);
        navigator.vibrate?.(120);
        for (const s of glass.children) fall(s, any(120, 620));
        await wait(1700, signal);
        step('decoy', 1, true);
      }, 'dull');
      thanks.hidden = true;
      root.append(memo, thanks);
      await wait(1800, signal);
      thanks.hidden = false;
    },

    // ---------- terminal, loading bar, error popups ----------
    async boot(root, signal) {
      const lines = el('div'), fillBar = el('i'), pct = el('b', { textContent: '0%' }), status = el('p', { className: 'dim' });
      const bar = el('div', { hidden: true }, el('div', { className: 'loader' }, fillBar, pct), status);
      let done = false;
      const finish = () => { done = true; skip.hidden = true; open.hidden = false; };
      const skip = button('Skip the loading', () => { bar.hidden = true; finish(); }, 'quiet');
      const open = button('Open it', () => { open.disabled = true; popups(() => step('boot', 1)); });
      open.hidden = true;
      root.append(terminal(lines, bar), el('nav', {}, skip, open));

      const popups = then => {
        const all = list(C.popups);
        if (!all.length || still) return then();
        const layer = el('div', { className: 'popups' }), n = Math.min(all.length * 2, 14);
        root.append(layer);
        const clear = () => {
          if (layer.dataset.gone) return;
          layer.dataset.gone = 'yes';
          snd.crash();
          fx.confetti();
          for (const p of layer.children) fall(p, any(0, 250));
          setTimeout(() => signal.aborted || then(), 1000);
        };
        all.concat(all).slice(0, n).forEach((msg, i) => setTimeout(() => {
          if (signal.aborted || layer.dataset.gone) return;
          const box = el('section', { className: 'popup' }, el('header', { textContent: 'Friendship.exe' }), text('p', msg), button('OK', clear, 'dull'));
          layer.append(box);
          const roomX = innerWidth - box.offsetWidth - 16, roomY = innerHeight - box.offsetHeight - 16, k = i / (n - 1);
          box.style.left = 8 + roomX * Math.min(Math.max(k + (i % 2 ? 0.12 : -0.08), 0), 1) + 'px';
          box.style.top = 8 + roomY * k + 'px';
          snd.error();
          box.querySelector('button').focus({ preventScroll: true });
        }, i * 130));
      };

      for (const line of list(C.boot)) {
        const p = text('p', '', line.startsWith('$') ? '' : 'dim');
        lines.append(p);
        if (still) { p.textContent = fill(line); continue; }
        for (const c of letters(fill(line))) { p.textContent += c; if (c !== ' ') snd.key(); await wait(line.startsWith('$') ? 45 : 16, signal); }
        await wait(220, signal);
      }
      let now = 0;
      bar.hidden = done || !list(C.loading).length;
      for (const { to, text: note } of list(C.loading)) {
        if (done) return;
        status.textContent = fill(note);
        // Timed by the clock, not by steps, so a slow phone doesn't stretch it.
        const from = now, begin = performance.now(), span = still ? 1 : to < from ? 350 : 770;
        if (to < from) { snd.wrong(); shake(5, 250); }
        for (let k = 0; k < 1 && !done;) {
          await wait(still ? 1 : 40, signal);
          k = Math.min((performance.now() - begin) / span, 1);
          now = Math.round(from + (to - from) * k);
          fillBar.style.width = now + '%';
          pct.textContent = now + '%';
        }
        await wait(still ? 0 : 480, signal);
      }
      if (!done) { finish(); snd.right(); }
    },

    // ---------- quiz ----------
    quiz(root, signal) {
      const count = el('p', { className: 'dim' }), say = el('p', { className: 'say', role: 'status' });
      const label = el('label', { htmlFor: 'answer' });
      const input = el('input', { id: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: false });
      const pass = button('Let me in anyway', () => advance(), 'quiet');
      const form = el('form', { onsubmit: e => { e.preventDefault(); check(); } }, input, el('button', { textContent: 'Answer' }));
      const box = terminal(count, label, form, say, pass);
      const total = C.quiz.length + (C.trick ? 1 : 0);
      let at = Math.min(Number(load('question')) || 0, C.quiz.length - 1), misses = 0;
      root.append(box);

      const ask = () => {
        misses = 0;
        pass.hidden = true;
        count.textContent = `Question ${at + 1} of ${total}`;
        label.textContent = fill(C.quiz[at].question);
        input.value = '';
        input.focus({ preventScroll: true });
      };
      const party = () => { const r = box.getBoundingClientRect(); fx.confetti(r.left + r.width / 2, r.top + 40); snd.right(); };
      const leave = () => { save('question', 0); save('open', 'yes'); step('quiz', 1); };
      const advance = () => {
        party();
        if (++at < C.quiz.length) { save('question', at); say.textContent = 'Correct. Next one.'; return ask(); }
        C.trick ? trick() : leave();
      };
      const check = () => {
        const q = C.quiz[at];
        if (matches(input.value, q.answers)) return advance();
        misses++;
        snd.wrong();
        if (!still) box.animate([0, -12, 11, -8, 6, 0].map(x => ({ transform: `translateX(${x}px)` })), 380);
        const rude = list(C.wrongReplies);
        say.textContent = fill(rude.length ? rude[(misses - 1) % rude.length] : 'Not quite.') + (q.hint ? ' Hint: ' + fill(q.hint) : '');
        pass.hidden = misses < 3;
        input.select();
      };

      // Which button do they want? The one that won't let itself be clicked.
      const trick = () => {
        const T = C.trick;
        count.textContent = `Question ${total} of ${total}`;
        const q = text('p', T.question, 'q'), pen = el('div', { className: 'pen' });
        const right = button(T.truth, () => { party(); say.textContent = 'Correct. This is now on record.'; right.disabled = lie.disabled = true; setTimeout(() => signal.aborted || leave(), 1300); });
        const lie = button(T.lie, () => (runs < 7 ? run() : right.click()));
        let runs = 0;
        const run = () => {
          if (runs >= 7) return;
          runs++;
          snd.whoosh();
          if (runs === 7) { lie.textContent = fill(T.giveUp ?? T.truth); lie.style.translate = '0 0'; lie.style.rotate = '0deg'; return; }
          const p = pen.getBoundingClientRect(), roomX = p.width - lie.offsetWidth, roomY = p.height - lie.offsetHeight;
          let x, y, tries = 0;
          do { x = any(-lie.offsetLeft, roomX - lie.offsetLeft); y = any(-lie.offsetTop, roomY - lie.offsetTop); }
          while (++tries < 12 && Math.hypot(x - (lie.x ?? 0), y - (lie.y ?? 0)) < 90);
          lie.x = x; lie.y = y;
          lie.style.translate = `${x}px ${y}px`;
          lie.style.rotate = any(-14, 14) + 'deg';
        };
        lie.addEventListener('pointerenter', e => e.pointerType === 'mouse' && run());
        lie.className = 'runner';
        pen.append(right, lie);
        say.textContent = '';
        box.querySelector('.body').replaceChildren(count, q, pen, say);
      };
      ask();
    },

    // ---------- the year in numbers, one full screen each ----------
    stats(root, signal) {
      const view = el('div', { className: 'slides' }), marks = el('div', { className: 'marks', 'aria-hidden': 'true' });
      const slides = [{ first: true }, ...C.stats];
      marks.append(...slides.map(() => el('i')));
      const next = button('Next', e => { e.stopPropagation(); turn(1, e); }), back = button('Back', e => { e.stopPropagation(); turn(-1, e); }, 'quiet');
      root.append(view, marks, el('nav', {}, next, back));
      let at = -1;

      const turn = (by, e) => {
        if (at + by < 0) return step('stats', -1);
        if (at + by >= slides.length) return step('stats', 1);
        at += by;
        const s = slides[at], here = at, slide = el('section', { className: `slide wild${at % 5} pattern${at % 4}` });
        [...marks.children].forEach((m, i) => m.classList.toggle('on', i <= at));
        next.textContent = at === slides.length - 1 ? 'Continue' : 'Next';
        fx.clear();
        if (s.first) slide.append(title(C.statsTitle ?? 'The year in numbers'));
        else {
          const isCount = Number.isInteger(s.value), full = isCount ? s.value.toLocaleString() : fill(s.value);
          const big = el('h2', { className: 'big', textContent: full, style: `--n:${Math.max(letters(full).length, 2)}` });
          const twist = text('p', s.twist, 'twist');
          twist.hidden = !s.twist;
          slide.append(big, text('p', s.label, 'what'), twist);
          const land = () => {
            if (signal.aborted || at !== here) return;
            snd.thud(); shake(9, 320); fx.rain(s.rain);
            if (s.twist) setTimeout(() => { if (signal.aborted || at !== here) return; twist.classList.add('on'); snd.thud(); }, still ? 0 : 1100);
          };
          if (!isCount || still) land();
          else {
            const begin = performance.now();
            let last = 0;
            const tick = now => {
              if (signal.aborted || at !== here) return;
              const k = Math.min(Math.max((now - begin - 350) / 1300, 0), 1);
              big.textContent = Math.round(s.value * k ** 3).toLocaleString();
              if (now - last > 70 && k < 1) { last = now; snd.tick(); }
              if (k < 1) return requestAnimationFrame(tick);
              land();
            };
            requestAnimationFrame(tick);
          }
        }
        view.append(slide);
        const old = [...view.children].slice(0, -1), x = e?.clientX || innerWidth / 2, y = e?.clientY || innerHeight / 2;
        if (still || !old.length) return old.forEach(o => o.remove());
        snd.whoosh();
        slide.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(150vmax at ${x}px ${y}px)` }], { duration: 650, easing: 'cubic-bezier(.6,0,.3,1)' })
          .onfinish = () => old.forEach(o => o.remove());
      };
      // The backgrounds move in small steps, like stop-motion, so they stay cheap to draw.
      let beat = 0;
      const drum = still ? 0 : setInterval(() => {
        beat++;
        view.style.setProperty('--turn', beat % 400);
        view.style.setProperty('--slide', (beat % 40) / 40 - 1);
        view.style.setProperty('--swell', 1 + Math.abs((beat % 60) / 30 - 1) * 0.2);
      }, 110);
      signal.addEventListener('abort', () => clearInterval(drum));
      view.onclick = e => turn(e.clientX < innerWidth * 0.28 ? -1 : 1, e);
      addEventListener('keydown', e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); }, { signal });
      turn(1);
    },

    // ---------- the subscription they can't cancel ----------
    renew(root, signal) {
      const R = C.renew, replies = list(R.cancelReplies);
      let tries = 0;
      const say = el('p', { className: 'say', role: 'status' });
      const yes = button(R.yes ?? 'Renew', () => pay());
      const no = button(R.no ?? 'Cancel', () => {
        if (tries >= replies.length) return;
        say.textContent = fill(replies[tries++]);
        snd.error();
        yes.style.scale = 1 + tries * 0.05;
        no.style.scale = 1 - tries * 0.13;
        if (tries < replies.length) return;
        no.disabled = true;
        if (still) { no.hidden = true; return; }
        no.style.scale = 1;
        fall(no).onfinish = () => { no.style.visibility = 'hidden'; snd.thud(); };
      }, 'quiet');
      const plan = el('section', { className: 'plan' }, title(R.title), text('p', R.text), el('ul', {}, ...list(R.perks).map(p => text('li', p))), el('div', { className: 'choice' }, yes, no), say);
      root.append(plan);
      const pay = async () => {
        yes.disabled = no.disabled = true;
        const paper = el('div', { className: 'receipt' }, el('h2', { textContent: 'Receipt' }),
          el('dl', {}, ...list(R.receipt).map(([a, b]) => el('div', {}, text('dt', a), text('dd', b)))), text('strong', R.stamp ?? 'Renewed', 'stamp'));
        const slot = el('div', { className: 'printer' }, paper);
        const nav = moves('renew');
        root.replaceChildren(slot, nav);
        for (let i = 0; i < 14 && !still; i++) { snd.key(); await wait(110, signal); }
        paper.classList.add('stamped');
        snd.thud(); shake(8, 300);
        fx.confetti(innerWidth / 2, innerHeight * 0.4);
      };
    },

    // ---------- memories, as a pile to throw around ----------
    memories(root, signal) {
      const art = (m, i) => el('div', { className: `pic art wild${i % 5}`, style: `--x:${[44, 14, 58, 30][i % 4]}%` }, text('span', m.date));
      const pile = el('ul', { className: 'pile', 'aria-label': 'Memories' }), count = el('p', { className: 'count', role: 'status' });
      const cards = C.memories.map((m, i) => {
        let pic = art(m, i);
        if (m.photo) {
          pic = el('img', { className: 'pic', src: file('photos', m.photo), alt: fill(m.alt ?? m.title), draggable: false });
          pic.onerror = () => { console.warn(`Photo not found: photos/${m.photo}`); pic.replaceWith(art(m, i)); };
        }
        const words = el('div', { className: 'words' }, text('h2', m.title), text('p', m.text));
        if (m.photo && m.date) words.prepend(text('small', m.date));
        const card = el('li', { className: 'card' }, pic, words);
        card.tilt = [-3, 4, -6, 7, -2][i % 5];
        card.number = i + 1;
        return card;
      });
      let order = [...cards], busy = false;
      const lay = () => {
        order.forEach((c, i) => {
          c.style.zIndex = order.length - i;
          c.style.transform = `translateY(${Math.min(i, 3) * 9}px) rotate(${i ? c.tilt : c.tilt / 4}deg) scale(${1 - Math.min(i, 3) * 0.03})`;
          c.style.visibility = i > 3 ? 'hidden' : '';
          c.inert = i > 0;
        });
        count.textContent = `${order[0].number} of ${order.length}`;
      };
      const fling = async (dx, dy) => {
        if (busy || order.length < 2) return lay();
        busy = true;
        snd.whoosh();
        const c = order[0], size = Math.hypot(dx, dy) || 1, far = innerWidth * 0.75 + 260;
        if (!still) await c.animate([{ transform: c.style.transform }, { transform: `translate(${dx / size * far}px, ${dy / size * far}px) rotate(${dx > 0 ? 55 : -55}deg)` }], { duration: 380, easing: 'ease-in' }).finished.catch(() => {});
        order.push(order.shift());
        lay();
        busy = false;
      };
      const previous = () => {
        if (busy || order.length < 2) return;
        order.unshift(order.pop());
        lay();
        snd.whoosh();
        if (!still) order[0].animate([{ transform: 'translateX(-90vw) rotate(-50deg)' }, { transform: order[0].style.transform }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
      };
      for (const c of cards) {
        let from = null, last = null;
        c.onpointerdown = e => { if (busy || c !== order[0]) return; from = last = { x: e.clientX, y: e.clientY, t: e.timeStamp }; c.setPointerCapture(e.pointerId); c.classList.add('held'); };
        c.onpointermove = e => {
          if (!from) return;
          const dx = e.clientX - from.x, dy = e.clientY - from.y;
          c.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 14}deg)`;
          if (e.timeStamp - last.t > 40) last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
        };
        c.onpointerup = c.onpointercancel = e => {
          if (!from) return;
          const dx = e.clientX - from.x, dy = e.clientY - from.y;
          from = null;
          c.classList.remove('held');
          Math.hypot(dx, dy) > 80 && e.type === 'pointerup' ? fling(dx, dy) : lay();
        };
        pile.append(c);
      }
      addEventListener('keydown', e => { if (e.key === 'ArrowRight') fling(1, -0.2); if (e.key === 'ArrowLeft') previous(); }, { signal });
      const arrows = el('nav', {}, button('Previous', previous, 'quiet'), count, button('Throw it', () => fling(1, -0.2), 'quiet'));
      arrows.hidden = cards.length < 2;
      lay();
      root.append(title(C.memoriesTitle ?? 'Memories'), pile, arrows, moves('memories'));
      if (!still) cards.forEach((c, i) => c.animate([{ transform: `translate(${any(-60, 60)}vw, -110vh) rotate(${any(-90, 90)}deg)` }, { transform: c.style.transform }], { duration: 700, delay: (cards.length - i) * 130, easing: 'cubic-bezier(.2,.8,.3,1.05)', fill: 'backwards' }));
    },

    // ---------- the note: the quiet part ----------
    async note(root, signal) {
      const paper = el('article', { className: 'paper' }, el('h1', { textContent: fill(C.noteTitle ?? 'Dear {friend},'), tabIndex: -1 }));
      const parts = C.note.map(p => {
        const bits = fill(p).split('~~').map((s, i) => ({ chars: letters(s), gone: i % 2 === 1 }));
        // "I ~~x~~ y" leaves two spaces once x is gone, so drop one.
        bits.forEach((b, i) => { if (b.gone && bits[i - 1]?.chars.at(-1) === ' ' && bits[i + 1]?.chars[0] === ' ') { bits[i + 1].chars.shift(); } });
        const final = bits.filter(b => !b.gone).flatMap(b => b.chars);
        const seen = el('span'), rest = el('span', { className: 'rest', textContent: final.join('') });
        paper.append(el('p', {}, seen, rest));
        return { seen, rest, bits, final };
      });
      paper.append(text('p', C.noteEnd ?? '{me}', 'end'));
      let hurry = still;
      const all = button('Show it all', () => { hurry = true; all.hidden = true; }, 'quiet');
      all.hidden = still;
      const nav = moves('note');
      nav.append(all);
      root.append(paper, nav);
      if (!still) await wait(900, signal);
      for (const { seen, rest, bits, final } of parts) {
        let done = 0;
        for (const b of bits) {
          const base = final.slice(0, done).join('');
          for (let i = 1; i <= b.chars.length && !hurry; i++) {
            seen.textContent = base + b.chars.slice(0, i).join('');
            if (!b.gone) rest.textContent = final.slice(done + i).join('');
            await wait(!b.gone && /[.!?।]/.test(b.chars[i - 1]) ? 260 : 34, signal);
          }
          if (!b.gone) { done += b.chars.length; continue; }
          if (!hurry) await wait(750, signal);
          for (let i = b.chars.length; i >= 0 && !hurry; i--) { seen.textContent = base + b.chars.slice(0, i).join(''); snd.key(); await wait(45, signal); }
          if (!hurry) await wait(300, signal);
        }
        seen.textContent = final.join('');
        rest.textContent = '';
        if (!hurry) await wait(400, signal);
      }
      all.hidden = true;
    },

    // ---------- credits, interrupted by a phone call ----------
    async call(root, signal) {
      const K = C.call, roll = el('div', { className: 'roll' }, ...list(K.credits).map(([a, b]) => el('p', {}, text('small', a), text('span', b))));
      const film = el('div', { className: 'film' }, roll);
      root.append(film);
      if (!still) roll.animate([{ transform: `translateY(${innerHeight}px)` }, { transform: `translateY(${-roll.offsetHeight}px)` }], { duration: 1500 * list(K.credits).length + 5000, fill: 'both' });
      await wait(still ? 1200 : 1500 * list(K.credits).length + 1200, signal);

      const status = text('p', K.from ?? 'Calling', 'from'), words = el('p', { className: 'subtitle', role: 'status' });
      const accept = button('Accept', () => answer(), 'accept');
      const decline = button('Decline', () => {
        decline.textContent = 'Accept';
        decline.className = 'accept';
        decline.onclick = () => answer();
        status.textContent = fill(K.decline ?? 'Nice try.');
        snd.error();
      }, 'decline');
      const nav = el('nav', {}, decline, accept);
      const phone = el('section', { className: 'phone ringing', 'aria-label': 'Incoming call' },
        el('div', { className: 'face', textContent: letters(fill('{me}'))[0] ?? '?' }), text('h1', '{me}'), status, words, nav);
      root.append(phone);
      const ring = () => { snd.ring(); navigator.vibrate?.([300, 150, 300]); };
      ring();
      const ringer = setInterval(ring, 2200);
      signal.addEventListener('abort', () => clearInterval(ringer));

      let answered = false;
      const answer = async () => {
        if (answered) return;
        answered = true;
        clearInterval(ringer);
        navigator.vibrate?.(0);
        phone.classList.remove('ringing');
        phone.setAttribute('aria-label', 'Call');
        snd.pop();
        nav.replaceChildren();
        const begin = Date.now();
        const clock = setInterval(() => { const s = Math.floor((Date.now() - begin) / 1000); status.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 250);
        const ends = [];
        if (K.voice) {
          const voice = el('audio', { src: file('sounds', K.voice), muted: Gift.isMuted() });
          ends.push(new Promise(ok => { voice.onended = ok; voice.onerror = () => { console.warn(`Recording not found: sounds/${K.voice}`); ok(); }; }));
          phone.append(voice);
          voice.play().catch(() => { voice.controls = true; });
          signal.addEventListener('abort', () => voice.pause());
        }
        signal.addEventListener('abort', () => clearInterval(clock));
        for (const line of list(K.lines)) { words.textContent = fill(line); await wait(1300 + letters(line).length * 45, signal); }
        const hang = button('Hang up', () => { snd.pop(); step('call', 1); }, 'decline');
        nav.append(hang);
        await Promise.race([Promise.all(ends), wait(180000, signal)]);
        if (signal.aborted) return;
        clearInterval(clock);
      };
    },

    // ---------- countdown ----------
    countdown(root, signal) {
      const end = new Date(C.countdownTo);
      if (Date.now() >= end) return Gift.scenes.party(root, signal);
      const units = [['days', 86400, Infinity], ['hours', 3600, 24], ['minutes', 60, 60], ['seconds', 1, 60]];
      const cells = units.map(() => el('b')), say = el('p', { className: 'say', role: 'status' });
      const clock = el('div', { className: 'clock', role: 'timer' }, ...units.map(([name], i) => el('div', {}, cells[i], el('span', { textContent: name }))));
      const nope = list(C.areWeThereYet), nav = el('nav');
      let asked = 0, prank = 0, last = null;
      if (nope.length) nav.append(button('Are we there yet?', () => {
        say.textContent = fill(nope[asked % nope.length]);
        snd.error();
        // Every third time, the clock pretends to jump a year ahead.
        if (++asked % 3 === 0 && !still) { prank = Date.now() + 1800; shake(6, 300); snd.wrong(); }
      }));
      nav.append(button('Watch it all again', () => Gift.replay(), 'quiet'));
      const heading = title(C.countdownTitle ?? 'Not long now'), huge = el('p', { className: 'huge', 'aria-hidden': 'true' });
      root.append(heading, clock, nav, say);
      const tick = () => {
        if (signal.aborted) return;
        const left = Math.ceil((end - Date.now()) / 1000);
        if (left <= 0) return Gift.show('countdown');
        const shown = left + (Date.now() < prank ? 365 * 86400 : 0);
        units.forEach(([, size, wrap], i) => { cells[i].textContent = String(Math.floor(shown / size) % wrap).padStart(2, '0'); });
        if (left <= 10 && left !== last) {
          root.classList.add('ten');
          if (!huge.isConnected) root.append(huge);
          huge.textContent = left;
          snd.thud();
          shake(16 - left, 260);
          if (!still) huge.animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.3 }, { transform: 'scale(.8)', opacity: 0.15 }], { duration: 1000, easing: 'ease-out' });
        }
        last = left;
        setTimeout(tick, 100);
      };
      tick();
    },

    // ---------- fireworks that spell words. Preview: index.html#party ----------
    async party(root, signal) {
      root.className = 'party';
      const words = (list(C.fireworks).length ? list(C.fireworks) : ['{friend}']).map(fill);
      const canvas = el('canvas', { role: 'img', 'aria-label': `Fireworks spelling ${words.join(', ')}` });
      const nav = el('nav', {}, button('Watch it all again', () => Gift.replay(), 'quiet'));
      root.append(canvas, title(C.finale ?? 'Happy New Year!'), text('p', C.finaleText), nav);
      const font = px => `800 ${px}px Gabarito, "Baloo 2", system-ui, sans-serif`;
      await Promise.race([document.fonts.load(font(80), words.join('')).catch(() => {}), wait(1500, signal)]);
      if (signal.aborted) return;
      $('sky').classList.add('dance');
      signal.addEventListener('abort', () => $('sky').classList.remove('dance'));
      snd.fanfare();
      fx.confetti(innerWidth * 0.2, innerHeight * 0.6, 110);
      fx.confetti(innerWidth * 0.8, innerHeight * 0.6, 110);

      const g = canvas.getContext('2d');
      const colours = getComputedStyle(document.documentElement).getPropertyValue('--fireworks').split(',').map(s => s.trim());
      let W, H, dots = [], sparks = [], rockets = [], word = 0, r = 2, last = 0, due = 0, swap = 0, lit = still;

      // Draw a word off screen, then keep one dot for every few pixels of it.
      const points = w => {
        let rows = [w];
        if (letters(w).length > 8 && w.includes(' ')) {
          const mid = w.length / 2, cuts = [...w.matchAll(/ /g)].map(m => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
          rows = [w.slice(0, cuts[0]), w.slice(cuts[0] + 1)];
        }
        const tall = Math.ceil(H * 0.34), off = el('canvas', { width: W, height: tall }), c = off.getContext('2d', { willReadFrequently: true });
        c.font = font(100);
        const px = Math.min(86 * W / Math.max(...rows.map(s => c.measureText(s).width)), H * 0.27 / rows.length, 220);
        c.font = font(px); c.textAlign = 'center'; c.textBaseline = 'middle';
        rows.forEach((s, i) => c.fillText(s, W / 2, tall / 2 + (i - (rows.length - 1) / 2) * px * 1.02));
        const data = c.getImageData(0, 0, W, tall).data, gap = px < 80 ? 3 : Math.max(4, Math.round(px / 26)), pts = [];
        for (let y = 0; y < tall; y += gap) for (let x = 0; x < W; x += gap) if (data[(y * W + x) * 4 + 3] > 127) pts.push([x, y + H * 0.09]);
        r = gap * 0.38;
        for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(any(0, i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
        return pts;
      };
      const spell = (jump = false) => {
        const pts = points(words[word]);
        dots.length = Math.min(dots.length, pts.length);
        while (dots.length < pts.length) {
          const from = dots.length && any(0, 1) < 0.9 ? pick(dots) : { x: W / 2, y: H * 0.26 };
          dots.push({ x: from.x, y: from.y, vx: 0, vy: 0, colour: pick(colours) });
        }
        dots.forEach((d, i) => {
          [d.tx, d.ty] = pts[i];
          if (jump) { d.x = d.tx; d.y = d.ty; d.vx = d.vy = 0; return; }
          const a = any(0, 7), v = any(60, 640);
          d.vx = Math.cos(a) * v; d.vy = Math.sin(a) * v;
        });
      };
      const paint = () => {
        // One fill per colour, not per dot, keeps slower phones smooth.
        for (const colour of colours) {
          g.fillStyle = colour;
          g.beginPath();
          for (const d of dots) if (d.colour === colour) { g.moveTo(d.x + r, d.y); g.arc(d.x, d.y, r, 0, 7); }
          g.fill();
        }
      };
      const dot = (x, y, size, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(x, y, size, 0, 7); g.fill(); };
      const size = () => {
        const k = Math.min(devicePixelRatio || 1, 2);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = W * k; canvas.height = H * k;
        g.setTransform(k, 0, 0, k, 0, 0);
        if (lit) spell(true);
        if (still) { g.clearRect(0, 0, W, H); paint(); }
      };
      size();
      addEventListener('resize', size, { signal });
      if (still) return;

      const burst = (x, y) => {
        snd.boom();
        if (sparks.length > 1100) return;
        const colour = pick(colours), other = pick(colours), power = any(130, 320), ringed = any(0, 1) < 0.35;
        for (let i = 0; i < 76; i++) {
          const a = any(0, 7), v = power * (ringed ? any(0.9, 1) : Math.sqrt(Math.random()));
          sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: any(0.9, 1.8), colour: i % 3 ? colour : other });
        }
      };
      const launch = (x, y, first = false) => rockets.push({ from: x + any(-60, 60), x, y, k: 0, first });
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

        if (lit && now > due) { launch(any(W * 0.08, W * 0.92), any(H * 0.06, H * 0.5)); due = now + any(600, 1500); }
        if (lit && now > swap && words.length > 1) {
          if (swap) { word = (word + 1) % words.length; spell(); }
          swap = now + 5200;
        }
        rockets = rockets.filter(k => {
          k.k += dt / 0.9;
          const e = 1 - (1 - Math.min(k.k, 1)) ** 2;
          dot(k.from + (k.x - k.from) * e, H + (k.y - H) * e, 2.4, colours[1]);
          if (k.k < 1) return true;
          if (k.first) { lit = true; spell(); shake(12, 500); }
          burst(k.x, k.y);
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
        if (lit) {
          const drag = Math.exp(-5 * dt);
          for (const d of dots) {
            d.vx = (d.vx + (d.tx - d.x) * 20 * dt) * drag;
            d.vy = (d.vy + (d.ty - d.y) * 20 * dt) * drag;
            d.x += d.vx * dt; d.y += d.vy * dt;
          }
          paint();
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    },
  };
  Gift.accepts = answers => list(answers).some(a => plain(a));
}
