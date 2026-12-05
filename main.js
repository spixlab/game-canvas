// =============================================================================
// Lắc Trứng Nhận Quà — game mobile đơn giản bằng HTML Canvas
// =============================================================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// ---------------------------------------------------------------------------
// Cấu hình
// ---------------------------------------------------------------------------
const RARITY = {
  common:    { label: "Thường",      color: "#cbd5e1" },
  rare:      { label: "Hiếm",        color: "#38bdf8" },
  epic:      { label: "Sử thi",      color: "#c084fc" },
  legendary: { label: "Huyền thoại", color: "#fbbf24" },
};

// weight càng lớn thì quà càng dễ ra; id dùng để lưu quà đã nhận (đừng đổi id của quà đã phát)
const GIFTS = [
  { id: "candy",   icon: "🍬", name: "Kẹo ngọt",         rarity: "common",    weight: 30 },
  { id: "balloon", icon: "🎈", name: "Bóng bay",         rarity: "common",    weight: 25 },
  { id: "teddy",   icon: "🧸", name: "Gấu bông",         rarity: "common",    weight: 20 },
  { id: "mystery", icon: "🎁", name: "Hộp quà bí ẩn",    rarity: "rare",      weight: 12 },
  { id: "star",    icon: "⭐", name: "Ngôi sao may mắn", rarity: "rare",      weight: 8 },
  { id: "diamond", icon: "💎", name: "Viên kim cương",   rarity: "epic",      weight: 4 },
  { id: "crown",   icon: "👑", name: "Vương miện vàng",  rarity: "legendary", weight: 1 },
];

// Mỗi quả trứng mới chọn ngẫu nhiên một bộ màu
const EGG_PALETTES = [
  { base: "#fde68a", shade: "#f59e0b", band: "#ef4444" },
  { base: "#bae6fd", shade: "#0ea5e9", band: "#6366f1" },
  { base: "#fbcfe8", shade: "#ec4899", band: "#8b5cf6" },
  { base: "#bbf7d0", shade: "#22c55e", band: "#f97316" },
];

// Chấm trang trí trên vỏ trứng (toạ độ chuẩn hoá theo kích thước trứng)
const EGG_DOTS = [
  { x: -0.2, y: -0.26, r: 0.05 },
  { x: 0.14, y: -0.32, r: 0.04 },
  { x: 0.06, y: -0.13, r: 0.035 },
  { x: -0.24, y: 0.33, r: 0.04 },
  { x: 0.22, y: 0.31, r: 0.05 },
  { x: 0.0, y: 0.41, r: 0.035 },
];

const CONFETTI_COLORS = ["#f43f5e", "#facc15", "#22c55e", "#38bdf8", "#a855f7", "#fb923c"];

// Độ khó: chỉnh các số này để trứng mở nhanh/chậm hơn
// Lực lắc = gia tốc do tay lắc gây ra (đã bỏ trọng lực), đơn vị m/s².
// Mức lắc = lực lắc trung bình trong khoảng SHAKE_SMOOTH giây gần nhất: lắc thật thì lực cao liên tục,
// còn bước chân, nhấc/đặt máy, gõ màn hình chỉ là những cú giật ngắn nên bị san phẳng, không làm trứng nứt.
// Theo mô phỏng: cầm yên, tay run, đi bộ (kể cả đi nhanh), nhấc/đặt máy, gõ màn hình, xoay máy → không nứt;
// lắc nhẹ có chủ ý ~1.3–4 giây, lắc vừa ~1 giây, lắc mạnh ~0.95 giây.
const SHAKE_SMOOTH = 0.2;    // giây: dài hơn = càng bỏ qua cú giật ngắn, nhưng trứng phản ứng chậm hơn khi bắt đầu lắc
const SHAKE_THRESHOLD = 4;   // mức lắc phải vượt mức này mới tính (thấp hơn = nhạy hơn; đi bộ nhanh lên tới ~2.7)
const SHAKE_FULL = 6;        // mức lắc từ đây trở lên thì thanh tiến độ chạy nhanh nhất → lắc vừa hay mạnh đều nhanh như nhau
const SHAKE_SPEED = 1.1;     // tốc độ nhanh nhất của thanh tiến độ (lần/giây): 1.1 → đầy trong ~0.9 giây
// TODO: vuốt/chạm chỉ để thử trên PC. Bản hoàn chỉnh chỉ dùng lắc → xoá 2 hằng số này và khối "TẠM THỜI" bên dưới.
const SWIPE_POWER = 0.12;   // tiến độ cộng thêm khi vuốt (theo quãng đường vuốt)
const TAP_POWER = 0.02;     // tiến độ cộng thêm mỗi lần chạm

const LOADING_MIN_TIME = 3;   // màn hình loading hiện ít nhất chừng này giây (tải chậm hơn thì chờ tới khi xong)
const IDLE_HINT_DELAY = 10;   // giây không lắc thì hiện gợi ý bàn tay lắc điện thoại
// Chuyển màn bằng vuốt dọc: màn home ở trên, màn lắc trứng ở dưới, màn hình trượt theo ngón tay
// (vuốt lên ở home → sang màn lắc trứng, vuốt xuống ở màn lắc trứng → về home)
const PAGE_SWIPE_DISTANCE = 0.25; // thả tay khi đã kéo quá 1/4 chiều cao màn hình thì chuyển màn
const PAGE_FLICK_SPEED = 0.5;     // hoặc hất nhanh (px/ms) dù kéo chưa tới, chỉ cần quá PAGE_FLICK_MIN px
const PAGE_FLICK_MIN = 30;
const PAGE_DRAG_START = 10;       // màn lắc trứng: kéo xuống quá chừng này px mới tính là vuốt về home
const PAGE_SPRING = 14;           // độ "cứng" của chuyển động sau khi thả tay (cao hơn = vào chỗ nhanh hơn)
const PAGE_PARALLAX = 0.3;        // màn home phía dưới chỉ trượt bằng chừng này so với màn lắc trứng (tạo chiều sâu)
const PAGE_DIM = 0.45;            // màn home tối dần tới mức này khi bị màn lắc trứng che hết
const CLAIM_BUTTON_DELAY = 1; // giây sau khi trứng vỡ thì hiện nút "Nhận" (tránh bấm nhầm khi đang lắc)
const AUTO_CLAIM_DELAY = 2;   // giây sau khi nút hiện mà chưa bấm thì tự nhận quà

