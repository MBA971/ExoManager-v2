const UI = {
initParticles() {
const canvas = document.getElementById("particles-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
resize();
window.addEventListener("resize", resize);

for (let i = 0; i < 80; i++) {
particles.push({
x: Math.random() * canvas.width,
y: Math.random() * canvas.height,
vx: (Math.random() - 0.5) * 0.4,
vy: (Math.random() - 0.5) * 0.4,
r: Math.random() * 2.5 + 0.5,
opacity: Math.random() * 0.3 + 0.05,
pulse: Math.random() * Math.PI * 2,
pulseSpeed: 0.01 + Math.random() * 0.02
});
}

function animate() {
ctx.clearRect(0, 0, canvas.width, canvas.height);
particles.forEach(p => {
p.x += p.vx;
p.y += p.vy;
p.pulse += p.pulseSpeed;
if (p.x < 0) p.x = canvas.width;
if (p.x > canvas.width) p.x = 0;
if (p.y < 0) p.y = canvas.height;
if (p.y > canvas.height) p.y = 0;

const pulseOpacity = p.opacity + Math.sin(p.pulse) * 0.08;
ctx.beginPath();
ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
ctx.fillStyle = `rgba(168, 85, 247, ${Math.max(0, pulseOpacity)})`;
ctx.fill();
});

particles.forEach((a, i) => {
particles.slice(i + 1).forEach(b => {
const dx = a.x - b.x;
const dy = a.y - b.y;
const dist = Math.sqrt(dx * dx + dy * dy);
if (dist < 160) {
ctx.beginPath();
ctx.moveTo(a.x, a.y);
ctx.lineTo(b.x, b.y);
ctx.strokeStyle = `rgba(168, 85, 247, ${0.06 * (1 - dist / 160)})`;
ctx.lineWidth = 0.5;
ctx.stroke();
}
});
});

requestAnimationFrame(animate);
}
animate();
},

updateAmbient(color) {
const layer = document.getElementById("ambient-layer");
layer.style.setProperty("--ambient-color", color);
layer.classList.add("active");
},

showScreen(screenId) {
document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
const target = document.getElementById(`screen-${screenId}`);
if (target) target.classList.add("active");
},

renderEpreuveGrid() {
const grid = document.getElementById("epreuve-grid");
grid.innerHTML = "";
GAME_DATA.epreuves.forEach((epreuve, idx) => {
const card = document.createElement("div");
card.className = "epreuve-card";
card.style.setProperty("--epreuve-color", epreuve.color);
card.style.animationDelay = `${idx * 0.08}s`;

const svgIllustration = this._getEpreuveSVG(epreuve.illustration, epreuve.color);

card.innerHTML = `
<div class="epreuve-illustration">${svgIllustration}</div>
<div class="epreuve-icon-badge">${epreuve.icon}</div>
<h3 class="epreuve-name">${epreuve.name}</h3>
<p class="epreuve-tagline">${epreuve.tagline}</p>
<div class="epreuve-select-btn">Choisir</div>
`;
card.addEventListener("click", () => Game.selectEpreuve(epreuve.id));
grid.appendChild(card);
});
},

_getEpreuveSVG(type, color) {
const svgs = {
enigmes: `<svg viewBox="0 0 200 120" class="scene-svg">
<circle cx="100" cy="50" r="30" fill="none" stroke="${color}" stroke-width="1" opacity="0.3"/>
<circle cx="100" cy="50" r="20" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.2"/>
<circle cx="100" cy="50" r="8" fill="${color}" opacity="0.2"/>
<text x="100" y="55" text-anchor="middle" fill="${color}" font-size="10" opacity="0.5">?</text>
<rect x="30" y="90" width="30" height="20" rx="2" fill="${color}" opacity="0.1"/>
<rect x="70" y="90" width="30" height="20" rx="2" fill="${color}" opacity="0.15"/>
<rect x="110" y="90" width="30" height="20" rx="2" fill="${color}" opacity="0.1"/>
<rect x="150" y="90" width="30" height="20" rx="2" fill="none" stroke="${color}" stroke-width="0.5" stroke-dasharray="3,3" opacity="0.3"/>
<line x1="50" y1="80" x2="50" y2="50" stroke="${color}" stroke-width="0.3" opacity="0.2"/>
<line x1="100" y1="80" x2="100" y2="50" stroke="${color}" stroke-width="0.3" opacity="0.2"/>
</svg>`,
eq: `<svg viewBox="0 0 200 120" class="scene-svg">
<circle cx="70" cy="50" r="20" fill="${color}" opacity="0.08"/>
<circle cx="70" cy="50" r="12" fill="${color}" opacity="0.12"/>
<circle cx="70" cy="45" r="6" fill="${color}" opacity="0.15"/>
<path d="M 64 54 Q 70 60, 76 54" stroke="${color}" fill="none" stroke-width="1" opacity="0.3"/>
<circle cx="130" cy="50" r="20" fill="${color}" opacity="0.06"/>
<circle cx="130" cy="50" r="12" fill="${color}" opacity="0.1"/>
<circle cx="130" cy="45" r="6" fill="${color}" opacity="0.12"/>
<path d="M 124 54 Q 130 48, 136 54" stroke="${color}" fill="none" stroke-width="1" opacity="0.25"/>
<path d="M 90 50 Q 110 35, 110 50" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.2" stroke-dasharray="3,3"/>
<rect x="50" y="85" width="100" height="25" rx="4" fill="${color}" opacity="0.05"/>
</svg>`,
biais: `<svg viewBox="0 0 200 120" class="scene-svg">
<circle cx="100" cy="55" r="35" fill="${color}" opacity="0.06"/>
<polygon points="100,25 120,65 80,65" fill="${color}" opacity="0.1" stroke="${color}" stroke-width="0.5" opacity="0.2"/>
<text x="100" y="55" text-anchor="middle" fill="${color}" font-size="14" opacity="0.4">!</text>
<rect x="30" y="90" width="140" height="20" rx="3" fill="${color}" opacity="0.06"/>
<rect x="35" y="94" width="50" height="3" rx="1" fill="${color}" opacity="0.15"/>
<rect x="35" y="100" width="80" height="3" rx="1" fill="${color}" opacity="0.1"/>
<path d="M 55 30 Q 65 20, 75 35" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.2"/>
<path d="M 125 30 Q 135 20, 145 35" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/>
</svg>`,
creativite: `<svg viewBox="0 0 200 120" class="scene-svg">
<circle cx="100" cy="55" r="8" fill="${color}" opacity="0.4"/>
<line x1="100" y1="55" x2="60" y2="30" stroke="${color}" stroke-width="0.8" opacity="0.2"/>
<line x1="100" y1="55" x2="140" y2="25" stroke="${color}" stroke-width="0.8" opacity="0.2"/>
<line x1="100" y1="55" x2="80" y2="90" stroke="${color}" stroke-width="0.8" opacity="0.2"/>
<line x1="100" y1="55" x2="130" y2="85" stroke="${color}" stroke-width="0.8" opacity="0.2"/>
<line x1="100" y1="55" x2="50" y2="65" stroke="${color}" stroke-width="0.8" opacity="0.15"/>
<line x1="100" y1="55" x2="155" y2="55" stroke="${color}" stroke-width="0.8" opacity="0.15"/>
<circle cx="60" cy="30" r="5" fill="${color}" opacity="0.15"/>
<circle cx="140" cy="25" r="5" fill="${color}" opacity="0.12"/>
<circle cx="80" cy="90" r="5" fill="${color}" opacity="0.1"/>
<circle cx="130" cy="85" r="5" fill="${color}" opacity="0.08"/>
<rect x="35" y="95" width="130" height="18" rx="3" fill="${color}" opacity="0.05"/>
</svg>`,
resolution: `<svg viewBox="0 0 200 120" class="scene-svg">
<rect x="30" y="30" width="60" height="60" rx="2" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.2"/>
<rect x="40" y="40" width="40" height="40" rx="2" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15"/>
<rect x="50" y="50" width="20" height="20" rx="2" fill="${color}" opacity="0.15"/>
<circle cx="150" cy="60" r="25" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.2"/>
<circle cx="150" cy="60" r="15" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15"/>
<circle cx="150" cy="60" r="5" fill="${color}" opacity="0.2"/>
<path d="M 90 60 L 125 60" stroke="${color}" stroke-width="1" opacity="0.3" stroke-dasharray="3,3"/>
<rect x="40" y="100" width="120" height="12" rx="2" fill="${color}" opacity="0.05"/>
</svg>`,
memoire: `<svg viewBox="0 0 200 120" class="scene-svg">
<rect x="30" y="25" width="140" height="70" rx="4" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.2"/>
<circle cx="60" cy="50" r="8" fill="${color}" opacity="0.2"><animate attributeName="opacity" values="0.2;0.5;0.2" dur="2s" repeatCount="indefinite"/></circle>
<circle cx="100" cy="50" r="8" fill="${color}" opacity="0.15"><animate attributeName="opacity" values="0.15;0.4;0.15" dur="2.5s" repeatCount="indefinite"/></circle>
<circle cx="140" cy="50" r="8" fill="${color}" opacity="0.1"><animate attributeName="opacity" values="0.1;0.35;0.1" dur="3s" repeatCount="indefinite"/></circle>
<line x1="60" y1="58" x2="60" y2="75" stroke="${color}" stroke-width="0.5" opacity="0.1"/>
<line x1="100" y1="58" x2="100" y2="75" stroke="${color}" stroke-width="0.5" opacity="0.1"/>
<line x1="140" y1="58" x2="140" y2="75" stroke="${color}" stroke-width="0.5" opacity="0.1"/>
<rect x="50" y="68" width="100" height="15" rx="2" fill="${color}" opacity="0.06"/>
</svg>`
};
return svgs[type] || svgs.enigmes;
},

renderScenario(scenario) {
const epreuve = GAME_DATA.epreuves.find(e => e.id === Engine.state.selectedEpreuve);
document.getElementById("hud-epreuve").innerHTML = `${epreuve.icon} ${epreuve.name}`;
document.getElementById("hud-counter").textContent = `${Engine.state.currentScenarioIndex + 1}/${Engine.state.totalScenarios}`;

const progress = Engine.getProgress();
document.getElementById("xp-bar").style.width = `${progress * 100}%`;

this.renderDimensionPills();

const dim = GAME_DATA.dimensions.find(d => d.id === scenario.dimension);
const dimBadge = document.getElementById("scenario-dim-badge");
dimBadge.innerHTML = `${dim.icon} ${dim.name}`;
dimBadge.style.setProperty("--dim-color", dim.color);

const typeBadge = document.getElementById("challenge-type-badge");
typeBadge.innerHTML = scenario.challengeKey.replace(/_/g, " ");
typeBadge.style.display = "block";

document.getElementById("scenario-title").textContent = scenario.title;
document.getElementById("scenario-desc").textContent = scenario.context;

this._renderSceneIllustration(epreuve, scenario);
this._renderScenarioVisual(scenario);

const choicesEl = document.getElementById("choices-container");
choicesEl.innerHTML = "";
scenario.choices.forEach((choice, idx) => {
const btn = document.createElement("button");
btn.className = "choice-btn";
btn.style.setProperty("--choice-delay", `${idx * 0.08 + 0.15}s`);
const letter = String.fromCharCode(65 + idx);
btn.innerHTML = `
<span class="choice-letter">${letter}</span>
<span class="choice-text">${choice.text}</span>
`;
btn.addEventListener("click", () => Game.submitAnswer(idx));
choicesEl.appendChild(btn);
});

const card = document.getElementById("scenario-card");
card.classList.remove("animate-in");
void card.offsetWidth;
card.classList.add("animate-in");
},

_renderSceneIllustration(epreuve, scenario) {
const container = document.getElementById("scene-illustration");
const scenes = GAME_DATA.sceneIllustrations[epreuve.illustration];
const scene = scenes[Engine.state.currentScenarioIndex % scenes.length];

const elements = scene.elements.map((el, i) => {
const x = 10 + (i * 22) + Math.random() * 5;
const y = 20 + Math.random() * 50;
return this._getElementSVG(el, x, y, epreuve.color, i);
}).join("");

container.innerHTML = `
<svg viewBox="0 0 200 120" class="scene-scenario-svg">
<defs>
<filter id="sceneGlow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
${elements}
</svg>
`;
},

_getElementSVG(element, x, y, color, idx) {
const els = {
screens: `<rect x="${x+2}" y="${y-8}" width="10" height="8" rx="1" fill="${color}" opacity="0.25"><animate attributeName="opacity" values="0.25;0.4;0.25" dur="3s" begin="${idx*0.5}s" repeatCount="indefinite"/></rect>`,
tension: `<path d="M ${x} ${y+5} Q ${x+10} ${y-5}, ${x+20} ${y+5}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.3"><animate attributeName="opacity" values="0.15;0.4;0.15" dur="1.5s" repeatCount="indefinite"/></path>`,
whiteboard: `<rect x="${x}" y="${y}" width="30" height="18" rx="2" fill="${color}" opacity="0.1"/><rect x="${x+3}" y="${y+3}" width="10" height="2" fill="${color}" opacity="0.15"/><rect x="${x+3}" y="${y+7}" width="15" height="2" fill="${color}" opacity="0.1"/>`,
postits: `<rect x="${x}" y="${y}" width="8" height="8" fill="${color}" opacity="0.2" transform="rotate(3,${x+4},${y+4})"/><rect x="${x+10}" y="${y+2}" width="8" height="8" fill="${color}" opacity="0.15" transform="rotate(-2,${x+14},${y+6})"/>`,
desk: `<rect x="${x}" y="${y}" width="25" height="15" rx="2" fill="${color}" opacity="0.15"/>`,
spreadsheets: `<rect x="${x}" y="${y}" width="15" height="12" rx="1" fill="${color}" opacity="0.1"/><line x1="${x+5}" y1="${y}" x2="${x+5}" y2="${y+12}" stroke="${color}" stroke-width="0.3" opacity="0.1"/><line x1="${x+10}" y1="${y}" x2="${x+10}" y2="${y+12}" stroke="${color}" stroke-width="0.3" opacity="0.1"/>`,
focus: `<circle cx="${x+5}" cy="${y}" r="3" fill="${color}" opacity="0.2"/><path d="M ${x+10} ${y} L ${x+18} ${y}" stroke="${color}" stroke-width="0.5" opacity="0.15"/>`,
coffee: `<circle cx="${x+20}" cy="${y-2}" r="3" fill="${color}" opacity="0.2"><animate attributeName="opacity" values="0.15;0.3;0.15" dur="2s" begin="${idx*0.3}s" repeatCount="indefinite"/></circle>`,
long_table: `<rect x="${x}" y="${y}" width="50" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
documents: `<rect x="${x}" y="${y}" width="10" height="14" rx="1" fill="${color}" opacity="0.12" transform="rotate(-5,${x+5},${y+7})"/>`,
marble_table: `<rect x="${x}" y="${y}" width="40" height="4" rx="1" fill="${color}" opacity="0.25"/><rect x="${x+5}" y="${y+4}" width="3" height="15" fill="${color}" opacity="0.15"/><rect x="${x+32}" y="${y+4}" width="3" height="15" fill="${color}" opacity="0.15"/>`,
suits: `<circle cx="${x+5}" cy="${y-5}" r="4" fill="${color}" opacity="0.15"/><rect x="${x+2}" y="${y-1}" width="6" height="10" rx="1" fill="${color}" opacity="0.1"/>`,
slides: `<rect x="${x+15}" y="${y-10}" width="15" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
circle_chairs: `<circle cx="${x+10}" cy="${y+8}" r="10" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.15" stroke-dasharray="3,3"/>`,
warmth: `<circle cx="${x+5}" cy="${y}" r="6" fill="${color}" opacity="0.1"><animate attributeName="r" values="6;8;6" dur="3s" repeatCount="indefinite"/></circle>`,
handmade: `<path d="M ${x} ${y} Q ${x+5} ${y-5}, ${x+10} ${y}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/>`,
plants: `<path d="M ${x+3} ${y+10} Q ${x} ${y}, ${x+3} ${y-5}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/><path d="M ${x+3} ${y+10} Q ${x+6} ${y}, ${x+3} ${y-5}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.15"/>`,
diversity: `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.15"/><circle cx="${x+8}" cy="${y}" r="3" fill="${color}" opacity="0.12"/><circle cx="${x+16}" cy="${y}" r="3" fill="${color}" opacity="0.1"/>`,
presentation: `<rect x="${x}" y="${y}" width="20" height="14" rx="1" fill="${color}" opacity="0.15"/>`,
beanbag: `<ellipse cx="${x+8}" cy="${y+5}" rx="10" ry="6" fill="${color}" opacity="0.1"/>`,
silence: `<path d="M ${x} ${y+8} Q ${x+5} ${y}, ${x+10} ${y+8}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.15"/>`,
laptop: `<rect x="${x}" y="${y}" width="18" height="12" rx="1" fill="${color}" opacity="0.2"/><rect x="${x-2}" y="${y+12}" width="22" height="2" rx="1" fill="${color}" opacity="0.1"/>`,
chaos: `<path d="M ${x} ${y} L ${x+5} ${y-5} L ${x+10} ${y+3} L ${x+15} ${y-2}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.2"/>`,
vision: `<circle cx="${x+8}" cy="${y}" r="8" fill="${color}" opacity="0.08"/><circle cx="${x+8}" cy="${y}" r="4" fill="${color}" opacity="0.15"/>`,
energy_drinks: `<rect x="${x}" y="${y}" width="5" height="10" rx="1" fill="${color}" opacity="0.2"/>`,
phones: `<rect x="${x}" y="${y}" width="5" height="8" rx="1" fill="${color}" opacity="0.2"/>`,
marble: `<rect x="${x}" y="${y}" width="40" height="4" rx="1" fill="${color}" opacity="0.12"/>`,
echoes: `<path d="M ${x} ${y} Q ${x+10} ${y+5}, ${x+20} ${y}" stroke="${color}" fill="none" stroke-width="0.5" opacity="0.15"/>`,
protocol: `<rect x="${x}" y="${y}" width="20" height="15" rx="2" fill="${color}" opacity="0.08"/>`,
headphones: `<circle cx="${x+12}" cy="${y-3}" r="4" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.2"/>`,
pingpong: `<rect x="${x}" y="${y}" width="25" height="2" rx="1" fill="${color}" opacity="0.15"/><circle cx="${x+20}" cy="${y-3}" r="2" fill="${color}" opacity="0.2"><animate attributeName="cy" values="${y-3};${y-5};${y-3}" dur="1s" repeatCount="indefinite"/></circle>`,
stage: `<rect x="${x}" y="${y}" width="35" height="3" rx="1" fill="${color}" opacity="0.2"/>`,
clapping: `<path d="M ${x} ${y} Q ${x+2} ${y-4}, ${x+5} ${y}" stroke="${color}" fill="none" stroke-width="0.8" opacity="0.2"><animate attributeName="opacity" values="0.1;0.3;0.1" dur="0.8s" repeatCount="indefinite"/></path>`,
files: `<rect x="${x}" y="${y}" width="8" height="12" rx="1" fill="${color}" opacity="0.12"/><rect x="${x+3}" y="${y+2}" width="8" height="12" rx="1" fill="${color}" opacity="0.08"/>`,
clock: `<circle cx="${x+5}" cy="${y+5}" r="5" fill="none" stroke="${color}" stroke-width="0.5" opacity="0.2"/><line x1="${x+5}" y1="${y+5}" x2="${x+5}" y2="${y+1}" stroke="${color}" stroke-width="0.5" opacity="0.3"><animateTransform attributeName="transform" type="rotate" from="0 ${x+5} ${y+5}" to="360 ${x+5} ${y+5}" dur="6s" repeatCount="indefinite"/></line>`
};
return els[element] || `<circle cx="${x}" cy="${y}" r="3" fill="${color}" opacity="0.15"/>`;
},

_renderScenarioVisual(scenario) {
    const container = document.getElementById("scenario-visual");
    const c = {
        purple: "rgba(168,85,247,0.15)", rose: "rgba(244,63,94,0.15)", amber: "rgba(245,158,11,0.15)",
        blue: "rgba(59,130,246,0.15)", green: "rgba(16,185,129,0.15)", cyan: "rgba(6,182,212,0.15)"
    };
    const row = (items) => `<div class="visual-row">${items}</div>`;
    const av = (letter, bg) => `<span class="visual-avatar" style="background:${bg}">${letter}</span>`;
    const st = (txt) => `<span class="visual-seat">${txt}</span>`;
    const math = (txt) => `<div class="visual-math">${txt}</div>`;
    const hl = (txt) => `<span class="visual-highlight">${txt}</span>`;
    const emoji = (txt) => `<div class="visual-emoji">${txt}</div>`;
    const grid = (items) => `<div class="visual-grid-mini">${items}</div>`;

    const visuals = {
        suspects: row([av("A",c.purple), av("B",c.rose), av("C",c.amber), av("D",c.blue), av("E",c.green)].join("")),
        seating: row([st("?"), st("—"), st("—"), st("—"), st("?")].join("")),
        numbers: math(`2 → 6 → 12 → 20 → 30 → ${hl("?")}`),
        grid: grid(`<span>●</span><span>▲</span><span>■</span><span>■</span><span>●</span><span>▲</span><span>▲</span><span class="visual-highlight">?</span><span>●</span>`),
        bar: emoji("🔫 💧 😰 → 🙏"),
        field: emoji("🌾 💀 📦"),
        elevator: emoji("🏢 🌧️ 🦶"),
        triangles: row([av("A",c.purple), av("B",c.rose), av("C",c.amber)].join("")),
        cipher: math(`A=1 B=2 … M=13 I=9 N=14 D=4 → ${hl("?")}`),
        cascade: math("1 → 11 → 21 → 1211 → 111221 → ?"),
        pi: math("3, 14, 159, 2653, 58979, ?"),
        mirror: math("12→21 &nbsp; 34→43 &nbsp; 56→65 &nbsp; 78→" + hl("?")),
        ouroboros: emoji("🐍🔄"),
        fork: emoji("🛤️ ↔️ ❓"),
        sand_heap: emoji("⏳🏔️"),
        face_smile: row([av("😊",c.green), av("😏",c.amber)].join("")),
        hidden_emotion: row([av("😊",c.green), av("🤏",c.rose)].join("")),
        eyes: emoji("👁️ ↔️ 🚪"),
        dinner: emoji("🍽️ 😬 🤢"),
        phone_call: emoji("📱 😭 🕐"),
        compliment: emoji("🗣️ 🎂 ❓"),
        neighbor: emoji("🔊 😠 🙏"),
        betrayal: emoji("💔 🔍 😢"),
        compassion: emoji("🧊 😢 🐱"),
        whistle: emoji("📢 🏢 ⚖️"),
        scales: emoji("⚖️ 👫 🔍"),
        promise: emoji("🤝 🎭 ⏰"),
        grief: row([av("😞",c.rose), av("🫂",c.purple)].join("")),
        gifted: emoji("🧒 💡 😤"),
        pain: emoji("🩺 😣 ❓"),
        price_tag: math(`5000€ → 500€ → ${hl("bon prix?")}`),
        negotiation: emoji("💰 🤝 📊"),
        comments: emoji("📰 💬 ⚠️"),
        message: emoji("📱 ⏳ ❓"),
        media: emoji("📰 ↔️ 📰"),
        interview: emoji("🧊 😤 💔"),
        cinema: emoji("🎬 😑 🚪"),
        project: emoji("📊 ⏳ 🔄"),
        relationship: emoji("💔 ⏳ 🤔"),
        debate: emoji("📖📖 🗣️ ❓"),
        mirror_impostor: row([av("💪",c.green), av("😰",c.rose)].join("")),
        calibration: math(`Top 10% → ${hl("Top 40%")}`),
        prediction: math(`90% sûr → ${hl("60% réel")}`),
        plan: emoji("📋 🦢 ❓"),
        driving: emoji("🚗 📊 ⬆️"),
        paperclip: emoji("📎 → 🤔 → ?"),
        brick: emoji("🧱 → 💡 → ?"),
        bucket: emoji("🪣🕳️ → 💡"),
        words: emoji("🏔️ 🌊 😴 → ?"),
        analogy: emoji("📚 ↔️ 🧊 → ?"),
        mashup: emoji("🌱 + 📱 → ?"),
        zero_gravity: emoji("🌍✨ ⏰ 🏗️"),
        talking_objects: emoji("🗣️ 🪑 ⏰"),
        inverse_world: emoji("🤥 = ✅ &nbsp; ☀️ = ❌"),
        six_words: math(`${hl("6 mots")}: _ _ _ _ _ _`),
        alphabet: emoji("🔤🚫 → 💡"),
        zero_budget: emoji("0€ + 🎉 + 100👤 → ?"),
        healer: emoji("🧙 ↔️ 👔"),
        brain_city: emoji("🏙️ = 🧠"),
        code_emotion: emoji("</> 😢 → ?"),
        map_route: emoji("📍📍📍📍📍 → 🗺️"),
        backpack: emoji("🎒 10kg → 🤔"),
        queue: emoji("🚶🚶🚶 | 🚶 | 🚶🚶"),
        priority_matrix: row([st("🔥"), st("🐛"), st("📊"), st("😭"), st("📅")].join("")),
        time_limit: emoji("⏰ 💼 ↔️ 💪"),
        inbox: emoji("📧×1000 → ⏰30min"),
        candidates: row([av("A",c.blue), av("B",c.green)].join("")),
        gamble: math(`1M€ 💰 ↔️ ${hl("50%→5M")}`),
        paths: emoji("🛤️🐢 ↔️ 🛤️⚡"),
        hospital: emoji("🧒 ↓ ❤️‍🩹 ↓ 🧓"),
        servers: emoji("🔥🖥️ 🔥🗄️ 🔥💰"),
        rescue: emoji("👤 ↔️ 👨‍⚕️×10"),
        event: emoji("500👤 × 3mois × 0€"),
        migration: emoji("🖥️ → 🆕 💣"),
        launch: emoji("🚀 4wks → dev 6 / mktg now / QA ?"),
        symbols: math("◆ ★ ◆ ▲ ★ → " + hl("?")),
        audio_wave: math("BLEU ROUGE VERT BLEU JAUNE → " + hl("?")),
        dual_task: emoji("👁️ + 🧠 = ?"),
        stroop_test: math(`<span style="color:blue">ROUGE</span> <span style="color:red">VERT</span> <span style="color:green">BLEU</span> → ${hl("couleur?")}`),
        spatial_stroop: emoji("⬆️ en bas / ⬇️ en haut"),
        number_size: emoji("3️⃣ grand / 7️⃣ petit → ?"),
        spot_diff: emoji("🖼️ ↔️ 🖼️ → 🔍×7"),
        text_count: math(`"pour" × ${hl("?")}`),
        crowd: emoji("👤👤👤👤👤×4 → 😑"),
        scene_change: emoji("🎬 ↔️ 🎬 → 🎨?"),
        door_expert: emoji("🚪 ↔️ 🚪 → 😳"),
        gorilla: emoji("🏀 × 👀 → 🦍?"),
        planets: math("☀️ 🌙 ⭐ → Mars → Vénus → " + hl("?")),
        digits: math("7 2 9 4 1 → 17+28 → " + hl("3ème?")),
        arrows: emoji("← → ← ↑ ↓ → ←"),
        default: ""
    };
    container.innerHTML = visuals[scenario.visual] || visuals.default;
    if (container.innerHTML) container.classList.add("visible");
    else container.classList.remove("visible");
},

renderDimensionPills() {
const container = document.getElementById("dimension-pills");
container.innerHTML = "";
GAME_DATA.dimensions.forEach(dim => {
const score = Engine.state.scores[dim.id];
const pill = document.createElement("div");
pill.className = "dim-pill";
pill.innerHTML = `${dim.icon} ${score}`;
pill.style.setProperty("--dim-color", dim.color);
container.appendChild(pill);
});
},

_timerDisplayInterval: null,

startTimerDisplay() {
this.stopTimerDisplay();
const timerText = document.getElementById("timer-text");
const timerRingFill = document.getElementById("timer-ring-fill");
const timerContainer = document.getElementById("timer-container");
const sandTop = document.getElementById("sand-top");
const sandBottom = document.getElementById("sand-bottom");
const sandStream = document.getElementById("sand-stream");
const circumference = 2 * Math.PI * 36;

timerContainer.classList.remove("urgent", "critical", "expired");
timerContainer.classList.add("active");

const updateDisplay = () => {
const info = Engine.getTimerInfo();
timerText.textContent = info.remaining;

const offset = circumference * (1 - info.progress);
timerRingFill.style.strokeDashoffset = offset;

if (info.isCritical) {
timerContainer.classList.add("critical");
timerContainer.classList.remove("urgent");
} else if (info.isUrgent) {
timerContainer.classList.add("urgent");
timerContainer.classList.remove("critical");
} else {
timerContainer.classList.remove("urgent", "critical");
}

const topHeight = Math.max(0, 36 * info.progress);
sandTop.setAttribute("height", topHeight);
sandTop.setAttribute("y", 10 + (36 - topHeight));

const bottomHeight = Math.max(0, 32 * (1 - info.progress));
sandBottom.setAttribute("height", bottomHeight);
sandBottom.setAttribute("y", 112 - bottomHeight);

if (info.progress > 0.02) {
sandStream.setAttribute("opacity", "0.8");
} else {
sandStream.setAttribute("opacity", "0");
}

timerText.classList.toggle("tick", info.remaining % 2 === 0 && info.isUrgent);
};

updateDisplay();
this._timerDisplayInterval = setInterval(updateDisplay, 200);
},

stopTimerDisplay() {
if (this._timerDisplayInterval) {
clearInterval(this._timerDisplayInterval);
this._timerDisplayInterval = null;
}
const timerContainer = document.getElementById("timer-container");
if (timerContainer) timerContainer.classList.remove("active");
},

async showTimeUpOverlay() {
const timerContainer = document.getElementById("timer-container");
timerContainer.classList.add("expired");

const overlay = document.getElementById("choice-reaction");
const iconEl = document.getElementById("reaction-icon");
const labelEl = document.getElementById("reaction-label");
const particlesEl = document.getElementById("reaction-particles");

iconEl.textContent = "⏱️";
iconEl.style.color = "#EF4444";
labelEl.textContent = "Temps écoulé !";
labelEl.style.color = "#EF4444";

particlesEl.innerHTML = "";
overlay.classList.add("active");
overlay.style.setProperty("--reaction-color", "#EF4444");

await this._delay(1500);
overlay.classList.remove("active");
},

async showChoiceReaction(reactionType, scoresGained) {
const reaction = GAME_DATA.reactionTypes[reactionType];
const overlay = document.getElementById("choice-reaction");
const iconEl = document.getElementById("reaction-icon");
const labelEl = document.getElementById("reaction-label");
const particlesEl = document.getElementById("reaction-particles");

iconEl.textContent = reaction.icon;
iconEl.style.color = reaction.color;
labelEl.textContent = reaction.label;
labelEl.style.color = reaction.color;

particlesEl.innerHTML = "";
const particleCount = reactionType === "positive" ? 24 : reactionType === "good" ? 16 : 8;
for (let i = 0; i < particleCount; i++) {
const p = document.createElement("div");
p.className = "reaction-particle";
const angle = (Math.PI * 2 * i) / particleCount;
const distance = 60 + Math.random() * 80;
const tx = Math.cos(angle) * distance;
const ty = Math.sin(angle) * distance;
p.style.setProperty("--tx", `${tx}px`);
p.style.setProperty("--ty", `${ty}px`);
p.style.setProperty("--delay", `${Math.random() * 0.2}s`);
p.style.backgroundColor = reaction.color;
particlesEl.appendChild(p);
}

overlay.classList.add("active");
overlay.style.setProperty("--reaction-color", reaction.color);

await this._delay(1200);
overlay.classList.remove("active");
},

async showTransition(dimension, scoresGained, reactionType) {
const dim = GAME_DATA.dimensions.find(d => d.id === dimension);

const gainTexts = Object.entries(scoresGained)
.filter(([, v]) => v > 0)
.map(([k, v]) => {
const d = GAME_DATA.dimensions.find(dd => dd.id === k);
return `<span class="score-gain" style="color:${d.color}">${d.icon} +${v}</span>`;
}).join(" ");

document.getElementById("transition-icon").textContent = dim.icon;
document.getElementById("transition-scores").innerHTML = gainTexts;
document.getElementById("transition-dimension").textContent = dim.name;
document.getElementById("transition-dimension").style.color = dim.color;

const transition = document.getElementById("scenario-transition");
transition.classList.add("active");

await this._delay(1400);
transition.classList.remove("active");
},

async playAnalysis() {
this.showScreen("analysis");
const logs = document.getElementById("analysis-logs");
logs.innerHTML = "";

const orb = document.getElementById("ai-orb");
orb.classList.add("active");

for (let i = 0; i < GAME_DATA.analysisSteps.length; i++) {
const step = GAME_DATA.analysisSteps[i];
document.getElementById("analysis-step").textContent = step.text;

const logLine = document.createElement("div");
logLine.className = "log-line";
logLine.innerHTML = `<span class="log-prompt">&gt;</span> ${step.text}`;
logs.appendChild(logLine);

await this._delay(step.delay);
logLine.classList.add("complete");
logs.scrollTop = logs.scrollHeight;
}

orb.classList.remove("active");
await this._delay(500);
Game.showResults();
},

renderResults(diagnosis) {
const container = document.getElementById("results-container");

const dimensionsHTML = GAME_DATA.dimensions.map(dim => {
const d = diagnosis.profileDiagnoses[dim.id];
const pct = d.percentage;
const levelClass = d.level === "high" ? "level-high" : d.level === "medium" ? "level-med" : "level-low";
return `
<div class="result-dimension ${levelClass}">
<div class="dim-header">
<span class="dim-icon">${dim.icon}</span>
<span class="dim-name">${dim.name}</span>
<span class="dim-pct">${pct}%</span>
</div>
<div class="dim-bar-track">
<div class="dim-bar-fill" style="--target-width: ${pct}%; --fill-color: ${dim.color}"></div>
</div>
<div class="dim-level-title">${d.title}</div>
<p class="dim-desc">${d.description}</p>
<div class="dim-actions">
${d.actions.map(a => `<div class="action-item"><span class="action-bullet">&#9654;</span> ${a}</div>`).join("")}
</div>
</div>
`;
}).join("");

const priorityHTML = diagnosis.priorityActions.map(a => {
const priorityClass = a.priority === "haute" ? "priority-high" : "priority-med";
return `
<div class="priority-action ${priorityClass}">
<div class="priority-badge">${a.priority === "haute" ? "URGENT" : "IMPORTANT"}</div>
<div class="priority-dim">${a.dimensionIcon} ${a.dimensionName}</div>
<div class="priority-text">${a.action}</div>
</div>
`;
}).join("");

container.innerHTML = `
<div class="results-header">
<div class="results-badge">${diagnosis.overallTitle}</div>
<div class="results-score-ring">
<svg viewBox="0 0 120 120">
<circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/>
<circle cx="60" cy="60" r="52" fill="none" stroke="url(#scoreGrad)" stroke-width="8"
stroke-dasharray="${2 * Math.PI * 52 * diagnosis.overallScore / 100} ${2 * Math.PI * 52}"
stroke-linecap="round" transform="rotate(-90 60 60)"/>
<text x="60" y="56" text-anchor="middle" dominant-baseline="central" fill="white" font-size="28" font-weight="800">${diagnosis.overallScore}</text>
<text x="60" y="76" text-anchor="middle" fill="rgba(255,255,255,0.4)" font-size="9" font-weight="600">/ 100</text>
<defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
<stop offset="0%" style="stop-color:#A855F7"/>
<stop offset="100%" style="stop-color:#06B6D4"/>
</linearGradient></defs>
</svg>
</div>
<p class="results-epreuve">${diagnosis.epreuveIcon} ${diagnosis.epreuveName}</p>
<p class="results-desc">${diagnosis.overallDescription}</p>
</div>

<div class="results-strengths">
<div class="strength-card">
<span class="strength-icon">${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dimension).icon}</span>
<div>
<div class="strength-label">Point fort</div>
<div class="strength-name">${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dimension).name} (${diagnosis.strongest.percentage}%)</div>
</div>
</div>
<div class="weakness-card">
<span class="weakness-icon">${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dimension).icon}</span>
<div>
<div class="weakness-label">A renforcer</div>
<div class="weakness-name">${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dimension).name} (${diagnosis.weakest.percentage}%)</div>
</div>
</div>
</div>

<div class="results-timer-stats">
<div class="timer-stat">
<span class="timer-stat-icon">⏱️</span>
<div>
<div class="timer-stat-value">${diagnosis.avgTimeTaken}s</div>
<div class="timer-stat-label">Temps moyen / défi</div>
</div>
</div>
<div class="timer-stat">
<span class="timer-stat-icon">⚡</span>
<div>
<div class="timer-stat-value">${diagnosis.fastAnswerCount}</div>
<div class="timer-stat-label">Réponses rapides (&le;15s)</div>
</div>
</div>
<div class="timer-stat">
<span class="timer-stat-icon">⏰</span>
<div>
<div class="timer-stat-value">${diagnosis.timedOutCount}</div>
<div class="timer-stat-label">Temps écoulé</div>
</div>
</div>
</div>

<div class="results-radar-container">
<svg class="radar-chart" viewBox="0 0 300 300" id="radar-chart"></svg>
</div>

<h3 class="section-title">Détail par dimension</h3>
<div class="results-dimensions">${dimensionsHTML}</div>

<h3 class="section-title">Plan de développement cognitif</h3>
<div class="results-priority">${priorityHTML}</div>

<div class="results-footer">
<button class="btn-primary" onclick="Game.restart()">
<span>Refaire le test</span>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
</button>
</div>
`;

this.showScreen("results");

requestAnimationFrame(() => {
document.querySelectorAll(".dim-bar-fill").forEach(bar => {
bar.style.width = bar.style.getPropertyValue("--target-width");
});
this._renderRadarChart(diagnosis);
});
},

_renderRadarChart(diagnosis) {
const svg = document.getElementById("radar-chart");
if (!svg) return;

const dims = GAME_DATA.dimensions;
const n = dims.length;
const cx = 150, cy = 140, r = 100;
const levels = 5;

let html = "";

for (let l = 1; l <= levels; l++) {
const lr = (r / levels) * l;
let points = "";
for (let i = 0; i < n; i++) {
const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
const x = cx + Math.cos(angle) * lr;
const y = cy + Math.sin(angle) * lr;
points += `${x},${y} `;
}
html += `<polygon points="${points.trim()}" fill="rgba(168,85,247,${0.02 * l})" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>`;
}

for (let i = 0; i < n; i++) {
const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
const x = cx + Math.cos(angle) * r;
const y = cy + Math.sin(angle) * r;
html += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="0.5"/>`;

const labelX = cx + Math.cos(angle) * (r + 25);
const labelY = cy + Math.sin(angle) * (r + 25);
html += `<text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="central" fill="${dims[i].color}" font-size="10" font-weight="600">${dims[i].icon} ${dims[i].name}</text>`;
}

let dataPoints = "";
for (let i = 0; i < n; i++) {
const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
const pct = diagnosis.percentages[dims[i].id] / 100;
const x = cx + Math.cos(angle) * r * pct;
const y = cy + Math.sin(angle) * r * pct;
dataPoints += `${x},${y} `;
html += `<circle cx="${x}" cy="${y}" r="4" fill="${dims[i].color}" opacity="0.8"><animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/></circle>`;
}

html += `<polygon points="${dataPoints.trim()}" fill="rgba(168,85,247,0.15)" stroke="url(#scoreGrad)" stroke-width="2"/>`;

svg.innerHTML = html;
},

_delay(ms) {
return new Promise(resolve => setTimeout(resolve, ms));
}
};
