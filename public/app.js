/* =========================================================
   Susun Ayat – Game susun kata Al-Qur'an (gaya Duolingo)
   Data teks & audio per kata: api.quran.com
   Audio ayat (murattal): everyayah.com – Mishary Alafasy
   ========================================================= */

const UNITS = [
  { title: "Unit 1", desc: "Surat-surat pembuka", icon: "🕌", c: "#58cc02", cd: "#58a700",
    lessons: [
      { id: 1,   name: "Al-Fātiḥah", arti: "Pembukaan",        icon: "📖" },
      { id: 112, name: "Al-Ikhlāṣ",  arti: "Memurnikan Iman",  icon: "⭐" },
      { id: 108, name: "Al-Kauṡar",  arti: "Nikmat Melimpah",  icon: "💧" },
      { id: 103, name: "Al-‘Aṣr",    arti: "Masa",             icon: "⏳" },
    ]},
  { title: "Unit 2", desc: "Surat perlindungan", icon: "🛡️", c: "#1cb0f6", cd: "#1899d6",
    lessons: [
      { id: 113, name: "Al-Falaq",   arti: "Waktu Subuh",      icon: "🌅" },
      { id: 114, name: "An-Nās",     arti: "Manusia",          icon: "👥" },
      { id: 110, name: "An-Naṣr",    arti: "Pertolongan",      icon: "🤝" },
      { id: 109, name: "Al-Kāfirūn", arti: "Orang-orang Kafir",icon: "🧭" },
    ]},
  { title: "Unit 3", desc: "Kisah & pelajaran", icon: "📜", c: "#ce82ff", cd: "#a568cc",
    lessons: [
      { id: 106, name: "Quraisy",    arti: "Suku Quraisy",     icon: "🐪" },
      { id: 111, name: "Al-Lahab",   arti: "Gejolak Api",      icon: "🔥" },
      { id: 107, name: "Al-Mā‘ūn",   arti: "Barang Berguna",   icon: "🎁" },
      { id: 105, name: "Al-Fīl",     arti: "Gajah",            icon: "🐘" },
    ]},
];
/* ---------- Juz 30 (Juz ‘Amma) – surat 78–114 ---------- */
const L_ = (id, name, arti, icon) => ({ id, name, arti, icon });
UNITS.push(
  { title: "Unit 4", desc: "Juz 30 · Peringatan hati", icon: "💥", c: "#ff9600", cd: "#e58700", lessons: [
    L_(104, "Al-Humazah", "Pengumpat", "🗣️"), L_(102, "At-Takāṡur", "Bermegah-megahan", "💰"),
    L_(101, "Al-Qāri‘ah", "Hari Kiamat", "💥"), L_(100, "Al-‘Ādiyāt", "Kuda Perang", "🐎"),
    L_(99, "Az-Zalzalah", "Guncangan", "🌋") ]},
  { title: "Unit 5", desc: "Juz 30 · Wahyu & cahaya", icon: "🌙", c: "#ff4b4b", cd: "#ea2b2b", lessons: [
    L_(98, "Al-Bayyinah", "Bukti Nyata", "🔎"), L_(97, "Al-Qadr", "Kemuliaan", "🌙"),
    L_(96, "Al-‘Alaq", "Segumpal Darah", "📚"), L_(95, "At-Tīn", "Buah Tin", "🫒"),
    L_(94, "Asy-Syarḥ", "Kelapangan", "💖"), L_(93, "Aḍ-Ḍuḥā", "Waktu Duha", "☀️") ]},
  { title: "Unit 6", desc: "Juz 30 · Alam & ciptaan", icon: "🌍", c: "#00cd9c", cd: "#00a37a", lessons: [
    L_(92, "Al-Lail", "Malam", "🌃"), L_(91, "Asy-Syams", "Matahari", "🌞"),
    L_(90, "Al-Balad", "Negeri", "🏙️"), L_(89, "Al-Fajr", "Fajar", "🌄"),
    L_(88, "Al-Gāsyiyah", "Hari Pembalasan", "🌊") ]},
  { title: "Unit 7", desc: "Juz 30 · Kebesaran Allah", icon: "🌌", c: "#2b70c9", cd: "#1f5aa8", lessons: [
    L_(87, "Al-A‘lā", "Yang Maha Tinggi", "🌌"), L_(86, "Aṭ-Ṭāriq", "Yang Datang di Malam Hari", "🌠"),
    L_(85, "Al-Burūj", "Gugusan Bintang", "✨"), L_(84, "Al-Insyiqāq", "Terbelah", "🌓"),
    L_(83, "Al-Muṭaffifīn", "Orang Curang", "⚖️") ]},
  { title: "Unit 8", desc: "Juz 30 · Hari kebangkitan", icon: "📰", c: "#8549ba", cd: "#6b3a96", lessons: [
    L_(82, "Al-Infiṭār", "Terbelah", "💫"), L_(81, "At-Takwīr", "Menggulung", "🌑"),
    L_(80, "‘Abasa", "Bermuka Masam", "😟"), L_(79, "An-Nāzi‘āt", "Malaikat Pencabut", "👼"),
    L_(78, "An-Naba’", "Berita Besar", "📰") ]},
);

