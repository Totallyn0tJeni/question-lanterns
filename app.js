{
const PALETTE = [
  {color:"#ef5b45", b:"#f6ead6", ink:"#ffffff"},
  {color:"#f8bcc6", b:"#e5503c", ink:"#171a55"},
  {color:"#f6ead6", b:"#2a9d97", ink:"#171a55"},
  {color:"#f6c453", b:"#e5503c", ink:"#171a55"},
  {color:"#63cdc4", b:"#171a55", ink:"#171a55"},
  {color:"#ffffff", b:"#ef8fa0", ink:"#171a55"}
];
const pal = q => PALETTE[(q.id * 5) % PALETTE.length];
const now = Date.now(), MIN = 60000;
let seq = 0;
const Q = (text, who, role, votes, minsAgo) => ({id:++seq, text, who, role, votes, at: now - minsAgo*MIN, voted:false, answered:false, answeredAt:0});
const state = {
  qs:[
    Q("Is the four-day summer schedule coming back next year?", "Anonymous", "Engineer", 41, 52),
    Q("How do promotions work now that the levels have changed?", "Anonymous", "Sales", 36, 47),
    Q("When will the new mobile app reach every customer, not just the beta group?", "Dana M.", "Product designer", 33, 44),
    Q("Will remote teammates get a budget for home office gear?", "Imani O.", "Support lead", 28, 40),
    Q("What did we learn from the pricing test in October?", "Anonymous", "Finance", 24, 36),
    Q("How are we choosing which cities to open in after Lisbon?", "Theo K.", "Operations", 21, 31),
    Q("Can leadership share next year's hiring plan by team?", "Junie A.", "Recruiter", 18, 27),
    Q("Can we get quieter meeting rooms on the third floor?", "Rosa P.", "Engineer", 15, 22),
    Q("Which product bet worries you most for the first quarter?", "Felix W.", "Data analyst", 12, 16),
    Q("What is the plan for the support backlog after the holiday rush?", "Anonymous", "Support", 9, 11),
    Q("Are we keeping the Friday demo hour?", "Omar S.", "Marketing", 6, 7),
    Q("How should we answer customers who ask about the price change?", "Lena V.", "Account manager", 3, 2)
  ],
  tab:"open", selected:null, pIndex:0
};

/* Keep the board between page loads. Storage can be blocked, so every access is guarded. */
const STORE_KEY = "question-lanterns-v1";
const snapshot = q => ({id:q.id, text:q.text, who:q.who, role:q.role, votes:q.votes, at:q.at, voted:q.voted, answered:q.answered, answeredAt:q.answeredAt});
const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state.qs.map(snapshot))); } catch (e) {} };
try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY));
  if (Array.isArray(saved) && saved.length){ state.qs = saved; seq = Math.max(...saved.map(q => q.id)); }
} catch (e) {}

const $ = id => document.getElementById(id);
const sky = $("sky"), balloonsEl = $("balloons"), listEl = $("list");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ago = t => { const m = Math.max(0, Math.round((Date.now()-t)/MIN)); return m < 1 ? "just now" : m < 60 ? m+" min ago" : Math.floor(m/60)+" hr ago"; };
const open = () => state.qs.filter(q => !q.answered);
const ranked = () => open().slice().sort((a,b) => b.votes - a.votes || a.at - b.at);
const byline = q => q.role ? `${q.who}, ${q.role}` : q.who;

