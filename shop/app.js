{
const $ = (id) => document.getElementById(id);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const baht = (n) => n.toLocaleString("th-TH") + " บาท";
// w = ความกว้างกลีบ (กลีบมังคุดจริงใหญ่ไม่เท่ากัน)
const STEMS = [
  { id: "vocals", name: "ร้อง", w: 56 }, { id: "drums", name: "กลอง", w: 47 }, { id: "bass", name: "เบส", w: 41 }, { id: "guitar", name: "กีตาร์", w: 52 },
  { id: "piano", name: "เปียโน", w: 46 }, { id: "other", name: "อื่นๆ", w: 42 }, { id: "click", name: "คลิก", w: 38 }, { id: "cue", name: "คิวนับ", w: 38 },
];
const on = Object.fromEntries(STEMS.map((s) => [s.id, s.id !== "click" && s.id !== "cue"]));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- มังคุด ---------- */
const rad = (d) => (d - 90) * Math.PI / 180;
const pt = (r, d) => (r * Math.cos(rad(d))).toFixed(1) + " " + (r * Math.sin(rad(d))).toFixed(1);
const blob = (r, wob, n) => { let p = ""; for (let i = 0; i <= 72; i++) { const d = i * 5; p += (i ? "L" : "M") + pt(r + wob * Math.sin(d * n * Math.PI / 180 + 1), d); } return p + "Z"; };
let at = -28, segs = "";
for (const s of STEMS) {
  const a = at + 7.5, b = at + s.w - 7.5, m = at + s.w / 2, out = 188 + (s.w - 45) * .7; at += s.w;
  const d = `M${pt(92, m)}L${pt(out - 16, a)}Q${pt(out + 14, m)} ${pt(out - 16, b)}Z`;
  const [lx, ly] = pt(out - 36, m).split(" ").map(Number);
  segs += `<g class="seg" id="s-${s.id}" role="button" tabindex="0" aria-label="${s.name}"><path class="hole" d="${d}" stroke-width="30" stroke-linejoin="round"/>
  <g class="body"><path d="${d}" fill="#e3b3b4" stroke="#e3b3b4" stroke-width="30" stroke-linejoin="round" transform="translate(5 8)"/><path class="f" d="${d}" fill="#fff8f2" stroke="#fff8f2" stroke-width="28" stroke-linejoin="round"/>
  <path d="M${pt(106, m - 3)}Q${pt(135, m - 7)} ${pt(out - 62, m - 5)}M${pt(106, m + 3)}Q${pt(135, m + 7)} ${pt(out - 62, m + 5)}" fill="none" stroke="#ecd0cb" stroke-width="3" stroke-linecap="round"/></g>
  <text x="${lx}" y="${ly + 7}">${s.name}</text></g>`;
}
$("fruit").innerHTML = `<defs><radialGradient id="rg" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#8a2a5a"/><stop offset=".55" stop-color="#641a42"/><stop offset="1" stop-color="#43102f"/></radialGradient>
<radialGradient id="pg"><stop offset=".72" stop-color="#d3728c"/><stop offset="1" stop-color="#a83860"/></radialGradient></defs>
<ellipse cx="26" cy="300" rx="250" ry="26" fill="#220819"/>
<path d="M-14-262Q-22-320 6-346L34-338Q20-306 24-262Z" fill="#7d6a35"/>
<g fill="#93a44b"><path d="M-10-250Q-150-330-176-236Q-120-176-10-226Z"/><path d="M14-250Q150-336 184-232Q120-176 14-226Z"/></g>
<path d="M-60-250Q0-318 72-250Q40-200 0-206Q-40-200-60-250Z" fill="#b9c767"/>
<path d="${blob(292, 4, 3)}" fill="url(#rg)"/><path d="M-246-96Q-206-216-96-254" fill="none" stroke="#c26a94" stroke-width="12" stroke-linecap="round" opacity=".55"/>
<path d="${blob(238, 3, 5)}" fill="url(#pg)"/>${segs}
<g id="core" role="button" tabindex="0" aria-label="เล่นหรือหยุด"><circle r="50" fill="#35102a"/><path id="ico" fill="#fff8f2"/></g>`;

const PLAY = "M-13-20L21 0L-13 20Z", STOP = "M-16-17h11v34h-11zM5-17h11v34h-11z";
const press = (el, fn) => { el.addEventListener("click", fn); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } }); };
function paintStems() {
  for (const s of STEMS) { const g = $("s-" + s.id); g.classList.toggle("off", !on[s.id]); g.setAttribute("aria-pressed", on[s.id]); if (bus[s.id]) bus[s.id].gain.setTargetAtTime(on[s.id] ? 1 : 0, ctx.currentTime, .015); }
}