/* jumlah ayat tiap surat (untuk membagi surat panjang jadi beberapa bagian) */
const VERSE_COUNT = { 1:7,78:40,79:46,80:42,81:29,82:19,83:36,84:25,85:22,86:17,87:19,88:26,89:30,90:20,91:15,92:21,93:11,94:8,95:8,
  96:19,97:5,98:8,99:8,100:11,101:11,102:8,103:3,104:9,105:5,106:4,107:7,108:3,109:6,110:3,111:5,112:4,113:5,114:6 };
const PART_MAX = 8;   // maksimal ayat per pelajaran
UNITS.forEach(u => {
  u.lessons = u.lessons.flatMap(l => {
    const n = VERSE_COUNT[l.id] || 0;
    if (n <= PART_MAX) return [{ ...l, key: String(l.id), from: 1, to: n || 999 }];
    const parts = Math.ceil(n / PART_MAX), size = Math.ceil(n / parts);
    return Array.from({ length: parts }, (_, i) => ({
      ...l, key: l.id + "-" + (i + 1), from: i * size + 1, to: Math.min(n, (i + 1) * size),
      part: `${i + 1}/${parts}`
    }));
  });
});
const ALL_LESSONS = UNITS.flatMap(u => u.lessons.map(l => ({ ...l, unit: u })));
const MAX_WORDS = 14; // ayat lebih panjang dari ini dipecah menjadi beberapa bagian
const MAX_HEARTS = 5;

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const pad3 = n => String(n).padStart(3, "0");
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, ""); // hapus harakat utk banding pengecoh
const todayStr = (d = new Date()) => d.toISOString().slice(0, 10);
function toast(msg) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }

/* ---------- penyimpanan progres ---------- */
const SAVE_KEY = "susunAyat_save_v1";
let save = JSON.parse(localStorage.getItem(SAVE_KEY) || "null") || { xp: 0, streak: 0, lastDay: null, done: {} };
const persist = () => { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); schedulePush(); };

/* ---------- akun Google & sinkronisasi ke cloud ---------- */
function mergeSaves(a, b) {
  a = a || {}; b = b || {};
  const done = { ...(a.done || {}) };
  for (const [k, v] of Object.entries(b.done || {})) done[k] = { stars: Math.max(v.stars || 1, done[k]?.stars || 0) };
  let streak, lastDay;
  if ((a.lastDay || "") === (b.lastDay || "")) { lastDay = a.lastDay || null; streak = Math.max(a.streak || 0, b.streak || 0); }
  else if ((a.lastDay || "") > (b.lastDay || "")) { lastDay = a.lastDay; streak = a.streak || 0; }
  else { lastDay = b.lastDay; streak = b.streak || 0; }
  return { xp: Math.max(a.xp || 0, b.xp || 0), streak, lastDay: lastDay || null, done };
}
let user = null, authCfg = null, pushTimer = null, gsiReady = false;