/* Flat harbour-town scene shared by the page and presenter view */
function scenery(){
  let s = 9;
  const rnd = () => (s = s*16807 % 2147483647) / 2147483647;
  const f1 = n => n.toFixed(1);
  const B1 = "#1c2f9e", B2 = "#2a4fd6", B3 = "#4470f2", NV = "#171a55", TL = "#63cdc4", TD = "#2a9d97", PK = "#f8bcc6", PD = "#ef8fa0", CR = "#f6ead6", TN = "#dcae7e", RD = "#e5503c", WH = "#ffffff";
  const BASE = 484;
  // a cloud made of stacked bars with round ends, hatched like a print
  const cloud = (x, y, k, col) => `<g transform="translate(${x} ${y}) scale(${k})"><g fill="${col}"><rect x="-60" y="-10" width="120" height="20" rx="10"/><rect x="-36" y="-26" width="76" height="20" rx="10"/><rect x="-84" y="6" width="96" height="16" rx="8"/></g><g fill="url(#hatch)"><rect x="-60" y="-10" width="120" height="20" rx="10"/><rect x="-84" y="6" width="96" height="16" rx="8"/></g></g>`;
  // a house: flat wall, shaded right facet, window grid, one of four roofs
  const house = (x, w, h, wall, roof, kind) => {
    const y = BASE - h, win = wall === B2 || wall === B1 || wall === TD || wall === RD ? CR : NV;
    let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}"/><rect x="${f1(x+w*.62)}" y="${y}" width="${f1(w*.38)}" height="${h}" fill="${NV}" opacity=".13"/>`;
    const cols = Math.max(1, Math.floor((w-8)/13)), rows = Math.max(1, Math.floor((h-22)/17)), gx = (w - cols*7)/(cols+1);
    for (let r=0;r<rows;r++) for (let c=0;c<cols;c++) o += `<rect x="${f1(x+gx+c*(7+gx))}" y="${y+8+r*17}" width="7" height="10" fill="${win}"/>`;
    o += `<path d="M${f1(x+w/2-5)} ${BASE} v-11 a5 5 0 0 1 10 0 v11Z" fill="${roof}"/>`;
    if (kind === 0) o += `<path d="M${x-3} ${y} L${f1(x+w/2)} ${f1(y-w*.42)} L${x+w+3} ${y}Z" fill="${roof}"/><path d="M${f1(x+w/2)} ${f1(y-w*.42)} L${x+w+3} ${y} H${f1(x+w/2)}Z" fill="${NV}" opacity=".16"/>`;
    else if (kind === 1) o += `<rect x="${x-2}" y="${y-8}" width="${w+4}" height="8" fill="${roof}"/><rect x="${f1(x+w*.16)}" y="${y-16}" width="${f1(w*.68)}" height="8" fill="${roof}"/><rect x="${f1(x+w*.32)}" y="${y-24}" width="${f1(w*.36)}" height="8" fill="${roof}"/>`;
    else if (kind === 2) o += `<rect x="${x-3}" y="${y-6}" width="${w+6}" height="6" fill="${roof}"/><rect x="${f1(x+w*.7)}" y="${y-20}" width="7" height="14" fill="${roof}"/>`;
    else o += `<path d="M${x-3} ${y} L${f1(x+w*.18)} ${y-20} H${f1(x+w*.82)} L${x+w+3} ${y}Z" fill="${roof}"/><path d="M${x-3} ${y} L${f1(x+w*.18)} ${y-20} H${f1(x+w*.82)} L${x+w+3} ${y}Z" fill="url(#hatch)"/>`;
    return o;
  };
  const walls = [CR, PK, TN, WH, B2, CR, PD, TN, TD, CR], roofs = [RD, B1, TD, NV, RD, B1];
  let back = "", front = "", x = -10, i = 0;
  while (x < 1010){ const w = 30 + rnd()*30, h = 120 + rnd()*90; back += `<rect x="${f1(x)}" y="${f1(BASE-h)}" width="${f1(w)}" height="${f1(h)}" fill="${i%2 ? B1 : B3}"/>${i%3===0 ? `<path d="M${f1(x)} ${f1(BASE-h)} L${f1(x+w/2)} ${f1(BASE-h-w*.9)} L${f1(x+w)} ${f1(BASE-h)}Z" fill="${i%2 ? B1 : B3}"/>` : ""}`; x += w + rnd()*26; i++; }
  x = -6; i = 0;
  while (x < 1004){
    const w = Math.round(44 + rnd()*30), h = Math.round(46 + rnd()*40);
    front += house(x, w, h, walls[(i*3) % walls.length], roofs[(i*5) % roofs.length], (i*7 + 1) % 4);
    x += w + 2; i++;
  }
  let stars = "", waves = "", dashes = "";
  for (let k=0;k<70;k++){ const sx = rnd()*1000, sy = rnd()*300, r = 1.6+rnd()*2.2; stars += k%3 ? `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(r*.5)}"/>` : `<path d="M${f1(sx-r)} ${f1(sy)} h${f1(r*2)} M${f1(sx)} ${f1(sy-r)} v${f1(r*2)}" stroke="${CR}" stroke-width="1.1" stroke-linecap="round"/>`; }
  for (let r=0;r<8;r++){ let d = ""; const y = 506 + r*13; for (let wx=-20+(r%2)*10; wx<1020; wx+=20) d += `M${wx} ${y} q5 -6 10 0 `; waves += `<path d="${d}" fill="none" stroke="${r%3===0 ? TL : B3}" stroke-width="2" stroke-linecap="round"/>`; }
  for (let k=0;k<40;k++) dashes += `<rect x="${f1(rnd()*1000)}" y="${f1(498+rnd()*96)}" width="${f1(8+rnd()*18)}" height="2.4" rx="1.2"/>`;
  const boat = (bx, by, k, hull, sail) => `<g transform="translate(${bx} ${by}) scale(${k})"><path d="M-30 0 H32 L24 12 H-22Z" fill="${hull}"/><path d="M-30 0 H32 L30 3 H-28Z" fill="${CR}"/><rect x="-1" y="-58" width="2.4" height="58" fill="${NV}"/><path d="M3 -56 L28 -6 H3Z" fill="${sail}"/><path d="M3 -40 L11 -24 H3Z M3 -22 L20 -6 H3Z" fill="${RD}" opacity=".85"/><path d="M-3 -50 L-24 -6 H-3Z" fill="${WH}"/><path d="M-3 -50 L-24 -6 H-3Z" fill="url(#hatch2)"/><path d="M1.4 -58 l12 4 l-12 4Z" fill="${PD}"/></g>`;
  return `<svg class="scenery" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <pattern id="hatch" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="1.4" fill="#fff" opacity=".45"/></pattern>
      <pattern id="hatch2" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="1.4" fill="${B2}" opacity=".5"/></pattern>
      <pattern id="lines" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="1.2" fill="#fff" opacity=".14"/></pattern>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#fff" opacity=".3"/><circle cx="5.5" cy="5.5" r="1.1" fill="#fff" opacity=".3"/></pattern>
    </defs>
    <rect width="1000" height="600" fill="${B2}"/>
    <path d="M0 0 H1000 V120 C 860 150 720 96 560 126 C 400 156 220 100 0 136Z" fill="${B1}"/>
    <path d="M0 0 H1000 V120 C 860 150 720 96 560 126 C 400 156 220 100 0 136Z" fill="url(#dots)"/>
    <path d="M0 268 C 180 236 340 280 520 256 C 700 232 860 270 1000 246 V330 H0Z" fill="${B3}"/>
    <path d="M0 268 C 180 236 340 280 520 256 C 700 232 860 270 1000 246 V330 H0Z" fill="url(#lines)"/>
    <g fill="${CR}">${stars}</g>
    <circle cx="770" cy="112" r="64" fill="${PK}" opacity=".35"/><circle cx="770" cy="112" r="64" fill="url(#dots)"/>
    <circle cx="770" cy="112" r="44" fill="${CR}"/><path d="M770 68 a44 44 0 0 1 0 88Z" fill="${TN}" opacity=".35"/>
    <circle cx="756" cy="100" r="7" fill="${TN}" opacity=".5"/><circle cx="782" cy="128" r="10" fill="${TN}" opacity=".4"/><circle cx="748" cy="130" r="4" fill="${TN}" opacity=".5"/>
    ${cloud(420,150,1.1,PK)}${cloud(930,214,.9,WH)}${cloud(610,60,.6,TL)}${cloud(130,210,1,PK)}${cloud(270,70,.7,WH)}
    <path d="M880 96 l6 -5 l6 5 M902 84 l5 -4 l5 4 M560 196 l6 -5 l6 5" fill="none" stroke="${TL}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M0 400 C 120 360 260 372 380 392 C 520 414 660 356 800 372 C 900 384 960 366 1000 372 V${BASE} H0Z" fill="${TD}"/>
    <path d="M0 400 C 120 360 260 372 380 392 C 520 414 660 356 800 372 C 900 384 960 366 1000 372 V${BASE} H0Z" fill="url(#lines)"/>
    ${back}
    <g>
      <rect x="352" y="${BASE-176}" width="30" height="176" fill="${TN}"/><rect x="371" y="${BASE-176}" width="11" height="176" fill="${NV}" opacity=".14"/>
      <path d="M346 ${BASE-176} L367 ${BASE-252} L388 ${BASE-176}Z" fill="${TD}"/><path d="M367 ${BASE-252} L388 ${BASE-176} H367Z" fill="${NV}" opacity=".18"/><rect x="366" y="${BASE-268}" width="2.4" height="18" fill="${NV}"/>
      <circle cx="367" cy="${BASE-150}" r="9" fill="${CR}"/><path d="M367 ${BASE-150} v-6 M367 ${BASE-150} h4" stroke="${NV}" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="361" y="${BASE-126}" width="5" height="12" fill="${NV}"/><rect x="369" y="${BASE-126}" width="5" height="12" fill="${NV}"/><rect x="361" y="${BASE-100}" width="5" height="12" fill="${NV}"/><rect x="369" y="${BASE-100}" width="5" height="12" fill="${NV}"/>
    </g>
    <g>
      <rect x="596" y="${BASE-104}" width="132" height="104" fill="${CR}"/><rect x="680" y="${BASE-104}" width="48" height="104" fill="${NV}" opacity=".12"/>
      <path d="M612 ${BASE-104} a50 50 0 0 1 100 0Z" fill="${TL}"/><path d="M662 ${BASE-154} a50 50 0 0 1 50 50 H662Z" fill="${TD}"/><path d="M612 ${BASE-104} a50 50 0 0 1 100 0Z" fill="url(#hatch)"/>
      <rect x="654" y="${BASE-176}" width="16" height="22" fill="${CR}"/><path d="M650 ${BASE-176} L662 ${BASE-196} L674 ${BASE-176}Z" fill="${RD}"/>
      <rect x="590" y="${BASE-110}" width="144" height="8" fill="${B1}"/>
      ${[0,1,2,3,4,5].map(c => `<path d="M${606+c*21} ${BASE-22} v-48 a5 5 0 0 1 10 0 v48Z" fill="${B2}"/>`).join("")}
      <rect x="590" y="${BASE-22}" width="144" height="5" fill="${TN}"/><path d="M654 ${BASE} v-16 a8 8 0 0 1 16 0 v16Z" fill="${NV}"/>
    </g>
    <g>
      <path d="M884 ${BASE} L890 ${BASE-150} H912 L918 ${BASE}Z" fill="${CR}"/><path d="M886.4 ${BASE-60} L887.6 ${BASE-90} H914.4 L915.6 ${BASE-60}Z M888.8 ${BASE-120} L890 ${BASE-150} H912 L913.2 ${BASE-120}Z" fill="${RD}"/>
      <path d="M901 ${BASE} V${BASE-150} H912 L918 ${BASE}Z" fill="${NV}" opacity=".14"/>
      <rect x="884" y="${BASE-158}" width="34" height="8" fill="${NV}"/><rect x="891" y="${BASE-178}" width="20" height="20" fill="${TL}"/><rect x="899" y="${BASE-178}" width="4" height="20" fill="${NV}"/>
      <path d="M888 ${BASE-178} L901 ${BASE-196} L914 ${BASE-178}Z" fill="${RD}"/><path d="M911 ${BASE-168} L960 ${BASE-186} V${BASE-150}Z" fill="${CR}" opacity=".35"/>
    </g>
    ${front}
    <rect y="${BASE}" width="1000" height="116" fill="${B1}"/>
    <rect y="${BASE}" width="1000" height="9" fill="${CR}"/><rect y="${BASE+9}" width="1000" height="4" fill="${NV}"/>
    ${waves}
    <g fill="${CR}" opacity=".55">${dashes}</g>
    ${boat(450,548,1,RD,CR)}${boat(790,566,1.25,NV,PK)}${boat(610,524,.7,TD,CR)}${boat(960,530,.8,RD,CR)}${boat(150,560,1.1,NV,CR)}
  </svg>`;
}
$("bgscene").innerHTML = scenery();
$("presenter").insertAdjacentHTML("afterbegin", scenery());

