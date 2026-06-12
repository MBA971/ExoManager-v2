const Engine = {
SCENARIO_COUNT: 10,
TIMER_SECONDS: 60,

state: {
currentScreen: "welcome",
selectedEpreuve: null,
currentScenarioIndex: 0,
scores: { logique: 0, emotionnelle: 0, metacognition: 0, creativite: 0, resolution: 0, attention: 0, adaptabilite: 0 },
maxScores: { logique: 0, emotionnelle: 0, metacognition: 0, creativite: 0, resolution: 0, attention: 0, adaptabilite: 0 },
answers: [],
totalScenarios: 0,
generatedScenarios: [],
timerRemaining: 0,
timerActive: false,
timedOutScenarios: 0,
fastAnswers: 0,
timerInterval: null
},

init() {
this.reset();
},

reset() {
this.stopTimer();
this.state = {
currentScreen: "welcome",
selectedEpreuve: null,
currentScenarioIndex: 0,
scores: { logique: 0, emotionnelle: 0, metacognition: 0, creativite: 0, resolution: 0, attention: 0, adaptabilite: 0 },
maxScores: { logique: 0, emotionnelle: 0, metacognition: 0, creativite: 0, resolution: 0, attention: 0, adaptabilite: 0 },
answers: [],
totalScenarios: 0,
generatedScenarios: [],
timerRemaining: 0,
timerActive: false,
timedOutScenarios: 0,
fastAnswers: 0,
timerInterval: null
};
},

selectEpreuve(epreuveId) {
this.state.selectedEpreuve = epreuveId;
this.state.generatedScenarios = this._generateScenarios(epreuveId);
this.state.totalScenarios = this.state.generatedScenarios.length;
this._calculateMaxScores();
return this.state.generatedScenarios;
},

_generateScenarios(epreuveId) {
const epreuve = GAME_DATA.epreuves.find(e => e.id === epreuveId);
const challenges = [...epreuve.challenges];
const shuffledChallenges = this._shuffle(challenges);

const count = Math.min(this.SCENARIO_COUNT, shuffledChallenges.length);
const selectedChallenges = shuffledChallenges.slice(0, count);

while (selectedChallenges.length < this.SCENARIO_COUNT) {
const extraIdx = Math.floor(Math.random() * challenges.length);
selectedChallenges.push(challenges[extraIdx]);
}

const finalChallenges = this._shuffle(selectedChallenges).slice(0, this.SCENARIO_COUNT);

const dimensionDistribution = this._shuffle([...GAME_DATA.dimensions]);
const scenarios = finalChallenges.map((challengeKey, idx) => {
const templates = GAME_DATA.scenarioTemplates[challengeKey];
if (!templates || templates.length === 0) return null;

const template = templates[Math.floor(Math.random() * templates.length)];

const forcedDimension = idx < dimensionDistribution.length
? dimensionDistribution[idx].id
: dimensionDistribution[idx % dimensionDistribution.length].id;

const chosenDimension = template.dimension || forcedDimension;

const choices = this._generateChoices(chosenDimension);

return {
id: `gen_${idx}`,
title: template.title,
context: template.desc,
dimension: chosenDimension,
challengeKey: challengeKey,
visual: template.visual || "default",
choices: choices
};
}).filter(Boolean);

return scenarios;
},

_generateChoices(dimension) {
const allStyles = GAME_DATA.choiceStyles;
const dimNames = Object.keys(allStyles);
const primaryStyle = allStyles[dimension];

const choices = [];
const usedPrefixes = new Set();

const primaryChoice = this._buildChoice(primaryStyle, dimension, 3, usedPrefixes);
choices.push(primaryChoice);

const otherDims = dimNames.filter(d => d !== dimension);
const shuffledOther = this._shuffle(otherDims);

const highScoreDim = shuffledOther[0];
const highStyle = allStyles[highScoreDim];
choices.push(this._buildChoice(highStyle, highScoreDim, 2, usedPrefixes));

const medScoreDim = shuffledOther[1];
const medStyle = allStyles[medScoreDim];
choices.push(this._buildChoice(medStyle, medScoreDim, 1, usedPrefixes));

const weakDims = shuffledOther.slice(2);
const weakDim = weakDims[Math.floor(Math.random() * weakDims.length)];
const weakStyle = allStyles[weakDim];
choices.push(this._buildChoice(weakStyle, weakDim, 0, usedPrefixes));

return this._shuffle(choices);
},

_buildChoice(styleSet, primaryDim, primaryScore, usedPrefixes) {
const availablePrefixes = styleSet.filter(s => !usedPrefixes.has(s.prefix));
const chosenStyle = availablePrefixes.length > 0
? availablePrefixes[Math.floor(Math.random() * availablePrefixes.length)]
: styleSet[Math.floor(Math.random() * styleSet.length)];

usedPrefixes.add(chosenStyle.prefix);

const pattern = chosenStyle.patterns[Math.floor(Math.random() * chosenStyle.patterns.length)];
const text = `${chosenStyle.prefix} : ${pattern.charAt(0).toLowerCase() + pattern.slice(1)}`;

const scores = {};
GAME_DATA.dimensions.forEach(dim => { scores[dim.id] = 0; });
scores[primaryDim] = primaryScore;

if (primaryScore >= 2) {
const others = GAME_DATA.dimensions.filter(d => d.id !== primaryDim);
const bonus1 = others[Math.floor(Math.random() * others.length)];
scores[bonus1.id] = Math.min(2, Math.floor(Math.random() * 2) + 1);
}
if (primaryScore >= 3) {
const remaining = GAME_DATA.dimensions.filter(d => d.id !== primaryDim && scores[d.id] === 0);
if (remaining.length > 0) {
const bonus2 = remaining[Math.floor(Math.random() * remaining.length)];
scores[bonus2.id] = 1;
}
}

if (primaryScore === 0) {
const dims = GAME_DATA.dimensions.filter(d => d.id !== primaryDim);
const unlucky = dims[Math.floor(Math.random() * dims.length)];
scores[unlucky.id] = Math.random() < 0.3 ? 1 : 0;
}

return { text, scores };
},

startTimer() {
this.stopTimer();
this.state.timerRemaining = this.TIMER_SECONDS;
this.state.timerActive = true;

this.state.timerInterval = setInterval(() => {
this.state.timerRemaining--;
if (this.state.timerRemaining <= 0) {
this.state.timerRemaining = 0;
this.state.timerActive = false;
this.state.timedOutScenarios++;
clearInterval(this.state.timerInterval);
this.state.timerInterval = null;
Game.onTimerExpired();
}
}, 1000);
},

stopTimer() {
if (this.state.timerInterval) {
clearInterval(this.state.timerInterval);
this.state.timerInterval = null;
}
this.state.timerActive = false;
},

getTimerInfo() {
return {
remaining: this.state.timerRemaining,
total: this.TIMER_SECONDS,
progress: this.state.timerRemaining / this.TIMER_SECONDS,
isUrgent: this.state.timerRemaining <= 15,
isCritical: this.state.timerRemaining <= 5
};
},

_calculateMaxScores() {
Object.keys(this.state.maxScores).forEach(dim => {
this.state.maxScores[dim] = this.state.totalScenarios * 3;
});
},

getCurrentScenario() {
if (this.state.currentScenarioIndex < this.state.generatedScenarios.length) {
return this.state.generatedScenarios[this.state.currentScenarioIndex];
}
return null;
},

submitAnswer(choiceIndex, timedOut = false) {
const scenario = this.getCurrentScenario();
if (!scenario) return null;

this.stopTimer();

const choice = timedOut
? { text: "(Temps écoulé)", scores: { logique: 0, emotionnelle: 0, metacognition: 0, creativite: 0, resolution: 0, attention: 0, adaptabilite: 0 } }
: scenario.choices[choiceIndex];

const timeTaken = this.TIMER_SECONDS - this.state.timerRemaining;
if (!timedOut && timeTaken <= 15) {
this.state.fastAnswers++;
}

const answer = {
scenarioId: scenario.id,
scenarioTitle: scenario.title,
dimension: scenario.dimension,
choiceIndex: timedOut ? -1 : choiceIndex,
choiceText: choice.text,
scores: { ...choice.scores },
timedOut,
timeTaken
};

this.state.answers.push(answer);
Object.keys(choice.scores).forEach(dim => {
this.state.scores[dim] += choice.scores[dim];
});
this.state.currentScenarioIndex++;

const totalScore = Object.values(choice.scores).reduce((a, b) => a + b, 0);
let reactionType;
if (timedOut) reactionType = "poor";
else if (totalScore >= 5) reactionType = "positive";
else if (totalScore >= 3) reactionType = "good";
else if (totalScore >= 2) reactionType = "neutral";
else if (totalScore >= 1) reactionType = "weak";
else reactionType = "poor";

return {
dimension: scenario.dimension,
scoresGained: choice.scores,
totalScore,
reactionType,
timedOut,
isLast: this.state.currentScenarioIndex >= this.state.totalScenarios
};
},

getProgress() {
return this.state.currentScenarioIndex / this.state.totalScenarios;
},

generateDiagnosis() {
const percentages = {};
Object.keys(this.state.scores).forEach(dim => {
const max = this.state.maxScores[dim];
percentages[dim] = max > 0 ? Math.round((this.state.scores[dim] / max) * 100) : 0;
});

const profileDiagnoses = {};
Object.keys(percentages).forEach(dim => {
const pct = percentages[dim];
let level;
if (pct >= 70) level = "high";
else if (pct >= 40) level = "medium";
else level = "low";

profileDiagnoses[dim] = {
percentage: pct,
level,
...GAME_DATA.profiles[dim][level]
};
});

const sortedDimensions = Object.entries(percentages).sort((a, b) => b[1] - a[1]);
const strongest = sortedDimensions[0];
const weakest = sortedDimensions[sortedDimensions.length - 1];

const avgScore = Math.round(Object.values(percentages).reduce((a, b) => a + b, 0) / Object.values(percentages).length);

let overallType;
if (avgScore >= 70) overallType = "exceptionnel";
else if (avgScore >= 50) overallType = "prometteur";
else if (avgScore >= 30) overallType = "en_developpement";
else overallType = "en_urgence";

const overallTitles = {
exceptionnel: "Esprit Exceptionnel",
prometteur: "Esprit Prometteur",
en_developpement: "Esprit en Développement",
en_urgence: "Esprit en Urgence"
};

const overallDescriptions = {
exceptionnel: "Vos capacités cognitives sont remarquablement équilibrées. Vous combinez logique, créativité et intelligence émotionnelle avec aisance.",
prometteur: "De solides fondations cognitives sont en place, avec des zones de progression significatives. Votre potentiel est clair.",
en_developpement: "Plusieurs dimensions cognitives nécessitent un renforcement ciblé. Un programme structuré libérera votre potentiel.",
en_urgence: "Des lacunes cognitives importantes ont été identifiées. Un accompagnement immédiat et un plan intensif sont recommandés."
};

const priorityActions = [];
Object.entries(profileDiagnoses)
.sort((a, b) => a[1].percentage - b[1].percentage)
.forEach(([dim, diagnosis]) => {
if (diagnosis.level !== "high") {
diagnosis.actions.slice(0, 2).forEach(action => {
priorityActions.push({
dimension: dim,
dimensionName: GAME_DATA.dimensions.find(d => d.id === dim).name,
dimensionIcon: GAME_DATA.dimensions.find(d => d.id === dim).icon,
priority: diagnosis.level === "low" ? "haute" : "moyenne",
action
});
});
}
});

return {
overallType,
overallTitle: overallTitles[overallType],
overallDescription: overallDescriptions[overallType],
overallScore: avgScore,
percentages,
profileDiagnoses,
strongest: { dimension: strongest[0], percentage: strongest[1] },
weakest: { dimension: weakest[0], percentage: weakest[1] },
priorityActions,
answers: this.state.answers,
epreuveName: GAME_DATA.epreuves.find(e => e.id === this.state.selectedEpreuve).name,
epreuveIcon: GAME_DATA.epreuves.find(e => e.id === this.state.selectedEpreuve).icon,
scores: this.state.scores,
timedOutCount: this.state.timedOutScenarios,
fastAnswerCount: this.state.fastAnswers,
avgTimeTaken: this.state.answers.length > 0
? Math.round(this.state.answers.reduce((sum, a) => sum + a.timeTaken, 0) / this.state.answers.length)
: 0
};
},

_shuffle(arr) {
const a = [...arr];
for (let i = a.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[a[i], a[j]] = [a[j], a[i]];
}
return a;
}
};
