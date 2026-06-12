// ============================================================
// ExoManager — Prototype Aventure 2D
// Kaplay 3001 (anciennement Kaboom.js)
// Niveau 1 : ESN | Niveau 2 : Conseil
// ============================================================

const TILE = 48;
const SPEED = 220;

// Carte du niveau ESN (chaque caractère = 1 tuile)
const MAP_ESN = [
  "####################",
  "#P.................#",
  "#......#...........#",
  "#..K...#.....C.....#",
  "#......#...........#",
  "#.M....#...........#",
  "#......#...........#",
  "#......#.....C.....#",
  "#......#...........#",
  "#..M...#.....B.....#",
  "#......#...........#",
  "#......#.....D.....#",
  "####################",
];

// Carte du niveau Conseil (plus grand, plus complexe)
const MAP_CONSEIL = [
  "########################",
  "#P...........#.........#",
  "#............#....K....#",
  "#....M.......#.........#",
  "#............#.........#",
  "#....#.......#....C....#",
  "#....#.................#",
  "#....#.......#.........#",
  "#....#.......#....C....#",
  "#....#.......#.........#",
  "#............#....M....#",
  "#............#.........#",
  "#....C.......#.........#",
  "#............#....B....#",
  "#............#.........#",
  "#....M.......#....D....#",
  "#............#.........#",
  "########################",
];

// Scénarios ESN (niveau 1)
const SCENARIOS_ESN = [
  {
    title: "L'intercontrat critique",
    desc: "Thomas, votre meilleur consultant, est en intercontrat depuis 3 semaines. Il perd confiance et les RH s'inquiètent.",
    choices: [
      { text: "Organiser un 1-to-1 bienveillant et lui proposer une formation ciblée", score: 3, tag: "empathie" },
      { text: "Le pousser immédiatement sur une nouvelle mission pour rentabiliser", score: 1, tag: "strategie" },
      { text: "Ne rien faire, attendre que ça se résolve tout seul", score: 0, tag: "faible" }
    ]
  },
  {
    title: "Le client toxique",
    desc: "Le DSI client a humilié publiquement votre consultante en réunion. Elle veut démissionner du projet.",
    choices: [
      { text: "Prendre sa défense auprès du client et protéger l'équipe", score: 3, tag: "leadership" },
      { text: "Lui demander de serrer les dents pour ne pas compromettre le contrat", score: 1, tag: "faible" },
      { text: "Organiser un espace d'écoute puis décider ensemble de la suite", score: 2, tag: "empathie" }
    ]
  },
  {
    title: "Le burn-out silencieux",
    desc: "Sarah, votre meilleure élève, a perdu 5kg, travaille le week-end et dit que tout va bien.",
    choices: [
      { text: "Imposer une pause et alléger sa charge sans attendre son accord", score: 3, tag: "empathie" },
      { text: "Lui proposer d'en parler si elle en ressent le besoin", score: 1, tag: "faible" },
      { text: "Acter un plan de récupération progressif sur 3 semaines", score: 2, tag: "leadership" }
    ]
  }
];

// Scénarios Conseil (niveau 2)
const SCENARIOS_CONSEIL = [
  {
    title: "Le conflit entre partenaires",
    desc: "Deux associés du cabinet sont en désaccord profond sur la stratégie d'acquisition d'un client international.",
    choices: [
      { text: "Faciliter une médiation structurée avec un cadre de résolution", score: 3, tag: "leadership" },
      { text: "Laisser le senior partner trancher seul pour ne pas perdre de temps", score: 1, tag: "faible" },
      { text: "Proposer un compromis hybride qui satisfait partiellement chacun", score: 2, tag: "strategie" }
    ]
  },
  {
    title: "L'éthique en question",
    desc: "Un client vous demande une analyse orientée pour justifier un licenciement collectif. C'est légal mais douteux.",
    choices: [
      { text: "Refuser de produire une analyse biaisée et proposer une approche objective", score: 3, tag: "leadership" },
      { text: "Faire ce qu'on vous demande, c'est le client qui décide", score: 0, tag: "faible" },
      { text: "Rédiger un rapport équilibré présentant les deux côtés", score: 2, tag: "empathie" }
    ]
  },
  {
    title: "Le junior surbooké",
    desc: "Alex, consultant junior, cumule 3 missions en parallèle. Il fait des erreurs et sa santé se dégrade.",
    choices: [
      { text: "Désallouer une mission immédiatement et nommer un mentor", score: 3, tag: "empathie" },
      { text: "Laisser le staffing tel quel, il doit faire ses preuves", score: 0, tag: "faible" },
      { text: "Renégocier les deadlines avec les clients pour alléger", score: 2, tag: "strategie" }
    ]
  },
  {
    title: "La stratégie de niche",
    desc: "Le cabinet hésite entre se spécialiser sur un secteur ou rester généraliste pour capter plus de marchés.",
    choices: [
      { text: "Construire un business case data-driven avant de trancher", score: 3, tag: "strategie" },
      { text: "Suivre la tendance du marché et se spécialiser", score: 1, tag: "faible" },
      { text: "Organiser un débat interne avec tous les associés", score: 2, tag: "leadership" }
    ]
  }
];