/* Paper lantern: three flat shapes, each with a shaded right facet and a pattern in its second colour */
function balloonSVG(q, big){
  const t = pal(q), id = "e"+q.id+(big?"b":""), kind = q.id % 3, NV = "#171a55";
  let shape, deco, extra;
  if (kind === 0){            // sky lantern: wide at the top, open at the bottom, a flame inside
    shape = "M10 8 Q30 -2 50 8 L45 60 Q30 66 15 60Z";
    deco = `<path d="M8 22 H52 V30 H8Z M9 44 H51 V50 H9Z" fill="${t.b}"/>`;
    extra = `<path d="M15 60 Q30 66 45 60 L44 66 Q30 71 16 66Z" fill="${NV}"/><path d="M30 60 q-5 7 0 12 q5 -5 0 -12Z" fill="#ffd45e"/>`;
  } else if (kind === 1){     // round lantern: ribs, caps and a tassel
    shape = "M30 6 C 52 6 58 22 58 36 C 58 50 52 66 30 66 C 8 66 2 50 2 36 C 2 22 8 6 30 6Z";
    deco = `<path d="M30 6 C 18 6 14 22 14 36 C 14 50 18 66 30 66 M30 6 C 42 6 46 22 46 36 C 46 50 42 66 30 66 M30 6 V66" fill="none" stroke="${t.b}" stroke-width="2.2"/><path d="M2 36 H58" stroke="${t.b}" stroke-width="2.2"/>`;
    extra = `<rect x="21" y="1" width="18" height="7" rx="1.5" fill="${NV}"/><rect x="21" y="64" width="18" height="6" rx="1.5" fill="${NV}"/><path d="M30 70 V80" stroke="${NV}" stroke-width="1.6"/><path d="M30 78 l4 5 l-4 7 l-4 -7Z" fill="${t.b}"/><path d="M30 1 V-3" stroke="${NV}" stroke-width="1.6"/>`;
  } else {                    // faceted lantern: a hexagon with chevrons
    shape = "M30 4 L54 20 V52 L30 68 L6 52 V20Z";
    deco = `<path d="M6 26 L30 12 L54 26 V34 L30 20 L6 34Z M6 46 L30 32 L54 46 V54 L30 40 L6 54Z" fill="${t.b}"/>`;
    extra = `<rect x="24" y="-1" width="12" height="6" fill="${NV}"/><rect x="24" y="67" width="12" height="6" fill="${NV}"/><path d="M30 73 V82" stroke="${NV}" stroke-width="1.6"/><circle cx="30" cy="85" r="3.4" fill="${t.b}"/>`;
  }
  return `<svg viewBox="-4 -4 68 114" aria-hidden="true"><g class="sway" style="animation-delay:-${((q.id*1.9)%7).toFixed(1)}s">
    <circle cx="30" cy="36" r="78" fill="url(#lHalo)"/>
    <circle class="ring" cx="30" cy="36" r="43" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 5"/>
    <clipPath id="${id}"><path d="${shape}"/></clipPath>
    <g clip-path="url(#${id})">
      <rect x="0" y="-4" width="60" height="78" fill="${t.color}"/>
      ${deco}
      <rect x="0" y="-4" width="60" height="78" fill="url(#lRim)"/>
      <rect x="0" y="-4" width="60" height="78" fill="url(#lBase)"/>
      <rect x="0" y="-4" width="60" height="78" fill="url(#lInner)"/>
      <ellipse cx="19" cy="21" rx="6" ry="11" transform="rotate(18 19 21)" fill="url(#lSpec)" opacity=".7"/>
    </g>
    ${extra}
    ${big ? "" : `<text class="num" x="30" y="103" text-anchor="middle">${q.votes}</text>`}
  </g></svg>`;
}