const CRACK_POINTS = 10;    // số đoạn của đường nứt chính
const CRACK_START = 0.1;    // tiến độ bắt đầu xuất hiện vết nứt
const CRACK_FULL = 0.85;    // tiến độ vết nứt chạy hết ngang quả trứng

const TEXT_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

// ---------------------------------------------------------------------------
// Trạng thái game
// ---------------------------------------------------------------------------
let state = "loading";    // "loading" | "home" (ở màn home hoặc đang chuyển màn) | "shake" | "open"
let loadShown = 0;        // thanh loading đang hiện tới đâu (0 → 1)
let loadingAlpha = 1;     // độ hiện của màn hình loading, mờ dần sau khi tải xong
let egg = newEgg();
let progress = 0;         // 0 → 1, đầy thì trứng vỡ
let crackStage = 0;
let wobble = 0;           // độ rung của trứng, giảm dần theo thời gian
let openT = 0;            // thời gian kể từ lúc trứng vỡ
let gift = null;
let particles = [];
let button = null;        // vùng bấm của nút "Nhận"
let time = 0;
let lastShakeAt = 0;      // lần cuối người chơi lắc, để biết khi nào cần hiện gợi ý
let hintAlpha = 0;        // độ hiện của gợi ý (0 → 1), tăng/giảm dần cho mượt
let pageSlide = 0;        // 0 = màn home, 1 = màn lắc trứng, ở giữa = đang chuyển màn
let pageTarget = 0;       // trang đang hiện / pageSlide đang chạy dần về đâu sau khi thả tay (0 hoặc 1)
let pageVel = 0;          // tốc độ trượt (trang/giây) sau khi thả tay, nối tiếp đà của ngón tay
let pageDrag = null;      // ngón tay đang kéo để chuyển màn

// ---------------------------------------------------------------------------
// Kích thước & bố cục
// ---------------------------------------------------------------------------
let width = 0;
let height = 0;
const layout = {};
let bgGradient = null;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  layout.u = Math.min(width, height, 700) / 100; // đơn vị co giãn cho chữ & chi tiết
  layout.eggH = Math.min(height * 0.4, (width * 0.7) / 0.76);
  layout.eggW = layout.eggH * 0.76;
  layout.cx = width / 2;
  layout.cy = height * 0.47;
  layout.topY = height * 0.13;
  layout.bottomY = height * 0.86;

  bgGradient = ctx.createRadialGradient(
    layout.cx, layout.cy, 0,
    layout.cx, layout.cy, Math.hypot(width, height) * 0.6
  );
  bgGradient.addColorStop(0, "#6d28d9");
  bgGradient.addColorStop(1, "#1e1b4b");
}

window.addEventListener("resize", resize);
resize();