async function api(path, opts = {}) {
  const r = await fetch(path, { credentials: "same-origin", headers: { "Content-Type": "application/json" }, ...opts });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || "HTTP " + r.status), { status: r.status });
  return data;
}
function setSync(msg, isErr) { const el = $("authSync"); if (el) { el.textContent = msg; el.classList.toggle("err", !!isErr); } }
function schedulePush() { if (!user) return; clearTimeout(pushTimer); pushTimer = setTimeout(pushSave, 800); }
async function pushSave() {
  if (!user) return;
  try {
    setSync("☁️ Menyimpan...");
    const d = await api("/api/progress", { method: "PUT", body: JSON.stringify({ save }) });
    const before = JSON.stringify(save);
    save = mergeSaves(save, d.save);
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    setSync("☁️ Progres tersinkron");
    if (JSON.stringify(save) !== before && $("home").classList.contains("active")) renderHome();
  } catch (e) {
    if (e.status === 401) { user = null; renderAccount(); toast("Sesi berakhir, silakan masuk lagi"); }
    else setSync("⚠️ Gagal menyimpan, coba lagi nanti", true);
  }
}
function renderAccount() {
  const btn = $("btnAccount"), av = $("accAvatar");
  btn.classList.toggle("in", !!user);
  av.textContent = "👤";
  if (user) {
    $("accText").textContent = (user.name || "Akun").split(" ")[0];
    if (user.picture) { const img = new Image(); img.referrerPolicy = "no-referrer"; img.src = user.picture; img.alt = ""; av.textContent = ""; av.appendChild(img); }
  } else $("accText").textContent = "Masuk";
}
function loadGsi() {
  return new Promise((res, rej) => {
    if (window.google?.accounts?.id) return res();
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}
async function openAuth() {
  $("authModal").classList.remove("hidden");
  $("authLoggedOut").classList.toggle("hidden", !!user);
  $("authLoggedIn").classList.toggle("hidden", !user);
  if (user) {
    $("authName").textContent = user.name; $("authEmail").textContent = user.email;
    const pic = $("authPic"); pic.src = user.picture || ""; pic.classList.toggle("hidden", !user.picture);
    return;
  }
  try {
    await loadGsi();
    if (!gsiReady) { google.accounts.id.initialize({ client_id: authCfg.googleClientId, callback: onGoogleCredential, use_fedcm_for_prompt: true }); gsiReady = true; }
    $("gsiButton").innerHTML = "";
    google.accounts.id.renderButton($("gsiButton"), { theme: "filled_blue", size: "large", shape: "pill", text: "continue_with", locale: "id", width: 280 });
  } catch (e) { toast("Gagal memuat Google Sign-In. Periksa koneksi."); }
}
async function onGoogleCredential(resp) {
  try {
    const d = await api("/api/login", { method: "POST", body: JSON.stringify({ credential: resp.credential }) });
    user = d.user; renderAccount();
    $("authModal").classList.add("hidden");
    toast("Halo, " + (user.name || "").split(" ")[0] + "! 👋");
    await pushSave();      // gabungkan progres lokal dengan data akun
  } catch (e) { toast(e.message || "Gagal masuk"); }
}
async function logout() {
  try { await api("/api/me", { method: "POST" }); } catch (e) {}
  window.google?.accounts?.id?.disableAutoSelect?.();
  user = null;
  save = { xp: 0, streak: 0, lastDay: null, done: {} };   // data milik akun; hapus dari perangkat
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  renderAccount(); renderHome();
  $("authModal").classList.add("hidden");
  toast("Berhasil keluar");
}
async function initAuth() {
  try { authCfg = await api("/api/config"); } catch (e) { return; }   // mis. dijalankan lokal tanpa backend
  if (!authCfg.enabled) return;
  $("btnAccount").classList.remove("hidden");
  $("btnAccount").onclick = openAuth;
  $("btnAuthClose").onclick = () => $("authModal").classList.add("hidden");
  $("authModal").onclick = e => { if (e.target.id === "authModal") $("authModal").classList.add("hidden"); };
  $("btnLogout").onclick = logout;
  renderAccount();
  try { user = (await api("/api/me")).user; } catch (e) {}
  renderAccount();
  if (user) pushSave();
}

/* ---------- efek suara (Web Audio) ---------- */
let actx;
function beep(notes) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    notes.forEach(([f, d, type = "sine"]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d); t += d * 0.8;
    });
  } catch (e) {}
}
const sfxCorrect = () => beep([[660, .12], [880, .12], [1175, .25]]);
const sfxWrong   = () => beep([[300, .18, "square"], [220, .3, "square"]]);
const sfxTap     = () => beep([[520, .05, "triangle"]]);
const sfxWin     = () => beep([[523, .15], [659, .15], [784, .15], [1046, .4]]);

