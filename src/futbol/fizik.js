// Futbol topu fizigi. SI birimleri; saha yerel eksenleri: x en, y yukari, z boy. Tarayici ve Node'da ayni calisir.
// Kaynaklar: suruklenme ve kaldirma katsayilari Goff & Carre yorunge olcumleri duzeyinde; ziplama ve yuvarlanma FIFA cim testleri araliginda.
export const S = { en: 29.09, boy: 49.31, kaleEn: 5, kaleY: 2.2, derin: .98, direk: .05, cx: 13.55, cz: 23.45, telY: 6, cezaEn: 14, cezaBoy: 7.5 };
export const TOP = { m: .43, r: .11, rho: 1.2, g: 9.81, e: .66, mu: .55, yuv: .72 };
const A = Math.PI * TOP.r ** 2, I = 2 / 3 * TOP.m * TOP.r ** 2, K = .5 * TOP.rho * A / TOP.m;
// Suruklenme krizi: yavas topta ~0,5; hizli topta ~0,2
export const cd = v => .2 + .3 / (1 + Math.exp((v - 11) / 2));
export const cl = sp => sp <= 0 ? 0 : 1.15 * sp / (2.2 * sp + .98);
export const yeniTop = (x = 0, z = 0) => ({ x, y: TOP.r, z, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 });
// Yuzeye temas: normal n, sekme e, surtunme mu. Donen kabuk olarak kayma/tutunma cozulur. Vurus siddetini dondurur.
export function temas(b, nx, ny, nz, e, mu, uy = 0, ux = 0, uz = 0) {
  const vx = b.vx - ux, vy = b.vy - uy, vz = b.vz - uz, vn = vx * nx + vy * ny + vz * nz; if (vn >= 0) return 0; const r = TOP.r, J = -(1 + e) * vn;
  // temas noktasinin hizi: v + w x (-r n)
  const kx = vx - vn * nx - r * (b.wy * nz - b.wz * ny), ky = vy - vn * ny - r * (b.wz * nx - b.wx * nz), kz = vz - vn * nz - r * (b.wx * ny - b.wy * nx), k = Math.hypot(kx, ky, kz);
  b.vx += J * nx; b.vy += J * ny; b.vz += J * nz;
  if (k > 1e-6) { const q = Math.min(mu * J, k / (1 + TOP.m * r * r / I)), tx = -kx / k * q, ty = -ky / k * q, tz = -kz / k * q; b.vx += tx; b.vy += ty; b.vz += tz; const c = -TOP.m * r / I; b.wx += c * (ny * tz - nz * ty); b.wy += c * (nz * tx - nx * tz); b.wz += c * (nx * ty - ny * tx); }
  return -vn; }
