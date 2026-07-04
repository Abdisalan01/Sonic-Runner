import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'graphics');
fs.mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : c >>> 1;
    }
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function writePng(filePath, width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  fs.writeFileSync(filePath, png);
}

function createImage(width, height, paint) {
  const rgba = Buffer.alloc(width * height * 4);
  const set = (x, y, r, g, b, a = 255) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 4;
    rgba[i] = r;
    rgba[i + 1] = g;
    rgba[i + 2] = b;
    rgba[i + 3] = a;
  };
  const fillRect = (x, y, w, h, r, g, b, a = 255) => {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) set(px, py, r, g, b, a);
    }
  };
  paint({ set, fillRect, width, height, rgba });
  return rgba;
}

function generateChemicalBg() {
  const width = 1920;
  const height = 1080;
  const rgba = createImage(width, height, ({ set, fillRect }) => {
    for (let y = 0; y < height; y++) {
      const t = y / height;
      const r = Math.floor(8 + t * 20);
      const g = Math.floor(10 + t * 18);
      const b = Math.floor(28 + t * 40);
      for (let x = 0; x < width; x++) set(x, y, r, g, b);
    }

    // Distant city glow
    for (let i = 0; i < 40; i++) {
      const bx = (i * 97) % width;
      const bw = 40 + (i % 5) * 18;
      const bh = 180 + (i % 7) * 70;
      const by = height - 220 - bh;
      fillRect(bx, by, bw, bh, 18, 14, 28);

      for (let wy = by + 12; wy < by + bh - 10; wy += 16) {
        for (let wx = bx + 6; wx < bx + bw - 6; wx += 12) {
          const lit = (wx * wy + i) % 5 !== 0;
          if (!lit) continue;
          const warm = (wx + wy) % 3 === 0;
          fillRect(
            wx,
            wy,
            6,
            8,
            warm ? 255 : 255,
            warm ? 90 : 140,
            warm ? 40 : 60,
          );
        }
      }
    }

    // Mid buildings
    const buildings = [
      [80, 420, 160, 440],
      [280, 360, 140, 500],
      [480, 300, 200, 560],
      [720, 380, 150, 480],
      [920, 280, 180, 580],
      [1140, 340, 170, 520],
      [1360, 260, 210, 600],
      [1600, 320, 190, 540],
      [1820, 400, 120, 460],
    ];

    for (const [bx, by, bw, bh] of buildings) {
      fillRect(bx, by, bw, bh, 24, 20, 36);
      fillRect(bx, by, bw, 8, 40, 30, 50);

      for (let wy = by + 20; wy < by + bh - 20; wy += 22) {
        for (let wx = bx + 12; wx < bx + bw - 12; wx += 18) {
          const tone = (wx + wy) % 4;
          if (tone === 0) fillRect(wx, wy, 10, 12, 255, 70, 30);
          else if (tone === 1) fillRect(wx, wy, 10, 12, 255, 140, 40);
          else if (tone === 2) fillRect(wx, wy, 10, 12, 255, 200, 80);
        }
      }

      // Antenna / pipes
      fillRect(bx + bw / 2 - 3, by - 40, 6, 40, 60, 60, 70);
      fillRect(bx + 20, by + 40, 14, bh - 40, 50, 55, 65);
    }

    // Ground haze
    fillRect(0, height - 180, width, 180, 12, 16, 28, 180);
  });

  writePng(path.join(outDir, 'chemical-bg.png'), width, height, rgba);
}

function generatePlatform() {
  const width = 1280;
  const height = 160;
  const rgba = createImage(width, height, ({ set, fillRect }) => {
    // Metal body
    for (let y = 0; y < height; y++) {
      const shade = 90 + Math.floor((y / height) * 40);
      for (let x = 0; x < width; x++) {
        const rivet = x % 48 < 2 && y % 28 < 2 ? 30 : 0;
        set(x, y, shade - rivet, shade - rivet + 4, shade + 8 - rivet);
      }
    }

    // Top walkway
    fillRect(0, 0, width, 18, 150, 155, 165);
    fillRect(0, 18, width, 4, 70, 75, 85);

    // Hazard stripe edge
    for (let x = 0; x < width; x += 28) {
      fillRect(x, 24, 14, 14, 255, 210, 0);
      fillRect(x + 14, 24, 14, 14, 20, 20, 20);
    }

    // Pipes
    for (let i = 0; i < 8; i++) {
      const px = 80 + i * 150;
      fillRect(px, 50, 36, height - 50, 110, 115, 125);
      fillRect(px + 4, 50, 8, height - 50, 140, 145, 155);
      fillRect(px - 8, 70, 52, 16, 90, 95, 105);
      fillRect(px - 8, 120, 52, 16, 90, 95, 105);
    }

    // Bottom shadow
    fillRect(0, height - 10, width, 10, 40, 45, 55);
  });

  writePng(path.join(outDir, 'platform.png'), width, height, rgba);
}

