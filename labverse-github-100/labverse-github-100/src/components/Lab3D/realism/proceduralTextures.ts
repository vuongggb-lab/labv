// src/components/Lab3D/realism/proceduralTextures.ts
// Texture thủ tục chạy 100% offline — tối ưu RAM & khởi tạo tức thì:
// - Mặt bàn đá Epoxy phenolic satin-matte (màu + roughness + bump vi hạt)
// - Gạch men sứ ốp tường, sàn gạch chống trượt phòng thí nghiệm
// - Vạch chia thể tích men trắng có viền tương phản cao chuẩn BORO 3.3
// - Nhãn dán cho 65 chai hóa chất IUPAC, bảng phân khu kệ, bảng tuần hoàn, bảng an toàn, màn hình cân điện tử
import * as THREE from 'three';

const cache = new Map<string, THREE.Texture>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  return [c, ctx];
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalize(tex: THREE.Texture, srgb: boolean, repeat?: [number, number]) {
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Mặt bàn đá Epoxy đen phòng thí nghiệm (satin-matte chuẩn vật lý, không chói gắt) */
export function getResinTextures(): {
  map: THREE.Texture;
  roughnessMap: THREE.Texture;
  bumpMap: THREE.Texture;
} {
  const key = 'resin_v2';
  if (cache.has(key)) {
    return {
      map: cache.get(key)!,
      roughnessMap: cache.get(key + '_r')!,
      bumpMap: cache.get(key + '_b')!,
    };
  }
  const size = 512;
  const rand = mulberry32(42);
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#191d24');
  g.addColorStop(0.5, '#1e232b');
  g.addColorStop(1, '#171b22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 8500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const l = 28 + rand() * 36;
    const alpha = 0.08 + rand() * 0.2;
    ctx.fillStyle = `rgba(${l},${l + 3},${l + 7},${alpha})`;
    ctx.fillRect(x, y, 1 + rand() * 1.4, 1 + rand() * 1.4);
  }
  for (let i = 0; i < 400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = `rgba(140,155,175,${0.05 + rand() * 0.09})`;
    ctx.fillRect(x, y, 1.2, 1.2);
  }

  const [rc, rctx] = makeCanvas(256, 256);
  rctx.fillStyle = '#b4b4b4';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 45; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 18 + rand() * 55;
    const rg = rctx.createRadialGradient(x, y, 0, x, y, r);
    const v = rand() > 0.5 ? 205 : 152;
    rg.addColorStop(0, `rgba(${v},${v},${v},0.28)`);
    rg.addColorStop(1, 'rgba(180,180,180,0)');
    rctx.fillStyle = rg;
    rctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const [bc, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = 105 + Math.floor(rand() * 46);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(x, y, 1.3, 1.3);
  }

  const map = finalize(new THREE.CanvasTexture(c), true, [5, 2.5]);
  const roughnessMap = finalize(new THREE.CanvasTexture(rc), false, [5, 2.5]);
  const bumpMap = finalize(new THREE.CanvasTexture(bc), false, [5, 2.5]);
  cache.set(key, map);
  cache.set(key + '_r', roughnessMap);
  cache.set(key + '_b', bumpMap);
  return { map, roughnessMap, bumpMap };
}

/** Gạch men trắng sứ ốp tường phòng thí nghiệm */
export function getTileTextures(): { map: THREE.Texture; bumpMap: THREE.Texture } {
  const key = 'tiles_v2';
  if (cache.has(key)) return { map: cache.get(key)!, bumpMap: cache.get(key + '_b')! };
  const w = 512;
  const h = 512;
  const rows = 8;
  const cols = 4;
  const tileH = h / rows;
  const tileW = w / cols;
  const grout = 3;
  const rand = mulberry32(7);
  const [c, ctx] = makeCanvas(w, h);
  const [bc, bctx] = makeCanvas(w, h);
  ctx.fillStyle = '#b6c0cb';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#181818';
  bctx.fillRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : tileW / 2;
    for (let col = -1; col <= cols; col++) {
      const x = col * tileW + offset + grout / 2;
      const y = r * tileH + grout / 2;
      const tw = tileW - grout;
      const th = tileH - grout;
      const base = 232 + Math.floor(rand() * 12);
      const tg = ctx.createLinearGradient(x, y, x, y + th);
      tg.addColorStop(0, `rgb(${base + 6},${base + 8},${base + 11})`);
      tg.addColorStop(1, `rgb(${base - 5},${base - 2},${base + 2})`);
      ctx.fillStyle = tg;
      ctx.fillRect(x, y, tw, th);

      const bg = bctx.createLinearGradient(x, y, x, y + th);
      bg.addColorStop(0, '#c8c8c8');
      bg.addColorStop(0.08, '#ffffff');
      bg.addColorStop(0.92, '#ffffff');
      bg.addColorStop(1, '#c8c8c8');
      bctx.fillStyle = bg;
      bctx.fillRect(x, y, tw, th);
    }
  }
  const map = finalize(new THREE.CanvasTexture(c), true, [5.5, 2.6]);
  const bumpMap = finalize(new THREE.CanvasTexture(bc), false, [5.5, 2.6]);
  cache.set(key, map);
  cache.set(key + '_b', bumpMap);
  return { map, bumpMap };
}