/* Sky */
const nodes = new Map();
const capacity = () => Math.max(5, Math.min(12, Math.floor(sky.clientWidth / 52)));
const scaleMax = () => { const m = Math.max(10, ...open().map(q=>q.votes)); return Math.ceil((m+4)/10)*10; };

function layoutSky(opts={}){
  const W = sky.clientWidth, H = sky.clientHeight;
  const top = ranked().slice(0, capacity());
  const lane = q => (q.id * 0.6180339887) % 1;
  const shown = top.slice().sort((a,b) => lane(a) - lane(b));
  const n = shown.length || 1;
  const leftPad = 56, rightPad = 18;
  const slot = (W - leftPad - rightPad) / n;
  const bw = Math.max(40, Math.min(88, slot * 1.18)), bh = bw * 114/68;
  const ground = H - 30, ceiling = 34;
  const max = scaleMax();
  const yFor = v => (ground - bh) - (v/max) * (ground - bh - ceiling);

  const g = $("gridlines"); g.innerHTML = "";
  const step = max <= 30 ? 10 : max <= 60 ? 20 : 50;
  for (let v = step; v <= max; v += step){
    const y = yFor(v) + bh*0.82;
    if (y < 34 || y > H - 8) continue;
    const d = document.createElement("div"); d.className = "gridline"; d.style.top = y+"px";
    d.innerHTML = `<span>${v}${v+step>max ? " votes" : ""}</span>`; g.appendChild(d);
  }

  const keep = new Set(shown.map(q=>q.id));
  for (const [id, el] of nodes){
    if (!keep.has(id) && !el.classList.contains("leaving")){
      const q = state.qs.find(x=>x.id===id);
      el.classList.add("leaving");
      if (q && q.answered && !reduce) el.style.transform = `translate(${el._x}px, ${-bh-60}px)`;
      setTimeout(()=>{ el.remove(); nodes.delete(id); }, reduce ? 0 : 1200);
    }
  }
  shown.forEach((q,i) => {
    let el = nodes.get(q.id);
    const x = leftPad + slot*i + (slot - bw)/2;
    const y = yFor(q.votes);
    if (el && el.classList.contains("leaving")){ el.remove(); nodes.delete(q.id); el = null; }
    if (!el){
      el = document.createElement("button");
      el.type = "button"; el.className = "balloon";
      el.addEventListener("click", () => { hideTip(); select(q.id, true); });
      el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") showTip(q.id, el); });
      el.addEventListener("pointerleave", hideTip);
      balloonsEl.appendChild(el); nodes.set(q.id, el);
      const startY = opts.launch === q.id ? ground - bh*0.6 : y;
      el.classList.add("is-new");
      el.style.transform = `translate(${x}px, ${startY}px)`;
      if (opts.launch !== q.id && !opts.initial) el.style.opacity = 0;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ el.classList.remove("is-new"); el.style.opacity = ""; el.style.transform = `translate(${x}px, ${y}px)`; }));
    } else {
      el.style.transform = `translate(${x}px, ${y}px)`;
    }
    el._x = x; el._y = y;
    el.style.width = bw+"px"; el.style.height = bh+"px";
    if (el._votes !== q.votes){ el.innerHTML = balloonSVG(q); el._votes = q.votes; }
    el.setAttribute("aria-pressed", String(state.selected===q.id));
    el.setAttribute("aria-label", `${q.votes} votes: ${q.text}`);
    el.style.zIndex = state.selected===q.id ? 3 : 2;
  });
}