// ============================================================
// Config par niveau
// ============================================================
const LEVELS = [
  {
    name: "ESN",
    label: "Entreprise de Services du Numérique",
    map: MAP_ESN,
    scenarios: SCENARIOS_ESN,
    bg: [12, 12, 24],
    colors: {
      floor: [22, 22, 40],
      floorAlt: [28, 28, 50],
      wall: [60, 50, 110],
      wallTop: [108, 99, 255],
    }
  },
  {
    name: "Conseil",
    label: "Cabinet de Conseil en Stratégie",
    map: MAP_CONSEIL,
    scenarios: SCENARIOS_CONSEIL,
    bg: [10, 18, 14],
    colors: {
      floor: [18, 30, 22],
      floorAlt: [22, 36, 28],
      wall: [40, 80, 50],
      wallTop: [78, 203, 113],
    }
  }
];

// ============================================================
// Init Kaplay
// ============================================================
kaplay({
  width: 960,
  height: 624,
  background: [12, 12, 24],
  canvas: undefined,
  crisp: true,
  global: true,
});

// ============================================================
// État du jeu
// ============================================================
const state = {
  hp: 3,
  maxHp: 3,
  keys: 0,
  score: 0,
  scenariosResolved: 0,
  gameOver: false,
  won: false,
  invincible: 0,
  currentLevel: 0,
  dimensionScores: { leadership: 0, empathie: 0, strategie: 0 },
  totalChoices: 0,
  choicesByTag: {},
};

// ============================================================
// Helpers HUD
// ============================================================
function updateHUD() {
  document.getElementById("hp").textContent = "\u2764".repeat(state.hp) + "\u2661".repeat(state.maxHp - state.hp);
  document.getElementById("keys").textContent = "\uD83D\uDD11 " + state.keys;
  document.getElementById("score").textContent = state.score;
  const lvl = LEVELS[state.currentLevel];
  document.getElementById("level").textContent = lvl ? `${state.currentLevel + 1}/${LEVELS.length} \u2014 ${lvl.name}` : "";
}

function showScenario(scenario, onChoice) {
  document.getElementById("modal-title").textContent = scenario.title;
  document.getElementById("modal-desc").textContent = scenario.desc;
  const choicesEl = document.getElementById("modal-choices");
  choicesEl.innerHTML = "";
  scenario.choices.forEach((c, i) => {
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.innerHTML = `<span class="choice-prefix">${String.fromCharCode(65 + i)}</span>${c.text}`;
    btn.onclick = () => {
      document.getElementById("scenario-modal").classList.add("hidden");
      onChoice(c);
    };
    choicesEl.appendChild(btn);
  });
  document.getElementById("scenario-modal").classList.remove("hidden");
}

function trackChoice(choice) {
  state.totalChoices++;
  const tag = choice.tag || "autre";
  if (!state.choicesByTag[tag]) state.choicesByTag[tag] = 0;
  state.choicesByTag[tag]++;
  if (state.dimensionScores[tag] !== undefined) {
    state.dimensionScores[tag] += choice.score;
  }
}

