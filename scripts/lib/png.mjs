import { deflateSync } from 'node:zlib';

// ── Minimal PNG encoder (8-bit RGBA, one IDAT, filter byte 0/scanline) ─────
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

const chunk = (type, payload) => {
  const out = Buffer.alloc(payload.length + 12);
  out.writeUInt32BE(payload.length, 0);
  out.write(type, 4, 'ascii');
  payload.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + payload.length)), 8 + payload.length);
  return out;
};

export function encodePng(rgba, width, height) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter method
  ihdr[12] = 0; // no interlace
  // Filtered stream: each scanline prefixed with a filter byte. Try None (0),
  // Sub (1, delta vs the pixel to the left) and Up (2, delta vs the row
  // above) uniformly and keep whichever deflates smallest.
  const stride = width * 4;
  const bpp = 4;
  const filtered = (type) => {
    const raw = Buffer.alloc((stride + 1) * height);
    for (let y = 0; y < height; y += 1) {
      const rowAt = y * (stride + 1);
      raw[rowAt] = type;
      for (let i = 0; i < stride; i += 1) {
        const v = rgba[y * stride + i];
        let pred = 0;
        if (type === 1) pred = i >= bpp ? rgba[y * stride + i - bpp] : 0;
        else if (type === 2) pred = y > 0 ? rgba[(y - 1) * stride + i] : 0;
        raw[rowAt + 1 + i] = (v - pred) & 0xff;
      }
    }
    return deflateSync(raw, { level: 9 });
  };
  let idat = filtered(0);
  for (const type of [1, 2]) {
    const candidate = filtered(type);
    if (candidate.length < idat.length) idat = candidate;
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
