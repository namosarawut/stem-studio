{
const $ = (id) => document.getElementById(id);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const baht = (n) => n.toLocaleString("th-TH") + " บาท";
const STEMS = [
  { id: "vocals", name: "ร้อง", v: 86 }, { id: "drums", name: "กลอง", v: 74 }, { id: "bass", name: "เบส", v: 80 }, { id: "guitar", name: "กีตาร์", v: 62 },
  { id: "piano", name: "เปียโน", v: 68 }, { id: "other", name: "อื่นๆ", v: 50 }, { id: "click", name: "คลิก", v: 58 }, { id: "cue", name: "คิวนับ", v: 70 },
];
const on = Object.fromEntries(STEMS.map((s) => [s.id, s.id !== "click" && s.id !== "cue"]));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- มิกเซอร์ ---------- */
$("strips").innerHTML = STEMS.map((s) => `<div class="ch ${s.id === "click" || s.id === "cue" ? "g" : ""}" id="s-${s.id}"><div class="run"><input type="range" id="v-${s.id}" min="0" max="100" value="${s.v}" aria-label="ความดัง${s.name}"><span class="led"><i></i></span></div><button id="m-${s.id}">${s.name}</button></div>`).join("");
const gain = (s) => on[s.id] ? (s.v / 75) ** 2 : 0;

const PLAY = "M-13-20L21 0L-13 20Z", STOP = "M-16-17h11v34h-11zM5-17h11v34h-11z";
function paintStems() {
  for (const s of STEMS) { $("s-" + s.id).classList.toggle("off", !on[s.id]); $("m-" + s.id).setAttribute("aria-pressed", on[s.id]); if (bus[s.id]) bus[s.id].gain.setTargetAtTime(gain(s), ctx.currentTime, .015); }
}

/* ---------- เสียงตัวอย่าง สร้างสดในเบราว์เซอร์ ---------- */
let ctx, master, noise, timer, step = 0, next = 0, song = { root: 40, bpm: 112, prog: [0, 7, 9, 5], minor: [2] }, playing = false;
const bus = {};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = .7; master.connect(comp).connect(ctx.destination);
  for (const s of STEMS) { bus[s.id] = ctx.createGain(); bus[s.id].gain.value = gain(s); bus[s.id].connect(master); }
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
const bump = (id) => { const s = STEMS.find((x) => x.id === id); if (on[id]) $("s-" + id).querySelector("i").animate([{ transform: `scaleY(${s.v / 100})` }, { transform: "scaleY(0)" }], { duration: 420, easing: "ease-out" }); };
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
const wave = (a, cls = "", st = "") => `<svg class="${cls}" style="${st}" viewBox="0 0 ${a.length * 4} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${a.map((v, i) => { const h = Math.max(2, v * 48); return `M${i * 4 + 2} ${(50 - h).toFixed(1)}V${(50 + h).toFixed(1)}`; }).join("")}"/></svg>`;
const PAGE = 30;
let limit = PAGE, openId = "";
const SORTS = { new: (a, b) => SONGS.indexOf(b) - SONGS.indexOf(a), title: (a, b) => a.title.localeCompare(b.title, "th"), artist: (a, b) => a.artist.localeCompare(b.artist, "th") || a.title.localeCompare(b.title, "th"), bpm: (a, b) => parseFloat(a.bpm) - parseFloat(b.bpm) };
function list() {
  const words = $("q").value.trim().split(/\s+/).map(norm).filter(Boolean);
  const rows = SONGS.filter((s) => { const hay = norm([s.title, s.artist, s.style, s.key, s.bpm, s.words].filter(Boolean).join(" ")); return (style === "ทั้งหมด" || s.style === style) && words.every((w) => hay.includes(w)); }).sort(SORTS[$("sort").value]);
  $("found").textContent = words.length || style !== "ทั้งหมด" ? `เจอ ${rows.length} จาก ${SONGS.length} เพลง` : `${SONGS.length} เพลง`;
  $("list").innerHTML = rows.slice(0, limit).map((s) => {
    const c = cart.includes(s.id), o = openId === s.id, w = [...(s.wave ?? "")].map((c) => parseInt(c, 36) / 35);
    return `<li class="${o ? "open" : ""}"><div class="row"><button class="t" data-open="${s.id}" aria-expanded="${o}"><b>${esc(s.title)}</b><span>${esc(s.artist)}<i>${esc(s.bpm)} BPM</i></span></button>
  ${w.length ? wave(w.filter((_, i) => i % 4 === 1), "mini") : "<span></span>"}<span class="m">${esc(s.bpm)} BPM</span><span class="m">${esc(s.len)}</span><span class="m">${s.tracks.length} แทร็ก</span><span class="price">${cost(s)}</span>
  <button class="add ${c ? "in" : ""}" data-add="${s.id}" aria-pressed="${c}" aria-label="${c ? "เอาออกจากตะกร้า" : "ใส่ตะกร้า"} ${esc(s.title)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${c ? "M4 10.5l4 4 8-9" : "M10 4v12M4 10h12"}"/></svg><span>${c ? "ใส่แล้ว" : "ใส่ตะกร้า"}</span></button></div>
  ${o ? `<div class="more">${w.length ? wave(w, "wv") : ""}<ul>${s.tracks.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><p>${[[s.key && "คีย์ " + s.key, "ยาว " + s.len + " นาที", s.tracks.length + " แทร็ก"].filter(Boolean).join(", "), s.extra, s.note].filter(Boolean).map(esc).join("<br>")}</p>${s.preview ? `<audio controls preload="none" src="${esc(s.preview)}"></audio>` : ""}</div>` : ""}</li>`;
  }).join("") || '<li class="none">ไม่เจอเพลงนี้ในร้าน ลองพิมพ์แค่บางคำของชื่อเพลง</li>';
  $("moreBtn").hidden = rows.length <= limit; $("moreBtn").textContent = `ดูเพิ่มอีก ${Math.min(PAGE, rows.length - limit)} เพลง`;
}
function paint() {
  const id = document.activeElement?.dataset, sel = id?.add ? `[data-add="${id.add}"]` : id?.open ? `[data-open="${id.open}"]` : "";
  list(); if (sel) document.querySelector(sel)?.focus({ preventScroll: true });
  $("ico").setAttribute("d", playing ? STOP : PLAY); $("heroPlay").textContent = playing ? "หยุด" : "ลองปิดเปิดแทร็ก";
  $("now").textContent = playing ? "เสียงนี้เป็นลูปสาธิต ไม่ใช่เพลงในร้าน ลองเลื่อนเฟดเดอร์ดู" : "";
  $("count").textContent = cart.length; $("openCart").setAttribute("aria-label", `เปิดตะกร้า มี ${cart.length} เพลง`);
  const items = cart.map((c) => SONGS.find((s) => s.id === c));
  $("items").innerHTML = items.map((s) => `<li><span>${s.title}</span><b>${cost(s)}</b><button class="rm" data-rm="${s.id}" aria-label="เอา ${s.title} ออก">เอาออก</button></li>`).join("") || "<li>ยังไม่มีเพลงในตะกร้า</li>";
  $("total").textContent = sumText(items); $("sum").hidden = !items.length;
  $("cartMsg").textContent = SHOP.contactUrl ? "คัดลอกรายการก่อน แล้ววางส่งในแชตของร้าน" : "ร้านยังไม่เปิดรับออเดอร์ ตอนนี้ลองใช้งานได้ก่อน";
}
const save = () => { store.set("md-cart", cart); paint(); };
$("list").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.open) { openId = openId === b.dataset.open ? "" : b.dataset.open; paint(); return; } const id = b.dataset.add; cart = cart.includes(id) ? cart.filter((x) => x !== id) : [...cart, id]; save(); });
$("items").addEventListener("click", (e) => { const id = e.target.dataset.rm; if (id) { cart = cart.filter((x) => x !== id); save(); } });
const fresh = () => { limit = PAGE; list(); };
$("q").addEventListener("input", fresh); $("sort").addEventListener("change", fresh);
$("moreBtn").onclick = () => { const n = limit; limit += PAGE; list(); $("list").children[n]?.querySelector("button").focus(); };
$("find").addEventListener("submit", (e) => { e.preventDefault(); $("q").value = $("hq").value; style = "ทั้งหมด"; tags(); fresh(); $("hq").blur(); $("songs").scrollIntoView(); });
function tags() { const all = [...new Set(SONGS.map((s) => s.style).filter(Boolean))]; $("tags").hidden = all.length < 2; $("tags").innerHTML = ["ทั้งหมด", ...all].map((t) => `<button aria-pressed="${t === style}">${t}</button>`).join(""); }
$("tags").addEventListener("click", (e) => { if (e.target.tagName !== "BUTTON") return; style = e.target.textContent; tags(); fresh(); [...$("tags").children].find((b) => b.textContent === style).focus(); });
for (const s of STEMS) { $("m-" + s.id).onclick = () => { on[s.id] = !on[s.id]; paintStems(); }; $("v-" + s.id).oninput = (e) => { s.v = +e.target.value; paintStems(); }; }
$("core").onclick = () => toggle(song); $("heroPlay").onclick = () => toggle(song);
$("openCart").onclick = () => $("cart").showModal(); $("closeCart").onclick = () => $("cart").close();
$("cart").addEventListener("click", (e) => { if (e.target === $("cart")) { const r = $("cart").getBoundingClientRect(); if (e.clientX < r.left) $("cart").close(); } });
$("copy").onclick = async () => {
  const items = cart.map((c) => SONGS.find((s) => s.id === c));
  const text = "สั่งซื้อเพลง MD\n" + items.map((s) => `- ${s.title} (${s.artist}) ${cost(s)}`).join("\n") + "\nรวม " + sumText(items);
  try { await navigator.clipboard.writeText(text); $("cartMsg").textContent = "คัดลอกแล้ว" + (SHOP.contactUrl ? " วางในแชต LINE ของร้านได้เลย" : " แต่ร้านยังไม่เปิดรับออเดอร์"); } catch { $("cartMsg").textContent = "คัดลอกไม่ได้ เบราว์เซอร์ไม่อนุญาต"; }
};
if (SHOP.contactUrl) { $("contact").hidden = false; $("contact").href = SHOP.contactUrl; $("contact").textContent = "เปิดแชต " + SHOP.contactName; $("ask").hidden = false; $("ask").href = SHOP.contactUrl; $("ask").textContent = SHOP.contactName; }