/* ---------- audio Al-Qur'an ---------- */
const ayahAudio = new Audio();
const wordAudio = new Audio();
function playAyah(surah, ayah, rate = 1) {
  wordAudio.pause();
  const primary = `https://everyayah.com/data/Alafasy_128kbps/${pad3(surah)}${pad3(ayah)}.mp3`;
  const fallback = `https://verses.quran.com/Alafasy/mp3/${pad3(surah)}${pad3(ayah)}.mp3`;
  ayahAudio.onerror = () => { if (ayahAudio.src !== fallback) { ayahAudio.src = fallback; ayahAudio.playbackRate = rate; ayahAudio.play().catch(() => {}); } else toast("Audio gagal dimuat 😢"); };
  ayahAudio.src = primary;
  ayahAudio.playbackRate = rate;
  ayahAudio.preservesPitch = true;
  ayahAudio.play().catch(() => {});
}
function playWord(path) {
  if (!path || !$("optWordAudio").checked) return;
  ayahAudio.pause();
  wordAudio.src = "https://audio.qurancdn.com/" + path;
  wordAudio.play().catch(() => {});
}
["play", "pause", "ended"].forEach(ev => ayahAudio.addEventListener(ev, () => {
  const playing = !ayahAudio.paused && !ayahAudio.ended;
  const btn = ayahAudio.playbackRate < 1 ? $("btnSlow") : $("btnPlay");
  $("btnPlay").classList.remove("playing"); $("btnSlow").classList.remove("playing");
  if (playing) btn.classList.add("playing");
}));

/* ---------- ambil data surat ---------- */
async function loadSurah(id) {
  const key = "susunAyat_surah_" + id;
  const cached = localStorage.getItem(key);
  if (cached) return JSON.parse(cached);
  const url = `https://api.quran.com/api/v4/verses/by_chapter/${id}?language=id&words=true&translations=33&word_fields=text_uthmani&per_page=50`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  const json = await res.json();
  const verses = json.verses.map(v => ({
    num: v.verse_number,
    tr: (v.translations?.[0]?.text || "").replace(/<sup[^>]*>.*?<\/sup>/g, "").replace(/<[^>]+>/g, "").trim(),
    words: v.words.filter(w => w.char_type_name === "word").map(w => ({
      t: w.text_uthmani, a: w.audio_url, tr: w.translation?.text || "", tl: w.transliteration?.text || ""
    }))
  }));
  try { localStorage.setItem(key, JSON.stringify(verses)); } catch (e) {}
  return verses;
}

/* =========================================================
   HOME / PETA PELAJARAN
   ========================================================= */
function renderHome() {
  $("stXp").textContent = save.xp;
  $("stStreak").textContent = save.streak;
  const path = $("path");
  path.innerHTML = "";
  let idx = 0;
  const firstOpen = ALL_LESSONS.findIndex(l => !save.done[l.key]);
  UNITS.forEach(u => {
    const unit = document.createElement("div");
    unit.className = "unit";
    unit.innerHTML = `<div class="unit-head" style="background:${u.c}">
        <div><h2>${u.title}</h2><p>${u.desc}</p></div><div class="uicon">${u.icon}</div></div>
      <div class="nodes"></div>`;
    const nodes = unit.querySelector(".nodes");
    u.lessons.forEach((l, i) => {
      const gi = idx++;
      const unlocked = gi === 0 || !!save.done[ALL_LESSONS[gi - 1].key];
      const done = save.done[l.key];
      const current = gi === firstOpen;
      const offset = Math.sin(gi * 1.1) * 70;
      const w = document.createElement("div");
      w.className = "node-wrap";
      w.style.transform = `translateX(${offset}px)`;
      w.innerHTML = `
        ${current ? `<div class="start-tag" style="--c2:${u.c}">MULAI</div>` : ""}
        <button class="node ${unlocked ? "" : "locked"} ${done ? "done" : ""} ${current ? "current" : ""}"
          style="--c:${u.c};--cd:${u.cd}">${unlocked ? l.icon : "🔒"}</button>
        <div class="node-label">${l.name}${l.part ? ` · ${l.part}` : ""}<small>${l.arti}</small>
          ${done ? `<div class="mini-stars">${"⭐".repeat(done.stars)}</div>` : ""}</div>`;
      w.querySelector(".node").onclick = () => {
        if (!unlocked) { toast("🔒 Selesaikan pelajaran sebelumnya dulu!"); return; }
        startLesson(l);
      };
      nodes.appendChild(w);
    });
    path.appendChild(unit);
  });
  const cur = path.querySelector(".node.current");
  if (cur) setTimeout(() => cur.scrollIntoView({ block: "center", behavior: "smooth" }), 100);
}