function generateDiagnostic() {
  const dims = state.dimensionScores;
  const maxPerDim = 12;
  const entries = Object.entries(dims).map(([k, v]) => [k, Math.min(100, Math.round((v / maxPerDim) * 100))]);
  const sorted = entries.sort((a, b) => b[1] - a[1]);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];
  const avg = Math.round(entries.reduce((s, e) => s + e[1], 0) / entries.length);

  let profile;
  if (avg >= 70) profile = "Manager Exceptionnel";
  else if (avg >= 50) profile = "Manager Prometteur";
  else if (avg >= 30) profile = "Manager en Développement";
  else profile = "Manager en Urgence";

  const dimNames = { leadership: "Leadership", empathie: "Empathie", strategie: "Stratégie" };
  const dimIcons = { leadership: "\uD83D\uDC51", empathie: "\uD83E\uDD1D", strategie: "\uD83D\uDCCA" };

  let barsHtml = "";
  entries.forEach(([k, pct]) => {
    const name = dimNames[k] || k;
    const icon = dimIcons[k] || "\u2753";
    const color = pct >= 70 ? "#4ECB71" : pct >= 40 ? "#FFD93D" : "#FF6B6B";
    barsHtml += `
      <div class="diag-dim">
        <span class="diag-dim-label">${icon} ${name}</span>
        <div class="diag-bar-bg"><div class="diag-bar-fill" style="width:${pct}%;background:${color}"></div></div>
        <span class="diag-dim-pct">${pct}%</span>
      </div>`;
  });

  return { profile, avg, strongest, weakest, barsHtml, entries };
}

function showEnd(victory) {
  state.gameOver = true;
  const isLastLevel = state.currentLevel >= LEVELS.length - 1;

  if (victory && !isLastLevel) {
    showLevelTransition();
    return;
  }

  const title = victory ? "\uD83C\uDFC6 Aventure termin\u00e9e !" : "\uD83D\uDC80 Game Over";
  const desc = victory
    ? "Vous avez surmont\u00e9 tous les d\u00e9fis manag\u00e9riaux. Votre profil de manager est r\u00e9v\u00e9l\u00e9 ci-dessous."
    : "Vos d\u00e9cisions manag\u00e9riales vous ont co\u00fbt\u00e9 la sant\u00e9 de l'\u00e9quipe.";

  document.getElementById("end-title").textContent = title;
  document.getElementById("end-desc").textContent = desc;

  let statsHtml = `
    <div class="stat-row"><span>Score final</span><strong>${state.score} pts</strong></div>
    <div class="stat-row"><span>Sc\u00e9narios r\u00e9solus</span><strong>${state.scenariosResolved}</strong></div>
    <div class="stat-row"><span>Cl\u00e9s collect\u00e9es</span><strong>${state.keys}</strong></div>
    <div class="stat-row"><span>Sant\u00e9 restante</span><strong>${state.hp}/${state.maxHp}</strong></div>
  `;

  if (victory && state.totalChoices > 0) {
    const diag = generateDiagnostic();
    statsHtml += `
      <div class="diag-section">
        <h3 class="diag-title">${diag.profile}</h3>
        <p class="diag-avg">Score global : ${diag.avg}%</p>
        ${diag.barsHtml}
        <div class="diag-summary">
          <span>Force : ${diag.strongest[0]} (${diag.strongest[1]}%)</span>
          <span>Axe d\u2019am\u00e9lioration : ${diag.weakest[0]} (${diag.weakest[1]}%)</span>
        </div>
      </div>
    `;
  }

  document.getElementById("end-stats").innerHTML = statsHtml;
  document.getElementById("end-modal").classList.remove("hidden");
}

function showLevelTransition() {
  const nextIdx = state.currentLevel + 1;
  const next = LEVELS[nextIdx];
  const cur = LEVELS[state.currentLevel];

  const modal = document.getElementById("end-modal");
  document.getElementById("end-title").textContent = `\u2714 Niveau ${cur.name} termin\u00e9 !`;
  document.getElementById("end-desc").textContent = `Prochain d\u00e9fi : ${next.label}`;
  document.getElementById("end-stats").innerHTML = `
    <div class="stat-row"><span>Score actuel</span><strong>${state.score} pts</strong></div>
    <div class="stat-row"><span>Sant\u00e9</span><strong>${state.hp}/${state.maxHp}</strong></div>
    <div class="stat-row"><span>Sc\u00e9narios r\u00e9solus</span><strong>${state.scenariosResolved}</strong></div>
  `;
  const btn = document.getElementById("end-restart");
  btn.textContent = "Niveau suivant \u2192";
  btn.onclick = () => {
    modal.classList.add("hidden");
    btn.textContent = "Rejouer";
    btn.onclick = () => location.reload();
    state.currentLevel = nextIdx;
    state.scenariosResolved = 0;
    state.gameOver = false;
    go("game");
  };
  modal.classList.remove("hidden");
}