// ---------------------------------------------------------------------------
// Tiện ích
// ---------------------------------------------------------------------------
function rand(min, max) {
  return min + Math.random() * (max - min);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function vibrate(pattern) {
  if (settings.vibrate && navigator.vibrate) navigator.vibrate(pattern);
}

function pickGift() {
  const total = GIFTS.reduce((sum, g) => sum + g.weight, 0);
  let r = Math.random() * total;
  for (const g of GIFTS) {
    r -= g.weight;
    if (r < 0) return g;
  }
  return GIFTS[0];
}

// ---------------------------------------------------------------------------
// Trứng & vết nứt
// ---------------------------------------------------------------------------
function newEgg() {
  return {
    palette: EGG_PALETTES[Math.floor(Math.random() * EGG_PALETTES.length)],
    cracks: makeCracks(),
  };
}

// Số điểm của đường nứt chính đang hiện, tính từ giữa ra mỗi bên
function crackReach(p) {
  const f = clamp((p - CRACK_START) / (CRACK_FULL - CRACK_START), 0, 1);
  return Math.round((f * CRACK_POINTS) / 2);
}

function makeCracks() {
  // Đường nứt chính: zigzag chạy ngang quả trứng, cũng là đường tách vỏ khi vỡ
  const main = [];
  for (let i = 0; i <= CRACK_POINTS; i++) {
    main.push({
      x: -0.56 + (1.12 * i) / CRACK_POINTS,
      y: -0.02 + (i % 2 === 0 ? -0.04 : 0.04) + rand(-0.015, 0.015),
    });
  }

  // Các nhánh nứt nhỏ, mọc ra từ phần đường nứt chính đã hiện
  const mid = CRACK_POINTS / 2;
  const branches = [0.4, 0.55, 0.7, 0.85].map((at) => {
    const k = clamp(crackReach(at), 1, mid - 1);
    let p = main[mid + Math.round(rand(-k, k))];
    const dir = Math.random() < 0.5 ? -1 : 1;
    const pts = [p];
    for (let j = 0; j < 3; j++) {
      p = { x: p.x + rand(-0.05, 0.05), y: p.y + dir * rand(0.04, 0.07) };
      pts.push(p);
    }
    return { at, pts };
  });

  return { main, branches };
}

// Hình quả trứng, tâm ở gốc toạ độ, đầu trên nhỏ hơn đầu dưới
function eggPath(w, h) {
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.bezierCurveTo(w * 0.32, -h / 2, w / 2, -h * 0.12, w / 2, h * 0.1);
  ctx.bezierCurveTo(w / 2, h * 0.36, w * 0.3, h / 2, 0, h / 2);
  ctx.bezierCurveTo(-w * 0.3, h / 2, -w / 2, h * 0.36, -w / 2, h * 0.1);
  ctx.bezierCurveTo(-w / 2, -h * 0.12, -w * 0.32, -h / 2, 0, -h / 2);
  ctx.closePath();
}

function polyline(pts, w, h, from = 0, to = pts.length - 1) {
  ctx.beginPath();
  for (let i = from; i <= to; i++) {
    const x = pts[i].x * w;
    const y = pts[i].y * h;
    if (i === from) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
}

function drawEggBody(w, h, pal) {
  // Thân trứng với ánh sáng từ góc trên bên trái
  eggPath(w, h);
  const g = ctx.createRadialGradient(-w * 0.18, -h * 0.22, w * 0.05, 0, 0, h * 0.62);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.35, pal.base);
  g.addColorStop(1, pal.shade);
  ctx.fillStyle = g;
  ctx.fill();

  // Hoa văn: dải zigzag và chấm tròn
  ctx.save();
  eggPath(w, h);
  ctx.clip();

  const bandY = h * 0.17;
  const amp = h * 0.04;
  const seg = w / 8;
  ctx.beginPath();
  for (let i = 0, x = -w; x <= w; i++, x += seg) {
    const y = bandY + (i % 2 ? -amp : amp);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineWidth = h * 0.05;
  ctx.lineJoin = "round";
  ctx.strokeStyle = pal.band;
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (const d of EGG_DOTS) {
    ctx.beginPath();
    ctx.arc(d.x * w, d.y * h, d.r * w, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Viền
  eggPath(w, h);
  ctx.lineWidth = Math.max(2, w * 0.015);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
  ctx.stroke();
}

function drawCracks(w, h) {
  const k = crackReach(progress);
  if (k === 0) return;
  const mid = CRACK_POINTS / 2;

  ctx.save();
  eggPath(w, h);
  ctx.clip();
  ctx.strokeStyle = "rgba(68, 34, 12, 0.85)";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.lineWidth = Math.max(2, w * 0.018);
  polyline(egg.cracks.main, w, h, mid - k, mid + k);
  ctx.stroke();

  ctx.lineWidth = Math.max(1.5, w * 0.011);
  for (const b of egg.cracks.branches) {
    if (progress < b.at) continue;
    polyline(b.pts, w, h);
    ctx.stroke();
  }
  ctx.restore();
}

// Vẽ trứng, xoay quanh điểm đáy để trông như đang lắc lư
function drawEgg(x, y, angle) {
  const { eggW: w, eggH: h } = layout;
  ctx.save();
  ctx.translate(x, y + h / 2);
  ctx.rotate(angle);
  ctx.translate(0, -h / 2);
  drawEggBody(w, h, egg.palette);
  drawCracks(w, h);
  ctx.restore();
}

function drawShadow(x) {
  const { cy, eggW, eggH } = layout;
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ctx.beginPath();
  ctx.ellipse(x, cy + eggH / 2, eggW * 0.42, eggH * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Nửa vỏ trứng sau khi vỡ: top = true là nửa trên
function piecePath(w, h, top) {
  const pts = egg.cracks.main;
  polyline(pts, w, h);
  const edgeY = top ? -h : h;
  ctx.lineTo(pts[pts.length - 1].x * w, edgeY);
  ctx.lineTo(pts[0].x * w, edgeY);
  ctx.closePath();
}

function drawShellPiece(top, x, y, angle) {
  const { eggW: w, eggH: h } = layout;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  piecePath(w, h, top);
  ctx.clip();
  drawEggBody(w, h, egg.palette);

  // Mép vỡ màu sáng (mặt trong của vỏ)
  eggPath(w, h);
  ctx.clip();
  polyline(egg.cracks.main, w, h);
  ctx.strokeStyle = "#fff7ed";
  ctx.lineWidth = w * 0.03;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

function drawShellPieces(t) {
  const alpha = 1 - t / 0.9;
  if (alpha <= 0) return;
  const { cx, cy, eggW: w, eggH: h } = layout;
  ctx.save();
  ctx.globalAlpha = alpha;
  drawShellPiece(true, cx + w * 0.9 * t, cy + h * (-2.2 * t + 2.8 * t * t), 2.5 * t); // nửa trên bay lên
  drawShellPiece(false, cx - w * 0.3 * t, cy + h * 1.5 * t * t, -0.8 * t);           // nửa dưới rơi xuống
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Hạt hiệu ứng: mảnh vỏ & pháo giấy
// ---------------------------------------------------------------------------
function spawnChips() {
  const { cx, cy, eggW, eggH, u } = layout;
  for (let i = 0; i < 8; i++) {
    particles.push({
      kind: "chip",
      x: cx + rand(-eggW * 0.3, eggW * 0.3),
      y: cy - eggH * 0.02,
      vx: rand(-150, 150) * (u / 4),
      vy: rand(-350, -150) * (u / 4),
      rot: rand(0, Math.PI * 2),
      vr: rand(-10, 10),
      size: rand(4, 9) * (u / 4),
      color: egg.palette.base,
      life: 1.2,
    });
  }
}

function spawnConfetti() {
  const { cx, cy, eggH, u } = layout;
  const s = u / 4;
  for (let i = 0; i < 90; i++) {
    particles.push({
      kind: "confetti",
      x: cx,
      y: cy - eggH * 0.08,
      vx: rand(-450, 450) * s,
      vy: rand(-900, -300) * s,
      rot: rand(0, Math.PI * 2),
      vr: rand(-12, 12),
      size: rand(6, 12) * s,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      life: rand(1.5, 2.8),
    });
  }
}

function updateParticles(dt) {
  const s = layout.u / 4;
  for (const p of particles) {
    p.vy += 1400 * s * dt;
    if (p.kind === "confetti") {
      // Pháo giấy bị cản gió nên rơi chậm, lả tả
      p.vx *= Math.exp(-1.5 * dt);
      p.vy = Math.min(p.vy, 260 * s);
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    p.life -= dt;
  }
  particles = particles.filter((p) => p.life > 0 && p.y < height + 50);
}

function drawParticles() {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.kind === "chip") {
      ctx.beginPath();
      ctx.moveTo(-p.size, -p.size * 0.6);
      ctx.lineTo(p.size, -p.size * 0.3);
      ctx.lineTo(0, p.size);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// Giao diện: chữ, thanh tiến độ, nút
// ---------------------------------------------------------------------------
function roundRect(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawText(text, x, y, size, color, weight = "700") {
  ctx.font = `${weight} ${size}px ${TEXT_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, width * 0.9);
}

function drawPill(text, x, y, color) {
  const size = 4 * layout.u;
  ctx.font = `700 ${size}px ${TEXT_FONT}`;
  const pw = ctx.measureText(text).width + size * 1.6;
  const ph = size * 1.9;
  roundRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = "#1e1b4b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

// Thanh tiến trình nằm giữa màn hình theo chiều ngang, tâm ở độ cao y
function drawProgressBar(value, y, bw, bh) {
  const x = layout.cx - bw / 2;
  const top = y - bh / 2;

  roundRect(x, top, bw, bh, bh / 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
  ctx.fill();

  if (value > 0) {
    const g = ctx.createLinearGradient(x, 0, x + bw, 0);
    g.addColorStop(0, "#facc15");
    g.addColorStop(1, "#f97316");
    roundRect(x, top, Math.max(bh, bw * value), bh, bh / 2);
    ctx.fillStyle = g;
    ctx.fill();
  }
}

// Vẽ nút và trả về vùng bấm của nó.
// timeLeft (1 → 0): thanh đếm ngược sát mép dưới của nút, ngắn dần khi hết giờ. null = không có thanh.
function drawButton(label, x, y, timeLeft = null) {
  const bw = Math.min(width * 0.7, 300);
  const bh = clamp(12 * layout.u, 48, 64);
  const rect = { x: x - bw / 2, y: y - bh / 2, w: bw, h: bh };

  roundRect(rect.x, rect.y, bw, bh, bh / 2);
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + bh);
  g.addColorStop(0, "#fb923c");
  g.addColorStop(1, "#ea580c");
  ctx.fillStyle = g;
  ctx.fill();

  if (timeLeft !== null) {
    // Cắt theo hình nút để thanh nằm sát mép dưới và uốn theo phần bo tròn
    const barH = Math.max(4, bh * 0.08);
    const barY = rect.y + bh - barH;
    ctx.save();
    roundRect(rect.x, rect.y, bw, bh, bh / 2);
    ctx.clip();
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(rect.x, barY, bw, barH);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(rect.x, barY, bw * timeLeft, barH);
    ctx.restore();
  }

  ctx.font = `800 ${bh * 0.36}px ${TEXT_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, x, y);
  return rect;
}

// ---------------------------------------------------------------------------
// Gợi ý: bàn tay cầm điện thoại đang lắc
// Hình lấy từ emoji "Selfie" của bộ Microsoft Fluent UI Emoji (giấy phép MIT),
// đã cắt gọn còn bàn tay + điện thoại — xem assets/hand-phone.svg và assets/LICENSE-fluentui-emoji.txt
// ---------------------------------------------------------------------------
const handPhoneImg = new Image();
handPhoneImg.src = "assets/hand-phone.svg";

// Các ảnh màn hình loading phải chờ tải xong (ảnh lỗi cũng tính là xong để game không bị kẹt)
const ASSETS = [handPhoneImg];
const HAND_RATIO = 11.6 / 16.8; // tỉ lệ rộng / cao của hình (theo viewBox của SVG)

// Vẽ sẵn SVG ra một canvas phụ đúng kích thước màn hình, để không phải vẽ lại SVG mỗi khung hình
let handSprite = null;
function getHandSprite(w, h) {
  if (!handPhoneImg.complete || handPhoneImg.naturalWidth === 0) return null; // chưa tải xong
  const dpr = window.devicePixelRatio || 1;
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  if (!handSprite || handSprite.width !== pw || handSprite.height !== ph) {
    handSprite = document.createElement("canvas");
    handSprite.width = pw;
    handSprite.height = ph;
    handSprite.getContext("2d").drawImage(handPhoneImg, 0, 0, pw, ph);
  }
  return handSprite;
}

function drawShakeHint(alpha) {
  const { cx, cy } = layout;
  const H = Math.min(height * 0.36, (width * 0.6) / HAND_RATIO); // chiều cao hình (px)
  const W = H * HAND_RATIO;
  const left = cx - W / 2;
  const top = cy - H * 0.55;
  const phoneX = left + W * 0.51; // tâm điện thoại trong hình
  const phoneY = top + H * 0.33;

  // Lắc theo từng đợt: lắc 0.9 giây rồi nghỉ 0.5 giây
  const phase = time % 1.4;
  const burst = phase < 0.9 ? Math.sin((phase / 0.9) * Math.PI) : 0;
  const angle = Math.sin(time * 22) * 0.22 * burst;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Làm tối nền và thêm quầng sáng sau bàn tay để gợi ý nổi bật
  ctx.fillStyle = "rgba(15, 10, 40, 0.65)";
  ctx.fillRect(0, 0, width, height);
  const glow = ctx.createRadialGradient(phoneX, phoneY, 0, phoneX, phoneY, H * 0.75);
  glow.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Các vệt chuyển động hai bên điện thoại
  ctx.globalAlpha = alpha * burst;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(2, H * 0.018);
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const start = side > 0 ? -0.35 : Math.PI - 0.35;
      ctx.beginPath();
      ctx.arc(phoneX, phoneY, W * (0.56 + i * 0.14), start, start + 0.7);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = alpha;

  // Bàn tay + điện thoại xoay qua lại quanh cổ tay
  const sprite = getHandSprite(W, H);
  if (sprite) {
    const pivotX = left + W * 0.45;
    const pivotY = top + H * 0.85;
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);
    ctx.drawImage(sprite, left - pivotX, top - pivotY, W, H);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Logic game
// ---------------------------------------------------------------------------
function addShake(amount) {
  if (state !== "shake" || menuOpen) return;
  lastShakeAt = time;
  progress = Math.min(1, progress + amount);
  wobble = Math.min(1, wobble + amount * 12);

  // Mỗi 1/4 tiến độ: rung máy và văng vài mảnh vỏ
  const stage = Math.floor(progress * 4);
  if (stage > crackStage) {
    crackStage = stage;
    if (progress < 1) {
      vibrate(30);
      spawnChips();
    }
  }

  if (progress >= 1) openEgg();
}

function openEgg() {
  state = "open";
  openT = 0;
  gift = pickGift();
  spawnConfetti();
  vibrate([60, 40, 120]);
}

// Trứng lành lại như lúc đầu (giữ màu trứng): dùng khi bỏ về home lúc trứng đang nứt dở
function resetEgg() {
  progress = 0;
  crackStage = 0;
  wobble = 0;
  particles = [];
}

function startRound() {
  egg = newEgg();
  progress = 0;
  crackStage = 0;
  wobble = 0;
  openT = 0;
  gift = null;
  button = null;
  lastShakeAt = time;
  state = "shake";
}

// Nhận quà (bấm "Nhận" hoặc tự nhận): lưu vào "Quà của tôi" rồi sang quả trứng mới
function claimGift() {
  giftCounts[gift.id] = (giftCounts[gift.id] || 0) + 1;
  saveJSON(STORAGE_GIFTS, giftCounts);
  updateGiftTotal();
  startRound();
}

// ---------------------------------------------------------------------------
// Điều khiển: lắc điện thoại (cảm biến) — kèm vuốt/chạm tạm thời để thử trên PC
// ---------------------------------------------------------------------------
let motionReceived = false; // đã nhận được dữ liệu cảm biến (tức là máy đã cho phép)
let askingMotion = false;   // đang chờ người chơi trả lời hộp xin quyền trên iPhone
let gravity = null;      // ước lượng trọng lực, chỉ dùng khi máy không tự tách trọng lực
let lastMotionStamp = 0;
let shakeLevel = 0;       // mức lắc đã làm mượt (m/s²), xem SHAKE_SMOOTH

function onMotion(e) {
  const g = e.accelerationIncludingGravity;
  if (!g || g.x == null) return;
  motionReceived = true;

  // Thời gian giữa hai lần đọc cảm biến, để tốc độ mở trứng như nhau trên mọi máy
  const dt = lastMotionStamp ? clamp((e.timeStamp - lastMotionStamp) / 1000, 0, 0.1) : 0;
  lastMotionStamp = e.timeStamp;

  // Lấy gia tốc do tay lắc gây ra (không tính trọng lực)
  let ax, ay, az;
  const a = e.acceleration;
  if (a && a.x != null) {
    // Đa số điện thoại tự tách sẵn trọng lực
    ax = a.x;
    ay = a.y ?? 0;
    az = a.z ?? 0;
  } else {
    // Máy không tự tách: ước lượng trọng lực bằng bộ lọc thông thấp rồi trừ đi
    if (!gravity) gravity = { x: g.x, y: g.y ?? 0, z: g.z ?? 0 };
    const k = 1 - Math.exp(-dt / 0.15);
    gravity.x += (g.x - gravity.x) * k;
    gravity.y += ((g.y ?? 0) - gravity.y) * k;
    gravity.z += ((g.z ?? 0) - gravity.z) * k;
    ax = g.x - gravity.x;
    ay = (g.y ?? 0) - gravity.y;
    az = (g.z ?? 0) - gravity.z;
  }

  const force = Math.hypot(ax, ay, az);
  shakeLevel += (force - shakeLevel) * (1 - Math.exp(-dt / SHAKE_SMOOTH));
  if (shakeLevel > SHAKE_THRESHOLD) {
    const strength = Math.min((shakeLevel - SHAKE_THRESHOLD) / (SHAKE_FULL - SHAKE_THRESHOLD), 1);
    addShake(strength * SHAKE_SPEED * dt);
  }
}

// Lắng nghe cảm biến ngay khi mở trang:
// - Android và đa số máy: có dữ liệu luôn, không cần xin quyền.
// - iPhone: Safari nhớ quyền theo từng trang web trong suốt phiên Safari. Nếu trước đó đã cho phép
//   thì dữ liệu cũng tới luôn, không phải hỏi lại. Chưa cho phép thì chưa có dữ liệu cho tới khi xin quyền.
if (typeof DeviceMotionEvent !== "undefined") window.addEventListener("devicemotion", onMotion);

// iPhone (iOS 13+) phải xin quyền cảm biến, và chỉ xin được khi người chơi chạm vào màn hình
const needsMotionPermission =
  typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function";

// Chỉ xin quyền khi thật sự cần: đã có dữ liệu cảm biến (đã được phép) thì không hỏi nữa
function requestMotionPermission() {
  if (!needsMotionPermission || motionReceived || askingMotion) return;
  askingMotion = true;
  DeviceMotionEvent.requestPermission()
    .catch(() => {})
    .finally(() => (askingMotion = false));
}

// Chuyển màn: vuốt lên ở home → màn lắc trứng, vuốt xuống ở màn lắc trứng → về home.
// Đây là thao tác chuyển màn, giữ lại cả ở bản hoàn chỉnh chỉ dùng lắc.
// Trong lúc kéo và trượt, state = "home" nên trứng không nhận lắc.
canvas.addEventListener("pointerdown", (e) => {
  if (pageDrag || (state !== "home" && state !== "shake")) return;
  pageDrag = {
    id: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    samples: [{ y: e.clientY, t: e.timeStamp }], // vị trí ngón tay gần đây, để tính tốc độ vuốt
    startSlide: pageSlide, // chạm vào lúc đang trượt dở thì giữ lại được, kéo tiếp từ đó
    from: pageTarget,
    // Màn lắc trứng: chờ xem có phải vuốt xuống không đã (khi thử trên PC, vuốt kiểu khác vẫn là lắc)
    pending: state === "shake",
  };
  pageVel = 0;
});

window.addEventListener("pointermove", (e) => {
  const d = pageDrag;
  if (!d || e.pointerId !== d.id) return;
  if (d.pending) {
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) < PAGE_DRAG_START) return;
    if (dy <= Math.abs(dx) || state !== "shake") {
      pageDrag = null; // không phải vuốt xuống → không chuyển màn
      return;
    }
    d.pending = false;
    state = "home"; // bắt đầu kéo màn lắc trứng xuống
  }
  d.samples.push({ y: e.clientY, t: e.timeStamp });
  while (d.samples.length > 2 && e.timeStamp - d.samples[0].t > 100) d.samples.shift(); // giữ ~0.1 giây gần nhất
  pageSlide = clamp(d.startSlide + (d.startY - e.clientY) / height, 0, 1); // bám theo ngón tay
});

// Tốc độ ngón tay lúc thả (px/ms, dương = đi xuống). Dừng tay một lúc rồi mới thả thì coi như không có đà.
function dragVelocity(d, now) {
  const a = d.samples[0];
  const b = d.samples[d.samples.length - 1];
  if (now - b.t > 80 || b.t <= a.t) return 0;
  return (b.y - a.y) / (b.t - a.t);
}

// Thả tay ở đây thì về trang nào: hất nhanh theo hướng nào thì sang hướng đó,
// không thì phải kéo về phía trang kia quá PAGE_SWIPE_DISTANCE mới sang, chưa đủ thì trượt lại
function pageReleaseTarget(d, vy) {
  const movedUp = d.startY - d.samples[d.samples.length - 1].y;
  if (vy < -PAGE_FLICK_SPEED && movedUp > PAGE_FLICK_MIN) return 1;
  if (vy > PAGE_FLICK_SPEED && -movedUp > PAGE_FLICK_MIN) return 0;
  const toward = d.from === 0 ? pageSlide - d.startSlide : d.startSlide - pageSlide;
  return toward > PAGE_SWIPE_DISTANCE ? 1 - d.from : d.from;
}

function endPageDrag(e) {
  const d = pageDrag;
  if (!d || e.pointerId !== d.id) return;
  pageDrag = null;
  if (d.pending) return;
  if (e.type === "pointercancel") {
    pageTarget = d.from;
    return;
  }
  const vy = dragVelocity(d, e.timeStamp);
  pageTarget = pageReleaseTarget(d, vy);
  // Trượt tiếp theo đà ngón tay (đổi px/ms → trang/giây), nhưng không nhanh tới mức vượt quá trang đích
  const maxVel = PAGE_SPRING * Math.abs(pageTarget - pageSlide);
  pageVel = clamp((-vy * 1000) / height, -maxVel, maxVel);
}
window.addEventListener("pointerup", endPageDrag);
window.addEventListener("pointercancel", endPageDrag);

// iPhone: vuốt sang màn lắc trứng xong thì xin luôn quyền cảm biến, để vào là lắc được ngay.
// Nếu máy không coi cú vuốt là thao tác hợp lệ để hỏi quyền thì không sao: lần chạm sau sẽ hỏi.
// (touchend có thể tới trước hoặc sau pointerup nên tự tính trang đích nếu pointerup chưa tới)
canvas.addEventListener("touchend", (e) => {
  const d = pageDrag;
  const toEgg = d && !d.pending
    ? pageReleaseTarget(d, dragVelocity(d, e.timeStamp)) === 1
    : state === "home" && pageTarget === 1;
  if (toEgg) requestMotionPermission();
});

// ----- TẠM THỜI: vuốt/chạm để thử trên PC. Bản hoàn chỉnh chỉ dùng lắc → xoá khối này. -----
let pointer = null;

canvas.addEventListener("pointerdown", (e) => {
  pointer = { x: e.clientX, y: e.clientY };
  addShake(TAP_POWER);
});

canvas.addEventListener("pointermove", (e) => {
  if (!pointer) return;
  const dist = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
  pointer = { x: e.clientX, y: e.clientY };
  if (pageDrag) return; // có thể là vuốt xuống để về home → chưa tính là lắc
  addShake(Math.min((dist / Math.min(width, height)) * SWIPE_POWER, 0.03));
});

window.addEventListener("pointerup", () => (pointer = null));
window.addEventListener("pointercancel", () => (pointer = null));
// ----- HẾT KHỐI TẠM THỜI -----

// iPhone: nếu chưa có quyền cảm biến thì xin ở lần chạm này (chạm vào đâu cũng được, kể cả menu)
document.addEventListener("click", requestMotionPermission);

canvas.addEventListener("click", (e) => {
  if (state === "open" && button) {
    const { x, y, w, h } = button;
    if (e.clientX >= x && e.clientX <= x + w && e.clientY >= y && e.clientY <= y + h) {
      claimGift();
    }
  }
});

canvas.addEventListener("contextmenu", (e) => e.preventDefault());

// ---------------------------------------------------------------------------
// Vẽ từng màn hình
// ---------------------------------------------------------------------------
// Màn hình loading: ba quả trứng nhỏ nhảy lần lượt + thanh tiến trình
function renderLoading(alpha) {
  const { cx, cy, u } = layout;
  const ew = Math.max(26, 10 * u);
  const eh = ew / 0.76;
  const gap = ew * 1.7;
  const groundY = cy + eh * 0.5;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * gap;
    const jump = Math.max(0, Math.sin(time * 6 - i * 0.9)); // 0 = chạm đất, 1 = cao nhất

    // Bóng nhỏ lại khi trứng nhảy lên
    const shadow = 1 - jump * 0.4;
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.ellipse(x, groundY, ew * 0.45 * shadow, eh * 0.06 * shadow, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, groundY - eh / 2 - jump * eh * 0.6);
    drawEggBody(ew, eh, EGG_PALETTES[i]);
    ctx.restore();
  }

  drawProgressBar(loadShown, groundY + eh * 1.1, Math.min(width * 0.7, 340), Math.max(14, 3.4 * u));
  ctx.restore();
}

// Màn home: tạm thời để trống (chỉ có nền)
function renderHome() {}

function renderShake() {
  const { cx, cy, eggW } = layout;
  const angle =
    Math.sin(time * 32) * wobble * 0.22 +   // rung mạnh khi đang lắc
    Math.sin(time * 55) * progress * 0.025 + // càng gần vỡ càng run
    Math.sin(time * 2) * 0.03;               // lắc lư nhẹ khi đứng yên
  const dx = Math.sin(time * 41) * wobble * eggW * 0.06;

  drawShadow(cx + dx);
  drawEgg(cx + dx, cy, angle);
  drawProgressBar(progress, layout.bottomY, Math.min(width * 0.7, 360), Math.max(12, 2.6 * layout.u));
}

function renderOpen() {
  const { cx, cy, eggH, u } = layout;
  const t = openT;
  const color = RARITY[gift.rarity].color;
  const appear = clamp((t - 0.1) / 0.6, 0, 1);
  const gy = cy - eggH * 0.08 + Math.sin(time * 2) * u * 0.8;

  // Tia sáng xoay sau món quà, màu theo độ hiếm
  ctx.save();
  ctx.translate(cx, gy);
  ctx.rotate(time * 0.4);
  ctx.globalAlpha = appear * 0.25;
  ctx.fillStyle = color;
  const R = Math.hypot(width, height);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, a, a + Math.PI / 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Quầng sáng
  const glow = ctx.createRadialGradient(cx, gy, 0, cx, gy, eggH * 0.55);
  glow.addColorStop(0, color);
  glow.addColorStop(1, color + "00");
  ctx.globalAlpha = appear * 0.6;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;

  // Món quà bật ra
  const s = easeOutBack(appear);
  if (s > 0) {
    ctx.save();
    ctx.translate(cx, gy);
    ctx.scale(s, s);
    ctx.font = `${eggH * 0.5}px ${EMOJI_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(gift.icon, 0, 0);
    ctx.restore();
  }

  drawShellPieces(t);
  drawParticles(); // vẽ pháo giấy trước để không che chữ và nút

  // Tên quà & độ hiếm
  const textAlpha = clamp((t - 0.5) / 0.3, 0, 1);
  if (textAlpha > 0) {
    ctx.globalAlpha = textAlpha;
    drawText("Chúc mừng!", cx, layout.topY, 8 * u, "#ffffff", "800");
    const nameY = cy + eggH * 0.32;
    drawText(gift.name, cx, nameY, 7 * u, "#ffffff", "800");
    drawPill(RARITY[gift.rarity].label, cx, nameY + 9 * u, color);
    ctx.globalAlpha = 1;
  }

  // Nút "Nhận": thanh đếm ngược ngắn dần, hết thanh thì tự nhận (xem update())
  const btnAlpha = clamp((t - CLAIM_BUTTON_DELAY) / 0.3, 0, 1);
  button = null;
  if (btnAlpha > 0) {
    const timeLeft = 1 - clamp((t - CLAIM_BUTTON_DELAY) / AUTO_CLAIM_DELAY, 0, 1);
    ctx.globalAlpha = btnAlpha;
    button = drawButton("Nhận", cx, layout.bottomY, timeLeft);
    ctx.globalAlpha = 1;
  }

  // Chớp sáng lúc trứng vỡ
  const flash = 1 - t / 0.3;
  if (flash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flash * 0.85})`;
    ctx.fillRect(0, 0, width, height);
  }
}

// ---------------------------------------------------------------------------
// Lưu trên máy: quà đã nhận & cài đặt (localStorage có thể bị tắt trong vài WebView → bỏ qua lỗi)
// ---------------------------------------------------------------------------
const STORAGE_GIFTS = "lac-trung:gifts";
const STORAGE_SETTINGS = "lac-trung:settings";

function loadJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const giftCounts = loadJSON(STORAGE_GIFTS, {});                    // { id quà: số lần nhận }
const settings = { vibrate: true, ...loadJSON(STORAGE_SETTINGS, {}) };

// ---------------------------------------------------------------------------
// Menu trượt bên trái, 1 cấp (giao diện nằm trong index.html + style.css)
// ---------------------------------------------------------------------------
const menuButton = document.getElementById("menu-button");
const sideMenu = document.getElementById("side-menu");
const giftTotalEl = document.getElementById("gift-total");
const vibrateToggle = document.getElementById("vibrate-toggle");
let menuOpen = false;

function setMenuOpen(open) {
  menuOpen = open;
  document.body.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  sideMenu.inert = !open; // menu đóng thì không bấm/tab vào được
}

menuButton.addEventListener("click", () => setMenuOpen(true));
document.getElementById("menu-close").addEventListener("click", () => setMenuOpen(false));
document.getElementById("menu-backdrop").addEventListener("click", () => setMenuOpen(false));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuOpen) setMenuOpen(false);
});

// Bấm một mục trong menu: hiện chỉ đóng menu (chưa gắn chức năng cho từng mục, xem data-action trong index.html)
for (const item of sideMenu.querySelectorAll("[data-action]")) {
  item.addEventListener("click", () => setMenuOpen(false));
}

// Vuốt sang trái trên menu để đóng
let menuSwipe = null;
sideMenu.addEventListener("pointerdown", (e) => (menuSwipe = { x: e.clientX, y: e.clientY }));
sideMenu.addEventListener("pointercancel", () => (menuSwipe = null));
sideMenu.addEventListener("pointerup", (e) => {
  if (!menuSwipe) return;
  const dx = e.clientX - menuSwipe.x;
  const dy = e.clientY - menuSwipe.y;
  menuSwipe = null;
  if (dx < -60 && Math.abs(dx) > Math.abs(dy)) setMenuOpen(false);
});

// Số quà đã nhận, hiện trên mục "Quà của tôi"
function updateGiftTotal() {
  giftTotalEl.textContent = Object.values(giftCounts).reduce((sum, n) => sum + n, 0);
}

// "Rung khi trứng nứt": iPhone không hỗ trợ rung từ trang web nên ẩn mục này
if (!("vibrate" in navigator)) document.getElementById("vibrate-row").hidden = true;
vibrateToggle.checked = settings.vibrate;
vibrateToggle.addEventListener("change", () => {
  settings.vibrate = vibrateToggle.checked;
  saveJSON(STORAGE_SETTINGS, settings);
});

updateGiftTotal();

// ---------------------------------------------------------------------------
// Game loop
// ---------------------------------------------------------------------------
function update(dt) {
  time += dt;
  wobble *= Math.exp(-5 * dt);

  if (state === "loading") {
    // Thanh loading chạy đều, nhưng không vượt quá phần ảnh đã tải xong
    const loaded = ASSETS.filter((img) => img.complete).length / ASSETS.length;
    loadShown = Math.min(loaded, loadShown + dt / LOADING_MIN_TIME);
    if (loadShown >= 1) {
      state = "home";
      document.body.classList.add("ready"); // hiện nút menu
    }
  } else if (loadingAlpha > 0) {
    loadingAlpha = Math.max(0, loadingAlpha - dt / 0.4); // màn hình loading mờ dần trong 0.4 giây
  }

  if (state === "home" && !pageDrag) {
    // Đã thả tay: trượt nốt tới trang đích như một lò xo giảm chấn tới hạn — nối tiếp đà của ngón tay
    // rồi chậm dần, êm vào chỗ, không nảy quá (công thức chính xác nên mượt với mọi tốc độ khung hình)
    const x = pageSlide - pageTarget;
    const k = pageVel + PAGE_SPRING * x;
    const decay = Math.exp(-PAGE_SPRING * dt);
    pageSlide = clamp(pageTarget + (x + k * dt) * decay, 0, 1);
    pageVel = (pageVel - PAGE_SPRING * k * dt) * decay;
    if (Math.abs(pageSlide - pageTarget) < 0.002 && Math.abs(pageVel) < 0.05) {
      pageSlide = pageTarget;
      pageVel = 0;
    }
    if (pageSlide === 1) {
      state = "shake";
      lastShakeAt = time; // tính giờ hiện gợi ý từ lúc vào màn lắc trứng
    }
  }

  // Đã về tới home lúc trứng đang nứt dở → lần sau vào lại là trứng mới nguyên
  if (state === "home" && pageSlide === 0 && (progress > 0 || crackStage > 0)) resetEgg();

  if (state === "open") {
    openT += dt;
    // Không bấm "Nhận" thì tự nhận quà và sang quả trứng mới
    if (openT >= CLAIM_BUTTON_DELAY + AUTO_CLAIM_DELAY) claimGift();
  }

  // Không lắc quá IDLE_HINT_DELAY giây thì hiện dần gợi ý; lắc lại thì gợi ý mờ dần
  const wantHint = state === "shake" && time - lastShakeAt > IDLE_HINT_DELAY;
  hintAlpha += ((wantHint ? 1 : 0) - hintAlpha) * Math.min(1, dt * 6);

  updateParticles(dt);
}

function render() {
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  if (state === "loading") {
    renderLoading(1);
    return;
  }

  if (state === "home") {
    renderPages();
  } else if (state === "shake") {
    renderShake();
    drawParticles();
    if (hintAlpha > 0.01) drawShakeHint(hintAlpha);
  } else {
    renderOpen(); // tự vẽ pháo giấy bên dưới lớp chữ
  }

  // Tải xong: màn hình loading mờ dần, lộ ra màn home bên dưới
  if (loadingAlpha > 0) renderLoading(loadingAlpha);
}

// Màn lắc trứng như một tấm phủ trượt lên trên màn home:
// màn home phía dưới trượt chậm hơn và tối dần, tấm phía trên có bóng đổ ở mép
function renderPages() {
  const t = pageSlide;

  ctx.save();
  ctx.translate(0, -t * height * PAGE_PARALLAX);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);
  renderHome();
  ctx.restore();
  if (t <= 0) return;

  ctx.fillStyle = `rgba(10, 6, 30, ${PAGE_DIM * t})`;
  ctx.fillRect(0, 0, width, height);

  const top = (1 - t) * height;
  ctx.save();
  ctx.translate(0, top);
  const shadow = ctx.createLinearGradient(0, -40, 0, 0);
  shadow.addColorStop(0, "rgba(0, 0, 0, 0)");
  shadow.addColorStop(1, "rgba(0, 0, 0, 0.3)");
  ctx.fillStyle = shadow;
  ctx.fillRect(0, -40, width, 40);
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);
  renderShake();
  drawParticles();
  if (hintAlpha > 0.01) drawShakeHint(hintAlpha); // gợi ý đang hiện thì mờ dần theo
  ctx.restore();
}

let lastTime = performance.now();

function loop(now) {
  // dt tính bằng giây; giới hạn tối đa để tránh "nhảy cóc" khi chuyển tab rồi quay lại
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  if (!menuOpen) update(dt); // menu mở thì tạm dừng game
  render();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
