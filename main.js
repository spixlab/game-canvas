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

// weight càng lớn thì quà càng dễ ra (tổng weight = 100 nên weight cũng chính là % ra quà).
// Phần thưởng khi bấm "Nhận": gold = số vàng cộng vào ô vàng; item + count = cộng count vật phẩm item
// (khiên, chống trộm, đột kích, trộm) vào hàng ô vật phẩm. Quà vật phẩm có thể kèm cả vàng (có cả item và gold).
// id dùng để lưu quà đã nhận (đừng đổi id của quà đã phát).
// Ảnh của từng quà khai báo trong config.json, mục "assets.gifts", theo id
const GIFTS = [
  { id: "candy",     name: "Kẹo ngọt",         rarity: "common",    weight: 11, gold: 100 },
  { id: "balloon",   name: "Bóng bay",         rarity: "common",    weight: 10, gold: 150 },
  { id: "cookie",    name: "Bánh quy",         rarity: "common",    weight: 9,  gold: 200 },
  { id: "lollipop",  name: "Kẹo mút",          rarity: "common",    weight: 8,  gold: 250 },
  { id: "donut",     name: "Bánh donut",       rarity: "common",    weight: 7,  gold: 300 },
  { id: "teddy",     name: "Gấu bông",         rarity: "common",    weight: 5,  gold: 500 },
  { id: "shield",    name: "Khiên bảo vệ",     rarity: "rare",      weight: 6,  gold: 400,   item: "shield",    count: 1 },
  { id: "antiTheft", name: "Khoá chống trộm",  rarity: "rare",      weight: 5,  gold: 600,   item: "antiTheft", count: 1 },
  { id: "raid",      name: "Lượt đột kích",    rarity: "rare",      weight: 5,  gold: 700,   item: "raid",      count: 1 },
  { id: "steal",     name: "Lượt trộm",        rarity: "rare",      weight: 4,  gold: 800,   item: "steal",     count: 1 },
  { id: "mystery",   name: "Hộp quà bí ẩn",    rarity: "rare",      weight: 6,  gold: 1000 },
  { id: "clover",    name: "Cỏ bốn lá",        rarity: "rare",      weight: 5,  gold: 1500 },
  { id: "star",      name: "Ngôi sao may mắn", rarity: "rare",      weight: 4,  gold: 2000 },
  { id: "rainbow",   name: "Cầu vồng",         rarity: "rare",      weight: 3,  gold: 3000 },
  { id: "diamond",   name: "Viên kim cương",   rarity: "epic",      weight: 4,  gold: 5000 },
  { id: "crystal",   name: "Quả cầu pha lê",   rarity: "epic",      weight: 3,  gold: 8000 },
  { id: "unicorn",   name: "Kỳ lân",           rarity: "epic",      weight: 2,  gold: 12000 },
  { id: "crown",     name: "Vương miện vàng",  rarity: "legendary", weight: 2,  gold: 25000 },
  { id: "moneybag",  name: "Túi vàng",         rarity: "legendary", weight: 1,  gold: 50000 },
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

// Đường dẫn mọi ảnh (nút, ô vàng, icon menu, ảnh quà...) nằm trong file này, xem assets/CREDITS.md
const CONFIG_FILE = "config.json";

const CRACK_POINTS = 10;    // số đoạn của đường nứt chính
const CRACK_START = 0.1;    // tiến độ bắt đầu xuất hiện vết nứt
const CRACK_FULL = 0.85;    // tiến độ vết nứt chạy hết ngang quả trứng

const TEXT_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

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
let claimedAt = null;     // openT lúc bấm nhận quà vàng: vẫn ở màn quà cho xu bay xong rồi mới sang trứng mới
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
// Kích thước của game (px theo toạ độ vẽ). Điện thoại: đúng bằng màn hình.
// Màn hình lớn (máy tính bảng, PC): cả game vẽ trong một khung dọc ở giữa màn hình và được phóng to đều,
// nên chữ, icon, khoảng cách giữ đúng tỉ lệ như trên điện thoại; phần màn hình hai bên khung chỉ có nền
let width = 0;
let height = 0;
const layout = {};
let bgGradient = null;
let pixelRatio = 1; // số điểm ảnh thật cho mỗi px của game (mật độ điểm ảnh của máy × mức phóng to)
const STAGE_MAX_ASPECT = 0.75; // khung game rộng tối đa 0.75 lần chiều cao (máy tính bảng dọc vừa khít)...
const STAGE_MIN_WIDTH = 360;   // ...nhưng không hẹp hơn chừng này px (trừ khi màn hình hẹp hơn)
// Khung rộng hơn STAGE_REF_W px và cao hơn STAGE_REF_H px thì phóng to cả game, giữ khung ở cỡ tương đương
// một điện thoại lớn; điện thoại (kể cả máy lớn như 430×932) không bị phóng to
const STAGE_REF_W = 430;
const STAGE_REF_H = 760;
// Cả màn hình thật, tính theo toạ độ của game: x = mép trái màn hình (âm nếu khung game ở giữa), w = bề ngang;
// scale = mức phóng to (1 trên điện thoại)
const view = { x: 0, w: 0, scale: 1 };

// Vùng an toàn của màn hình (tai thỏ, thanh home trên iPhone) để giao diện không bị che.
// Canvas không đọc được env() của CSS nên đo qua một thẻ ẩn (không hiện gì, không bấm được).
const safe = { top: 0, right: 0, bottom: 0, left: 0 };
const safeProbe = document.createElement("div");
safeProbe.style.cssText =
  "position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;" +
  "padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
document.body.appendChild(safeProbe);

// Đọc vùng an toàn rồi đổi sang toạ độ của game (khung game ở giữa thì phần che ở 2 mép màn hình
// có thể nằm ngoài khung: chỉ tính phần lấn vào khung)
function readSafeArea(stageLeft, stageRight, scale) {
  const cs = getComputedStyle(safeProbe);
  safe.top = (parseFloat(cs.paddingTop) || 0) / scale;
  safe.right = Math.max(0, (parseFloat(cs.paddingRight) || 0) - stageRight) / scale;
  safe.bottom = (parseFloat(cs.paddingBottom) || 0) / scale;
  safe.left = Math.max(0, (parseFloat(cs.paddingLeft) || 0) - stageLeft) / scale;
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const screenW = window.innerWidth;
  const screenH = window.innerHeight;
  // Khung game: căn giữa, cao bằng màn hình, rộng tối đa STAGE_MAX_ASPECT lần chiều cao
  const stageW = Math.min(screenW, Math.max(STAGE_MIN_WIDTH, screenH * STAGE_MAX_ASPECT));
  const stageX = (screenW - stageW) / 2;
  const scale = Math.max(1, Math.min(stageW / STAGE_REF_W, screenH / STAGE_REF_H));
  view.scale = scale;
  view.x = -stageX / scale;
  view.w = screenW / scale;
  width = stageW / scale;
  height = screenH / scale;
  pixelRatio = dpr * scale;
  readSafeArea(stageX, screenW - stageX - stageW, scale);
  canvas.width = Math.floor(screenW * dpr);
  canvas.height = Math.floor(screenH * dpr);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, stageX * dpr, 0);

  layout.u = Math.min(width, height, 700) / 100; // đơn vị co giãn cho chữ & chi tiết
  layout.eggH = Math.min(height * 0.4, (width * 0.7) / 0.76);
  layout.eggW = layout.eggH * 0.76;
  layout.cx = width / 2;
  layout.cy = height * 0.47;
  layout.topY = height * 0.13;
  layout.bottomY = height * 0.86;

  bgGradient = ctx.createRadialGradient(
    layout.cx, layout.cy, 0,
    layout.cx, layout.cy, Math.hypot(view.w, height) * 0.6
  );
  bgGradient.addColorStop(0, "#6d28d9");
  bgGradient.addColorStop(1, "#1e1b4b");
}

window.addEventListener("resize", resize);
resize();

// Vị trí ngón tay / chuột theo toạ độ của game
function gameX(e) {
  return e.clientX / view.scale + view.x;
}
function gameY(e) {
  return e.clientY / view.scale;
}

// Tô kín cả màn hình thật (cả hai bên khung game trên màn hình lớn) bằng fillStyle đang đặt
function fillScreen() {
  ctx.fillRect(view.x - 1, 0, view.w + 2, height);
}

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