const tip = $("tip");
function showTip(id, el){
  const q = state.qs.find(x=>x.id===id); if (!q || q.answered) return;
  tip.innerHTML = `<b>${esc(q.text)}</b><span>${q.votes} ${q.votes===1?"vote":"votes"}, asked by ${esc(byline(q))}</span>`;
  const W = sky.clientWidth, bw = el.offsetWidth, tw = Math.min(250, W - 24);
  tip.style.width = tw + "px";
  const x = Math.max(12, Math.min(W - tw - 12, el._x + bw/2 - tw/2));
  const th = tip.offsetHeight;
  const top = el._y - th - 8 > 12 ? el._y - th - 8 : el._y + el.offsetHeight + 8;
  tip.style.left = x + "px"; tip.style.top = top + "px";
  tip.classList.add("on");
}
function hideTip(){ tip.classList.remove("on"); }

function renderCaption(){
  const c = $("caption");
  const q = state.qs.find(x => x.id === state.selected && !x.answered);
  if (!q){
    c.hidden = true; c.innerHTML = "";
    return;
  }
  c.hidden = false;
  const rank = ranked().findIndex(x=>x.id===q.id)+1;
  c.innerHTML = `<span class="rank" style="--c:${pal(q).color};--ci:${pal(q).ink}">${rank}</span><div class="ctext"><b>${esc(q.text)}</b><div class="cmeta">${esc(byline(q))}, ${ago(q.at)}</div></div>${voteBtn(q)}`;
}