/* =========================================================
   PELAJARAN
   ========================================================= */
let L = null; // state pelajaran

function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo(0, 0);
}

async function startLesson(lesson) {
  show("lesson");
  $("loading").classList.remove("hidden");
  $("question").classList.add("hidden");
  $("foot").classList.add("hidden");
  hideSheet();
  try {
    const all = await loadSurah(lesson.id);
    // ambil ayat sesuai bagian pelajaran, pecah ayat yang terlalu panjang
    const verses = all.filter(v => v.num >= lesson.from && v.num <= lesson.to).flatMap(v => {
      if (v.words.length <= MAX_WORDS) return [v];
      const n = Math.ceil(v.words.length / MAX_WORDS), size = Math.ceil(v.words.length / n);
      return Array.from({ length: n }, (_, i) => ({ ...v, words: v.words.slice(i * size, (i + 1) * size), seg: `${i + 1}/${n}` }));
    });
    L = {
      lesson, verses,
      queue: verses.map((v, i) => ({ v, type: i % 2 === 0 ? "listen" : "translate" })),
      total: verses.length, correct: 0, attempts: 0, mistakes: 0,
      hearts: MAX_HEARTS, start: Date.now(), firstNew: true,
    };
    $("loading").classList.add("hidden");
    $("question").classList.remove("hidden");
    $("foot").classList.remove("hidden");
    updateTop();
    renderQuestion();
  } catch (e) {
    console.error(e);
    $("loading").innerHTML = `<p style="font-size:48px">📡</p><p>Gagal memuat ayat. Periksa koneksi internet.</p>
      <br><button class="btn primary" onclick="location.reload()">Coba lagi</button>`;
  }
}

function updateTop() {
  $("progFill").style.width = (L.correct / L.total * 100) + "%";
  $("heartCount").textContent = L.hearts;
}

function renderQuestion() {
  const q = L.queue[0];
  const v = q.v;
  L.current = q;
  L.checked = false;
  L.answer = [];

  // label & judul
  $("qLabel").textContent = q.retry ? "🔁 ULANGI KESALAHAN" : `${L.lesson.name.toUpperCase()} · AYAT ${v.num}${v.seg ? ` (BAGIAN ${v.seg})` : ""}`;
  $("qTitle").textContent = q.type === "listen" ? "Dengarkan & susun ayatnya" : "Susun ayat sesuai artinya";

  // terjemahan
  const tr = $("translation"), btnTr = $("btnShowTr");
  tr.textContent = v.tr;
  if (q.type === "listen") { tr.classList.add("hidden"); btnTr.classList.remove("hidden"); }
  else { tr.classList.remove("hidden"); btnTr.classList.add("hidden"); }

  // susun tile: kata benar + pengecoh
  const correctNorm = new Set(v.words.map(w => norm(w.t)));
  let distract = [];
  if (v.words.length <= 9) {
    const pool = L.verses.filter(x => x !== v).flatMap(x => x.words).filter(w => !correctNorm.has(norm(w.t)));
    const seen = new Set();
    distract = shuffle(pool).filter(w => !seen.has(norm(w.t)) && seen.add(norm(w.t))).slice(0, v.words.length <= 4 ? 1 : 2);
  }
  let tiles = [...v.words.map(w => ({ ...w })), ...distract.map(w => ({ ...w, fake: true }))];
  let order = shuffle(tiles.map((_, i) => i));
  if (tiles.length > 1) {
    let guard = 0;
    while (order.slice(0, v.words.length).every((x, i) => x === i) && guard++ < 10) order = shuffle(order);
  }
  L.tiles = order.map(i => tiles[i]).map((t, id) => ({ ...t, id }));

  const bank = $("bank");
  bank.innerHTML = "";
  L.tiles.forEach(t => {
    const b = document.createElement("button");
    b.className = "tile";
    b.textContent = t.t;
    b.title = t.tr ? `${t.tl} – ${t.tr}` : "";
    b.dataset.id = t.id;
    b.onclick = () => pickTile(t.id);
    bank.appendChild(b);
  });
  renderAnswer();

  $("btnCheck").textContent = "Periksa";
  $("btnCheck").className = "btn primary";
  $("mascot").className = "mascot";

  if (q.type === "listen") setTimeout(() => playAyah(L.lesson.id, v.num), 300);
}