const direkler = []; for (const s of [-1, 1]) { const z = s * S.cz; for (const q of [-1, 1]) direkler.push([q * (S.kaleEn / 2 + S.direk), 0, z, q * (S.kaleEn / 2 + S.direk), S.kaleY + S.direk, z]); direkler.push([-S.kaleEn / 2 - S.direk, S.kaleY + S.direk, z, S.kaleEn / 2 + S.direk, S.kaleY + S.direk, z]); }
// Bir adim. olay(tur, siddet) ses ve hakem icin; ag(b, s) kale agi varsa cagirilir
export function adim(b, dt, olay) {
  const v = Math.hypot(b.vx, b.vy, b.vz), w = Math.hypot(b.wx, b.wy, b.wz), r = TOP.r, ez = b.z, ey = b.y, ex = b.x;
  let ax = 0, ay = -TOP.g, az = 0; if (v > .05) { const f = K * cd(v) * v; ax -= f * b.vx; ay -= f * b.vy; az -= f * b.vz; if (w > .5) { const mx = b.wy * b.vz - b.wz * b.vy, my = b.wz * b.vx - b.wx * b.vz, mz = b.wx * b.vy - b.wy * b.vx, m = Math.hypot(mx, my, mz); if (m > 1e-6) { const l = K * cl(r * w / v) * v * v / m; ax += mx * l; ay += my * l; az += mz * l; } } }
  // Donmeyen hizli top: dikislerden kaynaklanan duzensiz yan kuvvetle titrer
  if (b.kn && v > 9 && w < 9) { b.kt = (b.kt || 0) + dt; const h = Math.hypot(b.vx, b.vz) || 1, q = b.kn * Math.sin(b.kt * 17 + b.kf) * Math.min(1, v / 20), d = b.kn * .45 * Math.sin(b.kt * 23 + b.kf * 2); ax += b.vz / h * q; az -= b.vx / h * q; ay += d; }
  const yerde = b.y <= r + .002 && Math.abs(b.vy) < .35; if (yerde) { ay = 0; b.vy = 0; b.y = r;
    // Kayma varsa surtunmeyle donmeye gecer, sonra yuvarlanma direnci
    const kx = b.vx + r * b.wz, kz = b.vz - r * b.wx, k = Math.hypot(kx, kz); if (k > .02) { const q = Math.min(TOP.mu * TOP.g * dt, k / 2.5), tx = -kx / k * q, tz = -kz / k * q; b.vx += tx; b.vz += tz; const c = TOP.m * r / I; b.wx -= c * tz; b.wz += c * tx; }
    const h = Math.hypot(b.vx, b.vz); if (h > 0) { const q = Math.max(0, h - TOP.yuv * dt) / h; b.vx *= q; b.vz *= q; b.wx *= q; b.wz *= q; } b.wy *= 1 - Math.min(1, 3 * dt); }
  b.vx += ax * dt; b.vy += ay * dt; b.vz += az * dt; const son = Math.exp(-dt * .18); b.wx *= son; b.wy *= son; b.wz *= son;
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  if (b.y < r) { b.y = r; const vy = -b.vy, e = TOP.e * Math.max(.72, 1 - vy * .012); const s = temas(b, 0, 1, 0, vy < .35 ? 0 : e, TOP.mu); if (s > .5) olay?.('zemin', s); }
  // Direkler
  for (const [x0, y0, z0, x1, y1, z1] of direkler) { if (Math.abs(b.z - z0) < .4) { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / L)), nx = b.x - x0 - dx * t, ny = b.y - y0 - dy * t, nz = b.z - z0, d = Math.hypot(nx, ny, nz), R = r + S.direk; if (d < R && d > 1e-6) { b.x += nx / d * (R - d); b.y += ny / d * (R - d); b.z += nz / d * (R - d); const s = temas(b, nx / d, ny / d, nz / d, .72, .25); if (s > .4) olay?.('direk', s); } } }
  // Kale agi: yumusak yuzey, topu yutar
  const s = Math.sign(b.z) || 1, ic = Math.abs(b.z) - S.cz, oic = Math.abs(ez) - S.cz, W = S.kaleEn / 2, Y = S.kaleY; b.agda = null;
  if (ic > 0 && ic < S.derin + .6 && Math.abs(b.x) < W + .6 && b.y < Y + .5) { const u = Math.max(0, Math.min(1, ic / S.derin)), tav = Y - Math.max(0, u - .35) / .65 * Y * .12, icerde = b.ic ?? (Math.abs(ex) < W && ey < Y && oic <= ic); b.ic = icerde; const yay = 700, son2 = 16, it = (d, nx, ny, nz) => { if (d <= 0) return; const vn = b.vx * nx + b.vy * ny + b.vz * nz; const a = yay * d - Math.min(0, vn) * son2 * 2; b.vx += nx * a * dt; b.vy += ny * a * dt; b.vz += nz * a * dt; const q = Math.max(0, 1 - 16 * dt); b.vx *= q; b.vz *= q; if (b.vy > 0) b.vy *= q; b.agda = [b.x, b.y, b.z, d]; if (d > .03 && -vn > 1) olay?.('ag', -vn); };
    if (icerde) { it(ic + r - S.derin, 0, 0, -s); it(b.x + r - W, -1, 0, 0); it(-b.x + r - W, 1, 0, 0); it(b.y + r - tav, 0, -1, 0); if (ic > S.derin + .06) { b.z = s * (S.cz + S.derin + .06); if (b.vz * s > 0) b.vz *= -.06; } }
    else { if (Math.abs(b.x) < W && b.y < tav + r && ey >= tav - .1) { b.y = tav + r; temas(b, 0, 1, 0, .15, .3); } else if (Math.abs(b.x) < W + r && Math.abs(ex) >= W) { const q = Math.sign(b.x); b.x = q * (W + r); temas(b, q, 0, 0, .15, .3); } else if (Math.abs(b.x) < W && ic < S.derin + r && oic >= S.derin) { b.z = s * (S.cz + S.derin + r); temas(b, 0, 0, s, .15, .3); } } } else if (ic < -.05 || ic > S.derin + .6) b.ic = undefined;
  // Tel kafes: esner, topu yavaslatir. 6 metreden yuksek top disari cikar.
  for (const [k, vk, sn] of [['x', 'vx', S.en / 2], ['z', 'vz', S.boy / 2]]) { const q = Math.sign(b[k]), d = Math.abs(b[k]) + r - sn; if (d > 0 && b.y < S.telY && d < 1 && !b.agda) { b[k] = q * (sn - r); const alt = b.y < .35, t = temas(b, k === 'x' ? -q : 0, 0, k === 'z' ? -q : 0, alt ? .5 : .36, .3); if (t > .5) olay?.(alt ? 'duvar' : 'tel', t); } }
  b.disari = Math.abs(b.x) > S.en / 2 + .2 || Math.abs(b.z) > S.boy / 2 + .2; }
export const ADIM = 1 / 240;
export function ilerlet(b, dt, olay) { b.kal = (b.kal || 0) + dt; while (b.kal >= ADIM) { adim(b, ADIM, olay); b.kal -= ADIM; } }
