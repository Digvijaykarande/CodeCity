import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

export const rand = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

// Tileable value noise
function noise(u, v, cells) {
  const x = u * cells, y = v * cells, i = Math.floor(x), j = Math.floor(y);
  const s = (t) => t * t * (3 - 2 * t), fx = s(x - i), fy = s(y - j);
  const at = (a, b) => rand(a % cells, b % cells);
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(mix(at(i, j), at(i + 1, j), fx), mix(at(i, j + 1), at(i + 1, j + 1), fx), fy);
}
const fbm = (u, v) => noise(u, v, 4) * 0.6 + noise(u, v, 16) * 0.3 + noise(u, v, 64) * 0.1;

function texture(draw, color = false, size = 128) {
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  draw(canvas.getContext("2d"), size);
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  if (color) t.colorSpace = SRGBColorSpace;
  return t;
}

const pixels = (fn) => (ctx, size) => {
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) image.data.set(fn(x / size, y / size), (y * size + x) * 4);
  ctx.putImageData(image, 0, 0);
};
const grey = (g, a = 255) => [g, g, g, a];
const windows = (ctx, paint) => {
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) { ctx.fillStyle = paint(i, j); ctx.fillRect(i * 32 + 8, j * 32 + 7, 16, 19); }
};

let cache;
export function textures() {
  return (cache ??= {
    facade: texture((ctx, s) => { pixels((u, v) => grey(200 + fbm(u, v) * 55))(ctx, s); windows(ctx, () => "#46566e"); }, true),
    lights: texture((ctx) => { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 128, 128); windows(ctx, (i, j) => (rand(i, j) > 0.55 ? "#ffd89a" : "#000")); }, true),
    rough: texture((ctx, s) => { pixels((u, v) => grey(150 + fbm(u, v) * 105))(ctx, s); windows(ctx, () => "#333"); }),
    ground: texture(pixels((u, v) => grey(120 + fbm(u, v) * 135)), true),
    ripples: texture(pixels((u, v) => [128 + (fbm(u + 0.01, v) - fbm(u - 0.01, v)) * 600, 128 + (fbm(u, v + 0.01) - fbm(u, v - 0.01)) * 600, 255, 255])),
    mist: texture(pixels((u, v) => [255, 255, 255, Math.max(0, fbm(u, v) - 0.4) * 400])),
    tree: texture((ctx) => {
      ctx.fillStyle = "#6b4a2f"; ctx.fillRect(60, 80, 8, 48);
      for (let i = 0; i < 260; i++) {
        const a = rand(i, 1) * 6.28, r = Math.sqrt(rand(i, 2)) * 44;
        ctx.fillStyle = `hsl(${95 + rand(i, 3) * 45} 55% ${28 + rand(i, 4) * 28}%)`;
        ctx.beginPath(); ctx.ellipse(64 + Math.cos(a) * r, 52 + Math.sin(a) * r, 7, 4, a, 0, 6.28); ctx.fill();
      }
    }, true),
  });
}