// Chữ căn giữa; dài quá khoảng trống giữa 2 hộp nút hai bên thì tự nhỏ lại cho vừa (không bị hộp che)
function drawText(text, x, y, size, color, weight = "700") {
  const maxW = Math.min(width * 0.9, centerMaxWidth());
  ctx.font = `${weight} ${size}px ${TEXT_FONT}`;
  const w = ctx.measureText(text).width;
  if (w > maxW) ctx.font = `${weight} ${size * (maxW / w)}px ${TEXT_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// Phần thưởng vàng trên màn mở quà: đồng xu + "+số vàng" (chữ vàng viền nâu, cùng kiểu ô vàng ở trên).
// Quà vật phẩm không hiện ảnh nhỏ ở đây: khi nhận, chính ảnh món quà bay vào ô vật phẩm (xem renderOpen).
// Đã bấm nhận và xu đã bung ra thì không vẽ nữa
function drawGiftReward(g, x, y) {
  if (!(g.gold > 0)) return;
  const size = 6.5 * layout.u;
  const text = `+${formatAmount(g.gold)}`;
  ctx.font = `900 ${size}px ${TEXT_FONT}`;
  const tw = ctx.measureText(text).width;
  const coin = size * 1.5;
  const gap = size * 0.3;
  const left = x - (coin + gap + tw) / 2;
  rewardIconAt.gold = { x: left + coin / 2, y, size: coin }; // chỗ xu bay ra khi nhận quà
  if (claimedAt !== null && !rewardWaiting("gold")) return;
  ctx.save();
  setShadow("rgba(0, 0, 0, 0.35)", 6, 0, 3);
  drawImageContain(uiImg.goldCoin, left, y - coin / 2, coin, coin);
  ctx.restore();
  const tx = left + coin + gap;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#5a3516";
  ctx.lineWidth = size * 0.2;
  ctx.strokeText(text, tx, y + size * 0.08);
  ctx.strokeText(text, tx, y);
  ctx.fillStyle = "#fde047";
  ctx.fillText(text, tx, y);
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
  const bw = Math.min(width * 0.7, 300, centerMaxWidth());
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
// Ảnh: đọc đường dẫn trong config.json rồi tải hết trong lúc hiện màn hình loading,
// để khi vào game là đã có đủ ảnh
// ---------------------------------------------------------------------------
const ASSETS = [];          // các ảnh màn hình loading phải chờ (ảnh lỗi cũng tính là xong để game không bị kẹt)
let configLoaded = false;   // đã đọc xong config.json (kể cả khi đọc lỗi)
const uiImg = {};           // nút menu, ô vàng, ô kim cương, hình gợi ý lắc, nút "+" ô vật phẩm (mục "assets.ui")
const menuIconImg = {};     // icon trong menu theo id dòng menu (mục "assets.menuIcons")
const giftImg = {};         // ảnh quà theo id quà (mục "assets.gifts")
const itemImg = {};         // ảnh vật phẩm (khiên, chống trộm...) theo id (mục "assets.items")
// Nút ở 2 cột hai bên màn hình, từ trên xuống (mục "sideButtons"):
// { id, label, img, progress: { value, max, rewardImg } | null, countdownEnd: thời điểm hết giờ (ms) | null }
const sideButtons = { left: [], right: [] };
const SIDE_VISIBLE_DEFAULT = 6;         // số icon hiện trong mỗi hộp nếu config.json không ghi "sideButtons.visible"
let sideVisible = SIDE_VISIBLE_DEFAULT; // số icon hiện trong mỗi hộp ("sideButtons.visible")
// Vị trí cuộn của mỗi hộp, tính bằng số icon (0 = icon đầu tiên nằm trên cùng); pos chạy dần tới target,
// drag = đang kéo bằng tay
const sideScroll = { left: { pos: 0, target: 0, drag: false }, right: { pos: 0, target: 0, drag: false } };
let goldFrameSlice = 0;     // bề rộng mỗi đầu khung số vàng trong file ảnh ("goldFrameSlice")
let diamondFrameSlice = 0;  // như trên, cho khung số kim cương ("diamondFrameSlice")

function loadImage(src) {
  const img = new Image();
  img.src = src;
  ASSETS.push(img);
  return img;
}

// Tạo ảnh cho mọi đường dẫn trong một mục của config.json; báo trong Console nếu thiếu ảnh bắt buộc
function loadImageGroup(paths, groupName, requiredKeys, target) {
  for (const [key, src] of Object.entries(paths || {})) target[key] = loadImage(src);
  for (const key of requiredKeys) {
    if (!target[key]) console.warn(`${CONFIG_FILE}: thiếu đường dẫn ảnh "assets.${groupName}.${key}"`);
  }
}

async function loadConfig() {
  try {
    // "no-cache": luôn hỏi lại máy chủ để sửa config.json là có hiệu lực ngay
    const res = await fetch(CONFIG_FILE, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const config = await res.json();
    const assets = config.assets || {};
    loadImageGroup(assets.ui, "ui", ["menuButton", "goldCoin", "goldFrame", "goldAdd", "diamondCoin", "diamondFrame", "diamondAdd",
      "shakeHint", "itemAdd"], uiImg);
    loadImageGroup(assets.menuIcons, "menuIcons", MENU_ITEMS.map((item) => item.id), menuIconImg);
    loadImageGroup(assets.gifts, "gifts", GIFTS.map((g) => g.id), giftImg);
    loadImageGroup(assets.items, "items", PLAYER_ITEMS, itemImg);
    const visible = Math.floor(Number(config.sideButtons?.visible));
    sideVisible = visible >= 1 ? visible : SIDE_VISIBLE_DEFAULT;
    for (const side of ["left", "right"]) {
      sideButtons[side] = (config.sideButtons?.[side] || []).map((b, i) => {
        const where = `${CONFIG_FILE}: nút "sideButtons.${side}[${i}]"`;
        if (!b.icon) console.warn(`${where} thiếu "icon"`);
        if (b.progress && !b.progress.reward) console.warn(`${where} thiếu ảnh phần thưởng "progress.reward"`);
        const button = {
          id: String(b.id ?? `${side}${i}`), label: String(b.label ?? ""), img: b.icon ? loadImage(b.icon) : null,
          progress: null, countdownEnd: null,
        };
        applySideState(button, b, where);
        return button;
      });
    }
    goldFrameSlice = Number(config.goldFrameSlice) || 0;
    diamondFrameSlice = Number(config.diamondFrameSlice) || 0;
    setPlayer(config.player); // thông số người chơi (mục "player")
  } catch (err) {
    // Mở thẳng file index.html (file://) thì trình duyệt không cho đọc config.json: cần chạy qua máy chủ web
    console.error(`Không đọc được ${CONFIG_FILE}, game chạy không có ảnh:`, err);
  }
  configLoaded = true;
}

// Kiểu hiển thị của nút cột bên, đọc từ config.json hoặc setSideButton:
//   (không có gì)                         → chỉ có icon
//   progress: { value, max, reward }      → icon + thanh tiến độ value/max + ảnh phần thưởng ở cuối thanh
//   countdown: số giây còn lại            → icon + đồng hồ đếm ngược
//   countdown: "2026-12-10T20:00:00+07:00" (thời điểm kết thúc) → như trên
// Có cả hai thì hiện thanh tiến độ. Ghi null để bỏ.
function applySideState(button, info, where) {
  if (info.progress !== undefined) {
    const p = info.progress;
    if (!p) {
      button.progress = null;
    } else {
      // chỉ đổi những mục có trong p, ví dụ { value: 4 } giữ nguyên max và ảnh phần thưởng
      const old = button.progress || { value: 0, max: 1, rewardImg: null };
      button.progress = {
        value: p.value !== undefined ? Math.max(0, Number(p.value) || 0) : old.value,
        max: p.max !== undefined ? Math.max(1, Number(p.max) || 1) : old.max,
        rewardImg: p.reward !== undefined ? (p.reward ? loadImage(p.reward) : null) : old.rewardImg,
      };
    }
  }
  if (info.countdown !== undefined) {
    const c = info.countdown;
    if (c === null || c === "") {
      button.countdownEnd = null;
    } else if (typeof c === "number" || /^\s*\d+(\.\d+)?\s*$/.test(c)) {
      button.countdownEnd = Date.now() + Math.max(0, Number(c)) * 1000; // số giây tính từ lúc nhận
    } else {
      const end = Date.parse(c);
      if (Number.isNaN(end)) console.warn(`${where}: "countdown" không đọc được: ${c}`);
      button.countdownEnd = Number.isNaN(end) ? null : end;
    }
  }
}

// Cập nhật kiểu hiển thị của một nút cột bên theo id, ví dụ (app/server gọi khi số liệu đổi):
//   setSideButton("quests", { progress: { value: 4 } })
//   setSideButton("spin", { countdown: 3600 })      // còn 1 giờ
//   setSideButton("event", { countdown: null })     // bỏ đồng hồ
function setSideButton(id, info) {
  const button = [...sideButtons.left, ...sideButtons.right].find((b) => b.id === String(id));
  if (!button) {
    console.warn(`setSideButton: không có nút "${id}"`);
    return;
  }
  applySideState(button, info || {}, `setSideButton("${id}")`);
}

// Phần ảnh đã tải xong (0 → 1), cho thanh loading
function assetProgress() {
  if (!configLoaded) return 0;
  if (ASSETS.length === 0) return 1;
  return ASSETS.filter((img) => img.complete).length / ASSETS.length;
}

// ---------------------------------------------------------------------------
// Gợi ý: bàn tay cầm điện thoại đang lắc
// Hình mặc định lấy từ emoji "Selfie" của bộ Microsoft Fluent UI Emoji (giấy phép MIT),
// đã cắt gọn còn bàn tay + điện thoại — xem assets/hand-phone.svg và assets/LICENSE-fluentui-emoji.txt
// ---------------------------------------------------------------------------
// Tỉ lệ rộng / cao của hình, lấy theo kích thước ảnh
function handRatio() {
  const img = uiImg.shakeHint;
  return img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 11.6 / 16.8;
}

// Vẽ sẵn SVG ra một canvas phụ đúng kích thước màn hình, để không phải vẽ lại SVG mỗi khung hình
let handSprite = null;
function getHandSprite(w, h) {
  const img = uiImg.shakeHint;
  if (!img || !img.complete || !img.naturalWidth) return null; // chưa tải xong hoặc lỗi
  const pw = Math.round(w * pixelRatio);
  const ph = Math.round(h * pixelRatio);
  if (!handSprite || handSprite.width !== pw || handSprite.height !== ph) {
    handSprite = document.createElement("canvas");
    handSprite.width = pw;
    handSprite.height = ph;
    handSprite.getContext("2d").drawImage(img, 0, 0, pw, ph);
  }
  return handSprite;
}

function drawShakeHint(alpha) {
  const { cx, cy } = layout;
  const ratio = handRatio();
  const H = Math.min(height * 0.36, (width * 0.6) / ratio); // chiều cao hình (px)
  const W = H * ratio;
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
  fillScreen();
  const glow = ctx.createRadialGradient(phoneX, phoneY, 0, phoneX, phoneY, H * 0.75);
  glow.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  fillScreen();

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
  claimedAt = null;
  gift = null;
  button = null;
  lastShakeAt = time;
  state = "shake";
}

// Nhận quà (bấm "Nhận" hoặc tự nhận): lưu vào "Quà của tôi" rồi sang quả trứng mới.
// Phần thưởng bay vào ô của nó: vật phẩm bay trước (vào ô vật phẩm), xu bay sau (vào ô vàng).
// Ở lại màn quà cho bay xong hết mới sang trứng mới (xem update())
function claimGift() {
  if (claimedAt !== null) return; // đã nhận rồi, đang chờ phần thưởng bay
  giftCounts[gift.id] = (giftCounts[gift.id] || 0) + 1;
  saveJSON(STORAGE_GIFTS, giftCounts);
  updateGiftTotal();
  let goldDelay = 0;
  if (gift.item && gift.count > 0) {
    // ô vật phẩm giữ số cũ, tới khi món quà bay tới mới tăng (gọi trước setPlayer)
    if (itemShown[gift.item] === undefined) itemShown[gift.item] = player.items[gift.item];
    spawnRewards("item", gift.item, gift.count, 1, 0); // chính ảnh món quà bay vào ô vật phẩm
    // số vật phẩm thật được cộng + lưu ngay (vượt giới hạn vẫn cộng, phần vượt hiện ở nhãn cam)
    setPlayer({ items: { [gift.item]: player.items[gift.item] + gift.count } });
    // xu bung ra trong lúc món quà đang bay, món quà chạm ô thì xu đầu tiên bắt đầu bay
    goldDelay = REWARD_FLY_TIME;
  }
  if (gift.gold > 0) {
    // 100 vàng → 8 xu, 50.000 vàng → 13 xu
    const n = clamp(Math.round(4 + Math.log10(gift.gold) * 2), 6, 14);
    spawnRewards("gold", null, gift.gold, n, goldDelay); // gọi trước setGold: ô vàng tăng dần theo từng xu
    setGold(gold + gift.gold); // số vàng thật được cộng + lưu ngay
  }
  if (flyingRewards.length > 0) {
    claimedAt = openT;
    button = null;
    return;
  }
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
    startX: gameX(e),
    startY: gameY(e),
    samples: [{ y: gameY(e), t: e.timeStamp }], // vị trí ngón tay gần đây, để tính tốc độ vuốt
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
    const dx = gameX(e) - d.startX;
    const dy = gameY(e) - d.startY;
    if (Math.hypot(dx, dy) < PAGE_DRAG_START) return;
    if (dy <= Math.abs(dx) || state !== "shake") {
      pageDrag = null; // không phải vuốt xuống → không chuyển màn
      return;
    }
    d.pending = false;
    state = "home"; // bắt đầu kéo màn lắc trứng xuống
  }
  d.samples.push({ y: gameY(e), t: e.timeStamp });
  while (d.samples.length > 2 && e.timeStamp - d.samples[0].t > 100) d.samples.shift(); // giữ ~0.1 giây gần nhất
  pageSlide = clamp(d.startSlide + (d.startY - gameY(e)) / height, 0, 1); // bám theo ngón tay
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
  pointer = { x: gameX(e), y: gameY(e) };
  addShake(TAP_POWER);
});

canvas.addEventListener("pointermove", (e) => {
  if (!pointer) return;
  const dist = Math.hypot(gameX(e) - pointer.x, gameY(e) - pointer.y);
  pointer = { x: gameX(e), y: gameY(e) };
  if (pageDrag) return; // có thể là vuốt xuống để về home → chưa tính là lắc
  addShake(Math.min((dist / Math.min(width, height)) * SWIPE_POWER, 0.03));
});

window.addEventListener("pointerup", () => (pointer = null));
window.addEventListener("pointercancel", () => (pointer = null));
// ----- HẾT KHỐI TẠM THỜI -----

// iPhone: nếu chưa có quyền cảm biến thì xin ở lần chạm này (chạm vào đâu cũng được, kể cả menu)
document.addEventListener("click", requestMotionPermission);

canvas.addEventListener("click", (e) => {
  if (uiGesture || menuOpen) return; // chạm vào giao diện (nút menu, menu...) không tính là bấm "Nhận"
  if (state === "open" && button) {
    const { x, y, w, h } = button;
    if (gameX(e) >= x && gameX(e) <= x + w && gameY(e) >= y && gameY(e) <= y + h) {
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
  fillScreen();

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
  drawProgressBar(progress, layout.bottomY, Math.min(width * 0.7, 360, centerMaxWidth()), Math.max(12, 2.6 * layout.u));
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
  const R = Math.hypot(view.w, height); // phủ tới mép màn hình thật (cả hai bên khung game trên màn hình lớn)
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
  fillScreen();
  ctx.globalAlpha = 1;

  // Món quà bật ra. Quà vật phẩm: khi nhận, chính món quà này bay vào ô vật phẩm (không vẽ ở đây nữa)
  const s = easeOutBack(appear);
  const giftSize = eggH * 0.6;
  if (gift.item) rewardIconAt.item = { x: cx, y: gy, size: giftSize * s };
  const flewAway = gift.item && claimedAt !== null && !rewardWaiting("item");
  if (s > 0 && !flewAway) {
    ctx.save();
    ctx.translate(cx, gy);
    ctx.scale(s, s);
    drawImageContain(giftImg[gift.id], -giftSize / 2, -giftSize / 2, giftSize, giftSize);
    ctx.restore();
  }

  drawShellPieces(t);
  drawParticles(); // vẽ pháo giấy trước để không che chữ và nút

  // Tên quà & phần thưởng
  const textAlpha = clamp((t - 0.5) / 0.3, 0, 1);
  if (textAlpha > 0) {
    ctx.globalAlpha = textAlpha;
    // Nằm dưới hàng ô vật phẩm ở trên cùng để không bị che
    const titleY = Math.max(layout.topY, (hud.bottom || 0) + 4 * u + 14);
    drawText("Chúc mừng!", cx, titleY, 8 * u, "#ffffff", "800");
    const nameY = cy + eggH * 0.32;
    drawText(gift.name, cx, nameY, 7 * u, "#ffffff", "800");
    drawGiftReward(gift, cx, nameY + 10 * u); // không hiện chữ độ hiếm, độ hiếm chỉ thể hiện qua màu tia sáng
    ctx.globalAlpha = 1;
  }

  // Nút "Nhận": thanh đếm ngược ngắn dần, hết thanh thì tự nhận (xem update())
  // Đã nhận (đang chờ xu bay): nút mờ dần đi và không bấm được nữa
  const claimed = claimedAt !== null;
  const btnAlpha = clamp((t - CLAIM_BUTTON_DELAY) / 0.3, 0, 1) * (claimed ? 1 - clamp((t - claimedAt) / 0.2, 0, 1) : 1);
  button = null;
  if (btnAlpha > 0) {
    const timeLeft = claimed ? 0 : 1 - clamp((t - CLAIM_BUTTON_DELAY) / AUTO_CLAIM_DELAY, 0, 1);
    ctx.globalAlpha = btnAlpha;
    const rect = drawButton("Nhận", cx, layout.bottomY, timeLeft);
    if (!claimed) button = rect;
    ctx.globalAlpha = 1;
  }

  // Chớp sáng lúc trứng vỡ
  const flash = 1 - t / 0.3;
  if (flash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flash * 0.85})`;
    fillScreen();
  }
}

