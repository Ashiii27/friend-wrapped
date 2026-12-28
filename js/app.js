// Checks config.js, then moves between scenes.
{
  const { C, $, still, fill, el, button, terminal, load, save, snd, fx, scenes } = Gift;
  const stage = $('stage'), iris = $('iris'), root = document.documentElement;
  let order = [], current = new AbortController(), first = true, busy = false, turns = 0;
  let touch = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointerdown', e => { touch = { x: e.clientX, y: e.clientY }; }, { capture: true });

  // The address is #scene, or #scene/gift when the gift came inside the link.
  const asked = () => location.hash.slice(1).split('/')[0];
  const open = () => !order.includes('quiz') || load('open') === 'yes';
  const tab = () => fill(C.tabTitle ?? 'For {friend}');

  Gift.show = name => {
    const i = order.indexOf(name);
    if (name !== 'party' && (i < 0 || (!open() && i > order.indexOf('quiz')))) name = order[0];
    current.abort();
    current = new AbortController();
    fx.clear();
    stage.replaceChildren();
    stage.className = root.dataset.scene = name;
    if (name !== 'decoy') document.title = tab();
    if (name === 'countdown') save('reached', name);
    scrollTo(0, 0);
    scenes[name](stage, current.signal);
    if (!first) stage.querySelector('h1')?.focus({ preventScroll: true });
    first = false;
  };
  const jump = name => {
    if (asked() === name) return Gift.show(name);
    const to = '#' + name + GiftLink.tail;
    GiftLink.preview ? location.replace(to) : (location.hash = to);
  };

  // A circle of colour grows from the last tap, then the next scene appears.
  const go = async (name, bare) => {
    if (bare || still) return jump(name);
    if (busy) return;
    busy = true;
    snd.whoosh();
    iris.className = 'wild' + turns++ % 5;
    iris.hidden = false;
    const at = `${touch.x}px ${touch.y}px`, ease = 'cubic-bezier(.6,0,.3,1)';
    await iris.animate([{ clipPath: `circle(0px at ${at})` }, { clipPath: `circle(150vmax at ${at})` }], { duration: 420, easing: ease }).finished;
    jump(name);
    await new Promise(done => setTimeout(done, 60));
    iris.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], { duration: 420, easing: ease }).finished.then(() => { iris.hidden = true; });
    busy = false;
  };
  Gift.step = (from, by, bare) => {
    let i = order.indexOf(from) + by;
    while (order[i] === 'quiz' && by && open()) i += Math.sign(by);
    // Every gift ends in fireworks, even with the last scenes left out.
    if (order[i] || by > 0) go(order[i] ?? 'party', bare);
  };
  Gift.replay = () => { save('open', ''); save('question', 0); go(order[0]); };
  Gift.moves = from => {
    const nav = el('nav'), i = order.indexOf(from);
    nav.append(button('Continue', () => Gift.step(from, 1)));
    if (i > 0) nav.append(button('Back', () => Gift.step(from, -1), 'quiet'));
    return nav;
  };

  // Say what is wrong in plain words instead of showing a blank page.
  const problems = [];
  if (GiftLink.problem) problems.push(GiftLink.problem);
  else if (!C) problems.push("config.js couldn't be read. The usual cause is a missing comma or quote mark near your last edit.");
  else {
    if (!C.friend) problems.push('Add your friend\'s name: friend: "Sam",');
    const has = { decoy: C.decoy, boot: true, quiz: C.quiz?.length, stats: C.stats?.length, renew: C.renew, memories: C.memories?.length, note: C.note?.length, call: C.call, countdown: C.countdownTo };
    const wanted = C.scenes ?? Object.keys(has);
    for (const s of wanted) if (!Object.hasOwn(scenes, s)) problems.push(`There is no scene called "${s}". Check the scenes list.`);
    order = wanted.filter(s => Object.hasOwn(scenes, s) && (!(s in has) || has[s]));
    if (!order.length) problems.push('The scenes list is empty.');
    if (order.includes('countdown') && isNaN(new Date(C.countdownTo))) problems.push('countdownTo should look like "2027-01-01T00:00".');
    C.quiz?.forEach((q, i) => { if (!Gift.accepts(q.answers)) problems.push(`Quiz question ${i + 1} needs at least one answer.`); });
    root.dataset.look = C.look ?? 'rosewood';
    $('demo').hidden = !C.demo;
  }
  iris.hidden = true;
  if (problems.length) {
    root.dataset.scene = 'problem';
    stage.append(terminal(el('p', { textContent: GiftLink.problem ? "This gift didn't open" : 'Fix this in config.js:' }), ...problems.map(p => el('p', { className: 'dim', textContent: p }))));
  } else {
    addEventListener('hashchange', () => {
      const code = location.hash.split('/')[1];
      if (code && '/' + code !== GiftLink.tail) return location.reload();
      Gift.show(asked());
    });
    // Previews can start at any scene, even one that comes after the quiz.
    if (GiftLink.preview && asked()) save('open', 'yes');
    document.addEventListener('visibilitychange', () => {
      if (C.tabAway && stage.className !== 'decoy') document.title = document.hidden ? fill(C.tabAway) : tab();
    });
    // Someone who already saw everything comes back to the countdown.
    Gift.show(asked() || (load('reached') && order.includes('countdown') ? 'countdown' : order[0]));
  }
}
