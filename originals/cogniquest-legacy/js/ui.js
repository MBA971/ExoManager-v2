const UI = {
  _timerDisplayInterval: null,

  initParticles() {
    const canvas = document.getElementById("particles-canvas");
    const ctx = canvas.getContext("2d");
    let particles = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.2 + 0.05,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.008 + Math.random() * 0.015
      });
    }

    function animate() {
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

  updateWorldView() {
    const data = World.getRoomSVGData();
    if (!data) return;

    this._renderWorldSVG(data);
    this._updatePlayerSprite(data);
    this._updateHUD(data);
    this._renderMinimap();
    this._updateQuestTracker();
  },

  _renderWorldSVG(data) {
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
        if (data.exits.portal) html += this._renderPortal(data, data.exits.portal);

  const proximity = World.getProximityInfo();
  if (proximity && proximity.type === "portal") {
    html += `<rect x="${proximity.x - 18}" y="${proximity.y - 10}" width="36" height="14" rx="4" fill="rgba(6,6,20,0.9)" stroke="${data.zoneColor}" stroke-width="0.8"/>`;
    html += `<text x="${proximity.x}" y="${proximity.y}" text-anchor="middle" fill="${data.zoneColor}" font-size="7" font-weight="700" font-family="Inter">[E]</text>`;
  }

    html += `<text x="320" y="30" text-anchor="middle" fill="${data.zoneColor}" font-size="14" font-weight="700" font-family="Inter" opacity="0.7">${data.zoneIcon} ${data.roomName}</text>`;

    data.npcs.forEach(npc => {
      html += this._renderNPC(npc, data.zoneColor);
    });

    data.items.forEach(item => {
      html += this._renderItem(item, data.zoneColor);
    });

        if (data.hasChallenges) {
            const proximity = World.getProximityInfo();
            const isNearChallenge = proximity && proximity.type === "challenge";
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

  const prox = World.getProximityInfo();
  if (prox) {
    let hintText = "";
    if (prox.type === "npc") {
      hintText = prox.id.startsWith("boss_") ? "[E] ⚔️ Affronter" : "[E] Parler";
    } else if (prox.type === "portal") {
      hintText = prox.direction === "portal" ? "[E] Entrer" : "[E] Passer";
    } else if (prox.type === "challenge") {
      hintText = "[E] ⚡ Défi";
    }
    if (hintText) {
      html += `<rect x="250" y="452" width="140" height="20" rx="6" fill="rgba(6,6,20,0.88)" stroke="rgba(245,158,11,0.4)" stroke-width="0.6"/>`;
      html += `<text x="320" y="466" text-anchor="middle" fill="#F59E0B" font-size="9" font-weight="700" font-family="Inter">${hintText}</text>`;
    }
  }

  svg.innerHTML = html;
  },

  _renderDoor(x, y, dir, color) {
    const w = 60, h = 12;
    let rx, ry;
    if (dir === "north" || dir === "south") { rx = x - w / 2; ry = dir === "north" ? y : y - h; }
    else { rx = dir === "west" ? x : x - h; ry = y - w / 2; }

    const isHorizontal = dir === "north" || dir === "south";
    const doorW = isHorizontal ? w : h;
    const doorH = isHorizontal ? h : w;

    const arrows = { north: "▲", south: "▼", west: "◀", east: "▶" };
    const arrowX = dir === "north" ? x : dir === "south" ? x : dir === "west" ? x - 1 : x + 1;
    const arrowY = dir === "north" ? y + 8 : dir === "south" ? y - 8 : y;
    const arrowFontSize = dir === "north" || dir === "south" ? "8" : "8";

    return `<rect x="${rx}" y="${ry}" width="${doorW}" height="${doorH}" rx="3" fill="${color}" opacity="0.25"/>
    <rect x="${rx}" y="${ry}" width="${doorW}" height="${doorH}" rx="3" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.4">
    <animate attributeName="opacity" values="0.2;0.5;0.2" dur="2s" repeatCount="indefinite"/>
    </rect>
    <text x="${arrowX}" y="${arrowY}" text-anchor="middle" dominant-baseline="central" fill="${color}" font-size="${arrowFontSize}" opacity="0.6">${arrows[dir]}</text>`;
  },

  _renderPortal(data, targetRoomId) {
    const isNorth = !!data.exits.north;
    const py = isNorth ? 5 : 475;
    const color = data.zoneColor;
    const arrowDir = isNorth ? "▲" : "▼";

    let portalLabel = "";
    const targetZone = Engine._findZoneByRoomId(targetRoomId);
    if (targetZone) {
      portalLabel = `<text x="320" y="${isNorth ? py - 12 : py + 18}" text-anchor="middle" fill="${targetZone.color}" font-size="7" font-weight="600" font-family="Inter" opacity="0.7">${targetZone.icon} ${targetZone.name}</text>`;
    }

    return `<circle cx="320" cy="${py}" r="16" fill="url(#portalGrad)">
    <animate attributeName="r" values="14;18;14" dur="1.5s" repeatCount="indefinite"/>
    </circle>
    <circle cx="320" cy="${py}" r="8" fill="${color}" opacity="0.3"/>
    <text x="320" y="${py + 4}" text-anchor="middle" fill="white" font-size="8" opacity="0.8">${arrowDir}</text>
    ${portalLabel}`;
  },

  _renderNPC(npc, zoneColor) {
    const npcData = GAME_DATA.npcs[npc.id];
    if (!npcData) return "";

    const isBoss = npc.id.startsWith("boss_");
    const isSage = npc.id.startsWith("sage_");
    const isGuide = npc.id === "guide";
    const color = isBoss ? "#FF6B6B" : isSage ? "#FFD93D" : isGuide ? "#A855F7" : zoneColor;
    const r = isBoss ? 16 : 12;

    const proximity = World.getProximityInfo();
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
  },

  _renderItem(item, zoneColor) {
    const isKey = item.id.startsWith("cle_");
    const isMedallion = item.id.startsWith("medaillon_");
    const isPotion = item.id.startsWith("potion_");

    let icon, color;
    if (isKey) { icon = "🗝️"; color = "#FFD93D"; }
    else if (isMedallion) { icon = "🏅"; color = "#FF6B6B"; }
    else if (isPotion) { icon = "🧪"; color = "#10B981"; }
    else { icon = "📦"; color = zoneColor; }

    return `<circle cx="${item.x}" cy="${item.y}" r="10" fill="${color}" opacity="0.15">
      <animate attributeName="opacity" values="0.1;0.25;0.1" dur="2s" repeatCount="indefinite"/>
    </circle>
    <text x="${item.x}" y="${item.y + 4}" text-anchor="middle" font-size="12" opacity="0.8">${icon}</text>`;
  },

  _updatePlayerSprite(data) {
    const sprite = document.getElementById("player-sprite");
    if (!sprite) return;

    const px = data.playerX - 16;
    const py = data.playerY - 16;
    sprite.style.transform = `translate(${px}px, ${py}px)`;

    const dirs = { up: "0deg", down: "0deg", left: "0deg", right: "0deg" };
    const scaleX = data.facing === "left" ? "-1" : "1";
    sprite.querySelector(".sprite-svg").style.transform = `scaleX(${scaleX})`;
  },

  _updateHUD(data) {
    const roomEl = document.getElementById("hud-room");
    if (roomEl) roomEl.textContent = `${data.zoneIcon} ${data.roomName}`;

    const dimBars = document.getElementById("hud-dim-bars");
    if (dimBars) {
      let barsHTML = "";
      GAME_DATA.dimensions.forEach(dim => {
        const score = Engine.state.scores[dim.id];
        const max = Engine.state.maxScores[dim.id] || 1;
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
      const keys = Engine.state.inventory.filter(i => i.startsWith("cle_"));
      const potions = Engine.state.inventory.filter(i => i.startsWith("potion_"));
      invEl.innerHTML = keys.length > 0
        ? `🗝️ ×${keys.length}` + (potions.length > 0 ? ` 🧪 ×${potions.length}` : "")
        : "";
    }

    const keysEl = document.getElementById("hud-keys");
    if (keysEl) {
      keysEl.innerHTML = Engine.state.medallions.length > 0
        ? `🏅 ×${Engine.state.medallions.length}/7`
        : "";
    }
  },

  showDialog(npcData, type, extra) {
    const box = document.getElementById("dialog-box");
    const speaker = document.getElementById("dialog-speaker");
    const text = document.getElementById("dialog-text");
    const choices = document.getElementById("dialog-choices");
    const hint = document.getElementById("dialog-hint");

    speaker.textContent = `${npcData.icon} ${npcData.name}`;

    if (type === "key_received") {
      text.textContent = npcData.greeting;
      const itemName = extra.item.replace(/_/g, " ");
      choices.innerHTML = `<div class="dialog-item-received">🗝️ Obtenu : ${itemName}</div>`;
      hint.textContent = "Espace pour continuer";
    } else if (type === "boss") {
      text.textContent = npcData.greeting;
      choices.innerHTML = `<button class="dialog-action-btn" onclick="Game.startBossFight('${extra}')">⚔️ Affronter le boss</button>`;
      hint.textContent = "Espace pour continuer";
    } else if (type === "greeting") {
      text.textContent = npcData.greeting;
      choices.innerHTML = "";
      hint.textContent = "Espace pour continuer";
    } else {
      const dialogueIdx = Math.floor(Math.random() * npcData.dialogues.length);
      text.textContent = npcData.dialogues[dialogueIdx];
      choices.innerHTML = "";
      hint.textContent = "Espace pour continuer";
    }

    box.classList.add("active");
  },

  hideDialog() {
    const box = document.getElementById("dialog-box");
    box.classList.remove("active");
  },

  renderChallenge(challenge) {
    const zone = Engine._findZoneByRoomId(Engine.state.currentRoomId);
    const zoneName = zone ? `${zone.icon} ${zone.name}` : "???";
    const zoneEl = document.getElementById("challenge-zone");
    if (zoneEl) zoneEl.textContent = zoneName;

    const counterEl = document.getElementById("challenge-counter");
    if (counterEl) counterEl.textContent = `${Engine.state.currentChallengeIndex + 1}/${Engine.state.totalScenarios}`;

    const dim = GAME_DATA.dimensions.find(d => d.id === challenge.dimension);
    const dimBadge = document.getElementById("challenge-dim-badge");
    if (dimBadge) {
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
        btn.addEventListener("click", () => Game.submitAnswer(idx));
        choicesEl.appendChild(btn);
      });
    }

    const card = document.getElementById("challenge-card");
    if (card) {
      card.classList.remove("animate-in");
      void card.offsetWidth;
      card.classList.add("animate-in");
    }
  },

  _renderChallengeVisual(challenge) {
    const container = document.getElementById("challenge-visual");
    if (!container) return;

    const c = {
      purple: "rgba(168,85,247,0.15)", rose: "rgba(244,63,94,0.15)", amber: "rgba(245,158,11,0.15)",
      blue: "rgba(59,130,246,0.15)", green: "rgba(16,185,129,0.15)", cyan: "rgba(6,182,212,0.15)"
    };
    const row = (items) => `<div class="visual-row">${items}</div>`;
    const av = (letter, bg) => `<span class="visual-avatar" style="background:${bg}">${letter}</span>`;
    const math = (txt) => `<div class="visual-math">${txt}</div>`;
    const hl = (txt) => `<span class="visual-highlight">${txt}</span>`;
    const emoji = (txt) => `<div class="visual-emoji">${txt}</div>`;

    const visuals = {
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
  },

  startTimerDisplay() {
    this.stopTimerDisplay();
    const timerText = document.getElementById("timer-text");
    const timerRingFill = document.getElementById("timer-ring-fill");
    const timerContainer = document.getElementById("timer-container");
    const sandTop = document.getElementById("sand-top");
    const sandBottom = document.getElementById("sand-bottom");
    const sandStream = document.getElementById("sand-stream");
    const circumference = 2 * Math.PI * 36;

    if (timerContainer) timerContainer.classList.remove("urgent", "critical", "expired");
    if (timerContainer) timerContainer.classList.add("active");

    const updateDisplay = () => {
      const info = Engine.getTimerInfo();
      if (timerText) timerText.textContent = info.remaining;

      if (timerRingFill) {
        const offset = circumference * (1 - info.progress);
        timerRingFill.style.strokeDashoffset = offset;
      }

      if (timerContainer) {
        if (info.isCritical) { timerContainer.classList.add("critical"); timerContainer.classList.remove("urgent"); }
        else if (info.isUrgent) { timerContainer.classList.add("urgent"); timerContainer.classList.remove("critical"); }
        else { timerContainer.classList.remove("urgent", "critical"); }
      }

      if (sandTop) {
        const topHeight = Math.max(0, 36 * info.progress);
        sandTop.setAttribute("height", topHeight);
        sandTop.setAttribute("y", 10 + (36 - topHeight));
      }
      if (sandBottom) {
        const bottomHeight = Math.max(0, 32 * (1 - info.progress));
        sandBottom.setAttribute("height", bottomHeight);
        sandBottom.setAttribute("y", 112 - bottomHeight);
      }
      if (sandStream) {
        sandStream.setAttribute("opacity", info.progress > 0.02 ? "0.8" : "0");
      }
    };

    updateDisplay();
    this._timerDisplayInterval = setInterval(updateDisplay, 200);
  },

  stopTimerDisplay() {
    if (this._timerDisplayInterval) {
      clearInterval(this._timerDisplayInterval);
      this._timerDisplayInterval = null;
    }
    const tc = document.getElementById("timer-container");
    if (tc) tc.classList.remove("active");
  },

  async showTimeUpOverlay() {
    const tc = document.getElementById("timer-container");
    if (tc) tc.classList.add("expired");

    const overlay = document.getElementById("choice-reaction");
    const iconEl = document.getElementById("reaction-icon");
    const labelEl = document.getElementById("reaction-label");
    const particlesEl = document.getElementById("reaction-particles");

    if (iconEl) { iconEl.textContent = "⏱️"; iconEl.style.color = "#EF4444"; }
    if (labelEl) { labelEl.textContent = "Temps écoulé !"; labelEl.style.color = "#EF4444"; }
    if (particlesEl) particlesEl.innerHTML = "";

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

    if (iconEl) { iconEl.textContent = reaction.icon; iconEl.style.color = reaction.color; }
    if (labelEl) { labelEl.textContent = reaction.label; labelEl.style.color = reaction.color; }

    if (particlesEl) {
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

    const iconEl = document.getElementById("transition-icon");
    const scoresEl = document.getElementById("transition-scores");
    const dimEl = document.getElementById("transition-dimension");

    if (iconEl) iconEl.textContent = dim.icon;
    if (scoresEl) scoresEl.innerHTML = gainTexts;
    if (dimEl) { dimEl.textContent = dim.name; dimEl.style.color = dim.color; }

    const transition = document.getElementById("challenge-transition");
    if (transition) transition.classList.add("active");
    await this._delay(1400);
    if (transition) transition.classList.remove("active");
  },

  async playAnalysis() {
    this.showScreen("analysis");
    const logs = document.getElementById("analysis-logs");
    if (logs) logs.innerHTML = "";

    const orb = document.getElementById("ai-orb");
    if (orb) orb.classList.add("active");

    for (let i = 0; i < GAME_DATA.analysisSteps.length; i++) {
      const step = GAME_DATA.analysisSteps[i];
      const stepEl = document.getElementById("analysis-step");
      if (stepEl) stepEl.textContent = step.text;

      if (logs) {
        const logLine = document.createElement("div");
        logLine.className = "log-line";
        logLine.innerHTML = `<span class="log-prompt">&gt;</span> ${step.text}`;
        logs.appendChild(logLine);
        await this._delay(step.delay);
        logLine.classList.add("complete");
        logs.scrollTop = logs.scrollHeight;
      } else {
        await this._delay(step.delay);
      }
    }

    if (orb) orb.classList.remove("active");
    await this._delay(500);
    Game.showResults();
  },

  renderResults(diagnosis) {
    const container = document.getElementById("results-container");

    const dimsHTML = GAME_DATA.dimensions.map(dim => {
      const d = diagnosis.profileDiagnoses[dim.id];
      const pct = d.percentage;
      const levelClass = d.level === "high" ? "level-high" : d.level === "medium" ? "level-med" : "level-low";
      return `<div class="result-dimension ${levelClass}">
        <div class="dim-header"><span class="dim-icon">${dim.icon}</span><span class="dim-name">${dim.name}</span><span class="dim-pct">${pct}%</span></div>
        <div class="dim-bar-track"><div class="dim-bar-fill" style="--target-width:${pct}%;--fill-color:${dim.color}"></div></div>
        <div class="dim-level-title">${d.title}</div>
        <p class="dim-desc">${d.description}</p>
        <div class="dim-actions">${d.actions.map(a => `<div class="action-item"><span class="action-bullet">&#9654;</span> ${a}</div>`).join("")}</div>
      </div>`;
    }).join("");

    const priorityHTML = diagnosis.priorityActions.map(a => {
      const pc = a.priority === "haute" ? "priority-high" : "priority-med";
      return `<div class="priority-action ${pc}">
        <div class="priority-badge">${a.priority === "haute" ? "URGENT" : "IMPORTANT"}</div>
        <div class="priority-dim">${a.dimensionIcon} ${a.dimensionName}</div>
        <div class="priority-text">${a.action}</div>
      </div>`;
    }).join("");

    const medallionsHTML = diagnosis.medallions.length > 0
      ? `<div class="results-medallions">${diagnosis.medallions.map(m => `<span class="medallion-badge">🏅 ${m.replace(/_/g, " ")}</span>`).join("")}</div>`
      : "";

    const zonesHTML = diagnosis.zonesCompleted.length > 0
      ? `<div class="results-zones"><p class="zones-label">Temples conquis :</p>${diagnosis.zonesCompleted.map(z => {
        const zone = GAME_DATA.zones.find(gz => gz.id === z);
        return zone ? `<span class="zone-badge" style="color:${zone.color}">${zone.icon} ${zone.name}</span>` : "";
      }).join(" ")}</div>`
      : "";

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
              <stop offset="0%" style="stop-color:#F59E0B"/><stop offset="100%" style="stop-color:#A855F7"/>
            </linearGradient></defs>
          </svg>
        </div>
        <p class="results-desc">${diagnosis.overallDescription}</p>
        ${medallionsHTML}
        ${zonesHTML}
      </div>

      <div class="results-strengths">
        <div class="strength-card">
          <span class="strength-icon">${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dimension).icon}</span>
          <div><div class="strength-label">Point fort</div><div class="strength-name">${GAME_DATA.dimensions.find(d => d.id === diagnosis.strongest.dimension).name} (${diagnosis.strongest.percentage}%)</div></div>
        </div>
        <div class="weakness-card">
          <span class="weakness-icon">${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dimension).icon}</span>
          <div><div class="weakness-label">A renforcer</div><div class="weakness-name">${GAME_DATA.dimensions.find(d => d.id === diagnosis.weakest.dimension).name} (${diagnosis.weakest.percentage}%)</div></div>
        </div>
      </div>

      <div class="results-timer-stats">
        <div class="timer-stat"><span class="timer-stat-icon">⏱️</span><div><div class="timer-stat-value">${diagnosis.avgTimeTaken}s</div><div class="timer-stat-label">Temps moyen / défi</div></div></div>
        <div class="timer-stat"><span class="timer-stat-icon">⚡</span><div><div class="timer-stat-value">${diagnosis.fastAnswerCount}</div><div class="timer-stat-label">Réponses rapides (&le;10s)</div></div></div>
        <div class="timer-stat"><span class="timer-stat-icon">⏰</span><div><div class="timer-stat-value">${diagnosis.timedOutCount}</div><div class="timer-stat-label">Temps écoulé</div></div></div>
      </div>

      <div class="results-radar-container">
        <svg class="radar-chart" viewBox="0 0 400 400" id="radar-chart"></svg>
      </div>

      <h3 class="section-title">Détail par dimension</h3>
      <div class="results-dimensions">${dimsHTML}</div>

      <h3 class="section-title">Plan de développement</h3>
      <div class="results-priority">${priorityHTML}</div>

      <div class="results-footer">
        <button class="btn-primary" onclick="Game.restart()">
          <span>Nouvelle quête</span>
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
      const pct = diagnosis.percentages[dims[i].id] / 100;
      const x = cx + Math.cos(angle) * r * pct;
      const y = cy + Math.sin(angle) * r * pct;
      dataPoints += `${x},${y} `;
      html += `<circle cx="${x}" cy="${y}" r="4" fill="${dims[i].color}" opacity="0.8"><animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/></circle>`;
    }

    html += `<polygon points="${dataPoints.trim()}" fill="rgba(168,85,247,0.12)" stroke="url(#scoreGrad)" stroke-width="2"/>`;

    svg.innerHTML = html;
  },

  _renderMinimap() {
    const svg = document.getElementById("minimap-svg");
    if (!svg) return;

    const currentZoneId = Engine.state.currentZoneId;
    const currentRoomId = Engine.state.currentRoomId;
    const completed = Engine.state.roomsCompleted;
    const zonesCompleted = Engine.state.zonesCompleted;
    const inventory = Engine.state.inventory;

    const nodes = [
      { id: "hub", label: "🏰 Nexus", cx: 100, cy: 100, r: 18, zoneId: "hub" },
      { id: "temple_logique", label: "🔮 Logique", cx: 160, cy: 35, r: 14, zoneId: "temple_logique", key: "cle_logique" },
      { id: "temple_emotion", label: "❤️ Émotion", cx: 40, cy: 165, r: 14, zoneId: "temple_emotion", key: "cle_emotion" },
      { id: "temple_metacog", label: "🎭 Métacog", cx: 40, cy: 35, r: 14, zoneId: "temple_metacognition", key: "cle_metacog" },
      { id: "temple_creativite", label: "💡 Créativité", cx: 160, cy: 70, r: 14, zoneId: "temple_creativite", key: "cle_creativite" },
      { id: "temple_resolution", label: "🧩 Résolution", cx: 40, cy: 70, r: 14, zoneId: "temple_resolution", key: "cle_resolution" },
      { id: "temple_attention", label: "👁️ Attention", cx: 160, cy: 165, r: 14, zoneId: "temple_attention", key: "cle_attention" },
      { id: "temple_consulting", label: "💼 Consulting", cx: 100, cy: 175, r: 16, zoneId: "temple_consulting" }
    ];

    const links = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7]
    ];

    let html = "";
    links.forEach(([a, b]) => {
      html += `<line class="minimap-connector" x1="${nodes[a].cx}" y1="${nodes[a].cy}" x2="${nodes[b].cx}" y2="${nodes[b].cy}"/>`;
    });

    nodes.forEach(n => {
      const isCurrentZone = currentZoneId === n.zoneId;
      const isCompleted = zonesCompleted.includes(n.zoneId);
      const isLocked = n.key && !inventory.includes(n.key);
      const isFinalLocked = n.zoneId === "temple_consulting" && !Engine.canEnterFinalTemple();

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
  },

  _updateQuestTracker() {
    const medallionsEl = document.getElementById("quest-medallions");
    const objectiveEl = document.getElementById("quest-objective");
    if (!medallionsEl || !objectiveEl) return;

    const medallionInfo = Engine.getMedallionInfo();
    const earned = Engine.state.medallions;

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
  },

  showToast(icon, text, color) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span style="color:${color || 'var(--text-primary)'}">${text}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-out");
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  },

  async showZoneTransition(zoneName, zoneIcon, zoneColor) {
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
  },

  showTutorial() {
    const overlay = document.getElementById("tutorial-overlay");
    if (overlay) overlay.classList.add("active");
  },

  hideTutorial() {
    const overlay = document.getElementById("tutorial-overlay");
    if (overlay) overlay.classList.remove("active");
    Engine.state.tutorialSeen = true;
    Engine._tutorialSeenGlobally = true;
  },

  _delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
};