// ---------------------------------------------------------------------------
// Lưu trên máy: quà đã nhận & cài đặt (localStorage có thể bị tắt trong vài WebView → bỏ qua lỗi)
// ---------------------------------------------------------------------------
const STORAGE_GIFTS = "lac-trung:gifts";
const STORAGE_SETTINGS = "lac-trung:settings";
const STORAGE_GOLD = "lac-trung:gold";
const STORAGE_DIAMOND = "lac-trung:diamond";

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
// Giao diện vẽ trong canvas: ô số vàng + nút menu + hàng ô vật phẩm (phía trên) và menu trượt bên phải (1 cấp)
// ---------------------------------------------------------------------------
const GOLD_FONT = `900 18px ${TEXT_FONT}`;
const GOLD_PULSE_TIME = 0.45; // thời gian ô vàng / ô vật phẩm nảy lên khi được cộng (giây)
// Phần thưởng bay khi nhận quà: bung ra từ ảnh phần thưởng → lơ lửng chờ lượt → bay vào ô vàng / ô vật phẩm
const REWARD_BURST_TIME = 0.25; // thời gian bung ra (giây)
const REWARD_STAGGER = 0.035;   // các đồng xu (vật phẩm) lần lượt bay đi, cách nhau (giây)
const REWARD_FLY_TIME = 0.45;   // thời gian bay từ chỗ bung ra tới ô (giây)
const REWARD_HIT_TIME = 0.18;   // mỗi lần chạm ô: ô giật nhẹ + loé sáng (giây)
const ITEM_FONT_SIZE = 12; // cỡ chữ nhãn số lượng ô vật phẩm; chữ dài quá chỗ thì tự nhỏ lại (tối thiểu 8px)
// Hai cột nút hai bên màn hình (danh sách nút: "sideButtons" trong config.json).
// Mỗi cột nằm trong một hộp, hiện tối đa "sideButtons.visible" icon (mặc định 6); nhiều hơn thì có mũi tên
// ở 2 đầu hộp và kéo lên / xuống (hoặc bấm mũi tên, lăn chuột) để xem các icon còn lại
const SIDE_COL_W = 60;      // bề ngang phần vẽ mỗi nút (px)
const SIDE_BOX_W = 66;      // bề ngang hộp (px)
const SIDE_BOX_PAD = 4;     // khoảng đệm trên / dưới trong hộp (px)
const SIDE_BOX_BG = "rgba(24, 10, 60, 0.22)"; // nền hộp: tím đậm, trong suốt nhiều, không viền; 2 đầu bo tròn hẳn
const SIDE_ARROW_H = 14;    // chỗ cho mũi tên ở mỗi đầu hộp (chỉ có khi còn icon bị ẩn)
const SIDE_CIRCLE_MIN = 28; // màn hình thấp quá: bớt số icon hiện để nền tròn không nhỏ hơn chừng này (px)
const SIDE_DRAG_START = 8;  // kéo quá chừng này px theo chiều dọc mới tính là cuộn hộp (chưa tới thì là bấm nút)
const SIDE_GAP = 4;         // khoảng cách giữa 2 nút trong cột (px)
const SIDE_CIRCLE_MAX = 50; // đường kính tối đa của nền tròn mỗi nút (px); màn hình thấp thì nút nhỏ lại
// Ảnh to hơn nền tròn (1.15 lần đường kính) và đặt lệch lên: đáy ảnh nằm trong nền tròn,
// phần trên thò ra ngoài nền tròn
const SIDE_ICON_RATIO = 1.15;
const SIDE_ICON_SINK = 0.75; // đáy ảnh nằm dưới tâm nền tròn chừng này lần bán kính
// Chiều cao phần vẽ của mỗi nút (từ đỉnh ảnh tới đáy nền tròn), tính theo số lần đường kính nền tròn
const SIDE_CONTENT_RATIO = SIDE_ICON_RATIO + (1 - SIDE_ICON_SINK) / 2;
const SIDE_PLATE_TOP = "#c4b5fd";    // màu nền tròn ở trên
const SIDE_PLATE_BOTTOM = "#7c3aed"; // màu nền tròn ở dưới
// Thanh tiến độ và nhãn đếm ngược đè lên phần dưới nền tròn + icon, không chiếm thêm chỗ:
// nút có thanh / nhãn vẫn cao bằng nút thường. Kích thước tính cho nền tròn to nhất, nút nhỏ lại thì co theo
const SIDE_OVERLAY_LIFT = 5; // đường giữa của thanh / nhãn nằm trên đáy nền tròn chừng này px
const SIDE_LABEL_H = 14;     // chiều cao thanh tiến độ và nhãn đếm ngược (2 kiểu to bằng nhau)
// Kiểu "thanh tiến độ + phần thưởng" (mục "progress" của nút): ảnh phần thưởng đè lên cuối thanh
const SIDE_BAR_W_RATIO = 0.95; // bề dài thanh = 0.95 lần đường kính nền tròn (cỡ nhãn đếm ngược dài nhất)
const SIDE_REWARD_SIZE = 22;   // kích thước ảnh phần thưởng (px)
// Kiểu "đếm ngược" (mục "countdown" của nút): nhãn thời gian
const SIDE_TIMER_FONT_SIZE = 10; // cỡ chữ (px); chữ dài quá bề ngang cột thì tự nhỏ lại
const SIDE_TIMER_BG = "rgba(46, 16, 101, 0.92)"; // nền nhãn (tím đậm), chữ trắng
const ITEM_BONUS_FONT_SIZE = 9;     // cỡ chữ nhãn "+phần vượt giới hạn" (nhỏ hơn chữ số lượng)
const ITEM_BONUS_H = 13;            // chiều cao nhãn "+phần vượt giới hạn" (px)
const ITEM_BONUS_COLOR = "#f97316"; // màu nền nhãn "+phần vượt giới hạn" (chữ trắng); khác màu xanh của nút "+"
const ITEM_SLOT_MAX = 96; // bề ngang tối đa dành cho mỗi ô vật phẩm (px)
const ITEM_SLOT_MIN = 64; // màn hình rộng: mỗi ô cần ít nhất chừng này px thì mới đặt cùng hàng với nút menu
const ITEM_PILL_H = 18;   // chiều cao nhãn số lượng của ô vật phẩm (px)
// Số vàng / số vật phẩm hiện gọn: dưới 1.000 hiện đủ, từ 1.000 trở lên rút gọn theo đơn vị, giữ tối đa 2 chữ số thập phân
// 999 → 999 · 1,250 → 1.25K · 10,000 → 10K · 123,456 → 123.45K · 100,460,000 → 100.46M · 2,257,567,700 → 2.25B
// Phần lẻ bị cắt bỏ chứ không làm tròn lên, để không bao giờ hiện nhiều hơn số thật (999,999 → 999.99K)
const AMOUNT_UNITS = ["", "K", "M", "B", "T", "Q"]; // nghìn, triệu, tỷ, nghìn tỷ, triệu tỷ
const amountNumberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function formatAmount(amount) {
  let unit = 0;
  let unitSize = 1;
  while (amount >= unitSize * 1000 && unit < AMOUNT_UNITS.length - 1) {
    unit++;
    unitSize *= 1000;
  }
  if (unit === 0) return String(amount);
  const step = unitSize / 100; // tính bằng số nguyên để không sai số khi cắt phần lẻ
  const shown = Math.floor(amount / step) / 100;
  return amountNumberFormat.format(shown) + AMOUNT_UNITS[unit];
}

const MENU_MAX_WIDTH = 320;   // menu rộng 88% màn hình, tối đa chừng này px
const MENU_TEXT = "#f5f3ff";
const MENU_ACCENT = "#f97316";
const MENU_SURFACE = "rgba(255, 255, 255, 0.07)";
const MENU_SURFACE_PRESSED = "rgba(255, 255, 255, 0.14)";

// Các dòng trong menu. Bấm "Quà của tôi"/"Thể lệ" hiện chỉ đóng menu (chưa gắn chức năng).
// Icon của từng dòng khai báo trong config.json, mục "assets.menuIcons", theo id
const MENU_ITEMS = [
  { id: "gifts", label: "Quà của tôi", badge: true },
  { id: "rules", label: "Thể lệ" },
  // iPhone không hỗ trợ rung từ trang web nên ẩn mục này
  { id: "vibrate", label: "Rung khi trứng nứt", toggle: true, hidden: !("vibrate" in navigator) },
].filter((item) => !item.hidden);

// Hàng ô vật phẩm ngay dưới nút menu, từ trái sang phải. Số lượng lấy từ "player.items" trong config.json,
// giới hạn từ "player.itemLimits", ảnh từ "assets.items", theo id. Hiện dạng "số hiện có/giới hạn";
// có nhiều hơn giới hạn thì hiện "giới hạn/giới hạn" kèm nhãn nhỏ "+phần vượt" (ví dụ có 50, giới hạn 20 → 20/20 +30)
const PLAYER_ITEMS = [
  "shield",    // số khiên
  "antiTheft", // số chống trộm
  "raid",      // số lượt đột kích
  "steal",     // số lượt trộm
];