function pickTile(id) {
  if (L.checked || L.answer.includes(id)) return;
  L.answer.push(id);
  const t = L.tiles[id];
  sfxTap();
  playWord(t.a);
  renderAnswer();
}
function unpickTile(id) {
  if (L.checked) return;
  L.answer = L.answer.filter(x => x !== id);
  sfxTap();
  renderAnswer();
}
function renderAnswer() {
  const ans = $("answer");
  ans.innerHTML = "";
  L.answer.forEach(id => {
    const t = L.tiles[id];
    const b = document.createElement("button");
    b.className = "tile";
    b.textContent = t.t;
    b.onclick = () => unpickTile(id);
    ans.appendChild(b);
  });
  document.querySelectorAll("#bank .tile").forEach(b => {
    b.classList.toggle("used", L.answer.includes(+b.dataset.id));
    b.classList.remove("hint");
  });
  $("btnCheck").disabled = L.answer.length === 0;
}

function giveHint() {
  if (L.checked) return;
  const words = L.current.v.words;
  // cari posisi pertama yang salah / kosong
  let k = 0;
  while (k < L.answer.length && L.tiles[L.answer[k]].t === words[k].t) k++;
  if (k < L.answer.length) { L.answer = L.answer.slice(0, k); renderAnswer(); toast("Kata setelah ini kurang tepat, coba lagi 😉"); }
  if (k >= words.length) return;
  const target = L.tiles.find(t => !L.answer.includes(t.id) && t.t === words[k].t);
  if (!target) return;
  const el = document.querySelector(`#bank .tile[data-id="${target.id}"]`);
  el.classList.add("hint");
  playWord(target.a);
  L.usedHint = true;
}

function checkAnswer() {
  if (L.checked) { nextQuestion(); return; }
  if (!L.answer.length) return;
  L.checked = true;
  L.attempts++;
  const words = L.current.v.words;
  const given = L.answer.map(id => L.tiles[id].t);
  const ok = given.length === words.length && given.every((t, i) => t === words[i].t);

  // warnai tile jawaban
  document.querySelectorAll("#answer .tile").forEach((el, i) => {
    el.classList.add(given[i] === words[i]?.t ? "ok" : "bad");
  });

  const full = words.map(w => w.t).join(" ");
  if (ok) {
    L.correct++;
    sfxCorrect();
    $("mascot").className = "mascot happy";
    const praise = ["Luar biasa!", "Masya Allah, benar!", "Hebat!", "Barakallah!", "Sempurna!", "Mantap!"];
    showSheet(true, praise[Math.floor(Math.random() * praise.length)], full, `QS ${L.lesson.name}: ${L.current.v.num}`);
    playAyah(L.lesson.id, L.current.v.num);
  } else {
    L.mistakes++;
    L.hearts--;
    sfxWrong();
    $("mascot").className = "mascot sad";
    showSheet(false, "Jawaban yang benar:", full, "Dengarkan lagi lalu coba di akhir pelajaran 💪");
    L.queue.push({ ...L.current, retry: true, type: "translate" });
  }
  updateTop();
}

function nextQuestion() {
  hideSheet();
  ayahAudio.pause();
  L.queue.shift();
  if (L.hearts <= 0) return finishLesson(false);
  if (!L.queue.length) return finishLesson(true);
  renderQuestion();
}

function skipQuestion() {
  if (L.checked) return;
  L.answer = [];
  renderAnswer();
  L.checked = true;
  L.mistakes++; L.hearts--; L.attempts++;
  sfxWrong();
  showSheet(false, "Jawaban yang benar:", L.current.v.words.map(w => w.t).join(" "), "Ayat ini akan diulang nanti");
  L.queue.push({ ...L.current, retry: true, type: "translate" });
  updateTop();
}