/* ---------- เสียงตัวอย่าง สร้างสดในเบราว์เซอร์ ---------- */
let ctx, master, noise, timer, step = 0, next = 0, song = { root: 40, bpm: 112, prog: [0, 7, 9, 5], minor: [2] }, playing = false;
const bus = {};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = .7; master.connect(comp).connect(ctx.destination);
  for (const s of STEMS) { bus[s.id] = ctx.createGain(); bus[s.id].gain.value = on[s.id] ? 1 : 0; bus[s.id].connect(master); }
  noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function tone(to, m, t, len, vol, type, cut, atk = .005) {
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = type; o.frequency.value = hz(m); f.type = "lowpass"; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, cut * .4), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(f).connect(g).connect(bus[to]); o.start(t); o.stop(t + len + .02); return o;
}
function hiss(t, len, vol, freq) {
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = "highpass"; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); n.connect(f).connect(g).connect(bus.drums); n.start(t); n.stop(t + len);
}
const TUNE = [[0, 7, 4], [3, 9, 2], [6, 7, 5], [16, 4, 4], [20, 7, 3], [24, 2, 7], [32, 4, 3], [35, 7, 3], [38, 9, 6], [48, 7, 4], [52, 4, 4], [56, 2, 7]];
function beat(i, t) {
  const s16 = 15 / song.bpm, bar = (i >> 4) % 4, k = i % 16, r = song.root + song.prog[bar], third = song.minor.includes(bar) ? 3 : 4, hit = [];
  if (k % 4 === 0) { tone("click", k ? 84 : 91, t, .05, .35, "square", 6000); hit.push("click"); if (bar === 3) { tone("cue", 72 + k / 2, t, .22, .4, "triangle", 4000); hit.push("cue"); } }
  if (k === 0 || k === 8 || k === 10) { const o = tone("drums", 50, t, .22, .9, "sine", 900, .002); o.frequency.exponentialRampToValueAtTime(45, t + .11); hit.push("drums"); }
  if (k === 4 || k === 12) { hiss(t, .17, .38, 1400); hit.push("drums"); }
  if (k % 2 === 0) hiss(t, .04, k % 4 ? .13 : .07, 7500);
  if ([0, 3, 6, 8, 11, 14].includes(k)) { tone("bass", k === 14 ? r + 7 : r, t, s16 * 2.4, .5, "sawtooth", 520); hit.push("bass"); }
  if (k % 2 === 0) { tone("guitar", r + 24 + [0, 7, 12, 12 + third][(k / 2 * 3) % 4], t, .42, .15, "sawtooth", 2400); if (k % 4 === 0) hit.push("guitar"); }
  if (k === 0 || k === 6 || k === 12) { for (const n of [0, third, 7]) tone("piano", r + 24 + n, t, .9, .12, "triangle", 3200); hit.push("piano"); }
  if (k === 0) { for (const n of [0, third, 7]) tone("other", r + 36 + n, t, s16 * 16, .05, "sawtooth", 1300, .3); hit.push("other"); }
  for (const [p, n, l] of TUNE) if (p === i % 64) {
    const o = tone("vocals", song.root + 36 + (song.minor.includes(0) ? { 4: 3, 9: 10 }[n] ?? n : n), t, s16 * l, .24, "triangle", 2600, .04), v = ctx.createOscillator(), vg = ctx.createGain();
    v.frequency.value = 5.4; vg.gain.value = 5; v.connect(vg).connect(o.detune); v.start(t); v.stop(t + s16 * l); hit.push("vocals");
  }
  if (!calm) setTimeout(() => playing && hit.forEach(bump), Math.max(0, (t - ctx.currentTime) * 1000));
}
const bump = (id) => { if (on[id]) $("s-" + id).animate([{ transform: "scale(1.045)" }, { transform: "scale(1)" }], { duration: 240, easing: "ease-out" }); };
function tick() { if (next < ctx.currentTime) next = ctx.currentTime + .03; while (next < ctx.currentTime + .12) { beat(step++, next); next += 15 / song.bpm; } }
function play(s) {
  if (!ctx) setup(); ctx.resume(); clearInterval(timer);
  song = s; step = 0; next = ctx.currentTime + .06; playing = true; master.gain.cancelScheduledValues(0); master.gain.setValueAtTime(.7, ctx.currentTime); timer = setInterval(tick, 25); paint();
}
function stop() { playing = false; clearInterval(timer); if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, .03); paint(); }
const toggle = (s) => (playing && song === s ? stop() : play(s));
document.addEventListener("visibilitychange", () => { if (document.hidden && playing) stop(); });