// Thông số người chơi, lấy từ mục "player" trong config.json (xem setPlayer bên dưới)
const player = {
  id: "",
  username: "",
  name: "",
  level: null,   // null = không hiện nhãn level
  avatar: null,  // ảnh đại diện (Image)
  items: Object.fromEntries(PLAYER_ITEMS.map((id) => [id, 0])),         // số lượng từng vật phẩm
  itemLimits: Object.fromEntries(PLAYER_ITEMS.map((id) => [id, null])), // giới hạn từng vật phẩm (null = không có)
};
let gold = 0;
let goldText = "0";
let goldPulse = 0;        // ô vàng nảy lên khi vừa được cộng vàng: 1 → 0 trong GOLD_PULSE_TIME giây
let goldShown = 0;        // số vàng đang hiện ở ô vàng: chạy dần lên theo từng đồng xu bay tới
let goldHit = 0;          // 1 → 0 mỗi khi một đồng xu chạm ô vàng (giật nhẹ + loé sáng)
const flyingRewards = []; // vật phẩm / đồng xu đang bay từ phần thưởng trên màn quà lên ô của nó
const rewardIconAt = {};  // vị trí ảnh phần thưởng trên màn mở quà (theo loại "item" / "gold") = chỗ bay ra
const itemPulse = {};     // như goldPulse, cho từng ô vật phẩm (theo id vật phẩm)
const itemShown = {};     // số vật phẩm đang hiện ở ô (chỉ có khi vật phẩm đang bay tới), tăng khi vật phẩm chạm ô
const itemHit = {};       // như goldHit, cho từng ô vật phẩm
let diamond = 0;
let diamondText = "0";
let giftTotal = 0;        // số quà đã nhận, hiện trên mục "Quà của tôi"
let menuOpen = false;
let menuPos = 0;          // menu đang trượt tới đâu: 0 = đóng hẳn, 1 = mở hẳn
let hudAlpha = 0;         // độ hiện của ô vàng + nút menu, hiện dần sau khi loading xong
let vibrateKnob = settings.vibrate ? 1 : 0; // vị trí núm công tắc rung, chạy dần cho mượt
let uiPress = null;       // ngón tay đang nhấn vào giao diện
let uiGesture = false;    // lần chạm gần nhất là vào giao diện (không tính là chạm/vuốt cho game)
const hud = {};           // vùng bấm của ô vàng + nút menu (tính lại mỗi khung hình)
const menuRects = { items: [] }; // vùng bấm trong menu

function setMenuOpen(open) {
  menuOpen = open;
}

// Số vàng. Trong game chưa có cách kiếm vàng: số vàng lấy từ "player.gold" trong config.json mỗi lần mở game
// (không có thì dùng số đã lưu trong trình duyệt); sau này app/server gọi setGold(số vàng) để cập nhật.
// Thử nhanh trên PC: gõ setGold(2257567700) trong Console.
function setGold(amount) {
  gold = Math.max(0, Math.floor(Number(amount) || 0));
  saveJSON(STORAGE_GOLD, gold); // lưu số thật ngay, dù hiệu ứng xu bay chưa xong
  if (!flyingRewards.some((r) => r.kind === "gold")) showGold(gold); // xu đang bay thì ô vàng chạy dần lên theo từng xu
}

function showGold(amount) {
  goldShown = amount;
  goldText = formatAmount(amount);
}

// Số kim cương: giống hệt số vàng, lấy từ "player.diamond" trong config.json; app/server gọi setDiamond(số).
function setDiamond(amount) {
  diamond = Math.max(0, Math.floor(Number(amount) || 0));
  diamondText = formatAmount(diamond);
  saveJSON(STORAGE_DIAMOND, diamond);
}

// Cập nhật thông số người chơi; chỉ đổi những mục có trong `info`,
// ví dụ setPlayer({ name: "An", level: 5 }), setPlayer({ items: { shield: 4 } }),
// hoặc setPlayer({ itemLimits: { shield: 5 } }).
// avatar là đường dẫn ảnh: file trong assets/ hoặc link ảnh trên mạng (https://...)
// Sau này app/server có thể gọi hàm này để đưa thông tin người chơi thật vào game.
function setPlayer(info) {
  if (!info) return;
  if (info.id !== undefined) player.id = String(info.id);
  if (info.username !== undefined) player.username = String(info.username);
  if (info.name !== undefined) player.name = String(info.name);
  if (info.level !== undefined) {
    // null hoặc "" = ẩn nhãn level (Number(null) là 0 nên phải xét riêng)
    const level = info.level === null || info.level === "" ? NaN : Math.floor(Number(info.level));
    player.level = Number.isFinite(level) ? level : null;
  }
  if (info.avatar !== undefined) player.avatar = info.avatar ? loadImage(info.avatar) : null;
  if (info.gold !== undefined) setGold(info.gold); // có thì dùng thay cho số đã lưu trong trình duyệt
  if (info.diamond !== undefined) setDiamond(info.diamond);
  for (const id of PLAYER_ITEMS) {
    const count = info.items?.[id];
    if (count !== undefined) player.items[id] = Math.max(0, Math.floor(Number(count) || 0));
    // Giới hạn: null hoặc "" = không có giới hạn, chỉ hiện số hiện có
    const limit = info.itemLimits?.[id];
    if (limit !== undefined) {
      player.itemLimits[id] = limit === null || limit === "" ? null : Math.max(0, Math.floor(Number(limit) || 0));
    }
  }
}

// Tên hiện trong menu: không có tên thì dùng username
function playerDisplayName() {
  return player.name.trim() || player.username.trim() || "Người chơi";
}

function updateGiftTotal() {
  giftTotal = Object.values(giftCounts).reduce((sum, n) => sum + n, 0);
}

setGold(loadJSON(STORAGE_GOLD, 0));
setDiamond(loadJSON(STORAGE_DIAMOND, 0));
updateGiftTotal();

// ----- Vẽ ảnh -----
// Vẽ sẵn ảnh ra canvas phụ đúng kích thước hiển thị (theo mật độ điểm ảnh của máy):
// ảnh SVG luôn sắc nét và không phải vẽ lại SVG mỗi khung hình
const spriteCache = new Map();
function getSprite(img, w, h) {
  if (!img || !img.complete || !img.naturalWidth) return null; // chưa có, chưa tải xong hoặc lỗi
  const pw = Math.max(1, Math.round(w * pixelRatio));
  const ph = Math.max(1, Math.round(h * pixelRatio));
  const key = `${img.src}|${pw}x${ph}`;
  let sprite = spriteCache.get(key);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = pw;
    sprite.height = ph;
    sprite.getContext("2d").drawImage(img, 0, 0, pw, ph);
    spriteCache.set(key, sprite);
  }
  return sprite;
}

