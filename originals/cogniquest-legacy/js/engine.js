const Engine = {
  SCENARIO_COUNT: 3,
  TIMER_SECONDS: 45,

  state: null,

  init() {
    this.reset();
  },

  _tutorialSeenGlobally: false,

  reset() {
    this.stopTimer();
    const scores = {};
    const maxScores = {};
    GAME_DATA.dimensions.forEach(d => { scores[d.id] = 0; maxScores[d.id] = 0; });
    this.state = {
      currentScreen: "title",
      currentZoneId: "hub",
      currentRoomId: "hub_center",
      playerX: 320,
      playerY: 240,
      scores,
      maxScores,
      answers: [],
      inventory: [],
      medallions: [],
      zonesCompleted: [],
      currentChallengeIndex: 0,
      currentChallenges: [],
      currentBossId: null,
      timerRemaining: 0,
      timerActive: false,
      timedOutScenarios: 0,
      fastAnswers: 0,
      timerInterval: null,
      npcsSpokenTo: new Set(),
      roomsVisited: new Set(["hub_center"]),
      roomsCompleted: new Set(),
      doorsUnlocked: new Set(),
      totalScenarios: 0,
      tutorialSeen: false,
      showTutorial: !this._tutorialSeenGlobally
    };
  },

  movePlayer(direction) {
    const room = this._getCurrentRoom();
    if (!room || !room.exits[direction]) return null;

    const nextRoomId = room.exits[direction];

    if (direction === "portal") {
      const targetRoom = this._findRoomById(nextRoomId);
      if (targetRoom) {
        const zone = this._findZoneByRoomId(nextRoomId);
        if (zone) {
          if (zone.id === "temple_consulting" && !this.canEnterFinalTemple()) {
            return { blocked: true, message: "Il vous faut les 7 médaillons pour entrer dans le Temple du Consulting." };
          }
          if (zone.requiredKey && !this.state.inventory.includes(zone.requiredKey)) {
            return { blocked: true, message: `Vous avez besoin de la ${zone.requiredKey.replace(/_/g, ' ')} pour entrer.` };
          }
        }
        this.state.currentZoneId = zone.id;
        this.state.currentRoomId = nextRoomId;
        this.state.roomsVisited.add(nextRoomId);
        this.state.playerX = targetRoom.x;
        this.state.playerY = targetRoom.y;
        return { moved: true, room: targetRoom, zone };
      }
      return null;
    }

    const nextRoom = this._findRoomById(nextRoomId);
    if (!nextRoom) return null;

    const zone = this._findZoneByRoomId(nextRoomId);
    if (!zone) return null;

    if (this.state.currentZoneId !== zone.id) {
      if (zone.id === "temple_consulting" && !this.canEnterFinalTemple()) {
        return { blocked: true, message: "Il vous faut les 7 médaillons pour entrer dans le Temple du Consulting." };
      }
      if (zone.requiredKey && !this.state.inventory.includes(zone.requiredKey)) {
        return { blocked: true, message: `Porte verrouillée. Il vous faut : ${zone.requiredKey.replace(/_/g, ' ')}` };
      }
      this.state.currentZoneId = zone.id;
    }

    this.state.currentRoomId = nextRoomId;
    this.state.roomsVisited.add(nextRoomId);
    this.state.playerX = nextRoom.x;
    this.state.playerY = nextRoom.y;
    return { moved: true, room: nextRoom, zone };
  },

  interactNPC(npcId) {
    const npc = GAME_DATA.npcs[npcId];
    if (!npc) return null;

    this.state.npcsSpokenTo.add(npcId);

    if (npcId.startsWith("gardien_")) {
      const room = this._getCurrentRoom();
      if (room && room.items && room.items.length > 0) {
        const item = room.items[0];
        if (item.startsWith("cle_") && !this.state.inventory.includes(item)) {
          this.state.inventory.push(item);
          this.state.doorsUnlocked.add(item);
          return { npc, type: "key_received", item };
        }
      }
      return { npc, type: "greeting" };
    }

    if (npcId.startsWith("boss_")) {
      return { npc, type: "boss", bossId: npcId };
    }

    return { npc, type: "dialogue" };
  },

  startRoomChallenges() {
    const room = this._getCurrentRoom();
    if (!room || !room.challenges || room.challenges.length === 0) return false;

    this.state.currentChallenges = this._generateChallenges(room.challenges);
    this.state.currentChallengeIndex = 0;
    this.state.totalScenarios = this.state.currentChallenges.length;
    this._calculateMaxScores(this.state.currentChallenges.length);
    return true;
  },

  startBossChallenge(bossId) {
    const bossData = GAME_DATA.bossChallenges[bossId];
    if (!bossData) return null;

    const room = this._getCurrentRoom();
    const isFinal = room && room.finalBoss;

    this.state.currentBossId = bossId;
    this.state.currentChallenges = [{
      id: `boss_${bossId}`,
      title: bossData.title,
      context: bossData.desc,
      dimension: bossData.dimension,
      challengeKey: "boss",
      visual: "boss",
      choices: bossData.choices,
      isBoss: true,
      finalBoss: isFinal || false
    }];
    this.state.currentChallengeIndex = 0;
    this.state.totalScenarios = 1;
    this._calculateMaxScores(1);
    return this.state.currentChallenges[0];
  },

  _generateChallenges(challengeKeys) {
    const challenges = [];
    const shuffledKeys = this._shuffle([...challengeKeys]);

    const count = Math.min(this.SCENARIO_COUNT, shuffledKeys.length);
    const selectedKeys = shuffledKeys.slice(0, count);

    while (selectedKeys.length < this.SCENARIO_COUNT) {
      selectedKeys.push(challengeKeys[Math.floor(Math.random() * challengeKeys.length)]);
    }

    const finalKeys = this._shuffle(selectedKeys).slice(0, this.SCENARIO_COUNT);
    const dimensionDist = this._shuffle([...GAME_DATA.dimensions]);

    finalKeys.forEach((key, idx) => {
      const templates = GAME_DATA.scenarioTemplates[key];
      if (!templates || templates.length === 0) return;

      const template = templates[Math.floor(Math.random() * templates.length)];
      const forcedDim = idx < dimensionDist.length ? dimensionDist[idx].id : dimensionDist[idx % dimensionDist.length].id;
      const dimension = template.dimension || forcedDim;

      const choices = this._generateChoices(dimension);

      challenges.push({
        id: `gen_${idx}`,
        title: template.title,
        context: template.desc,
        dimension,
        challengeKey: key,
        visual: template.visual || "default",
        choices
      });
    });

    return challenges;
  },

  _generateChoices(dimension) {
    const allStyles = GAME_DATA.choiceStyles;
    const dimNames = Object.keys(allStyles);
    const primaryStyle = allStyles[dimension];
    const choices = [];
    const usedPrefixes = new Set();

    choices.push(this._buildChoice(primaryStyle, dimension, 3, usedPrefixes));

    const otherDims = this._shuffle(dimNames.filter(d => d !== dimension));

    const highStyle = allStyles[otherDims[0]];
    choices.push(this._buildChoice(highStyle, otherDims[0], 2, usedPrefixes));

    const medStyle = allStyles[otherDims[1]];
    choices.push(this._buildChoice(medStyle, otherDims[1], 1, usedPrefixes));

    const weakDims = otherDims.slice(2);
    const weakDim = weakDims[Math.floor(Math.random() * weakDims.length)];
    const weakStyle = allStyles[weakDim];
    choices.push(this._buildChoice(weakStyle, weakDim, 0, usedPrefixes));

    return this._shuffle(choices);
  },

  _buildChoice(styleSet, primaryDim, primaryScore, usedPrefixes) {
    const available = styleSet.filter(s => !usedPrefixes.has(s.prefix));
    const chosenStyle = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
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

    return { text, scores };
  },

  getCurrentChallenge() {
    if (this.state.currentChallengeIndex < this.state.currentChallenges.length) {
      return this.state.currentChallenges[this.state.currentChallengeIndex];
    }
    return null;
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
    if (this.state && this.state.timerInterval) {
      clearInterval(this.state.timerInterval);
      this.state.timerInterval = null;
    }
    if (this.state) this.state.timerActive = false;
  },

  getTimerInfo() {
    return {
      remaining: this.state.timerRemaining,
      total: this.TIMER_SECONDS,
      progress: this.state.timerRemaining / this.TIMER_SECONDS,
      isUrgent: this.state.timerRemaining <= 10,
      isCritical: this.state.timerRemaining <= 5
    };
  },

  submitAnswer(choiceIndex, timedOut = false) {
    const challenge = this.getCurrentChallenge();
    if (!challenge) return null;

    this.stopTimer();

    const choice = timedOut
      ? { text: "(Temps écoulé)", scores: Object.fromEntries(GAME_DATA.dimensions.map(d => [d.id, 0])) }
      : challenge.choices[choiceIndex];

    const timeTaken = this.TIMER_SECONDS - this.state.timerRemaining;
    if (!timedOut && timeTaken <= 10) this.state.fastAnswers++;

    const answer = {
      challengeId: challenge.id,
      challengeTitle: challenge.title,
      dimension: challenge.dimension,
      choiceIndex: timedOut ? -1 : choiceIndex,
      choiceText: choice.text,
      scores: { ...choice.scores },
      timedOut,
      timeTaken,
      isBoss: challenge.isBoss || false
    };

    this.state.answers.push(answer);
    Object.keys(choice.scores).forEach(dim => {
      this.state.scores[dim] = (this.state.scores[dim] || 0) + (choice.scores[dim] || 0);
    });

    this.state.currentChallengeIndex++;

    const totalScore = Object.values(choice.scores).reduce((a, b) => a + b, 0);
    let reactionType;
    if (timedOut) reactionType = "poor";
    else if (totalScore >= 5) reactionType = "positive";
    else if (totalScore >= 3) reactionType = "good";
    else if (totalScore >= 2) reactionType = "neutral";
    else if (totalScore >= 1) reactionType = "weak";
    else reactionType = "poor";

  const isLast = this.state.currentChallengeIndex >= this.state.totalScenarios;

  if (isLast && !challenge.isBoss) {
    this.state.roomsCompleted.add(this.state.currentRoomId);
  }

  if (isLast && challenge.isBoss) {
      const bossZone = this._findZoneByRoomId(this.state.currentRoomId);
      if (bossZone) {
        const medallionId = `medaillon_${bossZone.id.replace("temple_", "")}`;
        if (!this.state.medallions.includes(medallionId)) {
          this.state.medallions.push(medallionId);
        }
        if (!this.state.zonesCompleted.includes(bossZone.id)) {
          this.state.zonesCompleted.push(bossZone.id);
        }
      }
    }

    return {
      dimension: challenge.dimension,
      scoresGained: choice.scores,
      totalScore,
      reactionType,
      timedOut,
      isLast,
      isBoss: challenge.isBoss || false
    };
  },

  canEnterFinalTemple() {
    return this.state.medallions.length >= 7;
  },

  getProgress() {
    return this.state.currentChallengeIndex / Math.max(1, this.state.totalScenarios);
  },

  generateDiagnosis() {
    const percentages = {};
    Object.keys(this.state.scores).forEach(dim => {
      const max = this.state.maxScores[dim] || 1;
      percentages[dim] = Math.round((this.state.scores[dim] / max) * 100);
    });

    const profileDiagnoses = {};
    Object.keys(percentages).forEach(dim => {
      const pct = percentages[dim];
      let level;
      if (pct >= 70) level = "high";
      else if (pct >= 40) level = "medium";
      else level = "low";

      const profile = GAME_DATA.profiles[dim];
      if (profile && profile[level]) {
        profileDiagnoses[dim] = { percentage: pct, level, ...profile[level] };
      } else {
        profileDiagnoses[dim] = { percentage: pct, level, title: "Inconnu", description: "Données insuffisantes.", actions: [] };
      }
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
      exceptionnel: "Légende Cognitive",
      prometteur: "Héros en Devenir",
      en_developpement: "Apprenti Explorateur",
      en_urgence: "Éveil Nécessaire"
    };

    const overallDescriptions = {
      exceptionnel: "Vous avez conquis le monde cognitif. Votre profil combine maîtrise logique, intelligence émotionnelle et expertise consulting avec une rare élégance.",
      prometteur: "Des fondations solides sont en place. Les temples conquis montrent votre potentiel — les restants révèlent vos axes de progression.",
      en_developpement: "Votre quête est encore fraîche. Plusieurs dimensions nécessitent un renforcement ciblé. Le chemin est long mais clair.",
      en_urgence: "Les défis du monde cognitif vous ont mis à l'épreuve. Un accompagnement immédiat et un plan intensif sont recommandés."
    };

    const priorityActions = [];
    Object.entries(profileDiagnoses)
      .sort((a, b) => a[1].percentage - b[1].percentage)
      .forEach(([dim, diagnosis]) => {
        if (diagnosis.level !== "high") {
          diagnosis.actions.slice(0, 2).forEach(action => {
            const dimData = GAME_DATA.dimensions.find(d => d.id === dim);
            priorityActions.push({
              dimension: dim,
              dimensionName: dimData ? dimData.name : dim,
              dimensionIcon: dimData ? dimData.icon : "?",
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
      scores: this.state.scores,
      medallions: this.state.medallions,
      zonesCompleted: this.state.zonesCompleted,
      timedOutCount: this.state.timedOutScenarios,
      fastAnswerCount: this.state.fastAnswers,
      avgTimeTaken: this.state.answers.length > 0
        ? Math.round(this.state.answers.reduce((sum, a) => sum + a.timeTaken, 0) / this.state.answers.length)
        : 0
    };
  },

  _calculateMaxScores(count) {
    GAME_DATA.dimensions.forEach(dim => {
      this.state.maxScores[dim.id] = (this.state.maxScores[dim.id] || 0) + count * 3;
    });
  },

  _getCurrentRoom() {
    return this._findRoomById(this.state.currentRoomId);
  },

  _findRoomById(roomId) {
    for (const zone of GAME_DATA.zones) {
      const room = zone.rooms.find(r => r.id === roomId);
      if (room) return room;
    }
    return null;
  },

  _findZoneByRoomId(roomId) {
    for (const zone of GAME_DATA.zones) {
      if (zone.rooms.find(r => r.id === roomId)) return zone;
    }
    return null;
  },

  getMedallionInfo() {
    return [
      { id: "medaillon_logique", icon: "🔮", name: "Logique", zoneId: "temple_logique" },
      { id: "medaillon_emotion", icon: "❤️", name: "Émotion", zoneId: "temple_emotion" },
      { id: "medaillon_metacognition", icon: "🎭", name: "Métacog.", zoneId: "temple_metacognition" },
      { id: "medaillon_creativite", icon: "💡", name: "Créativité", zoneId: "temple_creativite" },
      { id: "medaillon_resolution", icon: "🧩", name: "Résolution", zoneId: "temple_resolution" },
      { id: "medaillon_attention", icon: "👁️", name: "Attention", zoneId: "temple_attention" },
      { id: "medaillon_ultime", icon: "👑", name: "Suprême", zoneId: "temple_consulting" }
    ];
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
