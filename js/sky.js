// The rooftop behind everything: the city, the moon, two friends and a cat.
{
  const { C, $, el, fill, still, any, pick, snd } = Gift;
  const sky = $('sky');
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

  const row = (low, high, colour, lit) => {
    let shape = '', lights = '', blink = '';
    for (let x = -60; x < 1660;) {
      const w = rnd(60, 130), top = 500 - rnd(low, high);
      shape += `M${x} 500V${top}H${x + w}V500Z`;
      if (lit) for (let wy = top + 16; wy < 480; wy += 24) for (let wx = x + 12; wx < x + w - 16; wx += 20) {
        const r = rnd(0, 1), d = `M${wx} ${wy}h8v11h-8Z`;
        if (r < 0.03) blink += `<path class="blink" d="${d}"/>`;
        else if (r < lit) lights += d;
      }
      x += w + rnd(-4, 10);
    }
    return `<path d="${shape}" fill="var(--${colour})"/><g fill="var(--window)" opacity=".8"><path d="${lights}"/>${blink}</g>`;
  };
  const stars = Array.from({ length: 70 }, (_, i) => `<i style="left:${rnd(0, 100).toFixed(1)}%;top:${rnd(0, 58).toFixed(1)}%;--s:${rnd(1.5, 3.6).toFixed(1)}px"></i>`).join('');
  const bulbs = Array.from({ length: 13 }, (_, i) => {
    const t = (i + 1) / 14;
    return `<circle class="bulb" cx="${590 + 420 * t}" cy="${262 + 4 * 66 * t * (1 - t) + 5}" r="5.5"/>`;
  }).join('');
  // The two friends and the cat are small layers of their own, so that moving
  // them doesn't redraw the whole city.
  const person = (who, x, coat, extra) => `<svg class="pal ${who}" data-poke="${who}" style="left:${x - 60}px;top:249px" width="120" height="125" viewBox="-60 -125 120 125">
    <path class="arm" d="M-22-44L-46-92M22-44L46-92" stroke="${coat}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-27 0V-34Q-27-60 0-60T27-34V0Z" fill="${coat}"/><path d="M8-59Q27-56 27-34V0H12Z" fill="#000" opacity=".22"/>
    <circle cy="-76" r="18" fill="var(--near)"/>${extra}</svg>`;
  const cat = `<div class="cat"><svg data-poke="cat" width="100" height="60" viewBox="-50 -60 100 60" fill="var(--moon)">
    <path d="M-24-20Q-46-26-40-50" fill="none" stroke="var(--moon)" stroke-width="6" stroke-linecap="round"/>
    <ellipse cy="-19" rx="25" ry="12"/><path d="M-20-14V0M-10-12V0M10-12V0M19-14V0" stroke="var(--moon)" stroke-width="6" stroke-linecap="round"/>
    <circle cx="26" cy="-31" r="12"/><path d="M15-38L17-52L26-42ZM28-42L36-52L37-36Z"/><circle cx="30" cy="-32" r="1.8" fill="#1a0511"/></svg></div>`;
  const layer = (name, inside) => `<svg class="layer ${name}" viewBox="0 0 1600 500" preserveAspectRatio="xMidYMax slice">${inside}</svg>`;

  sky.innerHTML = `<div class="stars">${stars}</div><b class="comet"></b>
    <div id="moon" data-poke="moon"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="var(--moon)"/>
      <circle cx="26" cy="30" r="8" fill="#000" opacity=".07"/><circle cx="72" cy="70" r="11" fill="#000" opacity=".07"/><circle cx="78" cy="30" r="5" fill="#000" opacity=".07"/>
      <g class="asleep" fill="none" stroke="#1a0511" stroke-width="3" stroke-linecap="round"><path d="M28 48q7 6 14 0M58 48q7 6 14 0M44 66q6 4 12 0"/></g>
      <g class="awake" fill="#1a0511"><circle cx="35" cy="47" r="5"/><circle cx="65" cy="47" r="5"/><path d="M26 36l16 5M74 36l-16 5" stroke="#1a0511" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="50" cy="68" rx="6" ry="8"/></g></svg></div>
    ${layer('far', row(200, 390, 'far', 0))}${layer('mid', row(120, 270, 'mid', 0.3))}
    ${layer('rope', `<path d="M590 262Q800 394 1010 262" fill="none" stroke="var(--near)" stroke-width="3"/>${bulbs}<path d="M586 256h8v130h-8ZM1006 256h8v130h-8Z" fill="var(--near)"/>`)}
    <div class="cast">${cat}
      ${person('friend', 762, 'var(--accent)', '<circle cy="-98" r="9" fill="var(--near)"/>')}
      ${person('me', 840, 'var(--window)', '<path d="M-19-78Q-19-99 0-99T19-78Z" fill="var(--sky2)"/><circle cy="-100" r="6" fill="var(--moon)"/>')}</div>
    ${layer('roof', '<path d="M540 372H1060V500H540ZM-60 440H540V500H-60ZM1060 424H1660V500H1060Z" fill="var(--near)"/>')}`;

  // Line the friends up with the roof, which scales with the window.
  const cast = sky.querySelector('.cast');
  const fit = () => { cast.style.transform = `translateX(-50%) scale(${Math.max(innerWidth / 1600, innerHeight * 0.46 / 500)})`; };
  fit();
  addEventListener('resize', fit);

  // Now and then a star falls or the cat goes for a walk.
  if (!still) {
    const comet = sky.querySelector('.comet'), walker = sky.querySelector('.cat');
    const seen = () => !document.hidden && !['decoy', 'stats', 'call'].includes(document.documentElement.dataset.scene);

    // One slow heartbeat moves everything on the roof, stop-motion style.
    // Separate endless animations would redraw the whole city many times a second.
    const pals = [...sky.querySelectorAll('.pal')], windows = [...sky.querySelectorAll('.blink')], twinkle = [...sky.querySelectorAll('.stars i')], rope = sky.querySelector('.rope');
    const lean = [0, 1.6, 2.4, 1.2, -1, -2];
    let beat = 0;
    setInterval(() => {
      if (!seen()) return;
      beat++;
      pals.forEach((p, i) => { p.style.rotate = lean[(beat + i * 2) % lean.length] + 'deg'; });
      if (beat % 3) return;
      rope.classList.toggle('odd');
      for (const n of [pick(windows), pick(twinkle), pick(twinkle)]) n.style.opacity = n.style.opacity ? '' : 0.2;
    }, 380);
    const every = (low, high, act) => { const next = () => setTimeout(() => { if (seen()) act(); next(); }, any(low, high)); next(); };
    every(6000, 16000, () => {
      comet.style.top = any(4, 34) + '%';
      comet.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(130vw)' }], { duration: 1100, easing: 'ease-in' });
    });
    const stroll = () => walker.animate([{ transform: 'translateX(490px)', opacity: 0 }, { opacity: 1, offset: 0.05 }, { opacity: 1, offset: 0.95 }, { transform: 'translateX(1030px)', opacity: 0 }], 13000);
    setTimeout(stroll, 3500);
    every(26000, 44000, stroll);
  }

  // The city slides a little as the mouse moves.
  if (!still && matchMedia('(pointer: fine)').matches) {
    let queued = false;
    addEventListener('pointermove', e => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; sky.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3)); });
    });
  }

  // Poke the moon, a friend or the cat.
  const pokes = {};
  addEventListener('click', e => {
    if (e.target.closest?.('button, input, .term, .paper, .card, .plan, .popup, .phone')) return;
    const scene = $('stage').className;
    if (scene === 'decoy' || scene === 'stats') return;
    const hit = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest('[data-poke]')).find(Boolean);
    const who = hit?.dataset.poke, lines = C?.rooftop?.[who];
    if (!lines?.length) return;
    const n = pokes[who] = (pokes[who] ?? -1) + 1, box = hit.getBoundingClientRect();
    document.querySelector('.bubble')?.remove();
    const bubble = el('div', { className: 'bubble', textContent: fill(lines[n % lines.length]) });
    document.body.append(bubble);
    const half = bubble.offsetWidth / 2 + 10;
    bubble.style.left = Math.min(Math.max(box.left + box.width / 2, half), innerWidth - half) + 'px';
    bubble.style.top = Math.max(box.top - 12, 60) + 'px';
    setTimeout(() => bubble.remove(), 2300);
    snd.pop();
    if (still) return;
    if (who !== 'moon') return hit.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-6deg)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    hit.classList.add('up');
    if (n % lines.length < lines.length - 1) hit.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(0)' }], 420);
    else {
      snd.whoosh();
      hit.animate([{ transform: 'none' }, { transform: 'translateY(-30px)', offset: 0.1 }, { transform: 'translateY(90vh) rotate(200deg)', offset: 0.3 }, { transform: 'translateY(90vh)', offset: 0.75 }, { transform: 'none' }], { duration: 6000, easing: 'ease-in-out' })
        .onfinish = () => hit.classList.remove('up');
    }
  });
  if (C?.friend) console.log(`%cStop inspecting your gift, ${C.friend}.`, 'font: 700 22px sans-serif');
}
