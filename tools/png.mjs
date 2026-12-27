// Small PNG reader and writer: indexed, grey and RGB(A) in; RGBA out.
import fs from 'node:fs'; import zlib from 'node:zlib';
export function readPng(file) {
  const b = Buffer.isBuffer(file) ? file : fs.readFileSync(file); let p = 8, w, h, bd, ct, pal = null, trns = null; const id = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += 12 + n;
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bd = d[8]; ct = d[9]; if (d[12]) throw Error('interlaced ' + file); } else if (t === 'PLTE') pal = Array.from({ length: n / 3 }, (_, i) => [d[i * 3], d[i * 3 + 1], d[i * 3 + 2]]); else if (t === 'tRNS') trns = [...d]; else if (t === 'IDAT') id.push(d); }
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct], bpp = Math.max(1, ch * bd >> 3), row = Math.ceil(w * ch * bd / 8), raw = zlib.inflateSync(Buffer.concat(id)), out = new Uint8Array(row * h);
  for (let y = 0, q = 0; y < h; y++) { const f = raw[q++]; for (let x = 0; x < row; x++) { const a = x >= bpp ? out[y * row + x - bpp] : 0, u = y ? out[(y - 1) * row + x] : 0, c = x >= bpp && y ? out[(y - 1) * row + x - bpp] : 0; let v = raw[q++];
    if (f === 1) v += a; else if (f === 2) v += u; else if (f === 3) v += (a + u) >> 1; else if (f === 4) { const e = a + u - c, pa = Math.abs(e - a), pb = Math.abs(e - u), pc = Math.abs(e - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? u : c; } out[y * row + x] = v; } }
  const px = new Uint8Array(w * h); let rgba = null;
  if (ch === 1 && bd <= 8) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = x * bd, v = out[y * row + (i >> 3)]; px[y * w + x] = bd === 8 ? v : v >> (8 - bd - (i & 7)) & (1 << bd) - 1; } else rgba = { ch, data: out };
  return { w, h, px, pal, trns, bd, ct, rgba };
}
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0; };
export function writePng(file, w, h, u32) { // u32: 0xAABBGGRR per pixel, as in canvas image data
  const raw = Buffer.alloc((w * 4 + 1) * h), src = Buffer.from(u32.buffer, u32.byteOffset, w * h * 4); for (let y = 0; y < h; y++) src.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const chunk = (t, d) => { const o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length); o.write(t, 4, 'latin1'); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + d.length)), 8 + d.length); return o; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
export const rgb = c => (0xff000000 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
export const readPal = f => fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).slice(3).map(l => l.trim().split(/\s+/).map(Number));