/* ---------- ในไฟล์มีอะไร (หน่วยเป็น % ของเพลง) ---------- */
const jag = (i) => Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1);
const SHAPE = { "ร้อง": (i) => (.35 + .6 * jag(i)) * (.35 + .65 * Math.abs(Math.sin(i * .33))), "กลอง": (i) => i % 4 === 0 ? .95 : i % 4 === 2 ? .6 : .18 + .15 * jag(i), "เบส": (i) => .5 + .22 * jag(i), "กีตาร์": (i) => .3 + .35 * jag(i), "เปียโน": (i) => .8 - (i % 6) * .11, "เสียงฮัม + ฮุกสุดท้าย": (i) => .3 + .3 * Math.abs(Math.sin(i * .2)) + .2 * jag(i), "เสียงอื่นๆ": (i) => .35 + .12 * Math.sin(i * .25) + .08 * jag(i), "คลิก": (i) => i % 4 ? .03 : .55, "คิวนับ": (i) => i % 2 ? .25 : .85 };
const TL = [["ร้อง", [[18, 20], [42, 16], [66, 24]]], ["กลอง", [[10, 50], [64, 32]]], ["เบส", [[10, 50], [64, 32]]], ["กีตาร์", [[6, 32], [42, 54]]], ["เปียโน", [[6, 12], [42, 16], [60, 36]]], ["เสียงฮัม + ฮุกสุดท้าย", [[10, 6], [66, 30]]], ["เสียงอื่นๆ", [[42, 16], [66, 30]]], ["คลิก", [[0, 98]], 1], ["คิวนับ", [[2, 4], [14, 4], [38, 4], [62, 4]], 1]];
$("tl").innerHTML = `<div class="tr ruler"><span></span><div><span style="left:0">นับเข้า</span><span style="left:18%">ท่อนแรก</span><span style="left:42%">ฮุก</span><span style="left:66%">ฮุกสุดท้าย</span></div></div>` + TL.map(([n, b, g]) => `<div class="tr ${g ? "g" : ""}"><span>${n}</span><div>${b.map(([l, w]) => wave(Array.from({ length: Math.round(w * 2.2) }, (_, i) => SHAPE[n]?.(i + l) ?? .5), "", `left:${l}%;width:${w}%`)).join("")}</div></div>`).join("");
tags(); paintStems(); paint();
}