document.getElementById("end-restart").onclick = () => location.reload();

// ============================================================
// Sprites proc\u00e9duraux
// ============================================================
function makeTileSprite(name, drawFn) {
  const off = document.createElement("canvas");
  off.width = TILE; off.height = TILE;
  const c = off.getContext("2d");
  drawFn(c);
  const dataUrl = off.toDataURL();
  loadSprite(name, dataUrl);
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// Sol ESN
makeTileSprite("floor_esn", c => {
  c.fillStyle = "#1a1a2e";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "rgba(108, 99, 255, 0.06)";
  c.fillRect(2, 2, TILE - 4, TILE - 4);
});

makeTileSprite("floorAlt_esn", c => {
  c.fillStyle = "#1c1c34";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "rgba(0, 217, 255, 0.05)";
  c.fillRect(2, 2, TILE - 4, TILE - 4);
});

// Mur ESN
makeTileSprite("wall_esn", c => {
  c.fillStyle = "#3c3270";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "#5a4ba0";
  c.fillRect(2, 2, TILE - 4, TILE - 4);
  c.fillStyle = "rgba(108, 99, 255, 0.4)";
  c.fillRect(2, 2, TILE - 4, 4);
  c.fillStyle = "rgba(0, 0, 0, 0.3)";
  c.fillRect(2, TILE - 6, TILE - 4, 4);
});

// Sol Conseil
makeTileSprite("floor_conseil", c => {
  c.fillStyle = "#121e16";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "rgba(78, 203, 113, 0.06)";
  c.fillRect(2, 2, TILE - 4, TILE - 4);
});

makeTileSprite("floorAlt_conseil", c => {
  c.fillStyle = "#162418";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "rgba(78, 203, 113, 0.04)";
  c.fillRect(2, 2, TILE - 4, TILE - 4);
});

// Mur Conseil
makeTileSprite("wall_conseil", c => {
  c.fillStyle = "#285030";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "#3a7044";
  c.fillRect(2, 2, TILE - 4, TILE - 4);
  c.fillStyle = "rgba(78, 203, 113, 0.4)";
  c.fillRect(2, 2, TILE - 4, 4);
  c.fillStyle = "rgba(0, 0, 0, 0.3)";
  c.fillRect(2, TILE - 6, TILE - 4, 4);
});

// Joueur : manager
makeTileSprite("player", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#6C63FF";
  roundRect(c, 8, 18, 32, 24, 4);
  c.fill();
  c.fillStyle = "#4a45a8";
  c.fillRect(20, 18, 8, 6);
  c.fillStyle = "#FFD3A5";
  c.beginPath(); c.arc(24, 12, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#3a2a1a";
  c.beginPath(); c.arc(24, 9, 9, Math.PI, 0); c.fill();
  c.fillStyle = "#1a1a2e";
  c.fillRect(20, 12, 2, 2);
  c.fillRect(26, 12, 2, 2);
  c.strokeStyle = "#1a1a2e";
  c.lineWidth = 1.2;
  c.beginPath(); c.arc(24, 14, 3, 0, Math.PI); c.stroke();
});

// Monstre ESN : burn-out
makeTileSprite("monster_esn", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#FF6B6B";
  roundRect(c, 6, 14, 36, 28, 8);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath(); c.arc(16, 22, 5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(32, 22, 5, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#1a1a2e";
  c.beginPath(); c.arc(16, 23, 2.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(32, 23, 2.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#1a1a2e";
  c.lineWidth = 1.5;
  c.beginPath(); c.arc(24, 32, 5, Math.PI, 0); c.stroke();
  c.fillStyle = "#4ecb71";
  c.beginPath(); c.arc(40, 12, 2, 0, Math.PI * 2); c.fill();
});

// Monstre Conseil : deadline
makeTileSprite("monster_conseil", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#FF9F43";
  roundRect(c, 6, 14, 36, 28, 8);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath(); c.arc(16, 22, 5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(32, 22, 5, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#1a1a2e";
  c.beginPath(); c.arc(16, 21, 2.5, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(32, 21, 2.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#1a1a2e";
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(18, 32); c.lineTo(30, 32); c.stroke();
  c.fillStyle = "#FF3B3B";
  c.beginPath(); c.arc(38, 10, 3, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#FF3B3B";
  c.font = "bold 8px sans-serif";
  c.fillText("!", 36, 13);
});

// Boss ESN : client autoritaire
makeTileSprite("boss_esn", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#1a1a2e";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "#2c2c44";
  roundRect(c, 4, 14, 40, 30, 4);
  c.fill();
  c.fillStyle = "#FF3B3B";
  c.beginPath();
  c.moveTo(22, 18); c.lineTo(26, 18); c.lineTo(28, 40); c.lineTo(20, 40);
  c.closePath(); c.fill();
  c.fillStyle = "#D4A373";
  c.beginPath(); c.arc(24, 10, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#999";
  c.beginPath(); c.arc(24, 7, 9, Math.PI, 0); c.fill();
  c.fillStyle = "#1a1a2e";
  c.fillRect(19, 11, 3, 1);
  c.fillRect(26, 11, 3, 1);
  c.strokeStyle = "#1a1a2e";
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(17, 8); c.lineTo(21, 9); c.stroke();
  c.beginPath(); c.moveTo(27, 9); c.lineTo(31, 8); c.stroke();
  c.strokeStyle = "rgba(255, 59, 59, 0.4)";
  c.lineWidth = 1.5;
  c.setLineDash([3, 3]);
  c.strokeRect(2, 2, TILE - 4, TILE - 4);
  c.setLineDash([]);
});

// Boss Conseil : associé exigeant
makeTileSprite("boss_conseil", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#1a1a2e";
  c.fillRect(0, 0, TILE, TILE);
  c.fillStyle = "#1a3a1a";
  roundRect(c, 4, 14, 40, 30, 4);
  c.fill();
  c.fillStyle = "#4ECB71";
  c.beginPath();
  c.moveTo(22, 18); c.lineTo(26, 18); c.lineTo(28, 40); c.lineTo(20, 40);
  c.closePath(); c.fill();
  c.fillStyle = "#D4A373";
  c.beginPath(); c.arc(24, 10, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#666";
  c.beginPath(); c.arc(24, 7, 9, Math.PI, 0); c.fill();
  c.fillStyle = "#1a1a2e";
  c.fillRect(19, 11, 3, 1);
  c.fillRect(26, 11, 3, 1);
  c.strokeStyle = "#1a1a2e";
  c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(17, 8); c.lineTo(21, 9); c.stroke();
  c.beginPath(); c.moveTo(27, 9); c.lineTo(31, 8); c.stroke();
  c.strokeStyle = "rgba(78, 203, 113, 0.4)";
  c.lineWidth = 1.5;
  c.setLineDash([3, 3]);
  c.strokeRect(2, 2, TILE - 4, TILE - 4);
  c.setLineDash([]);
});

// Cl\u00e9
makeTileSprite("key", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.save();
  c.translate(TILE / 2, TILE / 2);
  c.rotate(-Math.PI / 4);
  c.fillStyle = "#FFD93D";
  roundRect(c, -3, -14, 6, 28, 2);
  c.fill();
  c.beginPath(); c.arc(0, -10, 8, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#1a1a2e";
  c.beginPath(); c.arc(0, -10, 4, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#FFD93D";
  c.fillRect(3, 6, 4, 4);
  c.fillRect(3, 11, 4, 3);
  c.restore();
  c.strokeStyle = "rgba(255, 217, 61, 0.5)";
  c.lineWidth = 1;
  c.beginPath(); c.arc(TILE / 2, TILE / 2, 20, 0, Math.PI * 2); c.stroke();
});

// Coffre
makeTileSprite("chest", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#8B4513";
  roundRect(c, 8, 22, 32, 20, 3);
  c.fill();
  c.fillStyle = "#A0522D";
  roundRect(c, 8, 12, 32, 14, 4);
  c.fill();
  c.fillStyle = "#FFD93D";
  c.fillRect(22, 20, 4, 6);
  c.fillRect(20, 18, 8, 3);
  c.fillStyle = "#5a2d0c";
  c.fillRect(10, 12, 2, 30);
  c.fillRect(36, 12, 2, 30);
  c.fillStyle = "rgba(255, 217, 61, 0.3)";
  c.fillRect(10, 14, 28, 2);
});

// Porte
makeTileSprite("door", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#262640";
  roundRect(c, 8, 4, 32, 40, 3);
  c.fill();
  c.fillStyle = "#4ECB71";
  c.fillRect(12, 8, 24, 32);
  c.fillStyle = "#3a9a5a";
  c.fillRect(12, 8, 4, 32);
  c.fillStyle = "rgba(255, 255, 255, 0.3)";
  c.fillRect(33, 8, 3, 32);
  c.fillStyle = "#FFD93D";
  c.beginPath(); c.arc(30, 24, 2, 0, Math.PI * 2); c.fill();
});

makeTileSprite("doorLocked", c => {
  c.clearRect(0, 0, TILE, TILE);
  c.fillStyle = "#1a1a2e";
  roundRect(c, 8, 4, 32, 40, 3);
  c.fill();
  c.fillStyle = "#4a4a6a";
  c.fillRect(12, 8, 24, 32);
  c.fillStyle = "#888";
  c.fillRect(20, 18, 8, 10);
  c.strokeStyle = "#888";
  c.lineWidth = 2;
  c.beginPath(); c.arc(24, 18, 4, Math.PI, 0); c.stroke();
});

// ============================================================
// Construction du niveau (g\u00e9n\u00e9rique)
// ============================================================
let player, doorRef = null;
const enemies = [];

function buildLevel() {
  const lvl = LEVELS[state.currentLevel];
  if (!lvl) return;

  const map = lvl.map;
  const rows = map.length;
  const cols = map[0].length;
  let startPos = null;

  enemies.length = 0;
  doorRef = null;

  const prefix = state.currentLevel === 0 ? "esn" : "conseil";
  const floorSprite = `floor_${prefix}`;
  const floorAltSprite = `floorAlt_${prefix}`;
  const wallSprite = `wall_${prefix}`;
  const monsterSprite = `monster_${prefix}`;
  const bossSprite = `boss_${prefix}`;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const ch = map[y][x];
      const px = x * TILE;
      const py = y * TILE;
      const altBg = (x + y) % 2 === 0;

      if (ch === "#") {
        add([sprite(wallSprite), pos(px, py), area(), "wall"]);
      } else {
        add([sprite(altBg ? floorSprite : floorAltSprite), pos(px, py)]);
      }

      if (ch === "P") startPos = { x: px, y: py };
      if (ch === "K") {
        add([sprite("key"), pos(px, py), area(), scale(1), "key", { bob: 0 }]);
      }
      if (ch === "C") {
        add([sprite("chest"), pos(px, py), area(), "chest"]);
      }
      if (ch === "M") {
        const e = add([
          sprite(monsterSprite), pos(px, py), area(),
          { startX: px, dir: 1, speed: 80, range: TILE * 2 }
        ]);
        enemies.push(e);
      }
      if (ch === "B") {
        add([sprite(bossSprite), pos(px, py), area(), "boss"]);
      }
      if (ch === "D") {
        doorRef = add([sprite("doorLocked"), pos(px, py), area(), "door", { locked: true }]);
      }
    }
  }

  player = add([
    sprite("player"),
    pos(startPos.x, startPos.y),
    area(),
    "player"
  ]);
}

// ============================================================
// Sc\u00e8ne principale
// ============================================================
scene("game", () => {
  buildLevel();
  updateHUD();

  player.onUpdate(() => {
    camPos(player.pos.x + TILE / 2, player.pos.y + TILE / 2);
  });

  const move = (dx, dy) => {
    if (state.gameOver) return;
    player.move(dx, dy);
  };
  onKeyDown("left", () => move(-SPEED, 0));
  onKeyDown("right", () => move(SPEED, 0));
  onKeyDown("up", () => move(0, -SPEED));
  onKeyDown("down", () => move(0, SPEED));
  onKeyDown("a", () => move(-SPEED, 0));
  onKeyDown("d", () => move(SPEED, 0));
  onKeyDown("w", () => move(0, -SPEED));
  onKeyDown("s", () => move(0, SPEED));

  player.onUpdate(() => {
    const lvl = LEVELS[state.currentLevel];
    const map = lvl.map;
    const minX = TILE, maxX = (map[0].length - 2) * TILE;
    const minY = TILE, maxY = (map.length - 2) * TILE;
    if (player.pos.x < minX) player.pos.x = minX;
    if (player.pos.x > maxX) player.pos.x = maxX;
    if (player.pos.y < minY) player.pos.y = minY;
    if (player.pos.y > maxY) player.pos.y = maxY;
  });

  onUpdate(() => {
    enemies.forEach(e => {
      e.pos.x += e.dir * e.speed * dt();
      if (Math.abs(e.pos.x - e.startX) > e.range) e.dir *= -1;
    });

    get("key").forEach(k => {
      k.bob += dt() * 3;
      k.pos.y = (k.pos.y | 0) + Math.sin(k.bob) * 0.4;
    });
  });

  // Cl\u00e9
  player.onCollide("key", (k) => {
    destroy(k);
    state.keys++;
    state.score += 50;
    updateHUD();
    if (doorRef) {
      doorRef.use(sprite("door"));
      doorRef.locked = false;
    }
  });

  // Coffre
  player.onCollide("chest", (chestObj) => {
    const lvl = LEVELS[state.currentLevel];
    if (state.scenariosResolved >= lvl.scenarios.length) return;
    if (state.gameOver) return;
    const s = lvl.scenarios[state.scenariosResolved];
    showScenario(s, (choice) => {
      state.score += choice.score * 20;
      state.scenariosResolved++;
      trackChoice(choice);
      if (choice.score <= 0) state.hp--;
      destroy(chestObj);
      updateHUD();
      if (state.hp <= 0) showEnd(false);
    });
  });

  // Porte
  player.onCollide("door", (d) => {
    if (d.locked) return;
    const lvl = LEVELS[state.currentLevel];
    if (state.scenariosResolved < lvl.scenarios.length) {
      alert("R\u00e9sous d'abord tous les sc\u00e9narios manag\u00e9riaux (coffres) avant de quitter le niveau.");
      return;
    }
    if (state.keys > 0) {
      state.keys--;
      state.score += 200;
      updateHUD();
      showEnd(true);
    }
  });

  // Monstre -> -1 HP
  player.onCollide("monster", () => {
    if (state.invincible > 0) return;
    state.hp--;
    state.invincible = 1.2;
    updateHUD();
    const dx = player.pos.x - 100;
    const dy = player.pos.y - 100;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    player.pos.x += (dx / d) * 40;
    player.pos.y += (dy / d) * 40;
    if (state.hp <= 0) showEnd(false);
  });

  // Boss -> -2 HP
  player.onCollide("boss", () => {
    if (state.invincible > 0) return;
    state.hp = Math.max(0, state.hp - 2);
    state.invincible = 1.5;
    updateHUD();
    const dx = player.pos.x - 200;
    const dy = player.pos.y - 200;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    player.pos.x += (dx / d) * 60;
    player.pos.y += (dy / d) * 60;
    if (state.hp <= 0) showEnd(false);
  });

  // Invincibilit\u00e9 temporaire
  onUpdate(() => {
    if (state.invincible > 0) {
      state.invincible -= dt();
      player.opacity = Math.floor(state.invincible * 10) % 2 === 0 ? 0.4 : 1;
    } else {
      player.opacity = 1;
    }
  });

  onKeyPress("r", () => location.reload());
});

// ============================================================
// Sc\u00e8ne d'introduction
// ============================================================
scene("intro", () => {
  add([
    text("ExoManager\nAventure Manag\u00e9riale", { size: 32 }),
    pos(center().x, center().y - 60),
    anchor("center"),
    color(108, 99, 255),
  ]);
  add([
    text("Niveau 1 : ESN \u2014 Niveau 2 : Conseil\n\nAppuyez sur Entr\u00e9e ou Espace pour commencer", { size: 16 }),
    pos(center().x, center().y + 40),
    anchor("center"),
    color(200, 200, 220),
  ]);

  onKeyPress("enter", () => go("game"));
  onKeyPress("space", () => go("game"));
});

go("intro");