/* List */
const arrow = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2 L10.5 8.5 H1.5Z" fill="currentColor"/></svg>`;
const voteBtn = q => `<button class="vote" type="button" data-vote="${q.id}" aria-pressed="${q.voted}" aria-label="${q.voted ? "Remove your vote" : "Vote for this question"}, ${q.votes} votes">${arrow}<b>${q.votes}</b></button>`;
function renderList(){
  const isOpen = state.tab === "open";
  $("tabOpen").textContent = `Open ${open().length}`;
  $("tabDone").textContent = `Answered ${state.qs.length - open().length}`;
  $("tabOpen").setAttribute("aria-selected", isOpen); $("tabDone").setAttribute("aria-selected", !isOpen);
  const items = isOpen
    ? ranked()
    : state.qs.filter(q=>q.answered).sort((a,b)=>b.answeredAt-a.answeredAt);
  if (!items.length){
    listEl.innerHTML = `<li class="empty">${isOpen ? "No open questions. Use Ask a question to add one." : "Nothing answered yet. Open presenter view to work through the top questions."}</li>`;
    return;
  }
  const rankMap = new Map(ranked().map((q,i)=>[q.id,i+1]));
  listEl.innerHTML = items.map(q => `
    <li class="q${state.selected===q.id && isOpen ? " sel":""}" data-id="${q.id}" tabindex="0" style="--c:${isOpen ? pal(q).color : "var(--raise)"};--ci:${isOpen ? pal(q).ink : "var(--soft)"}">
      <span class="rank">${isOpen ? rankMap.get(q.id) : "✓"}</span>
      <div><div class="text">${esc(q.text)}</div>
        <div class="meta">${esc(q.who)}${q.role ? `, <span class="role">${esc(q.role)}</span>` : ""} · <span style="white-space:nowrap">${isOpen ? ago(q.at) : "answered "+ago(q.answeredAt)+", "+q.votes+" votes"}</span></div></div>
      ${isOpen ? voteBtn(q) : `<button class="reopen" type="button" data-reopen="${q.id}">Reopen</button>`}
    </li>`).join("");
}
function render(opts){ renderList(); layoutSky(opts); renderCaption(); save(); }