/* ---------- รายการเพลง ---------- */
let style = "ทั้งหมด", cart = store.get("md-cart", []).filter((id) => SONGS.some((s) => s.id === id));
const norm = (t) => t.toLowerCase().replace(/[\s,.'-]+/g, "");
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const cost = (s) => s.price == null ? "รอตั้งราคา" : s.price.toLocaleString("th-TH") + "฿";
const sumText = (a) => { const n = a.filter((s) => s.price == null).length, t = a.reduce((x, s) => x + (s.price ?? 0), 0); return n === a.length ? "รอร้านแจ้งราคา" : baht(t) + (n ? ` (ยังไม่รวม ${n} เพลงที่รอราคา)` : ""); };
function list() {
  const words = $("q").value.trim().split(/\s+/).map(norm).filter(Boolean);
  const rows = SONGS.filter((s) => { const hay = norm([s.title, s.artist, s.style, s.key, s.bpm, s.words].filter(Boolean).join(" ")); return (style === "ทั้งหมด" || s.style === style) && words.every((w) => hay.includes(w)); });
  $("found").textContent = words.length || style !== "ทั้งหมด" ? `เจอ ${rows.length} จาก ${SONGS.length} เพลง` : `ตอนนี้มี ${SONGS.length} เพลง`;
  $("list").innerHTML = rows.map((s) => { const c = cart.includes(s.id), info = [s.bpm + " BPM", s.key && "คีย์ " + s.key, s.len + " นาที", s.tracks + " แทร็ก"].filter(Boolean); return `<li><img src="icon.svg" alt="" width="76" height="76">
  <div class="t"><h3>${esc(s.title)}</h3><p>${esc(s.artist)}</p></div><p class="m">${info.map((x) => `<span>${esc(x)}</span>`).join("")}</p><span class="price">${cost(s)}</span>
  <button class="add ${c ? "in" : ""}" data-add="${s.id}" aria-pressed="${c}">${c ? "อยู่ในตะกร้า" : "ใส่ตะกร้า"}</button>${s.preview ? `<audio controls preload="none" src="${esc(s.preview)}"></audio>` : ""}</li>`; }).join("") || '<li class="none">ไม่เจอเพลงนี้ในร้าน ลองพิมพ์แค่บางคำของชื่อเพลง</li>';
}
function paint() {
  const id = document.activeElement?.dataset, sel = id?.add ? `[data-add="${id.add}"]` : "";
  list(); if (sel) document.querySelector(sel)?.focus({ preventScroll: true });
  $("ico").setAttribute("d", playing ? STOP : PLAY); $("heroPlay").textContent = playing ? "หยุด" : "ลองแกะแทร็ก";
  $("now").textContent = playing ? "เสียงนี้เป็นลูปสาธิต ไม่ใช่เพลงในร้าน ลองแตะกลีบดู" : "";
  $("count").textContent = cart.length; $("openCart").setAttribute("aria-label", `เปิดตะกร้า มี ${cart.length} เพลง`);
  const items = cart.map((c) => SONGS.find((s) => s.id === c));
  $("items").innerHTML = items.map((s) => `<li><span>${s.title}</span><b>${cost(s)}</b><button class="rm" data-rm="${s.id}" aria-label="เอา ${s.title} ออก">เอาออก</button></li>`).join("") || "<li>ยังไม่มีเพลงในตะกร้า</li>";
  $("total").textContent = sumText(items); $("sum").hidden = !items.length;
  $("cartMsg").textContent = SHOP.contactUrl ? "" : "ร้านยังไม่เปิดรับออเดอร์ ตอนนี้ลองใช้งานได้ก่อน";
}
const save = () => { store.set("md-cart", cart); paint(); };
$("list").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const id = b.dataset.add; cart = cart.includes(id) ? cart.filter((x) => x !== id) : [...cart, id]; save(); });
$("items").addEventListener("click", (e) => { const id = e.target.dataset.rm; if (id) { cart = cart.filter((x) => x !== id); save(); } });
$("q").addEventListener("input", list);
$("find").addEventListener("submit", (e) => { e.preventDefault(); $("q").value = $("hq").value; style = "ทั้งหมด"; tags(); list(); $("hq").blur(); $("songs").scrollIntoView(); });
function tags() { const all = [...new Set(SONGS.map((s) => s.style).filter(Boolean))]; $("tags").hidden = all.length < 2; $("tags").innerHTML = ["ทั้งหมด", ...all].map((t) => `<button aria-pressed="${t === style}">${t}</button>`).join(""); }
$("tags").addEventListener("click", (e) => { if (e.target.tagName !== "BUTTON") return; style = e.target.textContent; tags(); list(); [...$("tags").children].find((b) => b.textContent === style).focus(); });
for (const s of STEMS) press($("s-" + s.id), () => { on[s.id] = !on[s.id]; paintStems(); });
press($("core"), () => toggle(song)); $("heroPlay").onclick = () => toggle(song);
$("openCart").onclick = () => $("cart").showModal(); $("closeCart").onclick = () => $("cart").close();
$("cart").addEventListener("click", (e) => { if (e.target === $("cart")) { const r = $("cart").getBoundingClientRect(); if (e.clientX < r.left) $("cart").close(); } });
$("copy").onclick = async () => {
  const items = cart.map((c) => SONGS.find((s) => s.id === c));
  const text = "สั่งซื้อเพลง MD\n" + items.map((s) => `- ${s.title} (${s.artist}) ${cost(s)}`).join("\n") + "\nรวม " + sumText(items);
  try { await navigator.clipboard.writeText(text); $("cartMsg").textContent = "คัดลอกแล้ว" + (SHOP.contactUrl ? " ส่งให้ร้านได้เลย" : " แต่ร้านยังไม่เปิดรับออเดอร์"); } catch { $("cartMsg").textContent = "คัดลอกไม่ได้ เบราว์เซอร์ไม่อนุญาต"; }
};
if (SHOP.contactUrl) { $("contact").hidden = false; $("contact").href = SHOP.contactUrl; $("contact").textContent = "ส่งให้ร้านทาง " + SHOP.contactName; }

/* ---------- ในไฟล์มีอะไร (หน่วยเป็น % ของเพลง) ---------- */
const TL = [["ร้อง", [[18, 20], [42, 16], [66, 24]]], ["กลอง", [[10, 50], [64, 32]]], ["เบส", [[10, 50], [64, 32]]], ["กีตาร์", [[6, 32], [42, 54]]], ["เปียโน", [[6, 12], [42, 16], [60, 36]]], ["คอรัส", [[10, 6], [42, 16], [66, 30]]], ["เสียงอื่นๆ", [[42, 16], [66, 30]]], ["คลิก", [[0, 98]], 1], ["คิวนับ", [[2, 4], [14, 4], [38, 4], [62, 4]], 1]];
$("tl").innerHTML = `<div class="tr ruler"><span></span><div><span style="left:0">นับเข้า</span><span style="left:18%">ท่อนแรก</span><span style="left:42%">ฮุก</span><span style="left:66%">ฮุกสุดท้าย</span></div></div>` + TL.map(([n, b, g]) => `<div class="tr ${g ? "g" : ""}"><span>${n}</span><div>${b.map(([l, w]) => `<i style="left:${l}%;width:${w}%"></i>`).join("")}</div></div>`).join("");
tags(); paintStems(); paint();
}