// Vẽ ảnh vừa trong ô (x, y, w, h), giữ tỉ lệ, căn giữa
function drawImageContain(img, x, y, w, h) {
  if (!img || !img.complete || !img.naturalWidth) return;
  const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  const sprite = getSprite(img, dw, dh);
  if (sprite) ctx.drawImage(sprite, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

// Vẽ khung cao h, kéo giãn ngang cho đủ rộng w, giữ nguyên 2 đầu (mỗi đầu rộng `slice` px trong ảnh).
// Ghép 3 phần (đầu trái, giữa, đầu phải) thành một hình hoàn chỉnh rồi mới vẽ ra,
// để bóng đổ chỉ tính một lần cho cả khung (không lộ đường nối giữa các phần).
// Hình đã ghép được giữ lại theo kích thước (ô vàng và ô kim cương dùng 2 hình khác nhau).
const stretchCache = new Map();
function drawStretchFrame(img, slice, x, y, w, h) {
  if (!img || !img.complete || !img.naturalWidth) return;
  const s = h / img.naturalHeight;
  const fw = img.naturalWidth * s; // bề rộng ảnh khi chưa kéo giãn
  const key = `${img.src}|${slice}|${w}x${h}@${pixelRatio}`;
  let stretchSprite = stretchCache.get(key);
  if (!stretchSprite) {
    const src = getSprite(img, fw, h);
    if (!src) return;
    if (stretchCache.size >= 16) stretchCache.clear(); // số đổi liên tục thì không giữ mãi các khung cũ
    stretchSprite = document.createElement("canvas");
    stretchCache.set(key, stretchSprite);
    stretchSprite.width = Math.max(1, Math.round(w * pixelRatio));
    stretchSprite.height = src.height;
    const c = stretchSprite.getContext("2d");
    const W = stretchSprite.width;
    const srcCap = (slice * s * src.width) / fw;
    const dstCap = Math.min(srcCap, W / 2);
    const srcMid = src.width - 2 * srcCap;
    c.drawImage(src, 0, 0, srcCap, src.height, 0, 0, dstCap, src.height);
    if (srcMid > 0 && W > 2 * dstCap) {
      // phần giữa phủ lấn 1 điểm ảnh sang 2 bên để không lộ khe giữa các phần
      c.drawImage(src, srcCap, 0, srcMid, src.height, dstCap - 1, 0, W - 2 * dstCap + 2, src.height);
    }
    c.drawImage(src, src.width - srcCap, 0, srcCap, src.height, W - dstCap, 0, dstCap, src.height);
  }
  ctx.drawImage(stretchSprite, x, y, w, h);
}

// Bóng đổ của canvas tính theo điểm ảnh thật nên phải nhân với mật độ điểm ảnh
function setShadow(color, blur, offsetX, offsetY) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur * pixelRatio;
  ctx.shadowOffsetX = offsetX * pixelRatio;
  ctx.shadowOffsetY = offsetY * pixelRatio;
}

// Đang nhấn giữ nút này (để vẽ hiệu ứng lún xuống)
function isPressed(target) {
  return uiPress !== null && uiPress.target === target && uiPress.inside;
}

// Vẽ ảnh nút, thu nhỏ một chút khi đang nhấn
function drawButtonImage(img, r, pressed, pressedScale) {
  ctx.save();
  if (pressed) {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.translate(cx, cy);
    ctx.scale(pressedScale, pressedScale);
    ctx.translate(-cx, -cy);
  }
  drawImageContain(img, r.x, r.y, r.w, r.h);
  ctx.restore();
}

// ----- Ô vàng + ô kim cương (trên bên trái), nút menu (trên bên phải), hàng ô vật phẩm -----

// Một ô tiền tệ: khung kéo giãn theo độ dài số, đồng xu đè lên đầu trái, nút "+" ở góc trên bên phải
function layoutCurrency(x, y, text) {
  ctx.font = GOLD_FONT;
  const w = Math.max(96, 38 + ctx.measureText(text).width + 24); // chừa chỗ cho đồng xu (38px) và nút "+" (24px)
  return {
    frame: { x, y, w, h: 34 },
    coin: { x: x - 10, y: y + 17 - 23, w: 46, h: 46 },
    add: { x: x + w + 9 - 24, y: y - 8, w: 24, h: 24 },
  };
}

function layoutHud() {
  hud.menu = { x: width - 14 - safe.right - 46, y: 14 + safe.top, w: 46, h: 46 };

  // Ô vàng rồi tới ô kim cương, cùng một hàng, căn giữa theo chiều dọc với nút menu
  const y = 20 + safe.top;
  hud.gold = layoutCurrency(20 + safe.left, y, goldText);
  hud.diamond = layoutCurrency(hud.gold.add.x + hud.gold.add.w + 20, y, diamondText); // 20 = khoảng cách + phần đồng xu thò ra
  // Màn hình hẹp: 2 ô không đủ chỗ trước nút menu thì thu nhỏ cả cụm (tối đa còn 60%), giữ nguyên thiết kế
  const ox = hud.gold.coin.x; // mép trái của cụm
  const oy = y + 17;         // tâm theo chiều dọc của cụm
  const naturalRight = hud.diamond.add.x + hud.diamond.add.w;
  const limit = hud.menu.x - 10;
  const k = naturalRight > limit ? Math.max(0.6, (limit - ox) / (naturalRight - ox)) : 1;
  hud.currencyScale = { k, ox, oy };
  // vùng bấm 2 nút "+" sau khi thu nhỏ
  const scaled = (r) => ({ x: ox + (r.x - ox) * k, y: oy + (r.y - oy) * k, w: r.w * k, h: r.h * k });
  hud.goldAdd = scaled(hud.gold.add);
  hud.diamondAdd = scaled(hud.diamond.add);
  hud.currencyRight = ox + (naturalRight - ox) * k;

  // Hàng ô vật phẩm: căn giữa màn hình, các ô cách đều nhau
  // (chia đều chỗ trống, mỗi ô chiếm tối đa ITEM_SLOT_MAX px để màn hình rộng không bị dàn quá thưa).
  // - Màn hình rộng, khoảng giữa ô kim cương và nút menu đủ chỗ (mỗi ô ít nhất ITEM_SLOT_MIN px):
  //   đặt cùng hàng với ô vàng, ô kim cương và nút menu, ngang tâm nút menu
  // - Không đủ chỗ: đặt ở hàng riêng ngay dưới nút menu
  // Mỗi ô: nút "+" ở góc trên bên phải, số lượng ở góc dưới bên phải
  const size = 48;
  const n = PLAYER_ITEMS.length;
  const gapLeft = hud.currencyRight + 12;     // khoảng trống giữa ô kim cương (tính cả nút "+")...
  const gapRight = hud.menu.x - 12;           // ...và nút menu
  hud.itemsInTopRow = gapRight - gapLeft >= n * ITEM_SLOT_MIN;
  let left, right, top;
  if (hud.itemsInTopRow) {
    left = gapLeft;
    right = gapRight;
    top = hud.menu.y + (hud.menu.h - size) / 2;
  } else {
    left = 14 + safe.left;
    right = width - 14 - safe.right;
    top = hud.menu.y + hud.menu.h + 14;
  }
  const slot = Math.min((right - left) / n, ITEM_SLOT_MAX);
  // Căn giữa màn hình; nếu như vậy sẽ đè lên ô tiền tệ hoặc nút menu thì dịch vào trong khoảng trống
  const startX = clamp(width / 2 - (slot * n) / 2, left, right - slot * n);
  hud.items = PLAYER_ITEMS.map((id, i) => {
    const ix = startX + slot * i + (slot - size) / 2;
    const cx = ix + size / 2;
    const cy = top + size / 2;
    const corner = (size / 2) * 0.72; // điểm trên viền tròn ở góc 45°
    return {
      id,
      circle: { x: ix, y: top, w: size, h: size },
      add: { x: cx + corner - 10, y: cy - corner - 10, w: 20, h: 20 },
      // nhãn số lượng bám mép phải ô, chỉ được dài sang trái tới mép phần chỗ của ô (không đè ô bên cạnh)
      pillMaxW: size + 2 + (slot - size) / 2 - 3,
    };
  });
  // mép dưới của giao diện phía trên (tính cả nhãn số lượng)
  hud.bottom = Math.max(hud.menu.y + hud.menu.h, top + size + 4);

  // Hai hộp nút hai bên màn hình, bắt đầu ngay dưới giao diện phía trên; mọi nút cao bằng nhau.
  // Mỗi hộp hiện tối đa sideVisible icon, nhiều hơn thì có chỗ cho mũi tên ở 2 đầu hộp và cuộn được.
  // Màn hình thấp: icon nhỏ lại; thấp quá (nền tròn nhỏ hơn SIDE_CIRCLE_MIN) thì hiện ít icon hơn.
  // 2 hộp luôn cùng cỡ icon
  const colTop = hud.bottom + 10;
  const colH = height - safe.bottom - 10 - colTop;
  const maxCell = SIDE_CIRCLE_MAX * SIDE_CONTENT_RATIO + SIDE_GAP;
  const minCell = SIDE_CIRCLE_MIN * SIDE_CONTENT_RATIO + SIDE_GAP;
  const chrome = (overflow) => 2 * SIDE_BOX_PAD + (overflow ? 2 * SIDE_ARROW_H : 0); // phần hộp ngoài các icon
  const plan = {};
  let cell = maxCell;
  for (const side of ["left", "right"]) {
    const n = sideButtons[side].length;
    if (!n) continue;
    let visible = Math.min(n, sideVisible);
    while (visible > 1 && (colH - chrome(n > visible)) / visible < minCell) visible--;
    plan[side] = { n, visible, overflow: n > visible };
    cell = Math.min(cell, (colH - chrome(n > visible)) / visible);
  }
  cell = Math.max(cell, 16 * SIDE_CONTENT_RATIO + SIDE_GAP);
  const circle = (cell - SIDE_GAP) / SIDE_CONTENT_RATIO;
  hud.sideBoxes = [];
  for (const side of ["left", "right"]) {
    const p = plan[side];
    if (!p) continue;
    const arrowH = p.overflow ? SIDE_ARROW_H : 0;
    const bx = side === "left" ? safe.left + 4 : width - safe.right - 4 - SIDE_BOX_W;
    const port = { x: bx, y: colTop + SIDE_BOX_PAD + arrowH, w: SIDE_BOX_W, h: p.visible * cell }; // phần hiện icon
    const maxScroll = p.n - p.visible;
    // màn hình đổi cỡ làm số icon hiện thay đổi: đưa vị trí cuộn về trong giới hạn mới
    sideScroll[side].target = clamp(sideScroll[side].target, 0, maxScroll);
    hud.sideBoxes.push({
      side, list: sideButtons[side], cx: bx + SIDE_BOX_W / 2, cell, circle, visible: p.visible, maxScroll, port,
      box: { x: bx, y: colTop, w: SIDE_BOX_W, h: chrome(p.overflow) + port.h },
      up: { x: bx, y: colTop, w: SIDE_BOX_W, h: port.y - colTop },                         // đầu trên (mũi tên lên)
      down: { x: bx, y: port.y + port.h, w: SIDE_BOX_W, h: SIDE_BOX_PAD + arrowH },        // đầu dưới (mũi tên xuống)
    });
  }
}

// Ô của nút thứ i trong hộp, theo vị trí cuộn hiện tại (có thể nằm ngoài phần hiện của hộp)
function sideButtonRect(b, i) {
  return { x: b.box.x, y: b.port.y + (i - sideScroll[b.side].pos) * b.cell, w: SIDE_BOX_W, h: b.cell };
}

function sideBoxAt(x, y) {
  return (hud.sideBoxes || []).find((b) => inRect(b.box, x, y)) || null;
}

// Cuộn hộp đi dir (-1 lên, 1 xuống) × step icon
function scrollSideBox(side, dir, step) {
  const b = (hud.sideBoxes || []).find((box) => box.side === side);
  if (!b) return;
  const sc = sideScroll[side];
  sc.target = clamp(Math.round(sc.target) + dir * step, 0, b.maxScroll);
}

// Bấm mũi tên: cuộn gần một trang (giữ lại 1 icon đang thấy để không bị mất dấu)
function sideScrollStep(side) {
  const b = (hud.sideBoxes || []).find((box) => box.side === side);
  return b ? Math.max(1, b.visible - 1) : 1;
}

// Đang kéo hộp: icon chạy theo ngón tay; kéo quá đầu / cuối thì chỉ nhích một chút (như bị kéo căng)
function dragSideBox(drag, y, t) {
  const b = (hud.sideBoxes || []).find((box) => box.side === drag.side);
  if (!b) return;
  let pos = drag.startPos - (y - drag.startY) / b.cell;
  if (pos < 0) pos *= 0.35;
  else if (pos > b.maxScroll) pos = b.maxScroll + (pos - b.maxScroll) * 0.35;
  const sc = sideScroll[drag.side];
  sc.pos = pos;
  sc.target = pos;
  drag.samples.push({ y, t });
  while (drag.samples.length > 2 && t - drag.samples[0].t > 100) drag.samples.shift(); // giữ ~0.1 giây gần nhất
}

// Thả tay: trôi tiếp theo đà ngón tay rồi dừng đúng ở một icon (không để icon bị cắt dở ở mép hộp)
function releaseSideBox(drag, t) {
  const sc = sideScroll[drag.side];
  sc.drag = false;
  const b = (hud.sideBoxes || []).find((box) => box.side === drag.side);
  if (!b) return;
  // tốc độ ngón tay lúc thả (px/ms, dương = đi xuống); dừng tay một lúc rồi mới thả, hoặc bị huỷ (t = null) thì không có đà
  const a = drag.samples[0];
  const z = drag.samples[drag.samples.length - 1];
  const vy = t !== null && a && t - z.t < 80 && z.t > a.t ? (z.y - a.y) / (z.t - a.t) : 0;
  const fling = (-vy * 150) / b.cell; // đà trôi thêm (số icon)
  sc.target = clamp(Math.round(sc.pos + fling), 0, b.maxScroll);
}


// Vẽ một ô tiền tệ (vàng hoặc kim cương), theo bố cục của layoutCurrency
function drawCurrency(box, frameImg, frameSlice, coinImg, text, addImg, addTarget) {
  const f = box.frame;
  // Khung có bóng đổ nhẹ
  ctx.save();
  setShadow("rgba(0, 0, 0, 0.3)", 5, 0, 3);
  drawStretchFrame(frameImg, frameSlice, f.x, f.y, f.w, f.h);
  ctx.restore();

  // Số: chữ trắng viền nâu đậm, thêm một lớp viền lệch xuống dưới cho nổi
  ctx.font = GOLD_FONT;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#5a3516";
  ctx.lineWidth = 3;
  const ty = f.y + f.h / 2 + 1;
  ctx.strokeText(text, f.x + 38, ty + 1);
  ctx.strokeText(text, f.x + 38, ty);
  ctx.fillStyle = "#fff";
  ctx.fillText(text, f.x + 38, ty);

  // Đồng xu có bóng đổ nhẹ
  ctx.save();
  setShadow("rgba(0, 0, 0, 0.3)", 5, 0, 3);
  drawImageContain(coinImg, box.coin.x, box.coin.y, box.coin.w, box.coin.h);
  ctx.restore();

  drawButtonImage(addImg, box.add, isPressed(addTarget), 0.88);
}

function drawHud() {
  if (hudAlpha <= 0) return;
  layoutHud();
  ctx.save();
  ctx.globalAlpha = hudAlpha;

  // Ô vàng + ô kim cương (thu nhỏ cả cụm nếu màn hình hẹp, xem layoutHud)
  const { k, ox, oy } = hud.currencyScale;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(k, k);
  ctx.translate(-ox, -oy);
  // Vừa được cộng vàng: ô vàng phóng to lên rồi về như cũ (quanh tâm đồng xu)
  ctx.save();
  if (goldPulse > 0 || goldHit > 0) {
    const bump = 1 + 0.18 * Math.sin(Math.PI * (1 - goldPulse)) + 0.08 * goldHit;
    const c = hud.gold.coin;
    ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
    ctx.scale(bump, bump);
    ctx.translate(-(c.x + c.w / 2), -(c.y + c.h / 2));
  }
  drawCurrency(hud.gold, uiImg.goldFrame, goldFrameSlice, uiImg.goldCoin, goldText, uiImg.goldAdd, "gold-add");
  ctx.restore();
  drawCurrency(hud.diamond, uiImg.diamondFrame, diamondFrameSlice, uiImg.diamondCoin, diamondText,
    uiImg.diamondAdd, "diamond-add");
  ctx.restore();

  drawButtonImage(uiImg.menuButton, hud.menu, isPressed("menu"), 0.92);
  drawItems();
  drawSideButtons();
  ctx.restore();
}

// Bề ngang tối đa cho thanh tiến độ, nút "Nhận"... ở giữa màn hình: chừa chỗ cho 2 cột nút hai bên
// (màn hình hẹp như 320px thì thanh/nút ngắn lại một chút để không đè lên các nút ở cột)
function centerMaxWidth() {
  const hasSide = sideButtons.left.length > 0 || sideButtons.right.length > 0;
  if (!hasSide) return width;
  return width - 2 * (Math.max(safe.left, safe.right) + 4 + SIDE_BOX_W + 6);
}

// Hai hộp nút hai bên: nền hộp, mũi tên ở 2 đầu (nếu còn icon bị ẩn), các nút trong phần hiện của hộp
function drawSideButtons() {
  for (const b of hud.sideBoxes || []) {
    roundRect(b.box.x, b.box.y, b.box.w, b.box.h, b.box.w / 2); // bo bằng nửa bề ngang: 2 đầu tròn hẳn
    ctx.fillStyle = SIDE_BOX_BG;
    ctx.fill();

    if (b.maxScroll > 0) {
      // mũi tên phía còn icon bị ẩn: sáng và nhún nhẹ; phía đã hết: mờ
      const pos = sideScroll[b.side].pos;
      drawSideArrow(b.cx, b.up.y + b.up.h / 2 + 1, -1, pos > 0.05);
      drawSideArrow(b.cx, b.down.y + b.down.h / 2 - 1, 1, pos < b.maxScroll - 0.05);
    }

    // Chỉ vẽ các nút trong phần hiện của hộp; chừa thêm 5px ở dưới cho ảnh phần thưởng của nút cuối thò xuống
    // (nút bị ẩn bên dưới không được vẽ khi hộp đứng yên, xem điều kiện bên dưới, nên không bị lộ)
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.box.x - 4, b.port.y, b.box.w + 8, b.port.h + 5);
    ctx.clip();
    b.list.forEach((button, i) => {
      const r = sideButtonRect(b, i);
      // bỏ qua nút nằm hẳn ngoài phần hiện (kể cả nút vừa chạm mép), để ảnh phần thưởng thò xuống của nó không lộ ra
      if (r.y + r.h > b.port.y + 0.5 && r.y < b.port.y + b.port.h - 0.5) drawSideButton(button, r, b.cx, b.circle);
    });
    ctx.restore();
  }
}

