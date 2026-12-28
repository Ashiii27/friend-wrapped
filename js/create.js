// The form in create.html. It asks for everything the gift can say, keeps a
// draft in this browser, and turns it into a link or a website to download.
{
  const $ = id => document.getElementById(id);
  const copy = v => structuredClone(v), isList = Array.isArray;
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in n ? (n[k] = v) : n.setAttribute(k, v);
    n.append(...kids.filter(k => k != null));
    return n;
  };
  const text = (tag, s, className = '') => el(tag, { textContent: s, className });
  const button = (label, onclick, className = '', more = {}) => el('button', { type: 'button', textContent: label, onclick, className, ...more });
  const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

  // ---------- the draft ----------
  const blank = {
    quiz: () => ({ question: '', answers: '', hint: '' }),
    stats: () => ({ value: '', label: '', twist: '', rain: '' }),
    memories: () => ({ date: '', title: '', text: '', photo: '', alt: '' }),
  };
  const midnight = year => `${year + 1}-01-01T00:00`;
  const fresh = () => {
    const d = GiftLink.full({}, STARTER), now = new Date();
    // In January and February, people still mean the year that just ended.
    d.year = now.getFullYear() - (now.getMonth() < 2 ? 1 : 0);
    d.countdownTo = midnight(d.year);
    for (const k in blank) d[k] = [blank[k]()];
    return d;
  };
  const KEY = 'gift-maker';
  let data = fresh(), at = 0, timer;
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old) { data = { ...data, ...GiftLink.full(old.data, { ...STARTER, ...fresh() }) }; at = old.at || 0; }
  } catch {}
  const store = () => {
    clearTimeout(timer);
    timer = 0;
    try { localStorage.setItem(KEY, JSON.stringify({ data, at })); $('saved').textContent = 'Saved in this browser'; }
    catch { $('saved').textContent = "This browser won't save drafts, so finish in one go"; }
  };
  const changed = () => { clearTimeout(timer); timer = setTimeout(store, 300); };
  addEventListener('pagehide', () => timer && store());

  // Photos and the recording are too big for the draft, so they get their own store.
  const files = new Map();
  const shelf = new Promise((ok, no) => {
    const r = indexedDB.open(KEY, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => ok(r.result);
    r.onerror = no;
  }).catch(() => null);
  const onShelf = async (mode, act) => {
    const db = await shelf;
    return db && new Promise(ok => { const r = act(db.transaction('files', mode).objectStore('files')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(); });
  };
  const keep = async (name, blob) => { files.set(name, { blob, url: URL.createObjectURL(blob) }); await onShelf('readwrite', s => s.put(blob, name)); };
  const recall = async () => {
    const wanted = new Set([data.call.voice, ...data.memories.map(m => m.photo)].filter(Boolean));
    for (const name of await onShelf('readonly', s => s.getAllKeys()) ?? []) {
      if (!wanted.has(name)) { await onShelf('readwrite', s => s.delete(name)); continue; }
      const blob = await onShelf('readonly', s => s.get(name));
      if (blob) files.set(name, { blob, url: URL.createObjectURL(blob) });
    }
    if (!files.has(data.call.voice)) data.call.voice = '';
    for (const m of data.memories) if (!files.has(m.photo)) m.photo = '';
  };
  const newName = end => Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + '.' + end;

  let hide;
  const toast = (msg, label, act) => {
    clearTimeout(hide);
    $('toast').replaceChildren(text('span', msg), ...(label ? [button(label, () => { $('toast').replaceChildren(); act(); }, 'quiet')] : []));
    hide = setTimeout(() => $('toast').replaceChildren(), 7000);
  };

  // ---------- from the form to the gift ----------
  // Empty boxes fall back to the original joke, so nothing ends up blank.
  const tidy = (v, base) => {
    if (typeof v === 'string') return v.trim() || (typeof base === 'string' ? base : '');
    if (isList(v)) {
      const rows = v.map(x => isList(x) ? x.map(s => s.trim()) : tidy(x)).filter(x => isList(x) ? x.some(Boolean) : typeof x === 'object' ? x.text !== '' : x !== '');
      return rows.length || !base ? rows : copy(base);
    }
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x, base?.[k])]));
    return v;
  };
  const used = row => Object.entries(row).some(([k, v]) => k !== 'alt' && String(v).trim());
  const answersOf = s => s.split(',').map(a => a.trim()).filter(a => GiftLink.plain(a));
  const some = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined));
  const clean = row => some(Object.fromEntries(Object.entries(row).map(([k, v]) => [k, String(v).trim()])));
  const numberOf = s => { const n = /^\d+$|^\d{1,3}(,\d{2,3})+$/.test(s) ? Number(s.replaceAll(',', '')) : NaN; return Number.isSafeInteger(n) ? n : s; };
  const struck = p => p.split('~~').filter((_, i) => i % 2 === 0).join('').trim();

  const build = nameFile => {
    const { quiz, stats, memories, ...rest } = data, g = tidy(copy(rest), STARTER);
    g.quiz = quiz.filter(used).map(q => ({ ...clean(q), answers: answersOf(q.answers) }));
    g.stats = stats.filter(used).map(clean).map(s => ({ ...s, value: numberOf(s.value ?? '') }));
    g.memories = memories.filter(used).map((m, i) => {
      const row = clean(m);
      if (row.photo) row.photo = nameFile(row.photo, String(i + 1)); else delete row.alt;
      return some(row);
    });
    g.loading = g.loading.map(l => ({ ...l, to: Math.min(Math.max(Math.round(Number(l.to)) || 0, 0), 100) }));
    if (g.call.voice) g.call.voice = nameFile(g.call.voice, 'call');
    return Object.fromEntries(Object.keys(STARTER).map(k => [k, g[k]]));
  };
  const has = { quiz: g => g.quiz.length, stats: g => g.stats.length, memories: g => g.memories.length, note: g => g.note.length };
  const shown = (g, scene) => g.scenes.includes(scene) && (!has[scene] || has[scene](g) > 0);

  const problems = () => {
    const out = [], say = (step, msg) => out.push({ step, msg }), on = s => data.scenes.includes(s);
    if (!data.friend.trim()) say('names', "Add your friend's name.");
    if (!data.me.trim()) say('names', 'Add your own name.');
    if (!(data.year >= 1900 && data.year <= 9000)) say('names', 'Write the year with four digits, like 2026.');
    if (!data.scenes.length) say('jokes', 'Turn on at least one scene.');
    if (on('quiz')) data.quiz.forEach((q, i) => {
      if (!used(q)) return;
      if (!q.question.trim()) say('quiz', `Question ${i + 1} has no question.`);
      if (!answersOf(q.answers).length) say('quiz', `Question ${i + 1} needs at least one answer.`);
    });
    if (on('stats')) data.stats.forEach((s, i) => {
      if (!used(s)) return;
      if (!s.value.trim()) say('numbers', `Number ${i + 1} is missing the number.`);
      if (!s.label.trim()) say('numbers', `Number ${i + 1} doesn't say what it counts.`);
    });
    if (on('note')) {
      const lines = data.note.filter(p => p.trim());
      if (!lines.some(struck)) say('note', "Write your note. It's the heart of the gift.");
      lines.forEach(p => { if (p.split('~~').length % 2 === 0) say('note', `This line has a ~~ without a partner: “${p.trim().slice(0, 40)}…”`); });
    }
    if (on('countdown') && isNaN(new Date(data.countdownTo || NaN))) say('midnight', 'Pick a date and time for the countdown.');
    return out;
  };

  // ---------- building blocks ----------
  // The gift keeps {friend} and {me} so names can change later, but the form
  // shows the real names. Words nobody touched stay as they were.
  const named = s => s.replace(/\{(friend|me|year|next)\}/g, (_, k) => ({ friend: data.friend.trim() || 'your friend', me: data.me.trim() || 'you', year: data.year, next: data.year + 1 })[k]);
  let ids = 0;
  const control = (o, key, label, opt = {}) => {
    const id = 'f' + ++ids, { eg = '', tall, help, type = 'text', read = v => v, write = v => v, className = '', props = {} } = opt;
    const input = el(tall ? 'textarea' : 'input', { id, placeholder: eg, ...(tall ? { rows: tall } : { type }), ...props });
    input.value = read(o[key]);
    input.oninput = () => { o[key] = write(input.value); changed(); opt.then?.(); };
    if (help) input.setAttribute('aria-describedby', id + 'h');
    return el('div', { className: 'field ' + className }, el('label', { htmlFor: id, textContent: label }), help && el('small', { id: id + 'h', textContent: help }), input);
  };
  const inside = path => { const keys = path.split('.'), last = keys.pop(); return [keys.reduce((o, k) => o[k], data), last, keys.reduce((o, k) => o[k], STARTER)[last]]; };
  // One line of text. An empty box shows, and uses, the original words.
  const line = (path, label, opt) => {
    const [o, k, base] = inside(path), was = o[k];
    return control(o, k, label, { eg: named(base), read: named, write: v => (v === named(was) ? was : v), ...opt });
  };
  // A list, written as one entry per line.
  const lines = (path, label, opt) => {
    const [o, k, base] = inside(path), was = [...o[k]];
    return control(o, k, label, { eg: named(base.join('\n')), tall: Math.max(base.length, 2), help: 'One per line.', read: v => named(v.join('\n')), write: v => v.split('\n').map(l => was.find(w => named(w) === l) ?? l), ...opt });
  };
  const rows = (list, make, draw, { one, add, max = 12, className = '' }) => {
    const box = el('div', { className: 'rows ' + className });
    const more = button(add, () => { list.push(make()); changed(); paint(list.length - 1); }, 'quiet');
    const move = (i, by) => { [list[i], list[i + by]] = [list[i + by], list[i]]; changed(); paint(i + by); };
    const paint = focus => {
      box.replaceChildren(...list.map((row, i) => {
        const n = draw(row, i, () => paint(i)), name = `${one} ${i + 1}`;
        n.append(el('div', { className: 'tools' },
          button('Up', () => move(i, -1), '', { ariaLabel: `Move ${name} up`, hidden: list.length < 2, disabled: i === 0 }),
          button('Down', () => move(i, 1), '', { ariaLabel: `Move ${name} down`, hidden: list.length < 2, disabled: i === list.length - 1 }),
          button('Remove', () => {
            const empty = isList(row) ? !row.some(s => s.trim()) : !used(row);
            list.splice(i, 1);
            if (!list.length) list.push(make());
            changed(); paint();
            if (!empty) toast('Removed.', 'Undo', () => { if (list.length === 1 && !(isList(list[0]) ? list[0].some(Boolean) : used(list[0]))) list.pop(); list.splice(i, 0, row); changed(); paint(i); });
          }, '', { ariaLabel: `Remove ${name}` })));
        return n;
      }));
      more.hidden = list.length >= max;
      if (focus != null) box.children[focus]?.querySelector('input:not([type=file]), textarea')?.focus();
    };
    paint();
    return el('div', { className: 'list' }, box, more);
  };
  const pairs = (path, label, [a, b]) => {
    const [o, k] = inside(path);
    const cell = (row, i, name) => { const was = row[i]; return control(row, i, name, { read: named, write: v => (v === named(was) ? was : v) }); };
    return el('fieldset', {}, text('legend', label), rows(o[k], () => ['', ''], row => el('div', { className: 'pair' }, cell(row, 0, a), cell(row, 1, b)), { one: 'line', add: 'Add a line', max: 14 }));
  };
  const more = (label, ...kids) => el('details', { className: 'sheet' }, text('summary', label), ...kids);
  const sheet = (...kids) => el('section', { className: 'sheet' }, ...kids);
  const keepers = 'If you empty a box, the original words come back.';

  // ---------- photos and the recording ----------
  const addPhoto = async (m, file) => {
    try {
      // Smaller pictures open faster, and redrawing them drops the hidden location.
      const pic = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1400 / Math.max(pic.width, pic.height));
      const c = el('canvas', { width: Math.round(pic.width * k), height: Math.round(pic.height * k) }), g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(pic, 0, 0, c.width, c.height);
      const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.86)), name = newName('jpg');
      await keep(name, blob);
      m.photo = name;
      changed();
    } catch { toast("This browser can't open that picture. Try a JPG or PNG."); }
  };
  const picker = (accept, label, pick) => {
    const input = el('input', { type: 'file', accept, className: 'unseen' });
    input.onchange = async () => { if (input.files[0]) await pick(input.files[0]); input.value = ''; };
    return el('label', { className: 'pick' }, input, text('span', label));
  };

  // ---------- the steps ----------
  const SCENES = {
    decoy: 'The boring note that shatters', boot: 'The loading screen and error popups', quiz: 'The quiz', stats: 'The year in numbers',
    renew: "The plan they can't cancel", memories: 'The pile of memories', note: 'Your note', call: 'Film credits and your phone call', countdown: 'The countdown',
  };
  const LOOKS = { rosewood: 'Rosewood', winter: 'Winter', daybreak: 'Daybreak' };
  const STEPS = [
    { id: 'names', name: 'Names', title: 'Make a gift for a friend', intro: 'Answer a few questions and get a funny website made just for them. Your answers stay in this browser until you send them.', draw: () => {
      const before = { year: data.year };
      return [
        el('div', { className: 'blanks' }, control(data, 'friend', 'This one is for', { eg: 'Sam', props: { autocomplete: 'off', maxLength: 40 } }), control(data, 'me', 'and it’s from', { eg: 'Alex', props: { autocomplete: 'off', maxLength: 40 } })),
        el('fieldset', { className: 'looks' }, text('legend', 'Pick a sky'), ...Object.entries(LOOKS).map(([k, name]) => {
          const input = el('input', { type: 'radio', name: 'look', value: k, checked: data.look === k, onchange: () => { data.look = k; document.documentElement.dataset.look = k; changed(); } });
          return el('label', {}, input, el('span', { className: 'mini', 'data-look': k }, el('i')), text('span', name));
        })),
        sheet(control(data, 'year', 'Which year is it about?', { type: 'number', props: { min: 1900, max: 9000, inputMode: 'numeric' }, write: Number, then: () => {
          if (data.countdownTo === midnight(before.year) && data.year > 1900) data.countdownTo = midnight(data.year);
          before.year = data.year;
        } })),
      ];
    } },
    { id: 'quiz', name: 'Quiz', scene: 'quiz', title: 'What would only the two of you know?', intro: 'Two or three questions are plenty. After three wrong tries your friend can skip one, so nobody gets stuck.', draw: () => [
      rows(data.quiz, blank.quiz, (q, i) => el('section', { className: 'term' }, el('header', {}, el('i'), el('i'), el('i')), el('div', { className: 'body' },
        control(q, 'question', `Question ${i + 1}`, { eg: ['What do we always end up ordering?', 'Which trip did we plan for a year?', 'Who fell asleep in the cinema?'][i % 3] }),
        control(q, 'answers', 'Answers you’d accept', { eg: ['pizza, a pizza, margherita', 'the beach, beach', 'me, you'][i % 3], help: 'Separate them with commas. Capitals and punctuation don’t matter.' }),
        control(q, 'hint', 'Hint after a wrong answer (optional)', { eg: 'It’s round and it’s never on time.' }))), { one: 'question', add: 'Add a question', max: 8 }),
      more('Change the cheeky replies and the trick question', lines('wrongReplies', 'After a wrong answer'), line('trick.question', 'Trick question at the end'), line('trick.truth', 'The “right” button'), line('trick.lie', 'The button that runs away'), line('trick.giveUp', 'What it says when it gives up'), text('small', keepers)),
    ] },
    { id: 'numbers', name: 'Numbers', scene: 'stats', title: 'Your year in numbers', intro: 'Rough guesses are funnier than facts. Each one fills the whole screen.', draw: () => [
      rows(data.stats, blank.stats, (s, i) => el('section', { className: `tile wild${i % 5}` },
        control(s, 'value', 'Number', { eg: ['147', '62', '4316', '1'][i % 4], className: 'giant', props: { inputMode: 'text' } }),
        control(s, 'label', 'What it counts', { eg: ['times you said “I’m five minutes away”', 'pizzas we shared', 'memes you sent after midnight', 'trip that escaped the group chat'][i % 4] }),
        control(s, 'twist', 'Punchline, stamped on top (optional)', { eg: ['True: 3 times', '“Shared”', 'Funny ones: 11', 'Miracle'][i % 4], className: 'punch' }),
        control(s, 'rain', 'Emoji that rains down (optional)', { eg: ['⏰', '🍕', '💀', '🌴'][i % 4], className: 'short' })), { one: 'number', add: 'Add a number', max: 10, className: 'two' }),
      more('Change the title', line('statsTitle', 'Title before the first number'), text('small', keepers)),
    ] },
    { id: 'memories', name: 'Memories', scene: 'memories', title: 'What do you want to remember?', intro: 'Three to five is a good pile. Photos come along only if you download the website, because they don’t fit inside a link.', draw: () => [
      rows(data.memories, blank.memories, (m, i, again) => {
        const photo = files.get(m.photo);
        return el('section', { className: 'snap' },
          el('div', { className: `frame wild${i % 5}` }, photo ? el('img', { src: photo.url, alt: m.alt || m.title || 'Your photo' }) : null, picker('image/*', photo ? 'Change photo' : 'Add a photo (optional)', async f => { await addPhoto(m, f); again(); })),
          photo ? control(m, 'alt', 'Describe the photo for someone who can’t see it', { eg: 'The two of us, soaked, laughing' }) : null,
          photo ? button('Take the photo out', () => { const was = m.photo; m.photo = ''; changed(); again(); toast('Photo taken out.', 'Undo', () => { m.photo = was; changed(); again(); }); }, 'plain') : null,
          control(m, 'date', 'When', { eg: ['February', 'May', 'August', 'November'][i % 4] }),
          control(m, 'title', 'Title', { eg: ['Missed the last bus', 'Survived exam week', 'The trip, finally', 'That phone call'][i % 4] }),
          control(m, 'text', 'What happened', { tall: 3, eg: ['We walked home for two hours and it became the best conversation of the winter.', 'Four subjects and one shared set of notes.', 'A year of planning, forgotten sunscreen, zero regrets.', 'You picked up at 2 am and didn’t ask why.'][i % 4] }));
      }, { one: 'memory', add: 'Add a memory', className: 'two' }),
      more('Change the title', line('memoriesTitle', 'Title above the pile'), text('small', keepers)),
    ] },
    { id: 'note', name: 'Note', scene: 'note', title: 'Now the real note', intro: 'This is the part they’ll keep, so write it the way you talk.', draw: () => {
      const body = lines('note', 'Your note', { tall: 9, help: 'Press Enter for a new paragraph.', eg: 'Thank you for this year.\nFor the calls you picked up and the plans you kept.' }), area = body.querySelector('textarea');
      const strike = () => {
        const [a, b] = [area.selectionStart, area.selectionEnd], s = area.value.slice(a, b);
        if (!s.trim() || /\n|~~/.test(s)) { toast('First select a few words on one line of your note.'); return area.focus(); }
        const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0];
        area.setRangeText(`${lead}~~${s.trim()}~~${tail}`, a, b, 'end');
        area.dispatchEvent(new Event('input'));
        area.focus();
      };
      return [
        el('section', { className: 'paper' }, line('noteTitle', 'It starts with', { className: 'head' }), body, line('noteEnd', 'Signed', { className: 'sign' })),
        sheet(text('h2', 'Pretend you changed your mind'), text('p', 'Select some words in the note and press the button. The page types them, deletes them, and carries on: “You are ~~so annoying~~ one of my favourite people.”'), button('Type it, then delete it', strike, 'quiet', { onmousedown: e => e.preventDefault() })),
      ];
    } },
    { id: 'call', name: 'Call', scene: 'call', title: 'Then you call them', intro: 'Film credits roll, and a phone call from you interrupts them. Your real voice is the best surprise in here.', draw: () => {
      const spot = el('div', { className: 'voice' });
      const paint = () => {
        const v = files.get(data.call.voice);
        spot.replaceChildren(...(v ? [el('audio', { controls: true, src: v.url }), button('Take the recording out', () => { data.call.voice = ''; changed(); paint(); }, 'plain')] : []),
          picker('audio/*', v ? 'Change the recording' : 'Add a recording (optional)', async f => {
            const end = (f.name.match(/\.(\w{2,4})$/)?.[1] ?? f.type.split(/[/;]/)[1] ?? 'mp3').toLowerCase(), name = newName(end);
            await keep(name, f);
            data.call.voice = name;
            changed(); paint();
          }));
      };
      paint();
      return [
        el('section', { className: 'handset' }, text('h2', 'Your voice'), text('p', 'Record 15 to 30 seconds with your phone’s voice recorder, then add the file. It comes along only if you download the website.'), spot,
          lines('call.lines', 'Subtitles', { help: 'One per line. They show during the call, with or without a recording.' })),
        more('Change the credits and the call screen', pairs('call.credits', 'Film credits', ['Job', 'Name']), line('call.from', 'Under your name while it rings'), line('call.decline', 'When they press Decline'), text('small', keepers)),
      ];
    } },
    { id: 'midnight', name: 'Midnight', scene: 'countdown', title: 'What happens at midnight?', intro: 'A clock counts down, then fireworks spell out your words.', draw: () => {
      const late = text('p', '', 'say'), look = () => { late.textContent = new Date(data.countdownTo) < new Date() ? 'That moment has passed, so the fireworks will play straight away.' : ''; };
      look();
      return [
        sheet(control(data, 'countdownTo', 'Count down to', { type: 'datetime-local', help: 'In your friend’s own time zone. For a birthday, pick that day.', then: look }), late,
          lines('fireworks', 'Fireworks spell', { help: 'One per line. Short words look best.' }), line('finale', 'Big words under the fireworks'), line('finaleText', 'Small words under those')),
        more('Change the countdown jokes', line('countdownTitle', 'Title above the clock'), lines('areWeThereYet', 'When they press “Are we there yet?”'), text('small', keepers)),
      ];
    } },
    { id: 'jokes', name: 'Jokes', title: 'Every other joke', intro: 'These all work as they are. Change the ones that should sound more like the two of you.', draw: () => {
      const order = [...data.scenes, ...Object.keys(SCENES).filter(s => !data.scenes.includes(s))], on = new Set(data.scenes), list = el('ol', { className: 'order' });
      const save = () => { data.scenes = order.filter(s => on.has(s)); changed(); };
      const paint = () => list.replaceChildren(...order.map((s, i) => {
        const swap = by => { [order[i], order[i + by]] = [order[i + by], order[i]]; save(); paint(); };
        return el('li', {}, el('label', {}, el('input', { type: 'checkbox', checked: on.has(s), onchange: e => { e.target.checked ? on.add(s) : on.delete(s); save(); } }), text('span', SCENES[s])),
          button('Up', () => swap(-1), '', { ariaLabel: `Move ${SCENES[s]} up`, disabled: i === 0 }), button('Down', () => swap(1), '', { ariaLabel: `Move ${SCENES[s]} down`, disabled: i === order.length - 1 }));
      }));
      paint();
      return [
        text('p', keepers),
        more('The boring note', line('decoy.tab', 'Name on the browser tab'), lines('decoy.lines', 'The note'), line('decoy.button', 'The button'), line('decoy.wait', 'Just before it shatters')),
        more('The loading screen', lines('boot', 'Lines it types'), el('fieldset', {}, text('legend', 'Loading bar'), text('small', 'A smaller percentage makes the bar go backwards.'), rows(data.loading, () => ({ to: 100, text: '' }), l => el('div', { className: 'pair' }, control(l, 'to', 'Goes to %', { type: 'number', className: 'short', props: { min: 0, max: 100, inputMode: 'numeric' } }), control(l, 'text', 'Says', { read: named, write: (was => v => (v === named(was) ? was : v))(l.text) })), { one: 'stage', add: 'Add a stage', max: 10 })), lines('popups', 'Error popups')),
        more("The plan they can't cancel", line('renew.title', 'Title'), line('renew.text', 'Under the title'), lines('renew.perks', 'Benefits'), line('renew.yes', 'Renew button'), line('renew.no', 'Cancel button'), lines('renew.cancelReplies', 'Each time they try to cancel'), pairs('renew.receipt', 'Receipt', ['Item', 'Price']), line('renew.stamp', 'Stamp on the receipt')),
        more('Secrets on the roof', lines('rooftop.moon', 'When they tap the moon'), lines('rooftop.friend', 'When they tap themselves'), lines('rooftop.me', 'When they tap you'), lines('rooftop.cat', 'When they tap the cat')),
        more('The browser tab', line('tabTitle', 'Name on the tab'), line('tabAway', 'When they switch to another tab')),
        more('Turn scenes off or change their order', text('p', 'It always ends with the fireworks.'), list),
      ];
    } },
    { id: 'send', name: 'Send', title: () => problems().length ? 'Almost ready' : 'Ready to send', intro: '', draw: () => send() },
  ];

  // ---------- the last step ----------
  const go = id => show(STEPS.findIndex(s => s.id === id));
  const local = location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname);
  const slug = () => 'gift-for-' + (data.friend.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'a-friend');
  const send = () => {
    const wrong = problems();
    if (wrong.length) return [sheet(text('h2', 'Still missing'), el('ul', { className: 'fix' }, ...wrong.map(({ step, msg }) => el('li', {}, text('span', msg), button('Fix it', () => go(step), 'quiet', { ariaLabel: `Fix it: ${msg}` })))))];

    const gift = build(n => n), photos = gift.memories.filter(m => m.photo).length, extras = [photos && count(photos, 'photo'), gift.call.voice && 'your recording'].filter(Boolean).join(' and ');
    const amounts = { quiz: g => count(g.quiz.length, 'question'), stats: g => count(g.stats.length, 'number'), memories: g => count(g.memories.length, 'memory', 'memories') };
    const from = { quiz: 'quiz', stats: 'numbers', memories: 'memories', note: 'note', call: 'call', countdown: 'midnight' };
    const plan = el('ol', { className: 'plan-list' }, ...Object.keys(SCENES).sort((a, b) => (gift.scenes.indexOf(a) + 99) % 99 - (gift.scenes.indexOf(b) + 99) % 99).map(s => {
      const off = !gift.scenes.includes(s), empty = !off && !shown(gift, s);
      return el('li', { className: off || empty ? 'out' : '' }, text('span', SCENES[s]), text('small', off ? 'Turned off' : empty ? 'Left out: nothing added yet' : amounts[s]?.(gift) ?? ''), button('Edit', () => go(from[s] ?? 'jokes'), 'plain', { ariaLabel: `Edit: ${SCENES[s]}` }));
    }));

    const url = el('input', { readOnly: true, value: 'Making the link…', ariaLabel: 'Gift link', onfocus: () => url.select() });
    const about = text('small', ''), openIt = el('a', { textContent: 'Open it', target: '_blank', rel: 'noopener', className: 'plain' });
    GiftLink.encode(gift).then(code => {
      url.value = openIt.href = new URL('index.html#/' + code, location.href).href.replace('/index.html#', location.protocol === 'file:' ? '/index.html#' : '/#');
      about.textContent = `${url.value.length.toLocaleString()} characters long. That's normal: the whole gift is inside it.`;
    });
    const copyIt = button('Copy the link', async () => {
      try { await navigator.clipboard.writeText(url.value); toast('Copied. Paste it in a chat with your friend.'); }
      catch { url.focus(); url.select(); toast('Press Ctrl+C or Cmd+C to copy it.'); }
    });
    const shareIt = navigator.share && !local ? button('Share', () => navigator.share({ title: `For ${data.friend.trim()}`, url: url.value }).catch(() => {}), 'quiet') : null;
    const zipIt = button(`Download ${slug()}.zip`, async () => {
      zipIt.disabled = true;
      try { await download(); } catch (e) { console.error(e); toast("The download didn't work. Check your connection and try again."); }
      zipIt.disabled = false;
    });
    return [
      sheet(text('h2', `What ${data.friend.trim()} will see`), plan, button('Play it from the start', () => preview(), 'quiet')),
      sheet(text('h2', 'Send a link'), text('p', extras ? `The quickest way, but ${extras} won't come along. To include ${photos + !!gift.call.voice > 1 ? 'them' : 'it'}, download the website instead.` : 'The quickest way. There’s nothing to set up.'),
        local ? text('p', 'You opened this page on your own computer, so this link only works here. Use the page on the web to get one you can send.', 'warn') : null,
        url, about, el('nav', {}, copyIt, shareIt, openIt)),
      sheet(text('h2', 'Or download the website'), text('p', 'Everything comes along, photos and voice included. You put it online yourself and get a short address.'),
        el('ol', {}, text('li', 'Download the file and unzip it.'), text('li', 'Open index.html to check it.'), el('li', {}, 'Drag the folder onto ', el('a', { href: 'https://app.netlify.com/drop', target: '_blank', rel: 'noopener', textContent: 'Netlify Drop' }), ' and send your friend the address it gives you.')), zipIt),
      sheet(text('h2', 'Before you send it'), text('p', 'Anyone who has the link can read everything in it, even the quiz answers. Leave out passwords and anything you wouldn’t want passed around. Keep a copy of the link too, because nobody else has one.')),
    ];
  };

  const NOTES = {
    friend: '{friend}, {me}, {year} and {next} are replaced everywhere you write them.', look: 'Colours: "rosewood", "winter" or "daybreak"', scenes: 'The scenes, in order. Remove one to skip it.',
    quiz: "Capitals and punctuation don't matter in the answers.", stats: '"rain" falls from the sky and "twist" is the punchline. Both are optional.', memories: 'Pictures go in the photos folder.',
    note: 'Text between ~~ and ~~ is typed, then deleted.', call: 'The recording goes in the sounds folder.', countdownTo: "Your friend's local time: year-month-dayThour:minute",
  };
  const asConfig = g => '// Your gift. You can still change any words here with a text editor.\n// Keep text inside "quotes" and keep the comma at the end of each entry.\n\nwindow.CONFIG = {\n'
    + Object.entries(g).map(([k, v]) => (NOTES[k] ? `\n  // ${NOTES[k]}\n` : '') + `  ${k}: ${JSON.stringify(v, null, 2).replace(/\n/g, '\n  ')},\n`).join('') + '};\n';
  const howTo = `Your gift for ${'{friend}'}
${'='.repeat(30)}

1. Open index.html to check it. It works without the internet, but the fonts look best online.
2. Go to https://app.netlify.com/drop and drag this whole folder onto the page.
   A free account keeps it online.
3. Open the address you get on your phone and go through it once.
4. Send the address to your friend, or turn it into a QR code and print it on a card.

To change something later, edit config.js in any text editor, or go back to the
form in the same browser, and put the folder online again.

Anyone with the address can read everything in it, even the quiz answers.
`;
  const download = async () => {
    const own = [], folder = slug() + '/';
    const gift = build((name, short) => { const f = short + '.' + name.split('.').pop(); own.push([(short === 'call' ? 'sounds/' : 'photos/') + f, files.get(name).blob]); return f; });
    const mine = [['config.js', asConfig(gift)], ['HOW-TO-SHARE.txt', howTo.replace('{friend}', gift.friend)], ...own];
    let site = [], whole = true;
    try {
      site = await Promise.all(['index.html', 'style.css', 'LICENSE', ...['starter', 'link', 'kit', 'sky', 'scenes', 'app'].map(n => `js/${n}.js`)].map(async p => {
        const r = await fetch(p);
        if (!r.ok) throw new Error(`${p}: ${r.status}`);
        return [p, await r.blob()];
      }));
    } catch (e) {
      // A page opened by double-click isn't allowed to read its own folder.
      if (location.protocol !== 'file:') throw e;
      whole = false;
    }
    const a = el('a', { href: URL.createObjectURL(await makeZip([...site, ...mine].map(([p, b]) => [folder + p, b]))), download: slug() + '.zip' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast(whole ? 'Downloaded. Unzip it and open index.html.' : 'Downloaded your words and files. Copy them into a copy of the friend-wrapped folder.');
  };

  // ---------- preview ----------
  const preview = async scene => {
    const g = build(name => files.get(name)?.url ?? '');
    g.friend ||= 'Your friend';
    g.me ||= 'You';
    g.quiz = g.quiz.filter(q => q.question && q.answers.length);
    if (scene && !shown(g, scene)) return toast(g.scenes.includes(scene) ? 'Nothing to show yet. Write something first.' : 'This scene is turned off under Jokes.');
    window.giftPreview = g;
    $('screen').replaceChildren(el('iframe', { name: 'gift-preview', title: 'Preview of the gift', allow: 'autoplay', src: `index.html#${scene ?? ''}/${await GiftLink.encode(g)}` }));
    $('show').showModal();
  };
  $('close').onclick = () => $('show').close();
  $('show').onclose = () => $('screen').replaceChildren();

  // ---------- moving between steps ----------
  const show = (i, focus = true) => {
    at = Math.min(Math.max(i, 0), STEPS.length - 1);
    const step = STEPS[at], h = el('h1', { textContent: typeof step.title === 'function' ? step.title() : step.title, tabIndex: -1 });
    $('make').className = 'step-' + step.id;
    $('make').replaceChildren(h, ...(step.intro ? [text('p', step.intro, 'intro')] : []), ...step.draw().filter(Boolean));
    [...$('path').children].forEach((li, n) => { li.className = n <= at ? 'on' : ''; li.firstChild.ariaCurrent = n === at ? 'step' : null; });
    $('back').hidden = at === 0;
    $('next').hidden = at === STEPS.length - 1;
    $('see').hidden = step.id === 'send';
    $('cat').style.left = `${(at + 0.5) / STEPS.length * 100}%`;
    document.title = at ? `${step.name}: make a gift for a friend` : 'Make a gift for a friend';
    if (focus) { h.focus({ preventScroll: true }); scrollTo(0, 0); changed(); }
  };
  $('path').append(...STEPS.map((s, i) => el('li', {}, el('button', { type: 'button', onclick: () => show(i) }, text('span', s.name)))));
  $('back').onclick = () => show(at - 1);
  $('next').onclick = () => show(at + 1);
  $('see').onclick = () => preview(STEPS[at].scene);
  $('reset').onclick = () => {
    if (!confirm('Clear everything you wrote here, including photos? This can’t be undone.')) return;
    data = fresh();
    files.clear();
    onShelf('readwrite', s => s.clear());
    document.documentElement.dataset.look = data.look;
    show(0);
    store();
  };
  document.documentElement.dataset.look = data.look;
  recall().then(() => show(at, false));
}
