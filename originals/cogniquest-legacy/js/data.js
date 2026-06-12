const GAME_DATA = {
  dimensions: [
    { id: "logique", name: "Logique", icon: "🔮", color: "#A855F7" },
    { id: "emotionnelle", name: "Intelligence Émotionnelle", icon: "❤️", color: "#F43F5E" },
    { id: "metacognition", name: "Métacognition", icon: "🎭", color: "#F59E0B" },
    { id: "creativite", name: "Créativité", icon: "💡", color: "#10B981" },
    { id: "resolution", name: "Résolution", icon: "🧩", color: "#3B82F6" },
    { id: "attention", name: "Attention", icon: "👁️", color: "#8B5CF6" },
    { id: "adaptabilite", name: "Adaptabilité", icon: "🔄", color: "#06B6D4" },
    { id: "leadership", name: "Leadership", icon: "👑", color: "#EC4899" },
    { id: "strategie", name: "Stratégie", icon: "♟️", color: "#F97316" },
    { id: "resilience", name: "Résilience", icon: "🛡️", color: "#14B8A6" },
    { id: "negociation", name: "Négociation", icon: "🤝", color: "#EAB308" },
    { id: "expertise", name: "Expertise", icon: "📜", color: "#64748B" }
  ],

  zones: [
    {
      id: "hub",
      name: "Le Nexus",
      icon: "🏰",
      color: "#6366F1",
      desc: "Point de départ. Parlez au Guide pour orienter votre quête.",
      rooms: [
        { id: "hub_center", name: "Place Centrale", x: 320, y: 240, exits: { north: "hub_north", south: "hub_south", east: "hub_east", west: "hub_west" }, npcs: ["guide"], items: [] },
        { id: "hub_north", name: "Carrefour Nord", x: 320, y: 100, exits: { south: "hub_center", north: "hub_north2" }, npcs: [], items: [] },
        { id: "hub_north2", name: "Portes Logique & Métacognition", x: 320, y: 30, exits: { south: "hub_north", east: "hub_north_east", west: "hub_north_west" }, npcs: [], items: [] },
        { id: "hub_north_east", name: "Porte du Temple Logique", x: 520, y: 30, exits: { west: "hub_north2", portal: "temple_logique_entrance" }, npcs: [], items: [] },
        { id: "hub_north_west", name: "Porte du Temple Métacognition", x: 120, y: 30, exits: { east: "hub_north2", portal: "temple_metacog_entrance" }, npcs: [], items: [] },
        { id: "hub_south", name: "Carrefour Sud", x: 320, y: 380, exits: { north: "hub_center", south: "hub_south2" }, npcs: [], items: [] },
        { id: "hub_south2", name: "Portes Émotion & Résolution", x: 320, y: 450, exits: { north: "hub_south", east: "hub_south_east", west: "hub_south_west" }, npcs: [], items: [] },
        { id: "hub_south_east", name: "Porte du Temple Émotion", x: 520, y: 450, exits: { west: "hub_south2", portal: "temple_emotion_entrance" }, npcs: [], items: [] },
        { id: "hub_south_west", name: "Porte du Temple Résolution", x: 120, y: 450, exits: { east: "hub_south2", portal: "temple_resolution_entrance" }, npcs: [], items: [] },
        { id: "hub_east", name: "Carrefour Est", x: 520, y: 240, exits: { west: "hub_center", east: "hub_east2" }, npcs: [], items: [] },
        { id: "hub_east2", name: "Portes Créativité & Attention", x: 590, y: 240, exits: { west: "hub_east", north: "hub_east_north", south: "hub_east_south" }, npcs: [], items: [] },
        { id: "hub_east_north", name: "Porte du Temple Créativité", x: 590, y: 120, exits: { south: "hub_east2", portal: "temple_creativite_entrance" }, npcs: [], items: [] },
        { id: "hub_east_south", name: "Porte du Temple Attention", x: 590, y: 360, exits: { north: "hub_east2", portal: "temple_attention_entrance" }, npcs: [], items: [] },
        { id: "hub_west", name: "Porte du Temple Consulting", x: 50, y: 240, exits: { east: "hub_center", portal: "temple_consulting_entrance" }, npcs: [], items: [] }
      ],
      floorColor: "#1a1a3a",
      wallColor: "#2a2a5a"
    },
    {
      id: "temple_logique",
      name: "Temple de la Logique",
      icon: "🔮",
      color: "#A855F7",
      desc: "Déduction, patterns et raisonnement formel.",
      requiredKey: "cle_logique",
      rooms: [
        { id: "temple_logique_entrance", name: "Hall des Syllogismes", x: 320, y: 400, exits: { north: "temple_logique_hall", portal: "hub_north_east" }, npcs: ["gardien_logique"], items: ["cle_logique"], challenges: ["deduction"] },
        { id: "temple_logique_hall", name: "Salle des Patterns", x: 320, y: 240, exits: { south: "temple_logique_entrance", north: "temple_logique_boss", east: "temple_logique_side", west: "temple_logique_side2" }, npcs: ["sage_logique"], items: [], challenges: ["pattern", "sequence"] },
        { id: "temple_logique_side", name: "Chambre Latérale", x: 500, y: 240, exits: { west: "temple_logique_hall" }, npcs: [], items: ["potion_logique"], challenges: ["lateral"] },
        { id: "temple_logique_side2", name: "Salle des Paradoxes", x: 140, y: 240, exits: { east: "temple_logique_hall" }, npcs: [], items: [], challenges: ["paradoxe"] },
        { id: "temple_logique_boss", name: "Sanctum du Sphinx", x: 320, y: 80, exits: { south: "temple_logique_hall" }, npcs: ["boss_sphinx"], items: ["medaillon_logique"], challenges: [], boss: true }
      ],
      floorColor: "#1a0a2a",
      wallColor: "#3a1a5a"
    },
    {
      id: "temple_emotion",
      name: "Temple de l'Émotion",
      icon: "❤️",
      color: "#F43F5E",
      desc: "Empathie, lecture émotionnelle, intelligence relationnelle.",
      requiredKey: "cle_emotion",
      rooms: [
        { id: "temple_emotion_entrance", name: "Vestibule des Cœurs", x: 320, y: 80, exits: { south: "temple_emotion_hall", portal: "hub_south_east" }, npcs: ["gardien_emotion"], items: ["cle_emotion"], challenges: ["visage"] },
        { id: "temple_emotion_hall", name: "Salle des Miroirs", x: 320, y: 240, exits: { north: "temple_emotion_entrance", south: "temple_emotion_boss", east: "temple_emotion_side" }, npcs: ["sage_emotion"], items: [], challenges: ["situation_sociale", "reaction_emotion"] },
        { id: "temple_emotion_side", name: "Jardin des Empathies", x: 500, y: 240, exits: { west: "temple_emotion_hall" }, npcs: [], items: ["potion_emotion"], challenges: ["empathie_profonde", "conflit_interne"] },
        { id: "temple_emotion_boss", name: "Sanctum du Dragon", x: 320, y: 400, exits: { north: "temple_emotion_hall" }, npcs: ["boss_dragon"], items: ["medaillon_emotion"], challenges: [], boss: true }
      ],
      floorColor: "#2a0a1a",
      wallColor: "#5a1a3a"
    },
    {
      id: "temple_metacognition",
      name: "Temple de la Métacognition",
      icon: "🎭",
      color: "#F59E0B",
      desc: "Biais cognitifs, calibration, pensée critique.",
      requiredKey: "cle_metacog",
      rooms: [
        { id: "temple_metacog_entrance", name: "Hall des Illusions", x: 320, y: 400, exits: { north: "temple_metacog_hall", portal: "hub_north_west" }, npcs: ["gardien_metacog"], items: ["cle_metacog"], challenges: ["ancrage"] },
        { id: "temple_metacog_hall", name: "Salle des Miroirs Déformants", x: 320, y: 240, exits: { south: "temple_metacog_entrance", north: "temple_metacog_boss", west: "temple_metacog_side" }, npcs: ["sage_metacog"], items: [], challenges: ["confirmation", "dunning_kruger"] },
        { id: "temple_metacog_side", name: "Chambre des Sunk Costs", x: 140, y: 240, exits: { east: "temple_metacog_hall" }, npcs: [], items: ["potion_metacog"], challenges: ["sunk_cost", "surconfiance"] },
        { id: "temple_metacog_boss", name: "Sanctum du Trompe-l'Œil", x: 320, y: 80, exits: { south: "temple_metacog_hall" }, npcs: ["boss_illusion"], items: ["medaillon_metacognition"], challenges: [], boss: true }
      ],
      floorColor: "#2a1a0a",
      wallColor: "#5a3a1a"
    },
    {
      id: "temple_creativite",
      name: "Temple de la Créativité",
      icon: "💡",
      color: "#10B981",
      desc: "Pensée divergente, associations, innovation sous contraintes.",
      requiredKey: "cle_creativite",
      rooms: [
        { id: "temple_creativite_entrance", name: "Atelier des Muses", x: 100, y: 240, exits: { east: "temple_creativite_hall", portal: "hub_east_north" }, npcs: ["gardien_creativite"], items: ["cle_creativite"], challenges: ["usages_alternatifs"] },
        { id: "temple_creativite_hall", name: "Salle des Associations", x: 320, y: 240, exits: { west: "temple_creativite_entrance", east: "temple_creativite_boss", north: "temple_creativite_side", south: "temple_creativite_side2" }, npcs: ["sage_creativite"], items: [], challenges: ["associations", "metaphores"] },
        { id: "temple_creativite_side", name: "Jardin des Contraintes", x: 320, y: 80, exits: { south: "temple_creativite_hall" }, npcs: [], items: ["potion_creativite"], challenges: ["contraintes_creatives", "scenarios_creatifs"] },
        { id: "temple_creativite_side2", name: "Sous-sol des Mashups", x: 320, y: 400, exits: { north: "temple_creativite_hall" }, npcs: [], items: [], challenges: [] },
        { id: "temple_creativite_boss", name: "Sanctum du Phénix", x: 540, y: 240, exits: { west: "temple_creativite_hall" }, npcs: ["boss_phenix"], items: ["medaillon_creativite"], challenges: [], boss: true }
      ],
      floorColor: "#0a2a1a",
      wallColor: "#1a5a3a"
    },
    {
      id: "temple_resolution",
      name: "Temple de la Résolution",
      icon: "🧩",
      color: "#3B82F6",
      desc: "Optimisation, priorisation, décision sous pression.",
      requiredKey: "cle_resolution",
      rooms: [
        { id: "temple_resolution_entrance", name: "Hall de l'Urgence", x: 320, y: 400, exits: { north: "temple_resolution_hall", portal: "hub_south_west" }, npcs: ["gardien_resolution"], items: ["cle_resolution"], challenges: ["optimisation"] },
        { id: "temple_resolution_hall", name: "Salle des Priorités", x: 320, y: 240, exits: { south: "temple_resolution_entrance", north: "temple_resolution_boss", east: "temple_resolution_side" }, npcs: ["sage_resolution"], items: [], challenges: ["priorisation", "decision_ambiguë"] },
        { id: "temple_resolution_side", name: "Chambre du Triage", x: 500, y: 240, exits: { west: "temple_resolution_hall" }, npcs: [], items: ["potion_resolution"], challenges: ["triage", "planification"] },
        { id: "temple_resolution_boss", name: "Sanctum du Labyrinthe", x: 320, y: 80, exits: { south: "temple_resolution_hall" }, npcs: ["boss_labyrinthe"], items: ["medaillon_resolution"], challenges: [], boss: true }
      ],
      floorColor: "#0a1a2a",
      wallColor: "#1a3a5a"
    },
    {
      id: "temple_attention",
      name: "Temple de l'Attention",
      icon: "👁️",
      color: "#8B5CF6",
      desc: "Focus, mémoire de travail, attention sélective.",
      requiredKey: "cle_attention",
      rooms: [
        { id: "temple_attention_entrance", name: "Hall du Silence", x: 320, y: 400, exits: { north: "temple_attention_hall", portal: "hub_east_south" }, npcs: ["gardien_attention"], items: ["cle_attention"], challenges: ["stroop"] },
        { id: "temple_attention_hall", name: "Salle des Distractions", x: 320, y: 240, exits: { south: "temple_attention_entrance", north: "temple_attention_boss", west: "temple_attention_side" }, npcs: ["sage_attention"], items: [], challenges: ["nback", "details"] },
        { id: "temple_attention_side", name: "Chambre Aveugle", x: 140, y: 240, exits: { east: "temple_attention_hall" }, npcs: [], items: ["potion_attention"], challenges: ["changement_blind", "memoire_sequence"] },
        { id: "temple_attention_boss", name: "Sanctum de l'Œil", x: 320, y: 80, exits: { south: "temple_attention_hall" }, npcs: ["boss_oeil"], items: ["medaillon_attention"], challenges: [], boss: true }
      ],
      floorColor: "#1a0a2a",
      wallColor: "#3a1a5a"
    },
    {
      id: "temple_consulting",
      name: "Temple du Consulting",
      icon: "💼",
      color: "#EC4899",
      desc: "Leadership, stratégie, négociation, résilience, expertise — le temple final.",
      requiredKey: null,
      rooms: [
        { id: "temple_consulting_entrance", name: "Hall des Contrats", x: 320, y: 400, exits: { north: "temple_consulting_hall", portal: "hub_west" }, npcs: ["gardien_consulting"], items: [], challenges: ["leadership_challenge"] },
        { id: "temple_consulting_hall", name: "Salle du Conseil", x: 320, y: 240, exits: { south: "temple_consulting_entrance", north: "temple_consulting_boss", east: "temple_consulting_side", west: "temple_consulting_side2" }, npcs: ["sage_consulting"], items: [], challenges: ["strategie_challenge", "negociation_challenge"] },
        { id: "temple_consulting_side", name: "Chambre de Résilience", x: 500, y: 240, exits: { west: "temple_consulting_hall" }, npcs: [], items: [], challenges: ["resilience_challenge", "expertise_challenge"] },
        { id: "temple_consulting_side2", name: "Archives de l'Expertise", x: 140, y: 240, exits: { east: "temple_consulting_hall" }, npcs: [], items: [], challenges: ["intercontrat_challenge", "compliance_challenge"] },
        { id: "temple_consulting_boss", name: "Sanctum du Conseil Suprême", x: 320, y: 80, exits: { south: "temple_consulting_hall" }, npcs: ["boss_conseil"], items: ["medaillon_ultime"], challenges: [], boss: true, finalBoss: true }
      ],
      floorColor: "#2a0a2a",
      wallColor: "#5a1a5a"
    }
  ],

  npcs: {
    guide: { name: "Guide du Nexus", icon: "🧙", greeting: "Bienvenue, Explorateur. Ce monde renferme 7 temples, chacun dédié à une facette de l'esprit. Un 8ème temple, le Temple du Consulting, se dévoilera quand vous aurez prouvé votre valeur. Choisissez votre chemin.", dialogues: ["Chaque temple abrite des défis et un gardien.", "Les médaillons ouvrent le chemin vers le temple final.", "Choisissez bien : chaque dimension forge votre profil."] },
    gardien_logique: { name: "Gardien Logique", icon: "🔮", greeting: "Seul un esprit cartésien peut franchir ce seuil. Êtes-vous prêt à prouver votre déduction ?", dialogues: ["La logique est le socle de toute décision.", "Les énigmes ici n'acceptent pas l'à-peu-près."] },
    sage_logique: { name: "Sage Déducteur", icon: "📚", greeting: "Les patterns du monde suivent des règles cachées. Saurez-vous les voir ?", dialogues: ["Observez. Éliminez. Concluez.", "Le contre-exemple est votre meilleur ami."] },
    boss_sphinx: { name: "Sphinx Logique", icon: "🦁", greeting: "Répondez à mon énigme finale, ou restez à jamais dans ce temple.", dialogues: ["Une seule bonne réponse. Une seule.", "La logique pure ne tolère pas l'émotion."] },
    gardien_emotion: { name: "Gardienne Émotionnelle", icon: "❤️", greeting: "Ce temple ne se franchit pas avec la raison seule. Ouvrez votre cœur.", dialogues: ["L'émotion n'est pas faiblesse — c'est intelligence.", "Écoutez avant de juger."] },
    sage_emotion: { name: "Sage Empathique", icon: "🫂", greeting: "Les visages mentent parfois. Les yeux, jamais.", dialogues: ["Ce que l'on ne dit pas est souvent plus important.", "La compassion naît de l'écoute véritable."] },
    boss_dragon: { name: "Dragon Émotionnel", icon: "🐉", greeting: "Je suis la tempête des passions. Me maîtriser, c'est se maîtriser soi.", dialogues: ["La colère est un feu : domestiquez-la.", "L'empathie sans limites consume l'empathique."] },
    gardien_metacog: { name: "Gardien des Biais", icon: "🎭", greeting: "Vous croyez penser librement ? Prouvez que vous voyez vos propres illusions.", dialogues: ["Votre pire ennemi est votre cerveau.", "La certitude est le masque de l'ignorance."] },
    sage_metacog: { name: "Sage Calibré", icon: "⚖️", greeting: "Savoir ce qu'on ne sait pas — c'est le début de la sagesse.", dialogues: ["Estimez. Vérifiez. Ajustez.", "Le biais de confirmation est un confort dangereux."] },
    boss_illusion: { name: "Trompe-l'Œil", icon: "🌀", greeting: "Je suis le reflet de vos certitudes. Me vaincre, c'est douter de tout.", dialogues: ["Êtes-vous sûr ? Sûr à 90% ? Vraiment ?", "Le Dunning-Kruger guette les plus confiants."] },
    gardien_creativite: { name: "Gardienne Créative", icon: "💡", greeting: "Ici, il n'y a pas de mauvaise réponse. Juste des réponses pas assez folles.", dialogues: ["Libérez votre esprit des contraintes.", "L'erreur est le moteur de l'innovation."] },
    sage_creativite: { name: "Sage Innovateur", icon: "🎨", greeting: "Connectez l'inconnectable. C'est ici que naissent les idées.", dialogues: ["Le mashup est roi.", "La contrainte est un tremplin, pas un mur."] },
    boss_phenix: { name: "Phénix Créatif", icon: "🔥", greeting: "Je me consume et renaît de mes cendres. Faites de même avec vos idées.", dialogues: ["Détruisez pour reconstruire.", "La créativité sans exécution n'est que rêverie."] },
    gardien_resolution: { name: "Gardien des Urgences", icon: "🧩", greeting: "Ici, chaque seconde compte. Structurez ou périssez.", dialogues: ["Le chaos se dompte par la méthode.", "Priorisez. Toujours."] },
    sage_resolution: { name: "Sage Solveur", icon: "🔧", greeting: "Découpez le problème. Résolvez les morceaux. Assemblez.", dialogues: ["Le problème racine n'est jamais celui qu'on voit.", "L'urgent n'est pas toujours l'important."] },
    boss_labyrinthe: { name: "Minotaure", icon: "🐂", greeting: "Je suis le problème impossible. Me résoudre demande un esprit complet.", dialogues: ["La solution élégante est toujours simple.", "Pareto : 80% du résultat avec 20% de l'effort."] },
    gardien_attention: { name: "Gardien du Focus", icon: "👁️", greeting: "Dans ce temple, le moindre détail compte. Ne clignez pas des yeux.", dialogues: ["L'attention est une ressource rare.", "Le multitâche est un mythe."] },
    sage_attention: { name: "Sage Observateur", icon: "🔍", greeting: "Ce que vous ne voyez pas vous contrôle.", dialogues: ["Le gorille invisible est partout.", "La mémoire de travail est limitée — utilisez-la bien."] },
    boss_oeil: { name: "Œil Omniscient", icon: "👁️‍🗨️", greeting: "Je vois tout. Mais vous, que voyez-vous ?", dialogues: ["L'attention sélective est un filtre — et un piège.", "Comptez les passes. Mais ne ratez pas le gorille."] },
    gardien_consulting: { name: "Gardien du Conseil", icon: "💼", greeting: "Vous avez conquis les 7 temples. Maintenant, prouvez que vous pouvez conseiller.", dialogues: ["Le consulting est l'art de l'impact.", "Un bon consultant allie logique, empathie et stratégie."] },
    sage_consulting: { name: "Sage Consultant", icon: "📊", greeting: "Dans le monde du consulting, la théorie rencontre la réalité.", dialogues: ["L'expertise sans leadership est stérile.", "La négociation gagnant-gagnant n'est pas un mythe."] },
    boss_conseil: { name: "Conseil Suprême", icon: "👑", greeting: "Vous voici au terme de votre quête. Le profil ultime se forge ici.", dialogues: ["Le véritable consultant maîtrise les 12 dimensions.", "Votre profil est la somme de tous vos choix."] }
  },

  scenarioTemplates: {
    deduction: [
      { title: "Le coupable parmi cinq", desc: "Cinq suspects : Alice (cheveux roux), Bob (tache d'encre), Clara (gauchère), David (montre cassée), Eve (parfum de rose). L'assassin a du sang sur les mains et porte des gants. Qui est le coupable ?", visual: "suspects", dimension: "logique" },
      { title: "Le menteur et le véridique", desc: "Trois personnes : l'une ment toujours, l'une dit la vérité, l'une alterne. A dit 'B ment', B dit 'C dit la vérité', C dit 'A ment parfois'. Qui ment ?", visual: "triangles", dimension: "logique" }
    ],
    pattern: [
      { title: "La suite impossible", desc: "Quelle est la suite ? 2, 6, 12, 20, 30, ?", visual: "numbers", dimension: "logique" },
      { title: "Le code crypté", desc: "Si A=1, B=2... chaque mot est la somme de ses lettres. Que vaut 'MIND' ?", visual: "cipher", dimension: "logique" }
    ],
    lateral: [
      { title: "L'homme au bar", desc: "Un homme demande de l'eau. Le barman sort un fusil et vise. L'homme dit merci. Pourquoi ?", visual: "bar", dimension: "creativite" },
      { title: "L'ascenseur", desc: "Une personne habite au 10ème. Le matin elle descend. Le soir elle monte au 7ème puis marche. Sauf les jours de pluie. Pourquoi ?", visual: "elevator", dimension: "creativite" }
    ],
    sequence: [
      { title: "La cascade de nombres", desc: "1, 11, 21, 1211, 111221, ? — Chaque terme décrit le précédent.", visual: "cascade", dimension: "logique" }
    ],
    paradoxe: [
      { title: "Le paradoxe du menteur", desc: "'Je mens en ce moment.' Si il ment, il dit la vérité. Si il dit la vérité, il ment. Comment résolvez-vous cette contradiction ?", visual: "ouroboros", dimension: "metacognition" },
      { title: "Le tas de sable", desc: "Enlever un grain d'un tas ne le détruit pas. Donc enlever tous les grains un par un ne le détruit jamais. Où est l'erreur ?", visual: "sand_heap", dimension: "metacognition" }
    ],
    visage: [
      { title: "Les micro-expressions", desc: "Une photo d'une personne qui sourit. Ses yeux ne sont pas plissés. Sourire sincère ou forcé ?", visual: "face_smile", dimension: "emotionnelle" }
    ],
    situation_sociale: [
      { title: "Le dîner tendu", desc: "Votre hôte sert un plat raté avec fierté. Tout le monde feint d'apprécier. Que faites-vous ?", visual: "dinner", dimension: "emotionnelle" },
      { title: "L'ami en crise", desc: "Un ami appelle à 3h du matin en pleurs. Meeting crucial à 7h. Que faites-vous ?", visual: "phone_call", dimension: "emotionnelle" }
    ],
    reaction_emotion: [
      { title: "La colère froide", desc: "Votre voisin fait du bruit tous les soirs. 3 demandes polies plus tard, il rigole en vous voyant. Réaction la plus constructive ?", visual: "neighbor", dimension: "emotionnelle" }
    ],
    conflit_interne: [
      { title: "Le dilemme des valeurs", desc: "Votre entreprise triche sur ses chiffres. Dénoncer = perdre votre job. Que faites-vous ?", visual: "whistle", dimension: "leadership" }
    ],
    empathie_profonde: [
      { title: "Le deuil silencieux", desc: "Un collègue revient de congé deuil. Tout le monde l'évite par maladresse. Comment l'approchez-vous ?", visual: "grief", dimension: "emotionnelle" }
    ],
    ancrage: [
      { title: "Le prix suggestif", desc: "On vous montre une montre à 5000€, puis une à 500€. 500€ est-il un bon prix pour une montre ?", visual: "price_tag", dimension: "metacognition" }
    ],
    confirmation: [
      { title: "Le test qui confirme", desc: "Vous pensez qu'un ami vous évite. Il met 4h à répondre. Confirme-t-il votre hypothèse ?", visual: "message", dimension: "metacognition" }
    ],
    sunk_cost: [
      { title: "Le film raté", desc: "15€ payés pour un film nul après 30 min. Restez-vous ou partez-vous ?", visual: "cinema", dimension: "metacognition" }
    ],
    dunning_kruger: [
      { title: "L'expert auto-proclamé", desc: "Après 3 articles, vous vous sentez capable de débattre avec un expert. Confiance légitime ?", visual: "debate", dimension: "metacognition" }
    ],
    surconfiance: [
      { title: "La prédiction impossible", desc: "Vous êtes sûr à 90%. Statistiquement, les gens sûrs à 90% ont raison 60% du temps. Pourquoi ?", visual: "prediction", dimension: "metacognition" }
    ],
    usages_alternatifs: [
      { title: "Le trombone magique", desc: "Combien d'usages alternatifs pour un trombone en 30 secondes ?", visual: "paperclip", dimension: "creativite" },
      { title: "La brique réinventée", desc: "Trouvez 5 usages inattendus pour une brique.", visual: "brick", dimension: "creativite" }
    ],
    associations: [
      { title: "Le lien impossible", desc: "Reliez : PANNEAU — OCÉAN — SIESTE. Quelle connexion créative ?", visual: "words", dimension: "creativite" }
    ],
    scenarios_creatifs: [
      { title: "Le monde sans gravité", desc: "La gravité disparaît 1h/jour à midi. Comment la société s'adapterait-elle ?", visual: "zero_gravity", dimension: "creativite" }
    ],
    contraintes_creatives: [
      { title: "Le résumé en 6 mots", desc: "Résumez votre vie en exactement 6 mots. La contrainte force la créativité.", visual: "six_words", dimension: "creativite" }
    ],
    metaphores: [
      { title: "Le manager-guérisseur", desc: "Si un bon manager était un guérisseur, quels remèdes et rituels aurait-il ?", visual: "healer", dimension: "creativite" }
    ],
    optimisation: [
      { title: "Le trajet optimal", desc: "5 rendez-vous, des endroits différents. Comment minimisez-vous le temps de trajet ?", visual: "map_route", dimension: "resolution" }
    ],
    priorisation: [
      { title: "L'urgence écrasante", desc: "5 tâches simultanées : client furieux, bug en prod, rapport demain, collègue en détresse, réunion dans 10 min. Dans quel ordre ?", visual: "priority_matrix", dimension: "resolution" }
    ],
    "decision_ambiguë": [
      { title: "Le choix sans données", desc: "Candidat A : expérimenté mais rigide. B : junior mais adaptable. Le poste évolue. Qui choisissez-vous ?", visual: "candidates", dimension: "resolution" }
    ],
    triage: [
      { title: "L'hôpital sous pression", desc: "3 patients : un enfant, un adulte (crise cardiaque), un senior. Un seul médecin. Qui soigner en premier ?", visual: "hospital", dimension: "emotionnelle" }
    ],
    planification: [
      { title: "Le projet complexe", desc: "Événement pour 500 personnes, 3 mois, pas de budget ni équipe. Par où commencez-vous ?", visual: "event", dimension: "resolution" }
    ],
    nback: [
      { title: "La séquence flash", desc: "Appuyez quand le symbole actuel est le même que celui d'il y a 2 positions. ◆ ★ ◆ ▲ ★ ?", visual: "symbols", dimension: "attention" }
    ],
    stroop: [
      { title: "Le mot coloré", desc: "'ROUGE' en bleu. 'VERT' en rouge. 'BLEU' en vert. Quelle est la COULEUR du 3ème mot ?", visual: "stroop_test", dimension: "attention" }
    ],
    details: [
      { title: "L'image changeante", desc: "Deux images quasi-identiques. 7 différences. Combien trouvez-vous en 15 secondes ?", visual: "spot_diff", dimension: "attention" }
    ],
    changement_blind: [
      { title: "Le gorille invisible", desc: "Vous comptez les passes d'une équipe de basket. Une personne en costume de gorille traverse. La verrez-vous ?", visual: "gorilla", dimension: "attention" }
    ],
    memoire_sequence: [
      { title: "La liste grandissante", desc: "Soleil — Lune — Étoile. Ajout : Mars. Puis : Vénus. Puis : Jupiter. Quelle était la 3ème position ?", visual: "planets", dimension: "attention" }
    ],
    leadership_challenge: [
      { title: "Le leader en crise", desc: "Votre équipe perd confiance après un échec public. Comment restaurez-vous la dynamique ?", visual: "team_crisis", dimension: "leadership" },
      { title: "La décision impopulaire", desc: "Vous devez licencier 10% de l'équipe. Comment communiquez-vous cette décision ?", visual: "layoff", dimension: "leadership" }
    ],
    strategie_challenge: [
      { title: "Le pivot stratégique", desc: "Votre marché s'effondre. Pivoter coûte 6 mois. Maintenir = 80% de chances d'échec. Que faites-vous ?", visual: "pivot", dimension: "strategie" },
      { title: "L'alliance inattendue", desc: "Un concurrent propose un partenariat. Mutualisation des coûts mais risque de dépendance. Acceptez-vous ?", visual: "alliance", dimension: "strategie" }
    ],
    negociation_challenge: [
      { title: "Le client qui marchande", desc: "Un client exige 30% de réduction. Votre marge est de 25%. Comment négociez-vous ?", visual: "negotiation", dimension: "negociation" },
      { title: "Le deal win-win", desc: "Deux départements se disputent un budget. Comment trouvez-vous un accord qui satisfait les deux ?", visual: "budget_split", dimension: "negociation" }
    ],
    resilience_challenge: [
      { title: "Le burnout silencieux", desc: "Vous sentez l'épuisement venir après 3 mois de surcharge. Comment réagissez-vous ?", visual: "burnout", dimension: "resilience" },
      { title: "L'échec constructif", desc: "Votre projet de 6 mois est rejeté. Comment transformez-vous cet échec en opportunité ?", visual: "rejection", dimension: "resilience" }
    ],
    expertise_challenge: [
      { title: "Le savoir obsolète", desc: "Votre expertise technique est dépassée par l'IA. Comment vous réinventez-vous ?", visual: "obsolescence", dimension: "expertise" },
      { title: "L'imposteur en mission", desc: "On vous confie un domaine hors de votre expertise. Comment délivrez-vous ?", visual: "impostor", dimension: "expertise" }
    ],
    intercontrat_challenge: [
      { title: "L'intercontrat prolongé", desc: "Cela fait 3 mois sans mission. L'entreprise parle de réaffectation. Comment gérez-vous cette période ?", visual: "bench", dimension: "resilience" }
    ],
    compliance_challenge: [
      { title: "La conformité problématique", desc: "Un client exige une solution qui contourne la réglementation. Le marché est lucratif. Que faites-vous ?", visual: "compliance", dimension: "leadership" }
    ]
  },

  choiceStyles: {
    logique: [
      { prefix: "Déduire", patterns: ["Analyser les prémisses et conclure logiquement", "Éliminer les impossibles par déduction", "Construire une chaîne de raisonnement formelle"] },
      { prefix: "Inférer", patterns: ["Utiliser l'abduction pour la meilleure explication", "Observer les patterns et inférer la règle", "Tester par contre-exemple"] }
    ],
    emotionnelle: [
      { prefix: "Ressentir", patterns: ["Écouter l'intuition émotionnelle", "Se mettre à la place de l'autre", "Accepter l'émotion avant de l'analyser"] },
      { prefix: "Analyser", patterns: ["Décomposer l'émotion en signaux spécifiques", "Identifier le besoin non exprimé", "Séparer ressenti et affiché"] }
    ],
    metacognition: [
      { prefix: "Questionner", patterns: ["'Pourquoi je pense ça ?'", "Identifier le biais potentiel", "Chercher la disconfirmation"] },
      { prefix: "Reculer", patterns: ["Prendre du recul sur le système de pensée", "Reconnaître les limites du jugement", "Distinguer savoir et croyance"] }
    ],
    creativite: [
      { prefix: "Imaginer", patterns: ["Penser au-delà des conventions", "Laisser l'esprit associer librement", "Inverser les suppositions"] },
      { prefix: "Combiner", patterns: ["Fusionner deux concepts sans rapport", "Adapter une solution d'un autre domaine", "Les contraintes comme levier"] }
    ],
    resolution: [
      { prefix: "Structurer", patterns: ["Découper en sous-problèmes", "Prioriser avec matrice impact/urgence", "Identifier la contrainte principale"] },
      { prefix: "Optimiser", patterns: ["Chercher le meilleur ratio effort/résultat", "Principe de Pareto (80/20)", "Itérer vite plutôt que planifier longtemps"] }
    ],
    attention: [
      { prefix: "Focaliser", patterns: ["Concentrer sur un seul point", "Filtrer les distractions", "Ralentir pour traiter plus précisément"] },
      { prefix: "Distribuer", patterns: ["Répartir l'attention sur plusieurs sources", "Utiliser les indices contextuels", "Chercher les patterns plutôt que les détails"] }
    ],
    adaptabilite: [
      { prefix: "Réorienter", patterns: ["Changer d'approche quand les données changent", "Accepter l'incertitude", "Transformer la contrainte en opportunité"] },
      { prefix: "Expérimenter", patterns: ["Tester rapidement et itérer", "Prototype plutôt que solution finale", "Apprendre de l'échec"] }
    ],
    leadership: [
      { prefix: "Inspirer", patterns: ["Donner une vision claire et mobilisatrice", "Montrer l'exemple en premier", "Communiquer avec transparence et courage"] },
      { prefix: "Protéger", patterns: ["Bouclier pour l'équipe face à la pression", "Créer un espace de sécurité psychologique", "Prendre la responsabilité des échecs"] }
    ],
    strategie: [
      { prefix: "Anticiper", patterns: ["Cartographier les scénarios futurs", "Préparer les plans B et C", "Identifier les signaux faibles"] },
      { prefix: "Positionner", patterns: ["Trouver l'avantage compétitif unique", "Se différencier là où les autres convergent", "Jouer le long terme quand les autres jouent court"] }
    ],
    resilience: [
      { prefix: "Endurer", patterns: ["Accepter la douleur sans la fuir", "Maintenir le cap malgré la tempête", "Puiser dans les ressources profondes"] },
      { prefix: "Rebondir", patterns: ["Transformer l'échec en apprentissage", "Utiliser l'adversité comme carburant", "Se réinventer après le choc"] }
    ],
    negociation: [
      { prefix: "Créer", patterns: ["Agrandir le gâteau avant de le couper", "Trouver des intérêts communs cachés", "Inventer des options gagnant-gagnant"] },
      { prefix: "Équilibrer", patterns: ["Maintenir la relation tout en étant ferme", "Séparer les personnes du problème", "Utiliser des critères objectifs"] }
    ],
    expertise: [
      { prefix: "Approfondir", patterns: ["Maîtriser les fondamentaux du domaine", "Aller au-delà de la surface", "Construire une base solide et actualisée"] },
      { prefix: "Évoluer", patterns: ["Mettre à jour ses compétences en continu", "Accepter que le savoir périme", "Croiser l'expertise avec d'autres domaines"] }
    ]
  },

  profiles: {
    logique: {
      low: { title: "Intuitif", description: "Vous fonctionnez à l'intuition plus qu'à la déduction formelle.", actions: ["Pratiquez des puzzles logiques 10 min/jour", "Apprenez les bases de la logique formelle", "Explicitez votre raisonnement avant de conclure"] },
      medium: { title: "Rationnel en construction", description: "Vous maîtrisez les bases mais perdez le fil dans les problèmes complexes.", actions: ["Entraînez-vous aux problèmes multi-étapes", "Pratiquez la pensée algorithmique", "Identifiez vos erreurs logiques récurrentes"] },
      high: { title: "Esprit cartésien", description: "Votre pensée logique est tranchante et structurée.", actions: ["Mentorez d'autres en logique", "Explorez la logique modale", "Appliquez votre logique à des domaines créatifs"] }
    },
    emotionnelle: {
      low: { title: "Analytique émotionnel", description: "Vous traitez les émotions comme des données. Pratique mais parfois déconnecté.", actions: ["Identifiez les émotions dans les films sans son", "Tenez un journal émotionnel", "Pratiquez l'écoute active"] },
      medium: { title: "Empathie en éveil", description: "Vous ressentez mais avez du mal à nommer et utiliser stratégiquement.", actions: ["Nommez les émotions avec précision (50+ mots)", "Pratiquez la reformulation émotionnelle", "Observez les micro-expressions"] },
      high: { title: "Empathe naturel", description: "Vous lisez les émotions comme un livre ouvert.", actions: ["Protégez-vous de la surcharge empathique", "Canalisez en leadership émotionnel", "Pratiquez compassion > empathie pure"] }
    },
    metacognition: {
      low: { title: "Penseur confiant", description: "Vous faites confiance à votre jugement. Mais confondez conviction et certitude.", actions: ["Pratiquez la calibration : estimez puis vérifiez", "Tenez un journal des prédictions", "Cherchez des opinions contraires"] },
      medium: { title: "Penseur critique", description: "Vous connaissez vos biais mais ne les attrapez pas toujours à temps.", actions: ["Instaurez un 'bias check' avant chaque décision", "Pratiquez le pre-mortem", "Trouvez un contradicteur régulier"] },
      high: { title: "Méta-penseur", description: "Vous observez votre pensée en temps réel.", actions: ["Enseignez la métacognition", "Développez des outils de décision structurés", "Explorez la rationalité bayésienne"] }
    },
    creativite: {
      low: { title: "Pragmatique", description: "Ancré dans le réel. L'imagination est un outil rarement utilisé.", actions: ["Brainstorming forcé : 20 idées en 5 min", "Lisez de la science-fiction", "Exercices d'usages alternatifs"] },
      medium: { title: "Créatif en herbe", description: "Des idées créatives mais vous ne leur faites pas confiance.", actions: ["Carnet d'idées + relecture hebdomadaire", "Trouvez 3 solutions à chaque problème", "Cours de design thinking"] },
      high: { title: "Esprit divergent", description: "Votre imagination est vive. Vous voyez des connexions invisibles.", actions: ["Structurez avec des frameworks (TRIZ, biomimétisme)", "Transformez les idées en projets concrets", "Équilibrez divergence et convergence"] }
    },
    resolution: {
      low: { title: "Réactif", description: "Vous réagissez au lieu d'anticiper et structurer.", actions: ["Apprenez PDCA, DMAIC ou 8D", "Coupez chaque problème en 3 sous-problèmes", "Matrice d'Eisenhower"] },
      medium: { title: "Solveur en devenir", description: "Des réflexes de résolution mais vous vous perdez dans le complexe.", actions: ["Résolution sous contraintes (timeboxing)", "Identifiez problems wicked vs tame", "Trouvez un mentor problem solver"] },
      high: { title: "Résolveur stratégique", description: "Vous décomposez avec méthode et trouvez des solutions élégantes.", actions: ["Attaquez des problèmes wicked", "Développez des frameworks réutilisables", "Explorez la game theory"] }
    },
    attention: {
      low: { title: "Esprit vagabond", description: "Votre attention saute. Atout créatif, frein pour la précision.", actions: ["Méditation pleine conscience 10 min/jour", "Exercices de Stroop", "Réduisez le multitâche"] },
      medium: { title: "Attention sélective", description: "Vous vous concentrez mais perdez le fil dans les tâches longues.", actions: ["Entraînez la double tâche cognitive", "Exercices de détection de changement", "Identifiez vos pics d'attention"] },
      high: { title: "Laser mental", description: "Votre attention est précise et durable.", actions: ["Équilibrez attention sélective et ouverte", "Pratiquez l'attention distribuée", "Aidez les autres à développer leur focus"] }
    },
    adaptabilite: {
      low: { title: "Ancre stable", description: "La stabilité d'abord. Les changements déstabilisent plus qu'ils ne stimulent.", actions: ["Exposition volontaire au nouveau chaque semaine", "Pratiquez le 'Oui, et...'", "Méthode Kaizen : petits changements continus"] },
      medium: { title: "Adaptatif en devenir", description: "Vous vous adaptez mais le changement reste un effort conscient.", actions: ["Changement proactif : 1 nouveauté/mois", "Tolérance à l'ambiguïté via créativité", "Routines de résilience"] },
      high: { title: "Caméléon cognitif", description: "Vous naviguez l'incertitude avec agilité.", actions: ["Aidez les autres à développer leur adaptabilité", "Créez un cadre de changement reproductible", "Transformez les crises en opportunités"] }
    },
    leadership: {
      low: { title: "Exécutant", description: "Vous suivez plus que vous ne guidez. Le leadership vous semble naturellement étranger.", actions: ["Prenez le lead sur un micro-projet", "Lisez 'The 5 Dysfunctions of a Team'", "Pratiquez le feedback constructif"] },
      medium: { title: "Leader en devenir", description: "Vous avez des éclairs de leadership mais rechignez à prendre le devant.", actions: ["Développez votre vision personnelle", "Pratiquez la communication assertive", "Formez-vous au coaching"] },
      high: { title: "Leader naturel", description: "Vous inspirez naturellement. Les équipes vous suivent.", actions: ["Mentorez de futurs leaders", "Développez le leadership distribué", "Explorez le leadership dans l'incertitude"] }
    },
    strategie: {
      low: { title: "Tacticien", description: "Vous réagissez au présent. Le long terme est flou.", actions: ["Lisez 'Good Strategy Bad Strategy' de Rumelt", "Pratiquez la cartographie de scénarios", "Jouez à des jeux de stratégie (échecs, Go)"] },
      medium: { title: "Stratège en formation", description: "Vous voyez les grands axes mais manquez de rigueur dans l'exécution.", actions: ["Pratiquez le OKR pour structurer vos objectifs", "Étudiez des cas de pivots stratégiques", "Apprenez le modèle des 5 forces de Porter"] },
      high: { title: "Architecte stratégique", description: "Vous concevez des plans qui tiennent la route et anticipent les perturbations.", actions: ["Construisez des tableaux de bord prospectifs", "Enseignez la stratégie par l'exemple", "Explorez la théorie des jeux appliquée"] }
    },
    resilience: {
      low: { title: "Fragile", description: "Les coups vous atteignent profondément. La récupération est longue.", actions: ["Pratiquez la pleine conscience quotidienne", "Construisez un réseau de soutien", "Apprenez à reformater l'échec en donnée"] },
      medium: { title: "Résistant", description: "Vous tenez le choc mais mettez du temps à récupérer.", actions: ["Développez des rituels de récupération", "Pratiquez le journaling post-échec", "Renforcez votre identité au-delà du travail"] },
      high: { title: "Antifragile", description: "Vous ne survivez pas au chaos — vous vous renforcez grâce à lui.", actions: ["Mentorez les personnes en difficulté", "Systemisez votre résilience", "Cherchez volontairement l'inconfort"] }
    },
    negociation: {
      low: { title: "Évitant", description: "Le conflit vous inconforte. Vous cédez ou fuyez.", actions: ["Pratiquez la négociation dans des contextes basiques", "Lisez 'Getting to Yes' de Fisher", "Apprenez à séparer les personnes du problème"] },
      medium: { title: "Négociateur praticien", description: "Vous tenez votre position mais avez du mal à créer de la valeur.", actions: ["Pratiquez le BATNA dans chaque négociation", "Entraînez-vous au jeu de la négociation", "Développez l'écoute active en négociation"] },
      high: { title: "Architecte d'accords", description: "Vous créez des deal où tout le monde gagne plus.", actions: ["Négociez dans des contextes multi-parties", "Enseignez la négociation intégrative", "Explorez la médiation professionnelle"] }
    },
    expertise: {
      low: { title: "Généraliste novice", description: "Vous effleurez les sujets sans profondeur.", actions: ["Choisissez un domaine et plongez-y pendant 6 mois", "Lisez les livres fondateurs du domaine", "Trouvez un mentor expert"] },
      medium: { title: "Spécialiste en cours", description: "Vous avez des bases solides mais l'expertise se fissure face au nouveau.", actions: ["Mettez à jour vos compétences avec l'IA", "Croisez avec un domaine adjacent", "Publiez ou enseignez pour solidifier"] },
      high: { title: "Expert polymathe", description: "Vous combinez profondeur et transversalité. Votre expertise est vivante.", actions: ["Créez un corpus de connaissances", "Mentorez la prochaine génération", "Explorez les domaines émergents à l'intersection"] }
    }
  },

  reactionTypes: {
    positive: { icon: "✨", color: "#10B981", label: "Excellente réponse !" },
    good: { icon: "🎯", color: "#3B82F6", label: "Bon réflexe" },
    neutral: { icon: "🤔", color: "#F59E0B", label: "Peut mieux faire" },
    weak: { icon: "⚠️", color: "#F97316", label: "Réflexe à revoir" },
    poor: { icon: "🔴", color: "#EF4444", label: "Point critique" }
  },

  analysisSteps: [
    { text: "Cartographie du monde cognitif...", delay: 600 },
    { text: "Analyse des temples conquis...", delay: 900 },
    { text: "Fusion des dimensions consulting + cognitives...", delay: 800 },
    { text: "Calibration du profil hybride...", delay: 700 },
    { text: "Génération du rapport de quête...", delay: 1000 },
    { text: "Compilation du profil ultime...", delay: 1200 }
  ],

  bossChallenges: {
    boss_sphinx: { title: "L'énigme du Sphinx", desc: "Je suis plus puissant que Dieu, plus mauvais que le Diable. Les pauvres en ont, les riches en ont besoin. Si vous me mangez, vous mourrez. Que suis-je ?", dimension: "logique", choices: [
      { text: "Déduire : Rien — la seule chose qui correspond à tous les critères", scores: { logique: 3, metacognition: 1 } },
      { text: "Ressentir : La solitude — les pauvres l'ont, les riches la craignent", scores: { emotionnelle: 3, creativite: 1 } },
      { text: "Imaginer : Le temps — il consume tout", scores: { creativite: 2, logique: 1 } },
      { text: "Questionner : C'est un piège — la réponse dépend du contexte culturel", scores: { metacognition: 3, adaptabilite: 1 } }
    ]},
    boss_dragon: { title: "La tempête du Dragon", desc: "Un collaborateur vous attaque publiquement en réunion, avec des arguments émotionnels mais valides. Sa colère est disproportionnée mais le fond est juste. Comment réagissez-vous ?", dimension: "emotionnelle", choices: [
      { text: "Ressentir : Accueillir l'émotion, valider le fond, puis répondre calmement", scores: { emotionnelle: 3, leadership: 1 } },
      { text: "Structurer : Le couper poliment, recentrer sur les faits", scores: { resolution: 2, strategie: 1 } },
      { text: "Protéger : Le sortir de la réunion pour en parler en privé", scores: { leadership: 3, emotionnelle: 1 } },
      { text: "Réorienter : Utiliser sa colère comme énergie pour le projet", scores: { adaptabilite: 2, creativite: 1 } }
    ]},
    boss_illusion: { title: "Le miroir du Trompe-l'Œil", desc: "On vous demande d'estimer votre performance à ce test. 90% des gens se surévaluent. Où vous situez-vous, honnêtement ?", dimension: "metacognition", choices: [
      { text: "Questionner : Je suis probablement au-dessus de la moyenne mais pas autant que je le pense", scores: { metacognition: 3, resilience: 1 } },
      { text: "Reculer : Les données montrent que je suis probablement mal calibré — je m'engage à vérifier", scores: { metacognition: 3, adaptabilite: 1 } },
      { text: "Endurer : Je suis dans la moyenne, et c'est déjà bien", scores: { resilience: 2, metacognition: 1 } },
      { text: "Créer : Peu importe — ce qui compte est ce que je vais faire avec ce résultat", scores: { creativite: 2, resolution: 1 } }
    ]},
    boss_phenix: { title: "L'épreuve du Phénix", desc: "Inventez un produit qui n'existe pas, en combinant 3 objets du quotidien : une clé, un miroir, et une éponge. Vous avez 30 secondes.", dimension: "creativite", choices: [
      { text: "Imaginer : Le 'RéfléchiClé' — une clé USB avec miroir intégré qui absorbe et refléchit les données environnantes", scores: { creativite: 3, strategie: 1 } },
      { text: "Combiner : Un dispositif de nettoyage qui utilise la lumière réfléchie pour détecter les impuretés et les absorber", scores: { creativite: 3, resolution: 1 } },
      { text: "Évoluer : Une clé qui ouvre les portes et les nettoie, avec un miroir pour voir ce qu'il y a derrière", scores: { creativite: 2, expertise: 1 } },
      { text: "Anticiper : Un outil de diagnostic : la clé accède, le miroir révèle, l'éponge prélève", scores: { strategie: 2, creativite: 2 } }
    ]},
    boss_labyrinthe: { title: "Le défi du Minotaure", desc: "Vous avez 4 projets en parallèle. Projet A : 80% fait, 20% critique restant. B : 50% fait, deadline demain. C : nouveau mais stratégique. D : en feu, client en colère. Allouez vos 8 prochaines heures.", dimension: "resolution", choices: [
      { text: "Structurer : D (3h urgence) → B (3h deadline) → A (1h critique) → C (1h stratégie)", scores: { resolution: 3, strategie: 1 } },
      { text: "Anticiper : D (2h urgence) → A (2h critique) → B (2h deadline) → C (2h long terme)", scores: { strategie: 3, resolution: 1 } },
      { text: "Protéger : D (4h urgence client) → B (3h deadline) → A (1h)", scores: { leadership: 2, resolution: 2 } },
      { text: "Réorienter : Déléguer D, B (4h), A (3h), C (1h vision)", scores: { leadership: 3, resolution: 1 } }
    ]},
    boss_oeil: { title: "Le regard de l'Œil", desc: "Vous regardez une scène pendant 30 secondes. 12 détails changent. Combien allez-vous détecter ? Faites l'effort maximal maintenant.", dimension: "attention", choices: [
      { text: "Focaliser : Scanner méthodiquement zone par zone, sans sauter", scores: { attention: 3, resolution: 1 } },
      { text: "Distribuer : Laisser le regard balayer et capter les anomalies", scores: { attention: 3, creativite: 1 } },
      { text: "Structurer : Diviser l'image en quadrants et comparer", scores: { resolution: 2, attention: 2 } },
      { text: "Questionner : Les détails visuels importent-ils plus que le sens global ?", scores: { metacognition: 2, attention: 1 } }
    ]},
    boss_conseil: { title: "Le jugement du Conseil Suprême", desc: "Vous êtes consultant senior. Un CEO vous demande : 'Dois-je lancer une OPA hostile sur un concurrent plus petit ?' 60% de chances de réussite. Conséquences sociales massives. Que recommandez-vous ?", dimension: "leadership", choices: [
      { text: "Créer : Proposer une alliance d'abord, OPA comme plan B — agrandir le gâteau", scores: { negociation: 3, leadership: 1 } },
      { text: "Anticiper : Analyser les scénarios : succès (intégration), échec (réputation), statu quo (concurrent grandit)", scores: { strategie: 3, metacognition: 1 } },
      { text: "Protéger : Non — les risques humains et réputationnels dépassent le financier", scores: { leadership: 3, resilience: 1 } },
      { text: "Équilibrer : OPA avec plan d'intégration humain — si 60%, on mitige le 40% restant", scores: { strategie: 2, negociation: 2 } }
    ]}
  }
};