/** Cụm khói / hơi mềm mại */
export function getSmokeTexture(): THREE.Texture {
  const key = 'smoke';
  if (cache.has(key)) return cache.get(key)!;
  const size = 256;
  const rand = mulberry32(99);
  const [c, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 32; i++) {
    const x = size / 2 + (rand() - 0.5) * size * 0.42;
    const y = size / 2 + (rand() - 0.5) * size * 0.42;
    const r = size * (0.12 + rand() * 0.22);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${0.15 + rand() * 0.1})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Đốm sáng tròn mềm */
export function getGlowTexture(): THREE.Texture {
  const key = 'glow';
  if (cache.has(key)) return cache.get(key)!;
  const size = 128;
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Vạch chia thể tích men trắng hiệu chuẩn chính xác 1:1 theo tích phân thể tích thật (chuẩn BORO 3.3) */
export function getGraduationTexture(
  maxVolume: number,
  ticks: Array<{ ml: number; normY: number; major: boolean; label?: string }>,
  aspect = 0.65,
  reversed = false,
  color = '#ffffff'
): THREE.Texture {
  const aspectKey = Math.round(aspect * 20);
  const tickSig = ticks.length > 0 ? `${ticks[0].normY.toFixed(3)}_${ticks[ticks.length - 1].normY.toFixed(3)}_${ticks.length}` : '0';
  const key = `grad_v5_${maxVolume}_${tickSig}_${aspectKey}_${reversed}_${color}`;
  if (cache.has(key)) return cache.get(key)!;

  const h = 1024;
  const w = Math.max(448, Math.min(1024, Math.round(h * THREE.MathUtils.clamp(aspect, 0.34, 1.08))));
  const [c, ctx] = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  const axisX = Math.round(w * 0.4);

  const drawOutlinedRect = (x: number, y: number, rw: number, rh: number) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(x - 2, y - 2, rw + 4, rh + 4);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, rw, rh);
  };

  if (ticks.length >= 2) {
    const lowestY = h * (1 - ticks[0].normY);
    const highestY = h * (1 - ticks[ticks.length - 1].normY);
    drawOutlinedRect(axisX - 2, highestY, 4.5, Math.max(8, lowestY - highestY));
  }

  for (const tk of ticks) {
    const y = h * (1 - tk.normY);
    const isMajor = tk.major;
    const isMidHighlight = !isMajor && Boolean(tk.label);
    const tickLeft = isMajor
      ? axisX - Math.round(w * 0.18)
      : isMidHighlight
      ? axisX - Math.round(w * 0.13)
      : axisX - Math.round(w * 0.095);
    const tickRight = isMajor
      ? axisX + Math.round(w * 0.145)
      : isMidHighlight
      ? axisX + Math.round(w * 0.105)
      : axisX + Math.round(w * 0.075);
    const thickness = isMajor ? 6.5 : isMidHighlight ? 4.5 : 3.4;

    drawOutlinedRect(tickLeft, y - thickness / 2, tickRight - tickLeft, thickness);

    if (tk.label) {
      const fontSize = Math.round(Math.min(isMajor ? 48 : 34, w * (isMajor ? 0.108 : 0.078)));
      ctx.font = `800 ${fontSize}px "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = isMajor ? 7.5 : 5.5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeText(tk.label, tickRight + 12, y);
      ctx.fillStyle = isMajor ? color : '#bae6fd';
      ctx.fillText(tk.label, tickRight + 12, y);
    }
  }

  // Đầu nhãn thể tích đặt gọn phía trên vạch cao nhất
  const topTickCanvasY = ticks.length > 0 ? h * (1 - ticks[ticks.length - 1].normY) : 120;
  const headerY = Math.max(30, topTickCanvasY * 0.36);
  const subHeaderY = Math.max(headerY + 34, topTickCanvasY * 0.68);
  const unitSize = Math.round(Math.min(40, w * 0.092));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.font = `800 ${unitSize}px "Segoe UI", Arial, sans-serif`;
  ctx.lineWidth = 6.5;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.strokeText(`${maxVolume} mL`, w * 0.5, headerY);
  ctx.fillStyle = color;
  ctx.fillText(`${maxVolume} mL`, w * 0.5, headerY);

  if (topTickCanvasY > 95) {
    ctx.font = `700 ${Math.round(unitSize * 0.52)}px "Segoe UI", Arial, sans-serif`;
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.strokeText('BORO 3.3 · CALIBRATED', w * 0.5, subHeaderY);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('BORO 3.3 · CALIBRATED', w * 0.5, subHeaderY);
  }

  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Nhãn dán chai hóa chất IUPAC cỡ lớn */
export function getBottleLabelTexture(title: string, subtitle: string, accent: string): THREE.Texture {
  const key = `label_${title}_${subtitle}_${accent}`;
  if (cache.has(key)) return cache.get(key)!;
  const w = 512;
  const h = 256;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = '#faf8f2';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, w, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ANALYTICAL REAGENT', w / 2, 27);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 82px "Segoe UI", Arial, sans-serif';
  ctx.fillText(title, w / 2, 126);
  ctx.font = '600 30px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(subtitle, w / 2, 200);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Nhãn dán siêu sắc nét (1024x512 Ultra-Contrast, anisotropy 16) cho toàn bộ 65 chai/lọ hóa chất trên kệ & trên bàn */
export function getMiniBottleLabelTexture(formula: string, sub: string, accent: string): THREE.Texture {
  const key = `mini_lbl_uhd2_${formula}_${sub}_${accent}`;
  if (cache.has(key)) return cache.get(key)!;
  const w = 1024;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);

  // Nền trắng tinh độ tương phản tối đa chống mờ chữ ở khoảng cách xa
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // Dải màu phân loại hóa chất phía trên + trích xuất nồng độ (98%, 68%, 12M, 1M...)
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, w, 104);

  const concMatch = formula.match(/\(([^)]+)\)/);
  const concBadge = concMatch ? concMatch[1].trim() : '';

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(concBadge ? `REAGENT · ${concBadge.toUpperCase()}` : 'ANALYTICAL REAGENT', w / 2, 54);

  // Công thức hóa học cỡ cực lớn, nét đậm đen tuyền
  ctx.fillStyle = '#020617';
  const cleanFormula = formula.split('(')[0].trim() || formula;
  const displayFormula = cleanFormula.length > 14 ? cleanFormula.slice(0, 14) : cleanFormula;
  const fSize =
    displayFormula.length > 10 ? 112 : displayFormula.length > 7 ? 138 : displayFormula.length > 4 ? 168 : 196;
  ctx.font = `900 ${fSize}px "Segoe UI", Arial, sans-serif`;
  ctx.fillText(displayFormula, w / 2, 262);

  // Tên tiếng Việt / IUPAC rõ ràng phía dưới
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 56px "Segoe UI", Arial, sans-serif';
  ctx.fillText(sub.slice(0, 24), w / 2, 422);

  // Viền dày sắc nét nhận diện nhóm hóa chất
  ctx.strokeStyle = accent;
  ctx.lineWidth = 22;
  ctx.strokeRect(11, 11, w - 22, h - 22);

  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Bảng tên phân khu trên kệ hóa chất — siêu nét 1024x192 */
export function getShelfSectionSignTexture(label: string, accent: string): THREE.Texture {
  const key = `shelf_sign_hd_${label}_${accent}`;
  if (cache.has(key)) return cache.get(key)!;
  const w = 1024;
  const h = 192;
  const [c, ctx] = makeCanvas(w, h);

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 32, h);
  ctx.fillRect(w - 32, 0, 32, h);
  ctx.fillRect(0, 0, w, 10);
  ctx.fillRect(0, h - 10, w, 10);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 62px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 6;
  ctx.fillText(label, w / 2, h / 2 + 3);
  ctx.shadowBlur = 0;

  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Trần thả tiêu âm phòng thí nghiệm hiện đại (khung nhôm T-bar + tấm tiêu âm) — nhìn lên trần thật 100%, không bị mảng trắng trống */
export function getCeilingTileTexture(): THREE.Texture {
  const key = 'ceiling_acoustic_v1';
  if (cache.has(key)) return cache.get(key)!;
  const size = 512;
  const rand = mulberry32(314);
  const [c, ctx] = makeCanvas(size, size);

  // Nền tấm trần ghi sáng hiện đại
  ctx.fillStyle = '#b8c4d1';
  ctx.fillRect(0, 0, size, size);

  const step = 256;
  for (let ty = 0; ty < size; ty += step) {
    for (let tx = 0; tx < size; tx += step) {
      const grad = ctx.createLinearGradient(tx, ty, tx + step, ty + step);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(1, '#b6c3d1');
      ctx.fillStyle = grad;
      ctx.fillRect(tx + 8, ty + 8, step - 16, step - 16);

      // Khung T-bar nhôm xám đậm sắc nét
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 10;
      ctx.strokeRect(tx + 5, ty + 5, step - 10, step - 10);

      // Lỗ tiêu âm li ti chân thực
      for (let i = 0; i < 240; i++) {
        const px = tx + 16 + rand() * (step - 32);
        const py = ty + 16 + rand() * (step - 32);
        ctx.fillStyle = 'rgba(71, 85, 105, 0.22)';
        ctx.fillRect(px, py, 2.2, 2.2);
      }
    }
  }
  const tex = finalize(new THREE.CanvasTexture(c), true, [7, 6]);
  cache.set(key, tex);
  return tex;
}

/** Bảng trắng ghi chú hóa học treo tường sau lưng người dùng */
export function getWhiteboardTexture(): THREE.Texture {
  const key = 'lab_whiteboard_v1';
  if (cache.has(key)) return cache.get(key)!;
  const w = 1024;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  // Lưới mờ nhẹ
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  for (let x = 32; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 32; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 36px "Segoe UI", Arial, sans-serif';
  ctx.fillText('LABVERSE 3D — PHÒNG THÍ NGHIỆM HÓA HỌC CHUẨN IUPAC', 42, 64);

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(42, 82, 940, 4);

  const notes = [
    { col: '#dc2626', text: '⚠ QUY TẮC VÀNG: Luôn rót ACID vào NƯỚC — tuyệt đối không làm ngược lại!' },
    { col: '#0f766e', text: '• Acid + Base → Muối + H₂O   (HCl + NaOH → NaCl + H₂O)' },
    { col: '#1d4ed8', text: '• Mưa vàng: Pb(NO₃)₂ + 2KI → PbI₂↓ (vàng óng) + 2KNO₃' },
    { col: '#7c3aed', text: '• Phức chất: [Fe(H₂O)₆]³⁺ + SCN⁻ → [Fe(SCN)(H₂O)₅]²⁺ (đỏ máu)' },
    { col: '#b45309', text: '• Điện phân: Cathode (−) khử cation · Anode (+) oxi hóa anion' },
    { col: '#334155', text: '• Kim loại kiềm (Na, K, Li): chỉ dùng lượng nhỏ (< 1g) trong nước' },
  ];
  ctx.font = '700 25px "Segoe UI", Arial, sans-serif';
  notes.forEach((n, i) => {
    ctx.fillStyle = n.col;
    ctx.fillText(n.text, 46, 146 + i * 56);
  });

  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Màn hình LCD cân phân tích điện tử phòng lab */
export function getLcdScaleTexture(): THREE.Texture {
  const key = 'lcd_scale';
  if (cache.has(key)) return cache.get(key)!;
  const w = 512;
  const h = 192;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = '#0a231c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 92px Consolas, monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('0.00 g', w - 34, h * 0.56);
  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TARE  ·  0.01g', 28, 36);
  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Bảng nội quy an toàn treo tường */
export function getSafetyPosterTexture(): THREE.Texture {
  const key = 'poster';
  if (cache.has(key)) return cache.get(key)!;
  const w = 512;
  const h = 680;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, w, 114);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 44px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚠ AN TOÀN', w / 2, 52);
  ctx.font = 'bold 27px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PHÒNG THÍ NGHIỆM', w / 2, 92);
  const rules = [
    '1. Đeo kính & găng tay',
    '2. Rót acid vào nước',
    '3. Không nếm, ngửi trực tiếp',
    '4. Tắt đèn cồn bằng nắp',
    '5. Thu gom hóa chất thải',
    '6. Báo ngay khi có sự cố',
  ];
  ctx.textAlign = 'left';
  ctx.font = '27px "Segoe UI", Arial, sans-serif';
  rules.forEach((r, i) => ctx.fillText(r, 40, 175 + i * 74));
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Bảng Tuần Hoàn Các Nguyên Tố Hóa Học treo tường phòng thí nghiệm */
export function getPeriodicPosterTexture(): THREE.Texture {
  const key = 'periodic_poster';
  if (cache.has(key)) return cache.get(key)!;
  const w = 768;
  const h = 448;
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, 66);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '800 26px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BẢNG TUẦN HOÀN CÁC NGUYÊN TỐ HÓA HỌC (IUPAC)', w / 2, 34);

  const cellW = 38;
  const cellH = 38;
  const startX = 42;
  const startY = 84;
  const palette = ['#ef4444', '#f97316', '#eab308', '#38bdf8', '#22c55e', '#a855f7', '#06b6d4', '#ec4899'];

  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 18; col++) {
      if (row === 0 && col > 0 && col < 17) continue;
      if ((row === 1 || row === 2) && col > 1 && col < 12) continue;
      const x = startX + col * cellW;
      const y = startY + row * cellH;
      const color =
        col === 0
          ? palette[0]
          : col === 1
          ? palette[1]
          : col >= 2 && col <= 11
          ? palette[2]
          : col === 16
          ? palette[5]
          : col === 17
          ? palette[6]
          : palette[4];
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Arial, sans-serif';
      ctx.fillText(String(row * 18 + col + 1), x + cellW / 2, y + cellH / 2 + 1);
    }
  }
  for (let r = 0; r < 2; r++) {
    for (let col = 2; col < 16; col++) {
      const x = startX + col * cellW;
      const y = startY + 7 * cellH + 14 + r * 34;
      ctx.fillStyle = r === 0 ? '#6366f1' : '#ec4899';
      ctx.fillRect(x + 2, y + 2, cellW - 4, 30);
    }
  }
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  const tex = finalize(new THREE.CanvasTexture(c), true);
  cache.set(key, tex);
  return tex;
}

/** Sàn gạch phòng thí nghiệm chống trượt */
export function getFloorTileTexture(): THREE.Texture {
  const key = 'floor_tiles';
  if (cache.has(key)) return cache.get(key)!;
  const size = 512;
  const [c, ctx] = makeCanvas(size, size);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, size, size);
  const step = 128;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const shade = (x / step + y / step) % 2 === 0 ? '#475569' : '#3f4d60';
      ctx.fillStyle = shade;
      ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
    }
  }
  const tex = finalize(new THREE.CanvasTexture(c), true, [10, 10]);
  cache.set(key, tex);
  return tex;
}