// Mũi tên nhỏ (dir -1 = lên, 1 = xuống) tâm ở (cx, cy)
function drawSideArrow(cx, cy, dir, active) {
  const bounce = active ? dir * 1.5 * (0.5 + 0.5 * Math.sin(performance.now() / 160)) : 0;
  const y = cy + bounce;
  ctx.save();
  ctx.globalAlpha *= active ? 1 : 0.3;
  setShadow("rgba(0, 0, 0, 0.35)", 3, 0, 1);
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(cx - 7, y - dir * 3);
  ctx.lineTo(cx, y + dir * 3);
  ctx.lineTo(cx + 7, y - dir * 3);
  ctx.stroke();
  ctx.restore();
}

// Một nút: nền tròn màu tím nhạt viền trắng, ảnh to hơn nền và thò ra ngoài phía trên (không có chữ);
// phần dưới có thể có thanh tiến độ + ảnh phần thưởng hoặc nhãn đếm ngược đè lên (xem applySideState); nhấn thì lún xuống
function drawSideButton(button, r, cx, circle) {
  ctx.save();
  if (isPressed(`side:${button.id}`)) {
    const cy = r.y + r.h / 2;
    ctx.translate(cx, cy);
    ctx.scale(0.9, 0.9);
    ctx.translate(-cx, -cy);
  }
  const radius = circle / 2;
  const icon = circle * SIDE_ICON_RATIO;
  const iy = r.y + SIDE_GAP / 2;                   // đỉnh ảnh
  const ccy = iy + icon - SIDE_ICON_SINK * radius; // tâm nền tròn

  // Nền tròn: tím nhạt đậm dần xuống dưới, viền trắng, bóng đổ nhẹ
  ctx.save();
  setShadow("rgba(0, 0, 0, 0.3)", 6, 0, 3);
  const bg = ctx.createLinearGradient(0, ccy - radius, 0, ccy + radius);
  bg.addColorStop(0, SIDE_PLATE_TOP);
  bg.addColorStop(1, SIDE_PLATE_BOTTOM);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, ccy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.beginPath();
  ctx.arc(cx, ccy, radius - 1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  setShadow("rgba(0, 0, 0, 0.3)", 5, 0, 3);
  drawImageContain(button.img, cx - icon / 2, iy, icon, icon);
  ctx.restore();

  const k = circle / SIDE_CIRCLE_MAX; // nút nhỏ lại thì thanh, nhãn cũng co theo
  if (button.progress) drawSideProgress(button.progress, cx, ccy + radius, circle, k);
  else if (button.countdownEnd !== null) drawSideCountdown(button.countdownEnd, cx, ccy + radius, k);
  ctx.restore();
}

// Thanh tiến độ đè lên phần dưới nền tròn (đáy nền tròn ở y = plateBottom), ảnh phần thưởng đè lên cuối thanh.
// Cả cụm thanh + ảnh căn giữa cột. Đủ tiến độ thì ảnh phần thưởng nhún nhẹ để báo có quà nhận
function drawSideProgress(progress, cx, plateBottom, circle, k) {
  const barW = circle * SIDE_BAR_W_RATIO;
  const barH = SIDE_LABEL_H * k;
  const reward = SIDE_REWARD_SIZE * k;
  const bx = cx - (barW + reward / 2) / 2;
  const by = plateBottom - SIDE_OVERLAY_LIFT * k - barH / 2;
  const value = Math.min(1, progress.value / progress.max);

  // Rãnh: giống nhãn đếm ngược (tím đậm, bóng đổ nhẹ, viền trắng mảnh)
  ctx.save();
  setShadow("rgba(0, 0, 0, 0.3)", 3, 0, 1);
  roundRect(bx, by, barW, barH, barH / 2);
  ctx.fillStyle = SIDE_TIMER_BG;
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.stroke();
  // Phần đã đạt: vàng → cam như thanh tiến độ chính
  if (value > 0) {
    const g = ctx.createLinearGradient(bx, 0, bx + barW, 0);
    g.addColorStop(0, "#facc15");
    g.addColorStop(1, "#f97316");
    const inset = 2; // chừa viền trắng
    const fh = barH - 2 * inset;
    roundRect(bx + inset, by + inset, Math.max(fh, (barW - 2 * inset) * value), fh, fh / 2);
    ctx.fillStyle = g;
    ctx.fill();
  }

  if (!progress.rewardImg) return;
  let size = reward;
  if (value >= 1) size *= 1 + 0.12 * Math.max(0, Math.sin(performance.now() / 180));
  ctx.save();
  setShadow("rgba(0, 0, 0, 0.4)", 4, 0, 2);
  drawImageContain(progress.rewardImg, bx + barW - size / 2, by + barH / 2 - size / 2, size, size);
  ctx.restore();
}

// Nhãn đếm ngược đè lên phần dưới nền tròn, cùng chỗ với thanh tiến độ; hết giờ thì đứng ở 00:00
function drawSideCountdown(endTime, cx, plateBottom, k) {
  const text = formatCountdown((endTime - Date.now()) / 1000);
  const h = SIDE_LABEL_H * k;
  const maxW = SIDE_COL_W - 2;
  let fontSize = SIDE_TIMER_FONT_SIZE * k;
  ctx.font = `800 ${fontSize}px ${TEXT_FONT}`;
  while (fontSize > 7 && ctx.measureText(text).width + 8 * k > maxW) {
    fontSize -= 0.5;
    ctx.font = `800 ${fontSize}px ${TEXT_FONT}`;
  }
  const w = Math.min(maxW, ctx.measureText(text).width + 10 * k);
  const y = plateBottom - SIDE_OVERLAY_LIFT * k - h / 2;

  ctx.save();
  setShadow("rgba(0, 0, 0, 0.3)", 3, 0, 1);
  roundRect(cx - w / 2, y, w, h, h / 2);
  ctx.fillStyle = SIDE_TIMER_BG;
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, y + h / 2 + 0.5);
}

// Thời gian còn lại → chữ ngắn gọn: "2d 05h" (từ 1 ngày) · "01:02:05" (từ 1 giờ) · "04:05" · hết giờ "00:00"
function formatCountdown(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const pad = (n) => String(n).padStart(2, "0");
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  if (d > 0) return `${d}d ${pad(h)}h`;
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(sec)}`;
  return `${pad(m)}:${pad(sec)}`;
}

// Hàng ô vật phẩm: ảnh vật phẩm (không khung), số lượng trong nhãn bo tròn đè lên góc dưới bên phải,
// nút "+" ở góc trên bên phải
function drawItems() {
  for (const item of hud.items) {
    const c = item.circle;
    const icon = c.w - 4;
    // Vừa được cộng (nhận quà vật phẩm): cả ô phóng to lên rồi về như cũ
    ctx.save();
    if (itemPulse[item.id] > 0 || itemHit[item.id] > 0) {
      const bump = 1 + 0.25 * Math.sin(Math.PI * (1 - (itemPulse[item.id] || 0))) + 0.1 * (itemHit[item.id] || 0);
      ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
      ctx.scale(bump, bump);
      ctx.translate(-(c.x + c.w / 2), -(c.y + c.h / 2));
    }
    ctx.save();
    setShadow("rgba(0, 0, 0, 0.3)", 5, 0, 3);
    drawImageContain(itemImg[item.id], c.x + (c.w - icon) / 2, c.y + (c.h - icon) / 2, icon, icon);

    // Số lượng "hiện có/giới hạn": nhãn bo tròn nền trắng, chữ tím đậm; mép phải nhãn trùng mép phải ô
    // Có nhiều hơn giới hạn: nhãn chính hiện đầy (giới hạn/giới hạn), phần vượt hiện ở nhãn cam bên dưới
    const limit = player.itemLimits[item.id];
    const have = itemShown[item.id] ?? player.items[item.id]; // vật phẩm đang bay tới: số tăng khi chạm ô
    const text = limit === null ? formatAmount(have) : `${formatAmount(Math.min(have, limit))}/${formatAmount(limit)}`;
    let fontSize = ITEM_FONT_SIZE;
    ctx.font = `800 ${fontSize}px ${TEXT_FONT}`;
    let textW = ctx.measureText(text).width;
    if (textW + 12 > item.pillMaxW) {
      // chữ dài quá chỗ thì thu nhỏ chữ cho vừa
      fontSize = Math.max(8, (fontSize * (item.pillMaxW - 12)) / textW);
      ctx.font = `800 ${fontSize}px ${TEXT_FONT}`;
      textW = ctx.measureText(text).width;
    }
    const font = ctx.font;
    const pw = Math.max(ITEM_PILL_H, textW + 12);
    const px = c.x + c.w + 2 - pw;
    const py = c.y + c.h - ITEM_PILL_H + 4;
    ctx.fillStyle = "#ffffff";
    roundRect(px, py, pw, ITEM_PILL_H, ITEM_PILL_H / 2);
    ctx.fill();
    ctx.restore();
    ctx.font = font; // restore() ở trên đã trả font về như cũ
    ctx.fillStyle = "#3b0764";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, px + pw / 2, py + ITEM_PILL_H / 2 + 0.5);

    // Phần vượt giới hạn: nhãn nhỏ nền cam chữ trắng "+...", gắn vào góc trên bên phải nhãn số lượng
    // (đè lên mép trên nhãn, thò ra bên phải một chút)
    const bonus = limit === null ? 0 : have - limit;
    if (bonus > 0) {
      const bonusText = `+${formatAmount(bonus)}`;
      ctx.font = `800 ${ITEM_BONUS_FONT_SIZE}px ${TEXT_FONT}`;
      const bw = Math.max(ITEM_BONUS_H, ctx.measureText(bonusText).width + 8);
      const bx = px + pw + 5 - bw;
      const by = py - ITEM_BONUS_H / 2 - 3;
      ctx.save();
      setShadow("rgba(0, 0, 0, 0.25)", 3, 0, 1);
      ctx.fillStyle = ITEM_BONUS_COLOR;
      roundRect(bx, by, bw, ITEM_BONUS_H, ITEM_BONUS_H / 2);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#ffffff";
      roundRect(bx, by, bw, ITEM_BONUS_H, ITEM_BONUS_H / 2);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(bonusText, bx + bw / 2, by + ITEM_BONUS_H / 2 + 0.5);
    }

    drawButtonImage(uiImg.itemAdd, item.add, isPressed(`item-add:${item.id}`), 0.88);
    ctx.restore();
  }
}

// ----- Menu trượt bên phải (cùng phía với nút menu) -----
function menuWidth() {
  return Math.min(width * 0.88, MENU_MAX_WIDTH);
}

// Nền của menu (màu + góc bo + bóng đổ) vẽ sẵn một lần cho mỗi kích thước màn hình
let menuBgSprite = null;
let menuBgKey = "";
const MENU_SHADOW_PAD = 60; // chừa chỗ cho bóng đổ ở mép trái của menu
function getMenuBg(pw) {
  const pad = MENU_SHADOW_PAD;
  const key = `${pw}x${height}@${pixelRatio}`;
  if (key !== menuBgKey) {
    menuBgKey = key;
    menuBgSprite = document.createElement("canvas");
    menuBgSprite.width = Math.round((pw + pad) * pixelRatio);
    menuBgSprite.height = Math.round(height * pixelRatio);
    const c = menuBgSprite.getContext("2d");
    c.scale(pixelRatio, pixelRatio);
    // Tấm menu nằm sát mép phải, bo tròn 2 góc bên trái
    const r = 26;
    c.beginPath();
    c.moveTo(pad + pw, 0);
    c.lineTo(pad + r, 0);
    c.arcTo(pad, 0, pad, r, r);
    c.lineTo(pad, height - r);
    c.arcTo(pad, height, pad + r, height, r);
    c.lineTo(pad + pw, height);
    c.closePath();
    const bg = c.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#3b0f7a");
    bg.addColorStop(1, "#1e1b4b");
    c.fillStyle = bg;
    c.shadowColor = "rgba(0, 0, 0, 0.45)";
    c.shadowBlur = 40 * pixelRatio;
    c.shadowOffsetX = -10 * pixelRatio; // bóng đổ sang trái
    c.fill();
  }
  return { sprite: menuBgSprite, w: pw + pad };
}

// Cắt bớt cuối chữ và thêm "…" nếu dài quá bề rộng (dùng font đang đặt trong ctx)
function fitText(text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  const chars = Array.from(text);
  while (chars.length > 1 && ctx.measureText(chars.join("") + "…").width > maxW) chars.pop();
  return chars.join("").trimEnd() + "…";
}

// Ảnh đại diện hình tròn, viền trắng: ảnh phủ kín hình tròn (ảnh không vuông thì cắt bớt 2 bên),
// chưa có ảnh hoặc ảnh lỗi thì hiện chữ cái đầu của tên
function drawAvatar(x, y, size) {
  const r = size / 2;
  const cx = x + r;
  const cy = y + r;
  ctx.save();
  setShadow("rgba(0, 0, 0, 0.35)", 10, 0, 3);
  ctx.fillStyle = "#c4b5fd";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const img = player.avatar;
  if (img && img.complete && img.naturalWidth) {
    const s = Math.max(size / img.naturalWidth, size / img.naturalHeight);
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(getSprite(img, dw, dh), cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  } else {
    ctx.font = `800 ${Math.round(size * 0.42)}px ${TEXT_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#4c1d95";
    ctx.fillText(Array.from(playerDisplayName())[0].toUpperCase(), cx, cy + 1);
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
  ctx.stroke();
}