function drawSonicFrame(set, ox, oy, size, pose, frame) {
  const s = (x, y, r, g, b, a = 255) => set(ox + x, oy + y, r, g, b, a);
  const rect = (x, y, w, h, r, g, b, a = 255) => {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) s(px, py, r, g, b, a);
    }
  };

  const blue = [30, 120, 255];
  const dark = [10, 60, 180];
  const belly = [255, 220, 120];
  const skin = [255, 200, 150];
  const shoe = [220, 30, 40];
  const white = [245, 245, 245];

  let bob = 0;
  let legL = 0;
  let legR = 0;
  let armL = 0;
  let armR = 0;
  let stretchY = 0;
  let squashX = 0;

  if (pose === 'idle') {
    bob = frame % 2 === 0 ? 0 : 1;
  } else if (pose === 'run') {
    const t = frame / 8;
    legL = Math.sin(t * Math.PI * 2) * 4;
    legR = Math.sin(t * Math.PI * 2 + Math.PI) * 4;
    armL = -legL;
    armR = -legR;
    bob = Math.abs(Math.sin(t * Math.PI * 4)) * 1;
  } else if (pose === 'jump') {
    legL = -3;
    legR = 3;
    armL = -4;
    armR = 4;
    stretchY = -2;
  } else if (pose === 'fall') {
    legL = 2;
    legR = -2;
    armL = 3;
    armR = -3;
    stretchY = 1;
  } else if (pose === 'land') {
    squashX = frame === 0 ? 2 : frame === 1 ? 1 : 0;
    stretchY = frame === 0 ? 3 : frame === 1 ? 2 : 1;
    bob = frame === 0 ? 3 : 1;
  }

  const cx = Math.floor(size / 2) + squashX;
  const cy = Math.floor(size / 2) + 4 + bob + stretchY;

  // Quills
  rect(cx - 10, cy - 16, 4, 8, ...dark);
  rect(cx - 14, cy - 12, 5, 6, ...dark);
  rect(cx - 8, cy - 20, 4, 8, ...dark);
  rect(cx - 4, cy - 18, 4, 6, ...dark);

  // Legs + shoes
  rect(cx - 6, cy + 8, 4, 8 + legL, ...blue);
  rect(cx + 2, cy + 8, 4, 8 + legR, ...blue);
  rect(cx - 7, cy + 14 + legL, 7, 4, ...shoe);
  rect(cx + 1, cy + 14 + legR, 7, 4, ...shoe);
  rect(cx - 6, cy + 14 + legL, 3, 2, ...white);
  rect(cx + 2, cy + 14 + legR, 3, 2, ...white);

  // Body
  rect(cx - 8, cy - 6, 16, 14, ...blue);
  rect(cx - 5, cy - 1, 10, 8, ...belly);

  // Head
  rect(cx - 8, cy - 16, 16, 12, ...blue);
  rect(cx + 1, cy - 12, 8, 6, ...skin);

  // Eyes
  rect(cx + 1, cy - 16, 5, 6, ...white);
  rect(cx - 3, cy - 16, 4, 6, ...white);
  rect(cx + 3, cy - 15, 2, 3, 20, 20, 20);
  rect(cx - 1, cy - 15, 2, 3, 20, 20, 20);

  // Arms
  rect(cx - 11, cy - 2 + armL, 4, 7, ...skin);
  rect(cx + 7, cy - 2 + armR, 4, 7, ...skin);

  // Ears / top quill
  rect(cx - 6, cy - 20, 3, 4, ...blue);
  rect(cx + 2, cy - 20, 3, 4, ...blue);
}

function generateSonicSheet() {
  const frame = 48;
  const cols = 8;
  const rows = 2;
  const width = frame * cols;
  const height = frame * rows;

  const frames = [
    ...Array.from({ length: 4 }, (_, i) => ['idle', i]),
    ...Array.from({ length: 8 }, (_, i) => ['run', i]),
    ['jump', 0],
    ['fall', 0],
    ['land', 0],
    ['land', 1],
  ];

  // 4 idle + 8 run + jump + fall + 2 land = 16 frames
  const rgba = createImage(width, height, ({ set }) => {
    frames.forEach(([pose, f], index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      drawSonicFrame(set, col * frame, row * frame, frame, pose, f);
    });
  });

  writePng(path.join(outDir, 'sonic.png'), width, height, rgba);
}

function generateRing() {
  const frame = 32;
  const cols = 8;
  const width = frame * cols;
  const height = frame;
  const rgba = createImage(width, height, ({ set, fillRect }) => {
    for (let i = 0; i < cols; i++) {
      const ox = i * frame;
      const t = i / cols;
      const rx = 10 + Math.abs(Math.cos(t * Math.PI)) * 4;
      const cx = ox + 16;
      const cy = 16;
      for (let y = -12; y <= 12; y++) {
        for (let x = -rx; x <= rx; x++) {
          const d = (x * x) / (rx * rx) + (y * y) / 144;
          if (d < 1 && d > 0.45) {
            set(cx + x, cy + y, 255, 220, 40);
          }
        }
      }
      fillRect(cx - 2, cy - 4, 4, 8, 255, 240, 120);
    }
  });
  writePng(path.join(outDir, 'ring.png'), width, height, rgba);
}

generateChemicalBg();
generatePlatform();
generateSonicSheet();
generateRing();
console.log('Generated graphics in public/graphics');
