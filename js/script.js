/* ====== EDIT THESE ====== */
const CONFIG = {
  name1: "Amarendra",
  name2: "Milanrani",
  date: "1976-12-27",          // wedding day (YYYY-MM-DD)
  years: 50,                   // milestone being celebrated (golden = 50)
  time: "16:00",               // celebration time (24h)
  venue: "Kalyani Bhaban, Nigamnagar, Dinhata, Cooch Behar, West Bengal",  // celebration venue
  note: "A golden evening with family and friends",
  music: "music/song.mp3"
};
/* ======================== */

const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, "0");
const start = new Date(`${CONFIG.date}T${CONFIG.time}`);
const names = `${CONFIG.name1} & ${CONFIG.name2}`;

// The golden anniversary = wedding day + 50 years
function nextAnniversary() {
  const d = new Date(start);
  d.setFullYear(start.getFullYear() + CONFIG.years);
  return d;
}

// ---------- Text ----------
["introNames", "heroNames", "footNames"].forEach(id => $("#" + id).textContent = names);
$("#years").textContent = CONFIG.years;
$("#dateText").textContent = nextAnniversary().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
$("#venueInfo").textContent = `${CONFIG.venue} — ${CONFIG.note}`;
const q = encodeURIComponent(CONFIG.venue);
$("#map").src = `https://maps.google.com/maps?q=${q}&output=embed`;
$("#directions").href = `https://www.google.com/maps/search/?api=1&query=${q}`;

// ---------- Intro + music ----------
const audio = new Audio(CONFIG.music);
audio.loop = true; audio.volume = 0.4;
const musicBtn = $("#musicBtn");
$("#intro").addEventListener("click", () => {
  $("#intro").classList.add("hide");
  document.body.classList.remove("locked");
  audio.play().catch(() => musicBtn.classList.add("off"));
});
musicBtn.addEventListener("click", () => {
  if (audio.paused) { audio.play().then(() => musicBtn.classList.remove("off")).catch(() => {}); }
  else { audio.pause(); musicBtn.classList.add("off"); }
});

// ---------- Countdown ----------
function tick() {
  const diff = Math.max(0, nextAnniversary() - new Date());
  if (diff === 0) $("#countdown h2").textContent = `Celebrating ${CONFIG.years} golden years ♥`;
  $("#d").textContent = pad(Math.floor(diff / 864e5));
  $("#h").textContent = pad(Math.floor(diff / 36e5) % 24);
  $("#m").textContent = pad(Math.floor(diff / 6e4) % 60);
  $("#s").textContent = pad(Math.floor(diff / 1e3) % 60);
}
tick(); setInterval(tick, 1000);

// ---------- Scratch to reveal ----------
const cv = $("#scratch"), cx = cv.getContext("2d");
let scratching = false, finished = false, moves = 0;
function paintFoil() {
  const { width: w, height: h } = cv.getBoundingClientRect();
  cv.width = w; cv.height = h;
  const g = cx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#e6c56a"); g.addColorStop(.5, "#fff1bf"); g.addColorStop(1, "#b8902b");
  cx.fillStyle = g; cx.fillRect(0, 0, w, h);
  cx.fillStyle = "#5c4310"; cx.font = "22px 'Cormorant Garamond', serif"; cx.textAlign = "center";
  cx.fillText("✦ Scratch here ✦", w / 2, h / 2 + 7);
}
function erase(e) {
  if (!scratching || finished) return;
  const r = cv.getBoundingClientRect();
  cx.globalCompositeOperation = "destination-out";
  cx.beginPath(); cx.arc(e.clientX - r.left, e.clientY - r.top, 24, 0, Math.PI * 2); cx.fill();
  if (++moves % 12 === 0) checkProgress();
}
function checkProgress() {
  const px = cx.getImageData(0, 0, cv.width, cv.height).data;
  let clear = 0, total = 0;
  for (let i = 3; i < px.length; i += 160) { total++; if (px[i] === 0) clear++; }
  if (clear / total > 0.45) { finished = true; cv.classList.add("done"); }
}
cv.addEventListener("pointerdown", e => { scratching = true; cv.setPointerCapture(e.pointerId); erase(e); });
cv.addEventListener("pointermove", erase);
["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { scratching = false; checkProgress(); }));
paintFoil();
window.addEventListener("resize", () => { if (!finished) paintFoil(); });

// ---------- Gallery (swipe + auto slideshow) ----------
const track = $("#track"), viewport = $("#viewport"), dotsEl = $("#dots");
const total = track.children.length;
let idx = 0, auto, startX = 0, dx = 0, dragging = false;
for (let i = 0; i < total; i++) {
  const dot = document.createElement("i");
  dot.onclick = () => go(i);
  dotsEl.appendChild(dot);
}
function go(i) {
  idx = (i + total) % total;
  track.style.transform = `translateX(-${idx * 100}%)`;
  [...dotsEl.children].forEach((d, n) => d.classList.toggle("on", n === idx));
}
const play = () => { clearInterval(auto); auto = setInterval(() => go(idx + 1), 4000); };
const pause = () => clearInterval(auto);
viewport.addEventListener("pointerdown", e => { dragging = true; startX = e.clientX; dx = 0; track.classList.add("drag"); pause(); });
viewport.addEventListener("pointermove", e => {
  if (!dragging) return;
  dx = e.clientX - startX;
  track.style.transform = `translateX(calc(-${idx * 100}% + ${dx}px))`;
});
["pointerup", "pointercancel", "pointerleave"].forEach(t => viewport.addEventListener(t, () => {
  if (!dragging) return;
  dragging = false; track.classList.remove("drag");
  go(Math.abs(dx) > 50 ? idx + (dx < 0 ? 1 : -1) : idx);
  play();
}));
go(0); play();

// ---------- Scroll reveal ----------
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("in")), { threshold: .15 });
document.querySelectorAll("section").forEach(s => { s.classList.add("reveal"); io.observe(s); });