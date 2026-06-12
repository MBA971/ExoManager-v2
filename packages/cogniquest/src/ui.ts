import { GAME_DATA } from "./data";
import { CQEngine } from "./engine";
import { CQChallenge } from "./engine";
import { World, RoomSVGData, ProximityInfo, NpcPosition, ItemPosition } from "./world";

interface Particle {
  x: number; y: number; vx: number; vy: number; r: number;
  opacity: number; pulse: number; pulseSpeed: number;
}

export class UI {
  private engine: CQEngine;
  private world: World;
  private _timerDisplayInterval: ReturnType<typeof setInterval> | null = null;

  constructor(engine: CQEngine, world: World) {
    this.engine = engine;
    this.world = world;
  }

  initParticles(): void {
    const canvas = document.getElementById("particles-canvas") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    const particles: Particle[] = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 0.5, opacity: Math.random() * 0.2 + 0.05,
        pulse: Math.random() * Math.PI * 2, pulseSpeed: 0.008 + Math.random() * 0.015
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.pulse += p.pulseSpeed;
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        const po = p.opacity + Math.sin(p.pulse) * 0.06;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(168, 85, 247, ${Math.max(0, po)})`; ctx.fill();
      });
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach(b => {
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${0.04 * (1 - dist / 140)})`; ctx.lineWidth = 0.5; ctx.stroke();
          }
        });
      });
      requestAnimationFrame(animate);
    };
    animate();
  }

  updateAmbient(color: string): void {
    const layer = document.getElementById("ambient-layer")!;
    layer.style.setProperty("--ambient-color", color);
    layer.classList.add("active");
  }

  showScreen(screenId: string): void {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    const target = document.getElementById(`screen-${screenId}`);
    if (target) target.classList.add("active");
  }

  updateWorldView(): void {
    const data = this.world.getRoomSVGData();
    if (!data) return;
    this._renderWorldSVG(data);
    this._updatePlayerSprite(data);
    this._updateHUD(data);
    this._renderMinimap();
    this._updateQuestTracker();
  }

  private _renderWorldSVG(data: RoomSVGData): void {
    const svg = document.getElementById("world-svg");
    if (!svg) return;

    let html = `<defs>
      <filter id="roomGlow"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <linearGradient id="floorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${data.floorColor}"/>
        <stop offset="100%" style="stop-color:${data.wallColor}"/>
      </linearGradient>
      <radialGradient id="portalGrad"><stop offset="0%" style="stop-color:${data.zoneColor};stop-opacity:0.5"/><stop offset="100%" style="stop-color:${data.zoneColor};stop-opacity:0"/></radialGradient>
    </defs>`;

    html += `<rect x="0" y="0" width="640" height="480" fill="url(#floorGrad)" rx="8"/>`;
    html += `<rect x="8" y="8" width="624" height="464" rx="6" fill="none" stroke="${data.zoneColor}" stroke-width="1" opacity="0.15"/>`;
    html += `<rect x="16" y="16" width="608" height="448" rx="4" fill="none" stroke="${data.zoneColor}" stroke-width="0.5" opacity="0.08"/>`;

    const gridSize = 48;
    for (let x = gridSize; x < 640; x += gridSize) {
      html += `<line x1="${x}" y1="16" x2="${x}" y2="464" stroke="${data.zoneColor}" stroke-width="0.3" opacity="0.06"/>`;
    }
    for (let y = gridSize; y < 480; y += gridSize) {
      html += `<line x1="16" y1="${y}" x2="624" y2="${y}" stroke="${data.zoneColor}" stroke-width="0.3" opacity="0.06"/>`;
    }

    if (data.exits.north) html += this._renderDoor(320, 8, "north", data.zoneColor);
    if (data.exits.south) html += this._renderDoor(320, 472, "south", data.zoneColor);
    if (data.exits.west) html += this._renderDoor(8, 240, "west", data.zoneColor);
    if (data.exits.east) html += this._renderDoor(632, 240, "east", data.zoneColor);

    const proximity = this.world.getProximityInfo();
    if (proximity && proximity.type === "door" && proximity.x !== undefined && proximity.y !== undefined) {
      const lockIcon = proximity.locked ? "🔒" : "[E]";
      html += `<rect x="${proximity.x - 18}" y="${proximity.y - 10}" width="36" height="14" rx="4" fill="rgba(6,6,20,0.9)" stroke="${proximity.locked ? "#EF4444" : data.zoneColor}" stroke-width="0.8"/>`;
      html += `<text x="${proximity.x}" y="${proximity.y}" text-anchor="middle" fill="${proximity.locked ? "#EF4444" : data.zoneColor}" font-size="7" font-weight="700" font-family="Inter">${lockIcon}</text>`;
    }

    html += `<text x="320" y="30" text-anchor="middle" fill="${data.zoneColor}" font-size="14" font-weight="700" font-family="Inter" opacity="0.7">${data.zoneIcon} ${data.roomName}</text>`;

    data.npcs.forEach(npc => { html += this._renderNPC(npc, data.zoneColor); });
    data.items.forEach(item => { html += this._renderItem(item, data.zoneColor); });

    if (data.hasChallenges) {
      const prox = this.world.getProximityInfo();
      const isNearChallenge = prox && prox.type === "challenge";
      const glowOpacity = isNearChallenge ? "0.3" : "0.15";
      const innerOpacity = isNearChallenge ? "0.45" : "0.25";
      html += `<circle cx="500" cy="340" r="18" fill="${data.zoneColor}" opacity="${glowOpacity}" filter="url(#roomGlow)"/>
        <circle cx="500" cy="340" r="12" fill="${data.zoneColor}" opacity="${innerOpacity}"/>
        <text x="500" y="345" text-anchor="middle" fill="white" font-size="14" opacity="0.8">⚡</text>`;
      if (isNearChallenge) {
        html += `<rect x="476" y="310" width="48" height="14" rx="4" fill="rgba(6,6,20,0.9)" stroke="${data.zoneColor}" stroke-width="0.8"/>`;
        html += `<text x="500" y="320" text-anchor="middle" fill="${data.zoneColor}" font-size="7" font-weight="700" font-family="Inter">[E] Défi</text>`;
      }
    }

    if (data.isBossRoom) {
      html += `<circle cx="320" cy="80" r="40" fill="none" stroke="${data.zoneColor}" stroke-width="1.5" opacity="0.2">
        <animate attributeName="r" values="35;45;35" dur="2s" repeatCount="indefinite"/>
      </circle>`;
      html += `<circle cx="320" cy="80" r="25" fill="${data.zoneColor}" opacity="0.08"/>`;
    }

    const prox = this.world.getProximityInfo();
    if (prox) {
      let hintText = "";
      if (prox.type === "npc") {
        hintText = prox.id && prox.id.startsWith("boss_") ? "[E] ⚔️ Affronter" : "[E] Parler";
      } else if (prox.type === "door") {
        hintText = prox.locked ? "🔒 Verrouillé" : "[E] Passer";
      } else if (prox.type === "challenge") {
        hintText = "[E] ⚡ Défi";
      }
      if (hintText) {
        html += `<rect x="250" y="452" width="140" height="20" rx="6" fill="rgba(6,6,20,0.88)" stroke="rgba(245,158,11,0.4)" stroke-width="0.6"/>`;
        html += `<text x="320" y="466" text-anchor="middle" fill="#F59E0B" font-size="9" font-weight="700" font-family="Inter">${hintText}</text>`;
      }
    }

    svg.innerHTML = html;
  }

  private _renderDoor(x: number, y: number, dir: string, color: string): string {
    const w = 60, h = 12;
    const isHorizontal = dir === "north" || dir === "south";
    const rx = isHorizontal ? x - w / 2 : (dir === "west" ? x : x - h);
    const ry = isHorizontal ? (dir === "north" ? y : y - h) : y - w / 2;
    const doorW = isHorizontal ? w : h;
    const doorH = isHorizontal ? h : w;

    const arrows: Record<string, string> = { north: "▲", south: "▼", west: "◀", east: "▶" };
    const arrowX = dir === "north" ? x : dir === "south" ? x : (dir === "west" ? x - 1 : x + 1);
    const arrowY = dir === "north" ? y + 8 : (dir === "south" ? y - 8 : y);

    return `<rect x="${rx}" y="${ry}" width="${doorW}" height="${doorH}" rx="3" fill="${color}" opacity="0.25"/>
      <rect x="${rx}" y="${ry}" width="${doorW}" height="${doorH}" rx="3" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.4">
        <animate attributeName="opacity" values="0.2;0.5;0.2" dur="2s" repeatCount="indefinite"/>
      </rect>
      <text x="${arrowX}" y="${arrowY}" text-anchor="middle" dominant-baseline="central" fill="${color}" font-size="8" opacity="0.6">${arrows[dir]}</text>`;
  }

  private _renderNPC(npc: NpcPosition, zoneColor: string): string {
    const npcData = (GAME_DATA.npcs as unknown as Record<string, { name: string; icon: string; greeting: string; dialogues: string[] }>)[npc.id];
    if (!npcData) return "";

    const isBoss = npc.id.startsWith("boss_");
    const isSage = npc.id.startsWith("sage_");
    const isGuide = npc.id === "guide";
    const color = isBoss ? "#FF6B6B" : isSage ? "#FFD93D" : isGuide ? "#A855F7" : zoneColor;
    const r = isBoss ? 16 : 12;

    const proximity = this.world.getProximityInfo();
    const isNearby = proximity && proximity.type === "npc" && proximity.id === npc.id;

    let svg = `<circle cx="${npc.x}" cy="${npc.y}" r="${r + 6}" fill="${color}" opacity="${isNearby ? "0.2" : "0.08"}">
      <animate attributeName="r" values="${r + 4};${r + 8};${r + 4}" dur="2s" repeatCount="indefinite"/>
    </circle>`;
    svg += `<circle cx="${npc.x}" cy="${npc.y}" r="${r}" fill="${color}" opacity="${isNearby ? "0.35" : "0.2"}"/>`;
    svg += `<text x="${npc.x}" y="${npc.y + 5}" text-anchor="middle" fill="white" font-size="${isBoss ? 16 : 12}" opacity="0.9">${npcData.icon}</text>`;

    if (isNearby) {
      svg += `<rect x="${npc.x - 14}" y="${npc.y - r - 18}" width="28" height="14" rx="4" fill="rgba(6,6,20,0.9)" stroke="${color}" stroke-width="0.8"/>`;
      svg += `<text x="${npc.x}" y="${npc.y - r - 9}" text-anchor="middle" fill="${color}" font-size="7" font-weight="700" font-family="Inter">[E]</text>`;
    }

    svg += `<text x="${npc.x}" y="${npc.y + r + 14}" text-anchor="middle" fill="${color}" font-size="8" font-weight="600" font-family="Inter" opacity="0.7">${npcData.name}</text>`;
    return svg;
  }

  private _renderItem(item: ItemPosition, zoneColor: string): string {
    const isKey = item.id.startsWith("cle_");
    const isMedallion = item.id.startsWith("medaillon_");
    const isPotion = item.id.startsWith("potion_");

    let icon: string, color: string;
    if (isKey) { icon = "🗝️"; color = "#FFD93D"; }
    else if (isMedallion) { icon = "🏅"; color = "#FF6B6B"; }
    else if (isPotion) { icon = "🧪"; color = "#10B981"; }
    else { icon = "📦"; color = zoneColor; }

    return `<circle cx="${item.x}" cy="${item.y}" r="10" fill="${color}" opacity="0.15">
      <animate attributeName="opacity" values="0.1;0.25;0.1" dur="2s" repeatCount="indefinite"/>
    </circle>
    <text x="${item.x}" y="${item.y + 4}" text-anchor="middle" font-size="12" opacity="0.8">${icon}</text>`;
  }

  private _updatePlayerSprite(data: RoomSVGData): void {
    const sprite = document.getElementById("player-sprite");
    if (!sprite) return;
    const px = data.playerX - 16;
    const py = data.playerY - 16;
    sprite.style.transform = `translate(${px}px, ${py}px)`;
    const scaleX = data.facing === "left" ? "-1" : "1";
    const spriteSvg = sprite.querySelector(".sprite-svg") as SVGSVGElement | null;
    if (spriteSvg) spriteSvg.style.transform = `scaleX(${scaleX})`;
  }

  private _updateHUD(data: RoomSVGData): void {
    const roomEl = document.getElementById("hud-room");
    if (roomEl) roomEl.textContent = `${data.zoneIcon} ${data.roomName}`;

    const dimBars = document.getElementById("hud-dim-bars");
    if (dimBars) {
      let barsHTML = "";
      GAME_DATA.dimensions.forEach(dim => {
      const score = this.engine.currentState.scores[dim.id] || 0;
      const max = this.engine.currentState.maxScores[dim.id] || 1;
        const pct = Math.round((score / max) * 100);
        barsHTML += `<div class="dim-bar-mini" title="${dim.name}: ${pct}%">
          <span class="dim-bar-icon">${dim.icon}</span>
          <div class="dim-bar-track-mini"><div class="dim-bar-fill-mini" style="width:${pct}%; background:${dim.color}"></div></div>
        </div>`;
      });
      dimBars.innerHTML = barsHTML;
    }

    const invEl = document.getElementById("hud-inventory");
    if (invEl) {
    const keys = (this.engine.currentState.inventory as string[]).filter(i => i.startsWith("cle_"));
    const potions = (this.engine.currentState.inventory as string[]).filter(i => i.startsWith("potion_"));
      invEl.innerHTML = keys.length > 0
        ? `🗝️ ×${keys.length}` + (potions.length > 0 ? ` 🧪 ×${potions.length}` : "")
        : "";
    }

    const keysEl = document.getElementById("hud-keys");
    if (keysEl) {
      keysEl.innerHTML = this.engine.medallions.length > 0
        ? `🏅 ×${this.engine.medallions.length}/7`
        : "";
    }
  }

  showDialog(npcData: { name: string; icon: string; greeting: string; dialogues: string[] }, type: string, extra?: string): void {
    const speaker = document.getElementById("dialog-speaker")!;
    const text = document.getElementById("dialog-text")!;
    const choices = document.getElementById("dialog-choices")!;
    const hint = document.getElementById("dialog-hint")!;

    speaker.textContent = `${npcData.icon} ${npcData.name}`;

    if (type === "key_received") {
      text.textContent = npcData.greeting;
      const itemName = extra ? extra.replace(/_/g, " ") : "";
      choices.innerHTML = `<div class="dialog-item-received">🗝️ Obtenu : ${itemName}</div>`;
      hint.textContent = "Espace pour continuer";
    } else if (type === "boss") {
      text.textContent = npcData.greeting;
      choices.innerHTML = `<button class="dialog-action-btn" onclick="window.Game.startBossFight('${extra}')">⚔️ Affronter le boss</button>`;
      hint.textContent = "Espace pour continuer";
    } else {
      text.textContent = type === "greeting" ? npcData.greeting : npcData.dialogues[Math.floor(Math.random() * npcData.dialogues.length)];
      choices.innerHTML = "";
      hint.textContent = "Espace pour continuer";
    }

    document.getElementById("dialog-box")!.classList.add("active");
  }

  hideDialog(): void {
    const box = document.getElementById("dialog-box");
    if (box) box.classList.remove("active");
  }

  renderChallenge(challenge: CQChallenge): void {
    const zone = this.engine._findZoneByRoomId(this.engine.currentState.currentRoomId as string);
    const zoneName = zone ? `${zone.icon} ${zone.name}` : "???";
    const zoneEl = document.getElementById("challenge-zone");
    if (zoneEl) zoneEl.textContent = zoneName;

    const counterEl = document.getElementById("challenge-counter");
    if (counterEl) counterEl.textContent = `${this.engine.currentChallengeIndex + 1}/${this.engine.currentState.totalScenarios}`;

    const dim = GAME_DATA.dimensions.find(d => d.id === challenge.dimension);
    const dimBadge = document.getElementById("challenge-dim-badge");
    if (dimBadge && dim) {
      dimBadge.innerHTML = `${dim.icon} ${dim.name}`;
      dimBadge.style.setProperty("--dim-color", dim.color);
    }

    const title = document.getElementById("challenge-title");
    if (title) title.textContent = challenge.title;

    const desc = document.getElementById("challenge-desc");
    if (desc) desc.textContent = challenge.context;

    this._renderChallengeVisual(challenge);

    const choicesEl = document.getElementById("choices-container");
    if (choicesEl) {
      choicesEl.innerHTML = "";
      challenge.choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.style.setProperty("--choice-delay", `${idx * 0.08 + 0.15}s`);
        const letter = String.fromCharCode(65 + idx);
        btn.innerHTML = `<span class="choice-letter">${letter}</span><span class="choice-text">${choice.text}</span>`;
        btn.addEventListener("click", () => (window as any).Game.submitAnswer(idx));
        choicesEl.appendChild(btn);
      });
    }

    const card = document.getElementById("challenge-card");
    if (card) {
      card.classList.remove("animate-in");
      void card.offsetWidth;
      card.classList.add("animate-in");
    }
  }

  private _renderChallengeVisual(challenge: CQChallenge): void {
    const container = document.getElementById("challenge-visual");
    if (!container) return;

    const c = {
      purple: "rgba(168,85,247,0.15)", rose: "rgba(244,63,94,0.15)", amber: "rgba(245,158,11,0.15)",
      blue: "rgba(59,130,246,0.15)", green: "rgba(16,185,129,0.15)", cyan: "rgba(6,182,212,0.15)"
    };
    const row = (items: string) => `<div class="visual-row">${items}</div>`;
    const av = (letter: string, bg: string) => `<span class="visual-avatar" style="background:${bg}">${letter}</span>`;
    const math = (txt: string) => `<div class="visual-math">${txt}</div>`;
    const hl = (txt: string) => `<span class="visual-highlight">${txt}</span>`;
    const emoji = (txt: string) => `<div class="visual-emoji">${txt}</div>`;

    const visuals: Record<string, string> = {
      suspects: row([av("A",c.purple),av("B",c.rose),av("C",c.amber),av("D",c.blue),av("E",c.green)].join("")),
      triangles: row([av("A",c.purple),av("B",c.rose),av("C",c.amber)].join("")),
      numbers: math(`2 → 6 → 12 → 20 → 30 → ${hl("?")}`),
      cipher: math(`A=1 B=2 … → ${hl("?")}`),
      cascade: math("1 → 11 → 21 → 1211 → 111221 → ?"),
      bar: emoji("🔫 💧 😰 → 🙏"),
      elevator: emoji("🏢 🌧️ 🦶"),
      ouroboros: emoji("🐍🔄"),
      sand_heap: emoji("⏳🏔️"),
      paradoxe: emoji("⚖️ ↔️ ❓"),
      face_smile: row([av("😊",c.green),av("😏",c.amber)].join("")),
      dinner: emoji("🍽️ 😬 🤢"),
      phone_call: emoji("📱 😭 🕐"),
      neighbor: emoji("🔊 😠 🙏"),
      whistle: emoji("📢 🏢 ⚖️"),
      grief: row([av("😞",c.rose),av("🫂",c.purple)].join("")),
      conflit_interne: emoji("💔 🔍 😢"),
      empathie_profonde: emoji("🫂 💙 🤝"),
      reaction_emotion: emoji("😤 ↔️ 🧘"),
      price_tag: math(`5000€ → 500€ → ${hl("bon prix?")}`),
      message: emoji("📱 ⏳ ❓"),
      cinema: emoji("🎬 😑 🚪"),
      debate: emoji("📖📖 🗣️ ❓"),
      prediction: math(`90% sûr → ${hl("60% réel")}`),
      sunk_cost: emoji("💰 ⏳ 🚪"),
      dunning_kruger: emoji("📊 😎 ↔️ 📉"),
      surconfiance: emoji("💯 ↔️ 😰"),
      ancrage: emoji("⚓ 💰 🧠"),
      confirmation: emoji("🔍 ✅ ❌"),
      paperclip: emoji("📎 → 🤔 → ?"),
      brick: emoji("🧱 → 💡 → ?"),
      words: emoji("🏔️ 🌊 😴 → ?"),
      zero_gravity: emoji("🌍✨ ⏰ 🏗️"),
      six_words: math(`${hl("6 mots")}: _ _ _ _ _ _`),
      healer: emoji("🧙 ↔️ 👔"),
      metaphores: emoji("🔀 💡 ↔️"),
      contraintes_creatives: emoji("🔒 → 💡"),
      scenarios_creatifs: emoji("🌍 → 🔄 → ✨"),
      usages_alternatifs: emoji("📎 🔧 → ?"),
      associations: emoji("🔗 A + B → ?"),
      map_route: emoji("📍📍📍📍📍 → 🗺️"),
      priority_matrix: row(["🔥","🐛","📊","😭","📅"].map(s=>`<span class="visual-seat">${s}</span>`).join("")),
      candidates: row([av("A",c.blue),av("B",c.green)].join("")),
      hospital: emoji("🧒 ↓ ❤️‍🩹 ↓ 🧓"),
      event: emoji("500👤 × 3mois × 0€"),
      optimisation: emoji("📊 ↔️ ⚡"),
      priorisation: emoji("🔴 → 🟡 → 🟢"),
      "decision_ambiguë": row([av("A",c.blue),av("B",c.green)].join("")),
      triage: emoji("🏥 ↔️ ⏰"),
      planification: emoji("📋 ↔️ 🎯"),
      symbols: math("◆ ★ ◆ ▲ ★ → " + hl("?")),
      stroop_test: math(`<span style="color:blue">ROUGE</span> <span style="color:red">VERT</span> <span style="color:green">BLEU</span> → ${hl("couleur?")}`),
      spot_diff: emoji("🖼️ ↔️ 🖼️ → 🔍×7"),
      gorilla: emoji("🏀 × 👀 → 🦍?"),
      planets: math("☀️ 🌙 ⭐ → Mars → " + hl("?")),
      changement_blind: emoji("🎬 ↔️ 🎬 → 🎨?"),
      memoire_sequence: emoji("🧠 ↔️ 📝"),
      details: emoji("🔍 ↔️ 🖼️"),
      nback: emoji("🔄 ↔️ 🧠"),
      lateral: emoji("🤔 ↔️ 💡"),
      sequence: emoji("1 → ? → ?"),
      boss: emoji("⚔️ 👑 🏆"),
      team_crisis: emoji("👥 😰 ↔️ 💪"),
      layoff: emoji("📢 ↔️ 😢"),
      pivot: emoji("🔄 ↔️ 📉"),
      alliance: emoji("🤝 ↔️ ⚠️"),
      negotiation: emoji("💰 🤝 📊"),
      budget_split: emoji("💰 ↔️ 💰"),
      burnout: emoji("😵 ↔️ 🧘"),
      rejection: emoji("❌ → 🔄"),
      obsolescence: emoji("🤖 ↔️ 📚"),
      impostor: emoji("🎭 ↔️ 💼"),
      bench: emoji("⏳ ↔️ 🪑"),
      compliance: emoji("⚖️ ↔️ 💰"),
      leadership_challenge: emoji("👑 ↔️ 🔥"),
      strategie_challenge: emoji("♟️ ↔️ 🎯"),
      negociation_challenge: emoji("🤝 ↔️ 💰"),
      resilience_challenge: emoji("🛡️ ↔️ 💥"),
      expertise_challenge: emoji("📜 ↔️ 🔄"),
      intercontrat_challenge: emoji("🪑 ↔️ ⏳"),
      default: ""
    };

    container.innerHTML = visuals[challenge.visual] || visuals.default;
    if (container.innerHTML) container.classList.add("visible");
    else container.classList.remove("visible");
  }

  startTimerDisplay(): void {
    this.stopTimerDisplay();
    const timerText = document.getElementById("timer-text")!;
    const timerRingFill = document.getElementById("timer-ring-fill")!;
    const timerContainer = document.getElementById("timer-container")!;
    const sandTop = document.getElementById("sand-top")!;
    const sandBottom = document.getElementById("sand-bottom")!;
    const sandStream = document.getElementById("sand-stream")!;
    const circumference = 2 * Math.PI * 36;

    timerContainer.classList.remove("urgent", "critical", "expired");
    timerContainer.classList.add("active");

    const updateDisplay = () => {
      const info = this.engine.getTimerInfo();
      timerText.textContent = String(info.remaining);
      timerRingFill.style.strokeDashoffset = String(circumference * (1 - info.progress));

      if (info.isCritical) { timerContainer.classList.add("critical"); timerContainer.classList.remove("urgent"); }
      else if (info.isUrgent) { timerContainer.classList.add("urgent"); timerContainer.classList.remove("critical"); }
      else { timerContainer.classList.remove("urgent", "critical"); }

      const topHeight = Math.max(0, 36 * info.progress);
      sandTop.setAttribute("height", String(topHeight));
      sandTop.setAttribute("y", String(10 + (36 - topHeight)));
      const bottomHeight = Math.max(0, 32 * (1 - info.progress));
      sandBottom.setAttribute("height", String(bottomHeight));
      sandBottom.setAttribute("y", String(112 - bottomHeight));
      sandStream.setAttribute("opacity", info.progress > 0.02 ? "0.8" : "0");
    };

    updateDisplay();
    this._timerDisplayInterval = setInterval(updateDisplay, 200);
  }

  stopTimerDisplay(): void {
    if (this._timerDisplayInterval) {
      clearInterval(this._timerDisplayInterval);
      this._timerDisplayInterval = null;
    }
    const tc = document.getElementById("timer-container");
    if (tc) tc.classList.remove("active");
  }

  async showTimeUpOverlay(): Promise<void> {
    const tc = document.getElementById("timer-container");
    if (tc) tc.classList.add("expired");

    const overlay = document.getElementById("choice-reaction")!;
    const iconEl = document.getElementById("reaction-icon")!;
    const labelEl = document.getElementById("reaction-label")!;
    const particlesEl = document.getElementById("reaction-particles")!;

    iconEl.textContent = "⏱️"; iconEl.style.color = "#EF4444";
    labelEl.textContent = "Temps écoulé !"; labelEl.style.color = "#EF4444";
    particlesEl.innerHTML = "";

    overlay.classList.add("active");
    overlay.style.setProperty("--reaction-color", "#EF4444");
    await this._delay(1500);
    overlay.classList.remove("active");
  }

  async showChoiceReaction(reactionType: string, scoresGained: Record<string, number>): Promise<void> {
    const reaction = (GAME_DATA.reactionTypes as Record<string, { icon: string; color: string; label: string }>)[reactionType] || { icon: "🤔", color: "#FFD93D", label: "Peut mieux faire" };
    const overlay = document.getElementById("choice-reaction")!;
    const iconEl = document.getElementById("reaction-icon")!;
    const labelEl = document.getElementById("reaction-label")!;
    const particlesEl = document.getElementById("reaction-particles")!;

    iconEl.textContent = reaction.icon; iconEl.style.color = reaction.color;
    labelEl.textContent = reaction.label; labelEl.style.color = reaction.color;

    particlesEl.innerHTML = "";
    const count = reactionType === "positive" ? 24 : reactionType === "good" ? 16 : 8;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "reaction-particle";
      const angle = (Math.PI * 2 * i) / count;
      const distance = 60 + Math.random() * 80;
      p.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
      p.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
      p.style.setProperty("--delay", `${Math.random() * 0.2}s`);
      p.style.backgroundColor = reaction.color;
      particlesEl.appendChild(p);
    }

    overlay.classList.add("active");
    overlay.style.setProperty("--reaction-color", reaction.color);
    await this._delay(1200);
    overlay.classList.remove("active");
  }

  async showTransition(dimension: string, scoresGained: Record<string, number>, reactionType: string): Promise<void> {
    const dim = GAME_DATA.dimensions.find(d => d.id === dimension);
    const gainTexts = Object.entries(scoresGained)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => {
        const d = GAME_DATA.dimensions.find(dd => dd.id === k);
        return `<span class="score-gain" style="color:${d ? d.color : "#fff"}">${d ? d.icon : "?"} +${v}</span>`;
      }).join(" ");

    const iconEl = document.getElementById("transition-icon");
    const scoresEl = document.getElementById("transition-scores");
    const dimEl = document.getElementById("transition-dimension");

    if (iconEl && dim) iconEl.textContent = dim.icon;
    if (scoresEl) scoresEl.innerHTML = gainTexts;
    if (dimEl && dim) { dimEl.textContent = dim.name; dimEl.style.color = dim.color; }

    const transition = document.getElementById("challenge-transition");
    if (transition) transition.classList.add("active");
    await this._delay(1400);
    if (transition) transition.classList.remove("active");
  }

  async playAnalysis(): Promise<void> {
    this.showScreen("analysis");
    const logs = document.getElementById("analysis-logs")!;
    logs.innerHTML = "";
    const orb = document.getElementById("ai-orb")!;
    orb.classList.add("active");

    for (let i = 0; i < GAME_DATA.analysisSteps.length; i++) {
      const step = GAME_DATA.analysisSteps[i];
      const stepEl = document.getElementById("analysis-step");
      if (stepEl) stepEl.textContent = step.text;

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
    (window as any).Game.showResults();
  }

  renderResults(diagnosis: Record<string, unknown>): void {
    const container = document.getElementById("results-container")!;

    const dimsHTML = GAME_DATA.dimensions.map(dim => {
      const d = (diagnosis.profileDiagnoses as Record<string, any>)[dim.id];
      if (!d) return "";
      const pct = d.percentage;
      const levelClass = d.level === "high" ? "level-high" : d.level === "medium" ? "level-med" : "level-low";
      return `<div class="result-dimension ${levelClass}">
        <div class="dim-header"><span class="dim-icon">${dim.icon}</span><span class="dim-name">${dim.name}</span><span class="dim-pct">${pct}%</span></div>
        <div class="dim-bar-track"><div class="dim-bar-fill" style="--target-width:${pct}%;--fill-color:${dim.color}"></div></div>
        <div class="dim-level-title">${d.title}</div>
        <p class="dim-desc">${d.description}</p>
        <div class="dim-actions">${(d.actions as string[]).map(a => `<div class="action-item"><span class="action-bullet">&#9654;</span> ${a}</div>`).join("")}</div>
      </div>`;
    }).join("");

    const priorityHTML = (diagnosis.priorityActions as Array<any>).map((a: any) => {
      const pc = a.priority === "haute" ? "priority-high" : "priority-med";
      return `<div class="priority-action ${pc}">
        <div class="priority-badge">${a.priority === "haute" ? "URGENT" : "IMPORTANT"}</div>
        <div class="priority-dim">${a.dimensionIcon} ${a.dimensionName}</div>
        <div class="priority-text">${a.action}</div>
      </div>`;
    }).join("");

    const medallionsHTML = (diagnosis.medallions as string[]).length > 0
      ? `<div class="results-medallions">${(diagnosis.medallions as string[]).map(m => `<span class="medallion-badge">🏅 ${m.replace(/_/g, " ")}</span>`).join("")}</div>`
      : "";

    const zonesHTML = (diagnosis.zonesCompleted as string[]).length > 0
      ? `<div class="results-zones"><p class="zones-label">Temples conquis :</p>${(diagnosis.zonesCompleted as string[]).map(z => {
          const zone = GAME_DATA.zones.find(gz => gz.id === z);
          return zone ? `<span class="zone-badge" style="color:${zone.color}">${zone.icon} ${zone.name}</span>` : "";
        }).join(" ")}</div>`
      : "";

    const strongest = diagnosis.strongest as { dimension: string; percentage: number };
    const weakest = diagnosis.weakest as { dimension: string; percentage: number };
    const strongDim = GAME_DATA.dimensions.find(d => d.id === strongest.dimension);
    const weakDim = GAME_DATA.dimensions.find(d => d.id === weakest.dimension);

    container.innerHTML = `
      <div class="results-header">
        <div class="results-badge">${diagnosis.overallTitle as string}</div>
        <div class="results-score-ring">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="8"/>
            <circle cx="60" cy="60" r="52" fill="none" stroke="url(#scoreGrad)" stroke-width="8"
              stroke-dasharray="${2 * Math.PI * 52 * (diagnosis.overallScore as number) / 100} ${2 * Math.PI * 52}"
              stroke-linecap="round" transform="rotate(-90 60 60)"/>
            <text x="60" y="56" text-anchor="middle" dominant-baseline="central" fill="white" font-size="28" font-weight="800">${diagnosis.overallScore as number}</text>
            <text x="60" y="76" text-anchor="middle" fill="rgba(255,255,255,0.4)" font-size="9" font-weight="600">/ 100</text>
            <defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style="stop-color:#F59E0B"/><stop offset="100%" style="stop-color:#A855F7"/>
            </linearGradient></defs>
          </svg>
        </div>
        <p class="results-desc">${diagnosis.overallDescription as string}</p>
        ${medallionsHTML}
        ${zonesHTML}
      </div>

      <div class="results-strengths">
        <div class="strength-card">
          <span class="strength-icon">${strongDim ? strongDim.icon : "?"}</span>
          <div><div class="strength-label">Point fort</div><div class="strength-name">${strongDim ? strongDim.name : "?"} (${strongest.percentage}%)</div></div>
        </div>
        <div class="weakness-card">
          <span class="weakness-icon">${weakDim ? weakDim.icon : "?"}</span>
          <div><div class="weakness-label">A renforcer</div><div class="weakness-name">${weakDim ? weakDim.name : "?"} (${weakest.percentage}%)</div></div>
        </div>
      </div>

      <div class="results-timer-stats">
        <div class="timer-stat"><span class="timer-stat-icon">⏱️</span><div><div class="timer-stat-value">${diagnosis.avgTimeTaken as number}s</div><div class="timer-stat-label">Temps moyen / défi</div></div></div>
        <div class="timer-stat"><span class="timer-stat-icon">⚡</span><div><div class="timer-stat-value">${diagnosis.fastAnswerCount as number}</div><div class="timer-stat-label">Réponses rapides (&le;10s)</div></div></div>
        <div class="timer-stat"><span class="timer-stat-icon">⏰</span><div><div class="timer-stat-value">${diagnosis.timedOutCount as number}</div><div class="timer-stat-label">Temps écoulé</div></div></div>
      </div>

      <div class="results-radar-container">
        <svg class="radar-chart" viewBox="0 0 400 400" id="radar-chart"></svg>
      </div>

      <h3 class="section-title">Détail par dimension</h3>
      <div class="results-dimensions">${dimsHTML}</div>

      <h3 class="section-title">Plan de développement</h3>
      <div class="results-priority">${priorityHTML}</div>

      <div class="results-footer">
        <button class="btn-primary" onclick="window.Game.restart()">
          <span>Nouvelle quête</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
        </button>
      </div>
    `;

    this.showScreen("results");

    requestAnimationFrame(() => {
      document.querySelectorAll(".dim-bar-fill").forEach(bar => {
        (bar as HTMLElement).style.width = (bar as HTMLElement).style.getPropertyValue("--target-width");
      });
      this._renderRadarChart(diagnosis.percentages as Record<string, number>);
    });
  }

  private _renderRadarChart(percentages: Record<string, number>): void {
    const svg = document.getElementById("radar-chart");
    if (!svg) return;

    const dims = GAME_DATA.dimensions;
    const n = dims.length;
    const cx = 200, cy = 190, r = 140;
    const levels = 5;

    let html = "";

    for (let l = 1; l <= levels; l++) {
      const lr = (r / levels) * l;
      let points = "";
      for (let i = 0; i < n; i++) {
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        points += `${cx + Math.cos(angle) * lr},${cy + Math.sin(angle) * lr} `;
      }
      html += `<polygon points="${points.trim()}" fill="rgba(168,85,247,${0.015 * l})" stroke="rgba(255,255,255,0.05)" stroke-width="0.5"/>`;
    }

    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      html += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.05)" stroke-width="0.5"/>`;
      const labelX = cx + Math.cos(angle) * (r + 30);
      const labelY = cy + Math.sin(angle) * (r + 30);
      html += `<text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="central" fill="${dims[i].color}" font-size="9" font-weight="600" font-family="Inter">${dims[i].icon} ${dims[i].name}</text>`;
    }

    let dataPoints = "";
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const pct = (percentages[dims[i].id] || 0) / 100;
      const x = cx + Math.cos(angle) * r * pct;
      const y = cy + Math.sin(angle) * r * pct;
      dataPoints += `${x},${y} `;
      html += `<circle cx="${x}" cy="${y}" r="4" fill="${dims[i].color}" opacity="0.8"><animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/></circle>`;
    }

    html += `<polygon points="${dataPoints.trim()}" fill="rgba(168,85,247,0.12)" stroke="url(#scoreGrad)" stroke-width="2"/>`;
    svg.innerHTML = html;
  }

  private _renderMinimap(): void {
    const svg = document.getElementById("minimap-svg");
    if (!svg) return;

    const currentZoneId = this.engine.currentState.currentZoneId as string;
    const doorsUnlocked = this.engine.doorsUnlocked;

    const nodes = [
      { id: "hub", label: "🏰 Nexus", cx: 100, cy: 100, r: 18, zoneId: "hub" },
      { id: "temple_logique", label: "🔮 Logique", cx: 160, cy: 35, r: 14, zoneId: "temple_logique", requiredKey: "cle_logique" },
      { id: "temple_emotion", label: "❤️ Émotion", cx: 40, cy: 165, r: 14, zoneId: "temple_emotion", requiredKey: "cle_emotion" },
      { id: "temple_metacog", label: "🎭 Métacog", cx: 40, cy: 35, r: 14, zoneId: "temple_metacognition", requiredKey: "cle_metacog" },
      { id: "temple_creativite", label: "💡 Créativité", cx: 160, cy: 70, r: 14, zoneId: "temple_creativite", requiredKey: "cle_creativite" },
      { id: "temple_resolution", label: "🧩 Résolution", cx: 40, cy: 70, r: 14, zoneId: "temple_resolution", requiredKey: "cle_resolution" },
      { id: "temple_attention", label: "👁️ Attention", cx: 160, cy: 165, r: 14, zoneId: "temple_attention", requiredKey: "cle_attention" },
      { id: "temple_consulting", label: "💼 Consulting", cx: 100, cy: 175, r: 16, zoneId: "temple_consulting" }
    ];

    const links = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7]];

    let html = "";
    links.forEach(([a, b]) => {
      html += `<line class="minimap-connector" x1="${nodes[a].cx}" y1="${nodes[a].cy}" x2="${nodes[b].cx}" y2="${nodes[b].cy}"/>`;
    });

    nodes.forEach(n => {
      const isCurrentZone = currentZoneId === n.zoneId;
      const isCompleted = this.engine.zonesCompleted.includes(n.zoneId);
      const hasKey = (n as any).requiredKey && doorsUnlocked.has((n as any).requiredKey);
      const isLocked = (n as any).requiredKey && !hasKey;
      const isFinalLocked = n.zoneId === "temple_consulting" && !this.engine.canEnterFinalTemple();

      let cls = "minimap-room";
      if (isCurrentZone) cls += " current";
      else if (isCompleted) cls += " completed";
      else if (isLocked || isFinalLocked) cls += " locked";

      html += `<circle class="${cls}" cx="${n.cx}" cy="${n.cy}" r="${n.r}"/>`;
      html += `<text class="minimap-temple-label" x="${n.cx}" y="${n.cy + 3}" text-anchor="middle">${n.label}</text>`;
    });

    const hubNode = nodes[0];
    let playerCx = hubNode.cx, playerCy = hubNode.cy;
    if (currentZoneId !== "hub") {
      const zoneNode = nodes.find(n => n.zoneId === currentZoneId);
      if (zoneNode) { playerCx = zoneNode.cx; playerCy = zoneNode.cy; }
    }
    html += `<circle class="minimap-player-dot" cx="${playerCx}" cy="${playerCy}" r="3">
      <animate attributeName="r" values="2;4;2" dur="1s" repeatCount="indefinite"/>
    </circle>`;

    svg.innerHTML = html;
  }

  private _updateQuestTracker(): void {
    const medallionsEl = document.getElementById("quest-medallions");
    const objectiveEl = document.getElementById("quest-objective");
    if (!medallionsEl || !objectiveEl) return;

    const medallionInfo = this.engine.getMedallionInfo();
    const earned = this.engine.medallions;

    let html = "";
    medallionInfo.forEach(m => {
      const isEarned = earned.includes(m.id);
      html += `<div class="quest-medallion${isEarned ? " earned" : ""}" title="${m.name}">${isEarned ? m.icon : "🔒"}</div>`;
    });
    medallionsEl.innerHTML = html;

    const count = earned.length;
    if (count >= 7) {
      objectiveEl.textContent = "🏆 Le Temple du Consulting est ouvert !";
      objectiveEl.style.color = "#EC4899";
    } else if (count > 0) {
      objectiveEl.textContent = `Collectez les médaillons (${count}/7)`;
      objectiveEl.style.color = "";
    } else {
      objectiveEl.textContent = "Explorez les temples pour gagner des médaillons";
      objectiveEl.style.color = "";
    }
  }

  showToast(icon: string, text: string, color?: string): void {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span style="color:${color || "var(--text-primary)"}">${text}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-out");
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  async showZoneTransition(zoneName: string, zoneIcon: string, zoneColor: string): Promise<void> {
    const overlay = document.getElementById("zone-transition-overlay");
    if (!overlay) return;

    overlay.innerHTML = `<div class="zone-transition-flash" style="background:${zoneColor}"></div>
      <div class="zone-transition-label">
        <h2 style="color:${zoneColor}">${zoneIcon} ${zoneName}</h2>
        <p>Zone découverte</p>
      </div>`;
    overlay.classList.add("active");
    await this._delay(1200);
    overlay.classList.remove("active");
  }

  showTutorial(): void {
    const overlay = document.getElementById("tutorial-overlay");
    if (overlay) overlay.classList.add("active");
  }

  hideTutorial(): void {
    const overlay = document.getElementById("tutorial-overlay");
    if (overlay) overlay.classList.remove("active");
    this.engine.tutorialSeen = true;
    CQEngine.dismissTutorialGlobal();
  }

  private _delay(ms: number): Promise<void> {
    return new Promise(r => setTimeout(r, ms));
  }
}
