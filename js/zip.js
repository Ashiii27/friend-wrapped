// Packs files into a .zip in the browser. Nothing is compressed: photos and
// recordings already are, and the rest is tiny.
window.makeZip = async files => {
  const parts = [], index = [], text = new TextEncoder(), now = new Date();
  const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1;
  const date = (now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate();
  let at = 0;
  for (const [path, content] of files) {
    const name = text.encode(path), body = new Uint8Array(await new Blob([content]).arrayBuffer());
    // Version, UTF-8 names, no compression, time, date, checksum, sizes, name length.
    const about = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, date], [4, GiftLink.crc(body)], [4, body.length], [4, body.length], [2, name.length], [2, 0]];
    parts.push(pack([[4, 0x04034b50], ...about]), name, body);
    index.push(pack([[4, 0x02014b50], [2, 20], ...about, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), name);
    at += 30 + name.length + body.length;
  }
  const size = index.reduce((n, b) => n + b.length, 0);
  const end = pack([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]]);
  return new Blob([...parts, ...index, end], { type: 'application/zip' });

  function pack(fields) {
    const out = new Uint8Array(fields.reduce((n, [bytes]) => n + bytes, 0)), view = new DataView(out.buffer);
    let i = 0;
    for (const [bytes, value] of fields) { bytes === 2 ? view.setUint16(i, value, true) : view.setUint32(i, value, true); i += bytes; }
    return out;
  }
};