function showSheet(ok, title, ar, sub) {
  const s = $("sheet");
  s.className = "sheet show " + (ok ? "correct" : "wrong");
  $("sheetIcon").textContent = ok ? "✔" : "✖";
  $("sheetTitle").textContent = title;
  $("sheetAr").textContent = ar;
  $("sheetSub").textContent = sub;
  $("btnNext").textContent = ok ? "Lanjut" : "Mengerti";
  $("foot").classList.add("hidden");
  document.activeElement?.blur();
}
function hideSheet() {
  $("sheet").className = "sheet";
  if (L) $("foot").classList.remove("hidden");
}

function finishLesson(success) {
  ayahAudio.pause();
  show("result");
  const secs = Math.round((Date.now() - L.start) / 1000);
  $("resTime").textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  const acc = L.attempts ? Math.round(L.total / L.attempts * 100) : 0;
  $("resAcc").textContent = (success ? Math.min(100, acc) : Math.round(L.correct / L.attempts * 100) || 0) + "%";

  if (!success) {
    $("resIcon").textContent = "💔";
    $("resTitle").textContent = "Nyawa habis!";
    $("resTitle").style.color = "var(--red)";
    $("resStars").innerHTML = "";
    $("resXp").textContent = "+0";
    $("btnHome").textContent = "Kembali";
    sfxWrong();
    return;
  }

  const stars = L.mistakes === 0 ? 3 : L.mistakes <= 2 ? 2 : 1;
  const xp = L.total * 10 + (L.mistakes === 0 ? 10 : 0);
  save.xp += xp;
  const prev = save.done[L.lesson.key];
  save.done[L.lesson.key] = { stars: Math.max(stars, prev?.stars || 0) };

  // streak harian
  const today = todayStr();
  if (save.lastDay !== today) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    save.streak = save.lastDay === todayStr(y) ? save.streak + 1 : 1;
    save.lastDay = today;
  }
  persist();

  $("resIcon").textContent = stars === 3 ? "🏆" : "🎉";
  $("resTitle").textContent = stars === 3 ? "Sempurna! Masya Allah!" : "Pelajaran selesai!";
  $("resTitle").style.color = "";
  $("resStars").innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? "" : "off"}">⭐</span>`).join("");
  $("resXp").textContent = "+" + xp;
  $("btnHome").textContent = "Lanjutkan";
  sfxWin();
}

/* ---------- event ---------- */
$("btnPlay").onclick = () => playAyah(L.lesson.id, L.current.v.num, 1);
$("btnSlow").onclick = () => playAyah(L.lesson.id, L.current.v.num, 0.7);
$("btnShowTr").onclick = () => { $("translation").classList.remove("hidden"); $("btnShowTr").classList.add("hidden"); };
$("btnHint").onclick = giveHint;
$("btnCheck").onclick = checkAnswer;
$("btnNext").onclick = nextQuestion;
$("btnSkip").onclick = skipQuestion;
$("btnClose").onclick = () => {
  if (confirm("Yakin ingin keluar? Progres pelajaran ini akan hilang.")) { ayahAudio.pause(); wordAudio.pause(); hideSheet(); L = null; show("home"); renderHome(); }
};
$("btnHome").onclick = () => { L = null; show("home"); renderHome(); };
$("btnRetry").onclick = () => { const l = L.lesson; startLesson(l); };

const savedOpt = localStorage.getItem("susunAyat_wordAudio");
if (savedOpt !== null) $("optWordAudio").checked = savedOpt === "1";
$("optWordAudio").onchange = e => localStorage.setItem("susunAyat_wordAudio", e.target.checked ? "1" : "0");

document.addEventListener("keydown", e => {
  if (!$("lesson").classList.contains("active") || !L) return;
  if (e.key === "Enter") {
    e.preventDefault();
    if ($("sheet").classList.contains("show")) nextQuestion();
    else if (L.answer?.length) checkAnswer();
  } else if (e.key === "Backspace" && L.answer?.length && !L.checked) {
    unpickTile(L.answer[L.answer.length - 1]);
  } else if (e.key === " " && !L.checked) {
    e.preventDefault(); playAyah(L.lesson.id, L.current.v.num);
  }
});

renderHome();
initAuth();
