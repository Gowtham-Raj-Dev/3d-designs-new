/** Saves a blob as a download, and packs files into a plain (stored) ZIP in the browser. */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
const crc = (b: Uint8Array) => {
  let c = -1;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
  return ~c >>> 0;
};

type Bytes = Uint8Array<ArrayBuffer>;

export function zip(files: [name: string, data: Bytes][]): Blob {
  const out: Bytes[] = [], dir: Bytes[] = [], enc = new TextEncoder();
  let at = 0, dirSize = 0;
  const head = (sig: number, size: number, fill: (v: DataView) => void): Bytes => {
    const b = new Uint8Array(size), v = new DataView(b.buffer);
    v.setUint32(0, sig, true);
    fill(v);
    return b;
  };
  for (const [name, data] of files) {
    const n = enc.encode(name), sum = crc(data), here = at;
    const common = (v: DataView, o: number) => {
      v.setUint16(o, 20, true);
      v.setUint16(o + 2, 0x800, true);
      v.setUint16(o + 8, 0x21, true);
      v.setUint32(o + 10, sum, true);
      v.setUint32(o + 14, data.length, true);
      v.setUint32(o + 18, data.length, true);
      v.setUint16(o + 22, n.length, true);
    };
    out.push(head(0x04034b50, 30, (v) => common(v, 4)), n, data);
    at += 30 + n.length + data.length;
    dir.push(head(0x02014b50, 46, (v) => { v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, here, true); }), n);
    dirSize += 46 + n.length;
  }
  const end = head(0x06054b50, 22, (v) => {
    v.setUint16(8, files.length, true);
    v.setUint16(10, files.length, true);
    v.setUint32(12, dirSize, true);
    v.setUint32(16, at, true);
  });
  return new Blob([...out, ...dir, end], { type: "application/zip" });
}

export function save(blob: Blob, name: string) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