function select(id, fromSky){
  state.selected = state.selected === id && fromSky ? null : id;
  render();
  if (fromSky && state.selected){
    const row = listEl.querySelector(`[data-id="${id}"]`);
    if (row && matchMedia("(min-width: 881px)").matches) row.scrollIntoView({block:"nearest", behavior: reduce ? "auto" : "smooth"});
  }
}
function toggleVote(id){
  const q = state.qs.find(x=>x.id===id); if (!q || q.answered) return;
  q.voted = !q.voted; q.votes += q.voted ? 1 : -1;
  render();
}

document.addEventListener("click", e => {
  const v = e.target.closest("[data-vote]");
  if (v){ e.stopPropagation(); toggleVote(+v.dataset.vote); if (presenterOpen()) renderPresenter(); return; }
  const r = e.target.closest("[data-reopen]");
  if (r){ const q = state.qs.find(x=>x.id===+r.dataset.reopen); q.answered = false; state.selected = q.id; render(); return; }
  const row = e.target.closest(".q[data-id]");
  if (row && state.tab === "open") select(+row.dataset.id, false);
});
$("tabOpen").onclick = () => { state.tab = "open"; renderList(); };
$("tabDone").onclick = () => { state.tab = "done"; renderList(); };

document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches(".q[data-id]") && state.tab === "open"){
    e.preventDefault(); select(+e.target.dataset.id, false);
  }
});

/* Ask */
const qText = $("qText");
qText.addEventListener("input", () => { $("qCount").textContent = `${qText.value.length} / 200`; });
$("askForm").addEventListener("submit", e => {
  e.preventDefault();
  const text = qText.value.trim().replace(/\s+/g," ");
  if (!text){ qText.focus(); return; }
  const q = {id:++seq, text, who: $("qName").value.trim() || "Anonymous", role: $("qRole").value.trim(), votes:1, at:Date.now(), voted:true, answered:false, answeredAt:0};
  state.qs.push(q); state.selected = q.id; state.tab = "open";
  qText.value = ""; $("qCount").textContent = "0 / 200";
  closeAsk();
  render({launch:q.id});
  const row = listEl.querySelector(`[data-id="${q.id}"]`);
  if (row){ row.classList.add("flash"); setTimeout(()=>row.classList.remove("flash"), 1500); }
});
const modal = $("askModal");
let askFocus = null;
function openAsk(){
  askFocus = document.activeElement;
  modal.hidden = false; requestAnimationFrame(()=>modal.classList.add("on"));
  setTimeout(()=>qText.focus(), 30);
}
function closeAsk(){
  modal.classList.remove("on");
  setTimeout(()=>{ modal.hidden = true; }, reduce ? 0 : 200);
  if (askFocus) askFocus.focus();
}
$("askOpen").onclick = openAsk;
$("askCancel").onclick = closeAsk;
modal.addEventListener("click", e => { if (e.target === modal) closeAsk(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) closeAsk(); });