// Ngắt dòng theo từ cho vừa bề rộng (dùng font đang đặt trong ctx)
function wrapText(text, maxW) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxW) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  lines.push(line);
  return lines;
}

function drawMenu() {
  if (menuPos <= 0.001) return;
  const pw = menuWidth();
  // trượt từ mép phải màn hình vào (màn hình lớn: mép phải màn hình thật, không phải mép khung game)
  const px = view.x + view.w - pw + (1 - menuPos) * pw * 1.05;

  // Nền tối phía sau menu
  ctx.fillStyle = `rgba(10, 6, 30, ${0.55 * menuPos})`;
  fillScreen();

  const bg = getMenuBg(pw);
  ctx.drawImage(bg.sprite, px - MENU_SHADOW_PAD, 0, bg.w, height);
  menuRects.panel = { x: px, y: 0, w: pw, h: height };

  // --- Đầu menu: ảnh đại diện, tên và level người chơi, nút đóng
  const top = safe.top + 20;
  const headH = 52; // = cỡ ảnh đại diện
  const textX = px + 18 + headH + 12;
  const closeX = px + pw - 14 - 34;
  const textW = closeX - 10 - textX;
  drawAvatar(px + 18, top, headH);

  // Tên (dài quá thì cắt bớt, thêm "…"), nhãn level nằm ngay dưới tên
  const hasLevel = player.level !== null;
  const nameY = hasLevel ? top + 15 : top + headH / 2;
  ctx.font = `800 17px ${TEXT_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = MENU_TEXT;
  ctx.fillText(fitText(playerDisplayName(), textW), textX, nameY);
  if (hasLevel) {
    ctx.font = `800 12px ${TEXT_FONT}`;
    const levelText = fitText(`Lv. ${player.level}`, textW - 16);
    const lw = ctx.measureText(levelText).width + 16;
    const ly = top + 29;
    ctx.fillStyle = MENU_ACCENT;
    roundRect(textX, ly, lw, 20, 10);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText(levelText, textX + lw / 2, ly + 10.5);
  }

  // Nút đóng ✕
  const close = { x: closeX, y: top + (headH - 34) / 2, w: 34, h: 34 };
  menuRects.close = close;
  ctx.fillStyle = isPressed("close") ? MENU_SURFACE_PRESSED : MENU_SURFACE;
  ctx.beginPath();
  ctx.arc(close.x + 17, close.y + 17, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = MENU_TEXT;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(close.x + 12, close.y + 12);
  ctx.lineTo(close.x + 22, close.y + 22);
  ctx.moveTo(close.x + 22, close.y + 12);
  ctx.lineTo(close.x + 12, close.y + 22);
  ctx.stroke();

  // Đường kẻ dưới đầu menu
  const headBottom = top + headH + 16;
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(px, headBottom - 1, pw, 1);

  // --- Các dòng menu
  menuRects.items = [];
  let y = headBottom + 16;
  for (const item of MENU_ITEMS) {
    const r = { id: item.id, x: px + 14, y, w: pw - 28, h: 56 };
    menuRects.items.push(r);
    y += r.h + 10;

    ctx.fillStyle = isPressed(`item:${item.id}`) ? MENU_SURFACE_PRESSED : MENU_SURFACE;
    roundRect(r.x, r.y, r.w, r.h, 16);
    ctx.fill();

    const cy = r.y + r.h / 2;
    drawImageContain(menuIconImg[item.id], r.x + 17, cy - 13, 26, 26);

    let labelRight = r.x + r.w - 16;
    if (item.badge) {
      // Số quà đã nhận: nhãn tròn màu cam
      const text = String(giftTotal);
      ctx.font = `800 13px ${TEXT_FONT}`;
      const bw = Math.max(26, ctx.measureText(text).width + 16);
      const bx = r.x + r.w - 16 - bw;
      ctx.fillStyle = MENU_ACCENT;
      roundRect(bx, cy - 10.5, bw, 21, 10.5);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.fillText(text, bx + bw / 2, cy + 0.5);
      labelRight = bx - 8;
    }
    if (item.toggle) {
      // Công tắc bật/tắt: nền xám → cam, núm trắng chạy sang phải
      const sx = r.x + r.w - 16 - 46;
      const sy = cy - 14;
      ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
      roundRect(sx, sy, 46, 28, 14);
      ctx.fill();
      ctx.save();
      ctx.globalAlpha *= vibrateKnob;
      ctx.fillStyle = MENU_ACCENT;
      roundRect(sx, sy, 46, 28, 14);
      ctx.fill();
      ctx.restore();
      ctx.save();
      setShadow("rgba(0, 0, 0, 0.3)", 6, 0, 2);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(sx + 14 + 18 * vibrateKnob, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      labelRight = sx - 8;
    }

    // Tên mục: dài quá thì xuống dòng (tối đa 2 dòng)
    ctx.font = `600 16px ${TEXT_FONT}`;
    ctx.textAlign = "left";
    ctx.fillStyle = MENU_TEXT;
    const labelW = Math.max(10, labelRight - (r.x + 56));
    const lines = wrapText(item.label, labelW).slice(0, 2);
    lines.forEach((line, i) => ctx.fillText(line, r.x + 56, cy + (i - (lines.length - 1) / 2) * 19, labelW));
  }
}

// ----- Phần thưởng bay từ màn quà lên ô vàng / ô vật phẩm -----
// Chia đều số lượng cho n đồng xu (vật phẩm); mỗi cái chạm ô thì ô cộng thêm phần của nó → số chạy dần lên.
// delay: chờ bao lâu mới bung ra (xu chờ vật phẩm bay trước)
function spawnRewards(kind, id, amount, n, delay) {
  const from = rewardIconAt[kind] || { x: width / 2, y: height * 0.6, size: 30 };
  for (let i = 0; i < n; i++) {
    let a, r;
    if (kind === "item" && n === 1) {
      a = -Math.PI / 2 + rand(-0.3, 0.3); // 1 vật phẩm (chính món quà): bật thẳng lên
      r = rand(36, 46);
    } else {
      a = rand(0, Math.PI * 2);
      r = rand(40, 95) * (kind === "item" ? 0.7 : 1);
    }
    flyingRewards.push({
      kind,
      key: kind === "gold" ? "gold" : id, // ô bay tới
      id,
      x0: from.x,
      y0: from.y,
      size0: from.size,
      bx: from.x + Math.cos(a) * r,          // chỗ bung ra tới (hơi dẹt theo chiều dọc, lệch lên trên)
      by: from.y + Math.sin(a) * r * 0.75 - 30,
      pop: kind === "item" ? 1.08 : 1,       // món quà vật phẩm phóng to lên một chút khi bật lên
      t: 0,
      delay,
      hold: i * REWARD_STAGGER,
      fly: REWARD_FLY_TIME * (kind === "gold" ? rand(0.9, 1.12) : 1),
      side: rand(-1, 1),                      // bay hơi cong sang trái / phải
      spin: rand(0, Math.PI * 2),
      value: Math.floor((amount * (i + 1)) / n) - Math.floor((amount * i) / n),
    });
  }
}

// Phần thưởng loại này (vật phẩm / vàng) còn đang chờ bung ra → vẫn vẽ ảnh phần thưởng trên màn quà
function rewardWaiting(kind) {
  return flyingRewards.some((r) => r.kind === kind && r.t < r.delay);
}

function updateFlyingRewards(dt) {
  if (flyingRewards.length === 0) return;
  const landed = new Set();
  for (let i = flyingRewards.length - 1; i >= 0; i--) {
    const r = flyingRewards[i];
    r.t += dt;
    if (r.t < r.delay + REWARD_BURST_TIME + r.hold + r.fly) continue;
    flyingRewards.splice(i, 1);
    if (r.kind === "gold") {
      showGold(Math.min(gold, goldShown + r.value));
      goldHit = 1;
    } else {
      itemShown[r.id] = Math.min(player.items[r.id], (itemShown[r.id] ?? 0) + r.value);
      itemHit[r.id] = 1;
    }
    landed.add(r.key);
  }
  // cái cuối cùng của một ô vừa chạm: khớp đúng số thật + ô nảy lên một cái kết thúc
  for (const key of landed) {
    if (flyingRewards.some((r) => r.key === key)) continue;
    if (key === "gold") {
      showGold(gold);
      goldPulse = 1;
    } else {
      delete itemShown[key];
      itemPulse[key] = 1;
    }
  }
}

// Tâm + cỡ đồng xu của ô vàng trên màn hình (đã tính cả thu nhỏ cụm ô vàng/kim cương ở màn hẹp)
function goldTarget() {
  const c = hud.gold?.coin;
  if (!c || !hud.currencyScale) return { x: 40, y: 37, size: 46 };
  const { k, ox, oy } = hud.currencyScale;
  return { x: ox + (c.x + c.w / 2 - ox) * k, y: oy + (c.y + c.h / 2 - oy) * k, size: c.w * k };
}

// Tâm + cỡ ảnh của ô vật phẩm
function itemTarget(id) {
  const c = (hud.items || []).find((item) => item.id === id)?.circle;
  if (!c) return { x: width / 2, y: 90, size: 36 };
  return { x: c.x + c.w / 2, y: c.y + c.h / 2, size: c.w - 4 };
}

// Loé sáng ở ô mỗi khi một đồng xu / vật phẩm chạm vào
function drawHitGlow(to, hit) {
  const r = to.size * 0.95;
  const glow = ctx.createRadialGradient(to.x, to.y, 0, to.x, to.y, r);
  glow.addColorStop(0, `rgba(255, 244, 170, ${0.6 * hit})`);
  glow.addColorStop(1, "rgba(255, 244, 170, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(to.x - r, to.y - r, r * 2, r * 2);
}

function drawFlyingRewards() {
  const hitItems = Object.keys(itemHit).filter((id) => itemHit[id] > 0);
  if (flyingRewards.length === 0 && goldHit <= 0 && hitItems.length === 0) return;
  ctx.save();
  if (goldHit > 0) drawHitGlow(goldTarget(), goldHit);
  for (const id of hitItems) drawHitGlow(itemTarget(id), itemHit[id]);
  for (const r of flyingRewards) {
    const t = r.t - r.delay;
    if (t < 0) continue; // chưa tới lượt: ảnh phần thưởng vẫn nằm trên màn quà
    const to = r.kind === "gold" ? goldTarget() : itemTarget(r.id);
    let x, y, size;
    let tilt = 0;
    if (t < REWARD_BURST_TIME) {
      // bung ra: nhanh rồi chậm dần
      const q = 1 - Math.pow(1 - t / REWARD_BURST_TIME, 3);
      x = r.x0 + (r.bx - r.x0) * q;
      y = r.y0 + (r.by - r.y0) * q;
      size = r.size0 * (1 + (r.pop - 1) * q);
    } else if (t < REWARD_BURST_TIME + r.hold) {
      // chờ lượt: lơ lửng nhẹ tại chỗ
      x = r.bx;
      y = r.by + Math.sin((t - REWARD_BURST_TIME) * 14) * 1.5;
      size = r.size0 * r.pop;
    } else {
      // bay vào ô: chậm rồi nhanh dần, cong nhẹ sang một bên, nhỏ dần về cỡ ảnh trong ô
      const q = Math.min(1, (t - REWARD_BURST_TIME - r.hold) / r.fly);
      const e = q * q;
      x = r.bx + (to.x - r.bx) * e + Math.sin(Math.PI * q) * r.side * 36;
      y = r.by + (to.y - r.by) * e;
      const end = to.size * (r.kind === "gold" ? 0.7 : 0.9);
      size = r.size0 * r.pop + (end - r.size0 * r.pop) * q;
      tilt = Math.sin(Math.PI * q) * r.side * 0.35;
    }
    ctx.save();
    ctx.translate(x, y);
    if (r.kind === "gold") {
      // xoay như đồng xu thật: bề ngang co giãn theo thời gian
      ctx.scale(0.35 + 0.65 * Math.abs(Math.cos(r.spin + r.t * 10)), 1);
    } else {
      ctx.rotate(tilt); // vật phẩm nghiêng nhẹ theo đường bay
    }
    setShadow("rgba(0, 0, 0, 0.35)", 6, 0, 3);
    drawImageContain(r.kind === "gold" ? uiImg.goldCoin : itemImg[r.id], -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  ctx.restore();
}

function drawUI() {
  drawHud();
  drawFlyingRewards(); // trên ô vàng / ô vật phẩm, dưới menu
  drawMenu();
}

// Giao diện chạy theo thời gian kể cả khi game tạm dừng (menu mở)
function updateUI(dt) {
  if (state !== "loading") hudAlpha = Math.min(1, hudAlpha + dt / 0.4);
  const target = menuOpen ? 1 : 0;
  menuPos += (target - menuPos) * (1 - Math.exp(-14 * dt)); // trượt nhanh rồi chậm dần, êm vào chỗ
  if (Math.abs(target - menuPos) < 0.001) menuPos = target;
  vibrateKnob += ((settings.vibrate ? 1 : 0) - vibrateKnob) * (1 - Math.exp(-20 * dt));
  goldPulse = Math.max(0, goldPulse - dt / GOLD_PULSE_TIME);
  for (const id in itemPulse) itemPulse[id] = Math.max(0, itemPulse[id] - dt / GOLD_PULSE_TIME);
  goldHit = Math.max(0, goldHit - dt / REWARD_HIT_TIME);
  for (const id in itemHit) itemHit[id] = Math.max(0, itemHit[id] - dt / REWARD_HIT_TIME);
  updateFlyingRewards(dt);
  // Hộp nút hai bên: thả tay / bấm mũi tên thì trượt êm tới vị trí đích
  for (const sc of Object.values(sideScroll)) {
    if (sc.drag) continue;
    sc.pos += (sc.target - sc.pos) * (1 - Math.exp(-14 * dt));
    if (Math.abs(sc.target - sc.pos) < 0.001) sc.pos = sc.target;
  }
}

// ----- Chạm vào giao diện -----
function inRect(r, x, y, pad = 0) {
  return !!r && x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

// Chạm vào phần nào của giao diện (null = không phải giao diện → để game xử lý)
function uiTarget(x, y) {
  if (menuOpen) {
    // Menu mở: mọi lần chạm đều thuộc về menu
    if (!inRect(menuRects.panel, x, y)) return "backdrop";
    if (inRect(menuRects.close, x, y, 6)) return "close";
    for (const r of menuRects.items) if (inRect(r, x, y)) return `item:${r.id}`;
    return "panel";
  }
  if (hudAlpha < 0.5) return null;
  if (inRect(hud.menu, x, y)) return "menu";
  // nút nhỏ nên nới vùng bấm cho dễ chạm
  if (inRect(hud.goldAdd, x, y, 8)) return "gold-add";
  if (inRect(hud.diamondAdd, x, y, 8)) return "diamond-add";
  for (const item of hud.items || []) if (inRect(item.add, x, y, 6)) return `item-add:${item.id}`;
  // Hộp nút hai bên: chạm vào đâu trong hộp cũng thuộc về hộp (để kéo cuộn được, không tính là lắc / vuốt chuyển màn)
  const b = sideBoxAt(x, y);
  if (b) {
    if (b.maxScroll > 0 && y < b.port.y) return `side-up:${b.side}`;
    if (b.maxScroll > 0 && y > b.port.y + b.port.h) return `side-down:${b.side}`;
    const i = Math.floor((y - b.port.y) / b.cell + sideScroll[b.side].pos);
    if (y >= b.port.y && y <= b.port.y + b.port.h && i >= 0 && i < b.list.length) return `side:${b.list[i].id}`;
    return `side-box:${b.side}`;
  }
  return null;
}

function activateUI(target) {
  if (target === "menu") setMenuOpen(true);
  else if (target === "gold-add") { /* Nút "+": chưa gắn chức năng (ví dụ mở cửa hàng nạp vàng) */ }
  else if (target === "diamond-add") { /* Nút "+" ô kim cương: chưa gắn chức năng */ }
  else if (target.startsWith("item-add:")) { /* Nút "+" của ô vật phẩm: chưa gắn chức năng */ }
  else if (target.startsWith("side:")) { /* Nút ở 2 cột hai bên (side:<id>): chưa gắn chức năng */ }
  else if (target.startsWith("side-up:")) scrollSideBox(target.slice(8), -1, sideScrollStep(target.slice(8)));
  else if (target.startsWith("side-down:")) scrollSideBox(target.slice(10), 1, sideScrollStep(target.slice(10)));
  else if (target === "close" || target === "backdrop") setMenuOpen(false);
  else if (target === "item:vibrate") {
    settings.vibrate = !settings.vibrate;
    saveJSON(STORAGE_SETTINGS, settings);
  } else if (target.startsWith("item:")) setMenuOpen(false); // chưa gắn chức năng cho từng mục
}

// Bắt sự kiện ở pha capture của window: chạm vào giao diện thì chặn lại,
// không cho tới các xử lý của game (vuốt chuyển màn, lắc thử bằng chạm...)
window.addEventListener("pointerdown", (e) => {
  uiGesture = false;
  if (e.target !== canvas) return;
  const target = uiTarget(gameX(e), gameY(e));
  if (!target) return;
  uiGesture = true;
  uiPress = { id: e.pointerId, target, x: gameX(e), y: gameY(e), inside: true };
  // Nhấn trong hộp nút hai bên có icon bị ẩn: kéo lên / xuống thì thành cuộn hộp
  const box = !menuOpen && sideBoxAt(gameX(e), gameY(e));
  if (box && box.maxScroll > 0) {
    uiPress.sideDrag = { side: box.side, active: false, startY: gameY(e), startPos: sideScroll[box.side].pos, samples: [] };
  }
  e.stopPropagation();
}, true);

window.addEventListener("pointermove", (e) => {
  if (uiPress && e.pointerId === uiPress.id) {
    e.stopPropagation();
    const drag = uiPress.sideDrag;
    if (drag) {
      const y = gameY(e);
      if (!drag.active && Math.abs(y - drag.startY) > SIDE_DRAG_START) {
        // bắt đầu cuộn: bỏ trạng thái nhấn nút, icon chạy theo ngón tay từ đây
        drag.active = true;
        drag.startY = y;
        drag.startPos = sideScroll[drag.side].pos;
        sideScroll[drag.side].drag = true;
        uiPress.target = `side-scroll:${drag.side}`;
      }
      if (drag.active) {
        dragSideBox(drag, y, e.timeStamp);
        return;
      }
    }
    uiPress.inside = uiTarget(gameX(e), gameY(e)) === uiPress.target;
  } else if (e.pointerType === "mouse" && !e.buttons && e.target === canvas) {
    // Chuột: hiện con trỏ bàn tay khi rê vào nút
    const t = uiTarget(gameX(e), gameY(e));
    canvas.style.cursor = t && t !== "panel" && t !== "backdrop" && !t.startsWith("side-box:") ? "pointer" : "";
  }
}, true);

window.addEventListener("pointerup", (e) => {
  if (!uiPress || e.pointerId !== uiPress.id) return;
  const press = uiPress;
  uiPress = null;
  e.stopPropagation();
  if (press.sideDrag?.active) {
    releaseSideBox(press.sideDrag, e.timeStamp); // vừa cuộn hộp: không tính là bấm nút
    return;
  }
  // Vuốt sang phải trên menu để đóng (đẩy menu về lại mép phải)
  const dx = gameX(e) - press.x;
  const dy = gameY(e) - press.y;
  if (menuOpen && press.target !== "backdrop" && dx > 60 && Math.abs(dx) > Math.abs(dy)) {
    setMenuOpen(false);
    return;
  }
  // Thả tay trên đúng nút đã nhấn thì mới tính là bấm
  if (uiTarget(gameX(e), gameY(e)) === press.target) activateUI(press.target);
}, true);

window.addEventListener("pointercancel", (e) => {
  if (uiPress && e.pointerId === uiPress.id) {
    if (uiPress.sideDrag?.active) releaseSideBox(uiPress.sideDrag, null); // dừng ở icon gần nhất, không trôi
    uiPress = null;
    e.stopPropagation();
  }
}, true);

// PC: lăn chuột trên hộp nút hai bên để cuộn (mỗi nấc lăn 1 icon)
let sideWheel = 0;
canvas.addEventListener("wheel", (e) => {
  const b = !menuOpen && hudAlpha >= 0.5 && sideBoxAt(gameX(e), gameY(e));
  if (!b || b.maxScroll <= 0) return;
  sideWheel += e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY; // deltaMode 1: tính theo dòng
  while (Math.abs(sideWheel) >= 60) {
    const dir = Math.sign(sideWheel);
    scrollSideBox(b.side, dir, 1);
    sideWheel -= dir * 60;
  }
}, { passive: true });

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuOpen) setMenuOpen(false);
});

// ---------------------------------------------------------------------------
// Game loop
// ---------------------------------------------------------------------------
function update(dt) {
  time += dt;
  wobble *= Math.exp(-5 * dt);

  if (state === "loading") {
    // Thanh loading chạy đều, nhưng không vượt quá phần ảnh đã tải xong
    loadShown = Math.min(assetProgress(), loadShown + dt / LOADING_MIN_TIME);
    if (loadShown >= 1) {
      state = "home"; // giao diện (ô vàng, nút menu) hiện dần, xem updateUI()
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
    if (claimedAt === null) {
      if (openT >= CLAIM_BUTTON_DELAY + AUTO_CLAIM_DELAY) claimGift();
    } else if (flyingRewards.length === 0 || openT - claimedAt > 4) {
      startRound(); // phần thưởng đã bay hết vào ô (hoặc quá 4 giây) → quả trứng mới
    }
  }

  // Không lắc quá IDLE_HINT_DELAY giây thì hiện dần gợi ý; lắc lại thì gợi ý mờ dần
  const wantHint = state === "shake" && time - lastShakeAt > IDLE_HINT_DELAY;
  hintAlpha += ((wantHint ? 1 : 0) - hintAlpha) * Math.min(1, dt * 6);

  updateParticles(dt);
}

function render() {
  ctx.fillStyle = bgGradient;
  fillScreen();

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

  drawUI(); // ô vàng, nút menu, menu trượt: vẽ trên cùng
}

// Màn lắc trứng như một tấm phủ trượt lên trên màn home:
// màn home phía dưới trượt chậm hơn và tối dần, tấm phía trên có bóng đổ ở mép
function renderPages() {
  const t = pageSlide;

  ctx.save();
  ctx.translate(0, -t * height * PAGE_PARALLAX);
  ctx.fillStyle = bgGradient;
  fillScreen();
  renderHome();
  ctx.restore();
  if (t <= 0) return;

  ctx.fillStyle = `rgba(10, 6, 30, ${PAGE_DIM * t})`;
  fillScreen();

  const top = (1 - t) * height;
  ctx.save();
  ctx.translate(0, top);
  const shadow = ctx.createLinearGradient(0, -40, 0, 0);
  shadow.addColorStop(0, "rgba(0, 0, 0, 0)");
  shadow.addColorStop(1, "rgba(0, 0, 0, 0.3)");
  ctx.fillStyle = shadow;
  ctx.fillRect(view.x - 1, -40, view.w + 2, 40);
  ctx.fillStyle = bgGradient;
  fillScreen();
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
  updateUI(dt);              // giao diện vẫn chạy (menu trượt, công tắc...)
  render();
  requestAnimationFrame(loop);
}

loadConfig();
requestAnimationFrame(loop);
