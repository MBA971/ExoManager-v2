const GAME_DATA = {

    world: {
        name: "Nexus Corp",
        tagline: "Votre première semaine. Vos premiers choix. Vos premières conséquences.",
        backstory: "Vous venez d'être nommé manager chez Nexus Corp, une entreprise de 800 personnes. Votre prédécesseur est parti brutalement. L'équipe est fracturée, les projets dérapent, et les tensions politiques sont à fleur de peau. Personne ne vous attend — mais tout le monde vous observe.",
        character: "Nouveau Manager — Équipe Stratégie & Opérations (12 personnes)"
    },

    dimensions: [
        { id: "leadership", name: "Leadership", icon: "👑", color: "#FFD93D" },
        { id: "communication", name: "Communication", icon: "💬", color: "#6C63FF" },
        { id: "empathie", name: "Empathie", icon: "❤️", color: "#FF6B6B" },
        { id: "strategie", name: "Stratégie", icon: "♟️", color: "#00D9FF" },
        { id: "adaptabilite", name: "Adaptabilité", icon: "🔄", color: "#4ECB71" }
    ],

    items: [
        { id: "ecoute_active", name: "Écoute Active", icon: "👂", desc: "Technique de reformulation et validation émotionnelle" },
        { id: "matrice_eisenhower", name: "Matrice d'Eisenhower", icon: "📊", desc: "Priorisation urgent/important" },
        { id: "feedback_360", name: "Feedback 360°", icon: "🔄", desc: "Outil de collecte de feedback multi-sources" },
        { id: "vision_framework", name: "Cadre de Vision", icon: "🎯", desc: "Méthode de construction de vision stratégique" },
        { id: "agile_kit", name: "Kit Agile", icon: "⚡", desc: "Outils de gestion de changement itératif" }
    ],

    dungeons: [
        {
            id: "leadership",
            name: "Le Couloir des Décisions",
            dimension: "leadership",
            icon: "👑",
            color: "#FFD93D",
            description: "Votre première journée. Les couloirs parlent. Votre équipe vous observe.",
            difficulty: "Initiatique",
            roomsCount: 4,
            locked: false
        },
        {
            id: "communication",
            name: "La Salle des Échos",
            dimension: "communication",
            icon: "💬",
            color: "#6C63FF",
            description: "Les mots voyagent vite ici. Certains blessent, d'autres inspirent.",
            difficulty: "Intermédiaire",
            roomsCount: 4,
            locked: true
        },
        {
            id: "empathie",
            name: "Le Jardin des Confidences",
            dimension: "empathie",
            icon: "❤️",
            color: "#FF6B6B",
            description: "Ce que les gens ne disent pas est souvent plus important que ce qu'ils disent.",
            difficulty: "Intermédiaire",
            roomsCount: 4,
            locked: true
        },
        {
            id: "strategie",
            name: "La Tour de Verre",
            dimension: "strategie",
            icon: "♟️",
            color: "#00D9FF",
            description: "Du 15ème étage, tout semble petit. Mais les décisions prises ici ont de longues ombres.",
            difficulty: "Avancé",
            roomsCount: 4,
            locked: true
        },
        {
            id: "adaptabilite",
            name: "Le Labyrinthe",
            dimension: "adaptabilite",
            icon: "🔄",
            color: "#4ECB71",
            description: "Les murs bougent. Les règles changent. Seuls les agiles survivent.",
            difficulty: "Avancé",
            roomsCount: 4,
            locked: true
        }
    ],

    rooms: {
        leadership: [
            {
                id: "r1_corridor",
                name: "Le Couloir",
                location: "Aile Ouest — Niveau 3",
                narrative: "8h47. Vous poussez la porte vitrée de Nexus Corp pour la première fois. Le badge accroché à votre veste est encore chaud de l'imprimante. Le couloir du 3ème étage est calme — trop calme. Les regards se détournent à votre passage. Une assistante se lève précipitamment d'un bureau près de l'ascenseur.",
                scene: "corridor",
                npc: {
                    name: "Sophie",
                    role: "Assistante de Direction — 15 ans d'ancienneté",
                    avatar: "👩‍💼",
                    color: "#A78BFA",
                    lines: [
                        { type: "intro", text: "« Vous êtes le nouveau ? Je suis Sophie. Je... je dois vous prévenir de quelque chose avant que vous n'entriez dans l'open space. »" },
                        { type: "intro", text: "« L'équipe est... tendue. Thomas — votre adjoint — n'a pas parlé à Claire de la compta depuis 3 semaines. Il y a eu un incident pendant la réunion budget. Personne n'ose vous en parler directement. »" },
                        { type: "intro", text: "« Votre prédécesseur aurait ignoré ça. Il disait toujours 'ça se tassera'. Mais ça ne s'est jamais tassé. Qu'est-ce que vous voulez faire ? »" }
                    ]
                },
                choices: [
                    {
                        text: "« Merci Sophie. Je vais parler à Thomas en privé, d'abord. Avant de voir l'équipe. »",
                        scores: { leadership: 3, communication: 1, empathie: 2, strategie: 1, adaptabilite: 0 },
                        reaction: "positive",
                        consequence: "private_first",
                        npcReply: "Sophie sourit pour la première fois. « C'est... c'est exactement ce qu'il fallait faire. Thomas est dans la petite salle de réunion. Il a l'air d'avoir dormi ici. »"
                    },
                    {
                        text: "« Convoquez tout le monde. Réunion d'équipe dans 30 minutes. On met les choses à plat. »",
                        scores: { leadership: 2, communication: 3, empathie: 0, strategie: 1, adaptabilite: 1 },
                        reaction: "neutral",
                        consequence: "public_meeting",
                        npcReply: "Sophie hésite. « Tout le monde ? Déjà le premier jour ? ...Comme vous voulez. Mais Marc ne viendra pas. Il est en arrêt depuis lundi. Stress, d'après le médecin. »"
                    },
                    {
                        text: "« Je prends note. Pour l'instant, montrez-moi les chiffres du dernier trimestre. Les résultats d'abord. »",
                        scores: { leadership: 1, communication: 0, empathie: 0, strategie: 3, adaptabilite: 1 },
                        reaction: "weak",
                        consequence: "results_first",
                        npcReply: "Sophie vous regarde longuement. « ...Les chiffres. Bien sûr. » Elle pose un dossier sur votre bureau sans un mot de plus. Vous sentez son décevoir silencieux."
                    }
                ]
            },
            {
                id: "r2_war_room",
                name: "La Salle de Crise",
                location: "Salle Confluence B — Niveau 3",
                narrative: "11h15. Votre téléphone vibre pour la 4ème fois. Le client principal de l'équipe — le groupe Axiom — menace de rompre le contrat. Le projet phare accuse 3 mois de retard. Marc, le chef de projet, est en arrêt maladie. Personne ne semble savoir qui pilote vraiment.",
                scene: "war_room",
                npc: {
                    name: "Léa",
                    role: "Cheffe de Projet Senior — 4 ans dans l'équipe",
                    avatar: "👩‍💻",
                    color: "#F472B6",
                    lines: [
                        { type: "intro", text: "« Vous êtes au courant pour Axiom ? Le directeur achat m'a appelée ce matin. Il dit qu'il a 'perdu patience'. Il veut parler à quelqu'un qui a le pouvoir de décider. »" },
                        { type: "intro", text: "« Entre nous... Marc gérait tout seul. Personne d'autre n'a la vision complète du projet. J'ai récupéré des morceaux, mais il y a des zones grises. Beaucoup de zones grises. »" },
                        { type: "intro", text: "« Axiom arrive demain à 9h. On a 20 heures pour préparer quelque chose de crédible. Qu'est-ce qu'on fait ? »" }
                    ]
                },
                choices: [
                    {
                        text: "« On ne bluffe pas. On leur montre exactement où on en est, avec un plan concret de rattrapage sur 90 jours. Transparence totale. »",
                        scores: { leadership: 2, communication: 3, empathie: 1, strategie: 2, adaptabilite: 0 },
                        reaction: "positive",
                        consequence: "transparency",
                        npcReply: "Léa se redresse. « Un plan 90 jours ? ...Ça pourrait marcher. Mais il faut que quelqu'un porte la responsabilité du retard. Et ce quelqu'un, c'est vous maintenant. »"
                    },
                    {
                        text: "« Annule la réunion. On n'est pas prêts. Demande un report de 2 semaines et on utilise ce temps pour reconstruire le projet. »",
                        scores: { leadership: 1, communication: 1, empathie: 0, strategie: 3, adaptabilite: 2 },
                        reaction: "neutral",
                        consequence: "delay_request",
                        npcReply: "Léa fronce les sourcils. « Reporter ? Ils vont exploser. Le directeur achat a déjà dit qu'il n'y aurait pas de 'deuxième chance'. On joue avec le feu. »"
                    },
                    {
                        text: "« J'y vais seul. C'est mon premier jour, je ne connais pas les détails. Je vais les écouter et gagner du temps. »",
                        scores: { leadership: 3, communication: 2, empathie: 1, strategie: 0, adaptabilite: 2 },
                        reaction: "neutral",
                        consequence: "solo_meeting",
                        npcReply: "Léa vous fixe. « Seul ? Face au directeur achat d'Axiom ? ...C'est courageux. Ou suicidaire. Mais je prépare tout ce que vous voulez. Dites-moi ce qu'il vous faut. »"
                    }
                ]
            },
            {
                id: "r3_hr_office",
                name: "Le Bureau du DRH",
                location: "Aile RH — Niveau 5",
                narrative: "14h30. Un email du DRH : « Pouvez-vous passer à mon bureau ? Urgent. » Le 5ème étage est silencieux, feutré. Les murs sont couverts de photos d'événements d'entreprise — des visages souriants qui contrastent avec l'atmosphère d'aujourd'hui.",
                scene: "hr_office",
                npc: {
                    name: "David",
                    role: "DRH — 8 ans chez Nexus Corp",
                    avatar: "👨‍💼",
                    color: "#60A5FA",
                    lines: [
                        { type: "intro", text: "« Merci d'être venu rapidement. Je vais être direct. La direction a validé une restructuration de votre département. Vous avez 12 personnes aujourd'hui. Le budget en prévoit 9. »" },
                        { type: "intro", text: "« Trois personnes doivent quitter l'équipe d'ici la fin du trimestre. Je sais que c'est votre premier jour, mais les décisions doivent être prises cette semaine. Les noms sont dans ce dossier. »" },
                        { type: "intro", text: "« Parmi les trois : Karim, qui est en arrêt longue durée pour burn-out. Si vous le gardez, le budget ne passe pas. Si vous le laissez partir... vous savez ce que ça veut dire. »" }
                    ]
                },
                choices: [
                    {
                        text: "« Je refuse de décider aujourd'hui. Je veux rencontrer chaque personne de l'équipe avant de toucher à quiconque. Donnez-moi une semaine. »",
                        scores: { leadership: 3, communication: 1, empathie: 3, strategie: 1, adaptabilite: 1 },
                        reaction: "positive",
                        consequence: "refuse_rush",
                        npcReply: "David soupire. « Une semaine... Ce n'est pas ce que la direction voulait entendre. Mais entre nous ? C'est ce que j'aurais fait. Je vous couvre. Vous avez jusqu'à vendredi. »"
                    },
                    {
                        text: "« Montrez-moi les chiffres de performance de chacun. On prend la décision sur les données, pas sur l'émotion. »",
                        scores: { leadership: 2, communication: 0, empathie: 0, strategie: 3, adaptabilite: 1 },
                        reaction: "neutral",
                        consequence: "data_driven",
                        npcReply: "David ouvre un classeur épais. « Les données... Karim était le meilleur performer il y a 6 mois. Puis le burn-out. Les chiffres ne racontent pas toute l'histoire, vous savez. »"
                    },
                    {
                        text: "« Karim est en arrêt maladie. Le licencier maintenant serait un désastre humain et juridique. Proposez-moi une alternative budgétaire. »",
                        scores: { leadership: 2, communication: 2, empathie: 3, strategie: 2, adaptabilite: 2 },
                        reaction: "positive",
                        consequence: "protect_karim",
                        npcReply: "David se penche en avant. « Vous connaissez le droit du travail, vous. ...Il y a une option. Redéployer Marc — le chef de projet en arrêt — sur un autre poste. Mais ça veut dire trouver quelqu'un pour le remplacer. Vite. »"
                    }
                ]
            },
            {
                id: "r4_boss_comex",
                name: "Le COMEX",
                location: "Salle du Conseil — Niveau 12",
                isBoss: true,
                narrative: "17h00. Un message du PDG : « J'ai entendu parler de votre première journée. Passez me voir avant 18h. J'ai 20 minutes. » Le 12ème étage. La porte en chêne massif. À l'intérieur, le PDG vous attend, entouré de rapports que vous n'avez jamais vus.",
                scene: "boardroom",
                npc: {
                    name: "Mme Laurent",
                    role: "PDG — Nexus Corp — 22 ans de carrière",
                    avatar: "👩‍💼",
                    color: "#F59E0B",
                    lines: [
                        { type: "intro", text: "« Asseyez-vous. Je ne vais pas y aller par quatre chemins. Votre prédécesseur a laissé un département en ruine. Le client Axiom est à deux doigts de partir. L'équipe est démoralisée. Et le budget doit être coupé. »" },
                        { type: "intro", text: "« Je vous ai choisi pour une raison simple : vous n'êtes pas comme les autres. Maintenant prouvez-le. Qu'est-ce que vous allez faire dans vos 30 premiers jours ? »" },
                        { type: "intro", text: "« Et ne me parlez pas de 'faire un diagnostic'. J'ai besoin d'action, pas de PowerPoint. »" }
                    ]
                },
                choices: [
                    {
                        text: "« 30 jours. Semaine 1 : je rencontre chaque membre de l'équipe. Semaine 2 : plan de sauvetage Axiom. Semaine 3-4 : restructuration budgétaire. Je vous envoie un point hebdomadaire. »",
                        scores: { leadership: 3, communication: 2, empathie: 2, strategie: 3, adaptabilite: 1 },
                        reaction: "positive",
                        consequence: "structured_plan",
                        npcReply: "Mme Laurent hoche lentement la tête. « Structuré. Précis. Avec un reporting. ...Ça me plaît. Mais si Axiom part avant la semaine 2, on n'aura pas de semaine 3. Soyez rapide. »"
                    },
                    {
                        text: "« Je ne vais pas vous promettre un plan parfait en 30 jours. Je vais vous promettre une chose : dans 30 jours, cette équipe sera soudée et Axiom sera rassuré. Pas forcément guéri — mais rassuré. »",
                        scores: { leadership: 3, communication: 3, empathie: 1, strategie: 1, adaptabilite: 3 },
                        reaction: "positive",
                        consequence: "bold_promise",
                        npcReply: "Un demi-sourire. « Vous êtes honnête. C'est rare ici. Très bien. Mais 'rassuré' ne suffit pas à payer les factures. Je veux un plan concret sur ma table dans 2 semaines. »"
                    },
                    {
                        text: "« Madame Laurent, avant de vous parler de mon plan, j'ai besoin de comprendre le vôtre. Où voyez-vous ce département dans 12 mois ? »",
                        scores: { leadership: 2, communication: 2, empathie: 0, strategie: 3, adaptabilite: 2 },
                        reaction: "neutral",
                        consequence: "ask_vision",
                        npcReply: "Elle vous regarde droit dans les yeux. Pendant 5 secondes de silence. « ...Personne ne m'a posé cette question depuis 3 ans. » Elle se lève. « Revenez me voir vendredi. Avec VOTRE vision. Si elle me plaît, vous aurez les coudées franches. »"
                    }
                ]
            }
        ]
    },

    consequenceMap: {
        private_first: { trustDelta: 2, teamMorale: 1, label: "Approche individuelle" },
        public_meeting: { trustDelta: 0, teamMorale: -1, label: "Approche collective" },
        results_first: { trustDelta: -2, teamMorale: -1, label: "Priorité résultats" },
        transparency: { clientTrust: 2, teamMorale: 1, label: "Transparence client" },
        delay_request: { clientTrust: -1, teamMorale: 0, label: "Report stratégique" },
        solo_meeting: { clientTrust: 0, teamMorale: 1, label: "Prise de risque solo" },
        refuse_rush: { trustDelta: 2, teamMorale: 2, label: "Reflexion avant action" },
        data_driven: { trustDelta: 0, teamMorale: -1, label: "Décision par les données" },
        protect_karim: { trustDelta: 3, teamMorale: 2, label: "Protection humaine" },
        structured_plan: { ceoTrust: 2, label: "Plan structuré" },
        bold_promise: { ceoTrust: 1, label: "Promesse audacieuse" },
        ask_vision: { ceoTrust: 1, label: "Alignement stratégique" }
    }
};