/* Presenter */
const pres = $("presenter");
const presenterOpen = () => !pres.hidden;
let lastFocus = null, busy = false;
function renderPresenter(anim){
  const r = ranked(), total = r.length;
  if (state.pIndex >= total) state.pIndex = 0;
  const q = r[state.pIndex];
  $("pCountLbl").textContent = total ? `Question ${state.pIndex+1} of ${total}, ${state.qs.length-total} answered so far` : "All questions answered";
  const stage = $("pStage");
  if (!q){
    stage.innerHTML = `<div class="p-card glass p-done" style="grid-column:1/-1"><h2>Every question is answered.</h2><p class="p-meta">Close presenter view to see the answered list or take new questions.</p><div class="p-actions" style="justify-content:center"><button class="btn btn-primary" type="button" data-pexit>Back to the board</button></div></div>`;
    $("pNext").innerHTML = "";
    return;
  }
  const nx = [];
  for (let i=1; i<=2 && i<total; i++){ const n = r[(state.pIndex+i)%total]; if (n.id!==q.id) nx.push(n); }
  const nextHTML = nx.length ? `<h3>Up next</h3>` + nx.map(n=>`<div class="nx glass"><span class="dot" style="background:${pal(n).color}"></span><span class="t">${esc(n.text)}</span><b style="font-variant-numeric:tabular-nums">${n.votes}</b></div>`).join("") : "";
  const t = pal(q);
  stage.innerHTML = `
    <div class="p-balloon${anim==="in" ? " in" : ""}" id="pBalloon">${balloonSVG(q,true)}</div>
    <div class="p-col"><div class="p-card glass">
      <div class="p-label"><span class="dot" style="background:${t.color}"></span>${state.pIndex===0 ? "Top question" : "Question "+(state.pIndex+1)}, ${q.votes} votes</div>
      <div class="p-q">${esc(q.text)}</div>
      <div class="p-meta">Asked by ${esc(byline(q))}, ${ago(q.at)}</div>
      <div class="p-actions">
        <button class="btn btn-primary" type="button" id="pAnswer">Mark answered <kbd>A</kbd></button>
        <button class="btn btn-quiet" type="button" id="pSkip"${total < 2 ? " disabled" : ""}>Skip for now <kbd>→</kbd></button>
        ${state.pIndex>0 ? `<button class="btn btn-quiet" type="button" id="pBack">Back to top question</button>` : ""}
      </div>
    </div><div class="p-next">${nextHTML}</div></div>`;
  $("pNext").innerHTML = "";
  if (anim==="in") requestAnimationFrame(()=>requestAnimationFrame(()=>{ const b=$("pBalloon"); if(b) b.classList.remove("in"); }));
  $("pAnswer").onclick = answerCurrent;
  $("pSkip").onclick = () => { state.pIndex = (state.pIndex+1) % Math.max(1,ranked().length); renderPresenter("in"); };
  if ($("pBack")) $("pBack").onclick = () => { state.pIndex = 0; renderPresenter("in"); };
}
function answerCurrent(){
  if (busy) return;
  const q = ranked()[state.pIndex]; if (!q) return;
  busy = true;
  const b = $("pBalloon");
  const finish = () => {
    q.answered = true; q.answeredAt = Date.now();
    if (state.selected === q.id) state.selected = null;
    if (state.pIndex >= ranked().length) state.pIndex = 0;
    render(); renderPresenter("in"); busy = false;
  };
  if (b && !reduce){ b.classList.add("up"); setTimeout(finish, 750); } else finish();
}
function openPresenter(){
  lastFocus = document.activeElement; state.pIndex = 0;
  pres.hidden = false; document.body.style.overflow = "hidden";
  renderPresenter("in");
  $("pExit").focus();
}
function closePresenter(){
  pres.hidden = true; document.body.style.overflow = "";
  render(); if (lastFocus) lastFocus.focus();
}
$("presentBtn").onclick = openPresenter;
$("pExit").onclick = closePresenter;
pres.addEventListener("click", e => { if (e.target.closest("[data-pexit]")) closePresenter(); });
document.addEventListener("keydown", e => {
  if (!presenterOpen() || e.target.matches("input,textarea")) return;
  if (e.key === "Escape") closePresenter();
  else if (e.key === "a" || e.key === "A") answerCurrent();
  else if (e.key === "ArrowRight" && ranked().length > 1){ state.pIndex = (state.pIndex+1)%ranked().length; renderPresenter("in"); }
  else if (e.key === "ArrowLeft" && ranked().length > 1){ state.pIndex = (state.pIndex-1+ranked().length)%ranked().length; renderPresenter("in"); }
});

render({initial:true});
const skyRO = new ResizeObserver(() => layoutSky());
skyRO.observe(sky);
}
