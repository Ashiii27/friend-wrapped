// A whole gift can travel inside its own link: index.html#/<the gift, squeezed>.
// Browsers never send the part after # to a server, so nobody hosts or sees it.
window.GiftLink = (() => {
  const isGroup = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const kind = v => (Array.isArray(v) ? 'list' : typeof v);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // How the quiz compares answers: capitals, spaces and punctuation don't count.
  const plain = s => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

  // Keep only what differs from the starting words...
  const changes = (gift, base) => {
    const out = {};
    for (const k of Object.keys(base)) {
      if (!(k in gift) || same(gift[k], base[k])) continue;
      out[k] = isGroup(base[k]) ? changes(gift[k], base[k]) : gift[k];
    }
    return out;
  };
  // ...and put the two back together, ignoring anything we don't know.
  const full = (some, base) => {
    const out = {};
    for (const k of Object.keys(base)) {
      const ok = isGroup(some) && Object.hasOwn(some, k) && kind(some[k]) === kind(base[k]);
      out[k] = isGroup(base[k]) ? full(ok ? some[k] : {}, base[k]) : structuredClone(ok ? some[k] : base[k]);
    }
    return out;
  };

  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = bytes => { let c = ~0; for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  // The check at the end shows when a chat app has cut the link short.
  const check = s => crc(new TextEncoder().encode(s)).toString(36).padStart(7, '0');

  // Photos and recordings are files, so they can't fit in a link.
  const withoutFiles = gift => {
    const g = structuredClone(gift);
    g.memories?.forEach?.(m => { delete m.photo; delete m.alt; });
    if (g.call) g.call.voice = '';
    return g;
  };

  const encode = async gift => {
    const raw = new TextEncoder().encode(JSON.stringify(changes(withoutFiles(gift), window.STARTER)));
    const squeezed = window.CompressionStream ? await pipe(raw, new CompressionStream('deflate-raw')) : null;
    let s = '';
    for (const b of squeezed ?? raw) s += String.fromCharCode(b);
    s = (squeezed ? '1' : '0') + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return s + check(s);
  };
  const decode = async code => {
    const s = code.slice(0, -7);
    if (!/^[01]/.test(s) || check(s) !== code.slice(-7)) throw new Error('Part of the link is missing. Ask for it again, and open the whole link.');
    if (s[0] === '1' && !window.DecompressionStream) throw new Error('This browser is too old for it. Update the browser, or open the link on another device.');
    const bytes = Uint8Array.from(atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const raw = s[0] === '1' ? await pipe(bytes, new DecompressionStream('deflate-raw')) : bytes;
    return withoutFiles(full(JSON.parse(new TextDecoder().decode(raw)), window.STARTER));
  };

  // `tail` is added to every scene's address, so a refresh keeps the gift.
  return { plain, full, crc, encode, decode, tail: '', id: '', problem: '', preview: window.name === 'gift-preview' };
})();

// On the gift page itself: open the gift in the link, if there is one, then start.
if (document.currentScript.hasAttribute('data-start')) (async () => {
  const code = location.hash.split('/')[1];
  let handed;
  if (GiftLink.preview) try { handed = parent.giftPreview; } catch {}
  if (code) {
    GiftLink.tail = '/' + code;
    GiftLink.id = code.slice(-7);
    try { window.CONFIG = handed ?? await GiftLink.decode(code); }
    catch (e) { window.CONFIG = null; GiftLink.problem = e.message; }
  }
  for (const name of ['kit', 'sky', 'scenes', 'app']) {
    const s = document.createElement('script');
    s.src = `js/${name}.js`;
    s.async = false;
    document.body.append(s);
  }
})();
