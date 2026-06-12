const GAME_DATA = {
    epreuves: [
        {
            id: "leadership_decision",
            name: "Leadership & Décision",
            icon: "👑",
            color: "#FFD93D",
            tagline: "Trancher, assumer, protéger son équipe",
            illustration: "leadership_epreuve",
            challenges: ["intercontrat", "client_exigeant", "rotation", "chargeabilite", "politique", "up_or_out", "croissance_rapide", "burnout", "recrutement_masse", "benevole"]
        },
        {
            id: "communication_influence",
            name: "Communication & Influence",
            icon: "💬",
            color: "#6C63FF",
            tagline: "Convaincre, transparter, gérer les messages",
            illustration: "communication_epreuve",
            challenges: ["client_exigeant", "presentation", "client_crise", "compliance", "silo", "reforme", "culture_ancree", "benevole", "gouvernance", "independance"]
        },
        {
            id: "empathie_humain",
            name: "Empathie & Humain",
            icon: "❤️",
            color: "#FF6B6B",
            tagline: "Écouter, accompagner, prévenir l'épuisement",
            illustration: "empathie_epreuve",
            challenges: ["intercontrat", "rotation", "hierarchie", "burnout", "recrutement_masse", "burnout_ideologique", "mission_vs_moyens", "surcharge", "saisonnalite", "cloture"]
        },
        {
            id: "strategie_vision",
            name: "Stratégie & Vision",
            icon: "♟️",
            color: "#00D9FF",
            tagline: "Anticiper, structurer, naviguer l'incertitude",
            illustration: "strategie_epreuve",
            challenges: ["competence", "chargeabilite", "transformation", "reglementation", "isolement", "tja", "multi_client", "croissance_rapide", "pivot", "dette_tech"]
        },
        {
            id: "adaptabilite_changement",
            name: "Adaptabilité & Changement",
            icon: "🔄",
            color: "#4ECB71",
            tagline: "Pivoter, innover, transformer les contraintes",
            illustration: "adaptabilite_epreuve",
            challenges: ["competence", "politique", "transformation", "reglementation", "lenteur", "reforme", "culture_ancree", "pivot", "dette_tech", "imposteur"]
        },
        {
            id: "crisis_pressure",
            name: "Crise & Pression",
            icon: "🔥",
            color: "#FF9F43",
            tagline: "Gérer l'urgence, les conflits et les situations extrêmes",
            illustration: "crisis_epreuve",
            challenges: ["client_crise", "up_or_out", "silo", "surcharge", "saisonnalite", "cloture", "independance", "burnout_ideologique", "gouvernance", "budget"]
        }
    ],

    companies: [
        {
            id: "esn",
            name: "ESN / SSII",
            icon: "💻",
            color: "#6C63FF",
            tagline: "Chargeabilité, intercontrats, clients exigeants",
            illustration: "esn",
            context: "Vous managez une équipe de consultants chez un ESN. La pression de la chargeabilité est constante, les clients changent, et l'intercontrat est l'ennemi n°1.",
            challenges: ["intercontrat", "client_exigeant", "rotation", "competence", "chargeabilite"]
        },
        {
            id: "conseil",
            name: "Cabinet de Conseil",
            icon: "📊",
            color: "#00D9FF",
            tagline: "Politique interne, up-or-out, présentations au COMEX",
            illustration: "conseil",
            context: "Vous êtes manager dans un cabinet de conseil strategy/management. Le modèle up-or-out impose une pression constante, et les enjeux politiques sont omniprésents.",
            challenges: ["politique", "up_or_out", "presentation", "client_crise", "junior_senior"]
        },
        {
            id: "banque",
            name: "Grande Banque",
            icon: "🏦",
            color: "#FFD93D",
            tagline: "Compliance, silos, culture hiérarchique lourde",
            illustration: "banque",
            context: "Vous évoluez dans une grande banque. Les processus sont lourds, la compliance surveille tout, et les silos entre départements rendent la collaboration complexe.",
            challenges: ["compliance", "silo", "hierarchie", "transformation", "reglementation"]
        },
        {
            id: "independant",
            name: "Indépendant / Freelance",
            icon: "🛡️",
            color: "#4ECB71",
            tagline: "Solo, isolement, gestion du TJA, multi-projets",
            illustration: "independant",
            context: "Vous êtes consultant indépendant. Vous gérez vos clients, votre TJA, votre veille, et votre isolement professionnel au quotidien.",
            challenges: ["isolement", "tja", "multi_client", "imposteur", "perequation"]
        },
        {
            id: "tech_scale",
            name: "Tech Scale-up",
            icon: "🚀",
            color: "#FF6B6B",
            tagline: "Croissance rapide, pivots, dette technique",
            illustration: "scaleup",
            context: "Vous managez dans une scale-up tech. La croissance est explosive, les process n'ont pas suivi, et la dette technique s'accumule.",
            challenges: ["croissance_rapide", "pivot", "dette_tech", "burnout", "recrutement_masse"]
        },
        {
            id: "public",
            name: "Secteur Public",
            icon: "🏛️",
            color: "#C4A3FF",
            tagline: "Contraintes statutaires, lenteur, réforme permanente",
            illustration: "public",
            context: "Vous managez dans la fonction publique. Les statuts protègent mais freinent, les réformes s'empilent, et la culture du changement est résistante.",
            challenges: ["statut", "lenteur", "reforme", "budget_zero", "culture_ancree"]
        },
        {
            id: "audit",
            name: "Cabinet d'Audit",
            icon: "🔍",
            color: "#FF9F43",
            tagline: "Saisonnalité, pression clôture, indépendance",
            illustration: "audit",
            context: "Vous êtes manager dans un cabinet d'audit. La saisonnalité est écrasante, la clôture ne pardonne pas, et l'indépendance est un équilibre permanent.",
            challenges: ["saisonnalite", "cloture", "independance", "surcharge", "rotation"]
        },
        {
            id: "ngo",
            name: "ONG / Association",
            icon: "🌍",
            color: "#26DE81",
            tagline: "Missions impact, moyens faibles, bénévoles",
            illustration: "ngo",
            context: "Vous coordonnez dans une ONG. Les moyens sont faibles, les bénévoles engagés mais volatils, et la mission est la seule boussole.",
            challenges: ["benevole", "budget", "mission_vs_moyens", "burnout_ideologique", "gouvernance"]
        }
    ],

    dimensions: [
        { id: "leadership", name: "Leadership", icon: "👑", color: "#FFD93D" },
        { id: "communication", name: "Communication", icon: "💬", color: "#6C63FF" },
        { id: "empathie", name: "Empathie", icon: "❤️", color: "#FF6B6B" },
        { id: "strategie", name: "Stratégie", icon: "♟️", color: "#00D9FF" },
        { id: "adaptabilite", name: "Adaptabilité", icon: "🔄", color: "#4ECB71" }
    ],

    scenarioTemplates: {
        intercontrat: [
            { title: "Le vide entre deux missions", desc: "Votre meilleur consultant, Thomas, est en intercontrat depuis 3 semaines. Il perd confiance, ses compétences s'effritent, et les RH commencent à poser des questions.", dimension: "empathie" },
            { title: "Le client qui annule", desc: "Le client principal de votre équipe annule sa mission à 2 semaines du démarrage. Vous avez 5 consultants à replacer en urgence.", dimension: "strategie" },
            { title: "L'intercontrat honteux", desc: "Un senior expérimenté est en intercontrat mais le cache à l'équipe par fierté. Vous l'avez découvert par hasard.", dimension: "communication" }
        ],
        client_exigeant: [
            { title: "Le client insatiable", desc: "Le client réclame des livrables non prévus au contrat. Votre consultant est épuisé mais le compte manager pousse pour dire oui.", dimension: "leadership" },
            { title: "Le feedback cinglant", desc: "Le DSI client a humilié votre consultant en réunion de suivi. Le consultant veut démissionner du projet.", dimension: "empathie" },
            { title: "Le scope qui gonfle", desc: "Le client élargit constamment le périmètre sans accepter de budget supplémentaire. Votre équipe fait des heures sup non facturées.", dimension: "strategie" }
        ],
        rotation: [
            { title: "L'exode des bons", desc: "Trois de vos meilleurs consultants ont reçu des offres concurrentes le même mois. L'hémorragie menace.", dimension: "leadership" },
            { title: "Le junior qui part", desc: "Un junior de 8 mois annonce son départ pour un salaire +30% ailleurs. Vous avez investi massivement dans sa montée en compétences.", dimension: "strategie" },
            { title: "La lettre de démission groupée", desc: "Deux consultants de votre équipe menacent de démissionner ensemble si vous ne réglez pas un problème récurrent avec le client.", dimension: "communication" }
        ],
        competence: [
            { title: "L'obsolescence silencieuse", desc: "Votre équipe maîtrise une techno qui devient obsolète. Les clients demandent des compétences sur le nouveau stack, mais personne n'a le temps de se former.", dimension: "strategie" },
            { title: "Le faux expert", desc: "Un consultant a gonflé son CV. Le client s'en est aperçu lors d'une mise en situation technique.", dimension: "communication" },
            { title: "Le gap générationnel", desc: "Les seniors maîtrisent le métier mais pas les outils modernes. Les juniors sont à l'aise avec les outils mais manquent de vision métier.", dimension: "adaptabilite" }
        ],
        chargeabilite: [
            { title: "Le taux qui tue", desc: "Le directeur commercial exige 95% de chargeabilité. Votre équipe est à 88% et vous refusez de sacrifier la formation.", dimension: "leadership" },
            { title: "Vendredi c'est formation", desc: "Le DRH a bloqué les formations le vendredi. Les commerciaux refusent car c'est un jour facturable.", dimension: "strategie" },
            { title: "Le bench visible", desc: "Le tableau de chargeabilité est affiché dans l'open space. Ceux en intercontrat sont stigmatisés.", dimension: "empathie" }
        ],
        politique: [
            { title: "La guerre des partis", desc: "Deux partners se disputent le lead sur un marché. Votre équipe est tirée dans les deux directions.", dimension: "leadership" },
            { title: "Le briefing de couloir", desc: "Un partner vous demande de modifier les conclusions d'un rapport pour favoriser son agenda. C'est subtil mais les données ne supportent pas la conclusion.", dimension: "communication" },
            { title: "L'allié qui bascule", desc: "Votre principal allié au COMEX change soudainement de position sur votre projet, sans explication.", dimension: "adaptabilite" }
        ],
        up_or_out: [
            { title: "Le non-promu précieux", desc: "Un manager expérimenté n'a pas été promu partner. Il est brillant mais ne joue pas le jeu politique. L'up-or-out exige une décision.", dimension: "leadership" },
            { title: "Le jeuni sur la corde raide", desc: "Une consultante junior est sur le fil du up-or-out. Ses notes sont moyennes mais elle apporte une diversité critique à l'équipe.", dimension: "empathie" },
            { title: "Le signal de sortie", desc: "Un senior associate performant mais atypique reçoit le signal indirect qu'il devrait partir. C'est la culture maison mais vous trouvez ça destructeur.", dimension: "communication" }
        ],
        presentation: [
            { title: "Le COMEX hostile", desc: "Vous devez présenter une stratégie de transformation au COMEX. Le CFO est connu pour détruire les présentations en 2 questions.", dimension: "communication" },
            { title: "La slide de trop", desc: "Votre équipe a préparé 80 slides pour une présentation de 20 minutes. Le partner veut tout garder.", dimension: "strategie" },
            { title: "Le speaker improvisé", desc: "Le partner vous demande de présenter à sa place devant le CE client demain matin. Vous ne maîtrisez pas tous les sujets.", dimension: "adaptabilite" }
        ],
        client_crise: [
            { title: "Le PDG en colère", desc: "Le PDG client vous convoque d'urgence. Les résultats du projet sont en deçà des promesses faites par le partner lors du pitch.", dimension: "communication" },
            { title: "La facture contestée", desc: "Le client conteste 40% de la dernière facture. Vos consultants ont bien travaillé mais les timesheets sont approximatives.", dimension: "leadership" },
            { title: "Le sauvetage impossible", desc: "On vous demande de reprendre un projet livré par un concurrent qui a échoué. Les délais sont impossibles et le client est méfiant.", dimension: "strategie" }
        ],
        junior_senior: [
            { title: "Le senior qui ne transmet pas", desc: "Un senior garde ses connaissances pour rester irremplaçable. Les juniors stagnent et se découragent.", dimension: "leadership" },
            { title: "Le junior plus fort", desc: "Un junior fraîchement diplômé surpasse un senior de 10 ans sur les nouveaux outils. Le senior le vit très mal.", dimension: "empathie" },
            { title: "Le prix de l'expérience", desc: "Le client refuse de payer le taux senior pour une mission. Vous devez décider : envoyer un junior moins cher ou renégocier.", dimension: "strategie" }
        ],
        compliance: [
            { title: "Le contrôle bloquant", desc: "La compliance bloque un livrable client depuis 3 semaines pour un détail de formulation. Le client menace de pénalités.", dimension: "communication" },
            { title: "La règle absurde", desc: "Une nouvelle réglementation interne impose un processus qui ajoute 2 semaines à chaque déploiement. L'équipe est exaspérée.", dimension: "adaptabilite" },
            { title: "Le shortcut tentant", desc: "Un vice-président vous demande de contourner un process compliance pour accélérer un deal stratégique.", dimension: "leadership" }
        ],
        silo: [
            { title: "La tour de Babel", desc: "Votre projet nécessite la collaboration de 3 départements qui ne se parlent pas. Chacun protège son budget.", dimension: "communication" },
            { title: "Le projet partagé", desc: "On vous confie un projet transverse mais aucun département ne veut vous donner les ressources promises.", dimension: "strategie" },
            { title: "Le chef sans territoire", desc: "Vous avez la responsabilité d'un projet inter-départements mais aucune autorité hiérarchique sur les contributeurs.", dimension: "leadership" }
        ],
        hierarchie: [
            { title: "Le N+3 qui micro-manage", desc: "Un directeur général intervient directement sur les détails de votre projet, court-circuitant la chaîne hiérarchique.", dimension: "leadership" },
            { title: "L'info tronquée", desc: "Votre N+1 filtre les remontées au DG. Votre équipe voit les problèmes mais ils n'arrivent jamais à la décision.", dimension: "communication" },
            { title: "Le promoteur silencieux", desc: "Un cadre performant mais introverti est systématiquement ignoré pour les promotions au profit de personnes plus visibles.", dimension: "empathie" }
        ],
        transformation: [
            { title: "Le numérique fantôme", desc: "Le groupe a lancé une 'transformation digitale' avec grandes annonces. 18 mois après, rien n'a changé dans les faits.", dimension: "strategie" },
            { title: "Le résistant du siècle", desc: "Le directeur historique d'un département bloque toute initiative de modernisation. Il a 30 ans d'ancienneté et un réseau immense.", dimension: "adaptabilite" },
            { title: "Le budget qui fond", desc: "Le budget transformation a été réduit de 60% en plein milieu du programme. Les équipes sont démotivées.", dimension: "leadership" }
        ],
        reglementation: [
            { title: "La nouvelle directive", desc: "Une directive européenne impose des changements profonds dans 6 mois. Personne ne sait par où commencer.", dimension: "strategie" },
            { title: "Le délai impossible", desc: "Le régulateur avance la date de conformité de 6 mois. L'équipe n'a pas les ressources pour absorber le choc.", dimension: "adaptabilite" },
            { title: "L'interprétation divergente", desc: "La juridique et la business line ont des lectures opposées de la nouvelle réglementation. Vous êtes au milieu.", dimension: "communication" }
        ],
        isolement: [
            { title: "Le sans-filet", desc: "Vous n'avez plus de réseau interne depuis votre passage en freelance. Un client met fin à son contrat brutalement.", dimension: "adaptabilite" },
            { title: "Le déjeuner solo", desc: "Cela fait 6 mois que vous travaillez seul. Vous sentez votre jugement s'altérer sans regard extérieur.", dimension: "empathie" },
            { title: "Le conseil qui manque", desc: "Face à un client difficile, vous n'avez personne de confiance pour valider votre approche stratégique.", dimension: "strategie" }
        ],
        tja: [
            { title: "Le mois creux", desc: "Votre TJA tombe à 60%. Vous avez 2 mois de trésorerie avant la zone rouge. Un client potentiel tarde à signer.", dimension: "strategie" },
            { title: "Le client trop gros", desc: "Un client représente 80% de votre CA. S'il part, c'est la catastrophe. Mais il exige des conditions de plus en plus défavorables.", dimension: "leadership" },
            { title: "La négociation miroir", desc: "Un prospect veut négocier votre TJM à la baisse. C'est un gros contrat mais accepter dévalorise votre positionnement.", dimension: "communication" }
        ],
        multi_client: [
            { title: "Le planning impossible", desc: "Trois clients veulent votre attention en même temps cette semaine. Physiquement et mentalement, c'est infaisable.", dimension: "strategie" },
            { title: "Le conflit d'intérêt", desc: "Deux clients potentiels sont concurrents directs. Accepter les deux pose un problème d'éthique, refuser l'un vous prive de revenus.", dimension: "leadership" },
            { title: "Le client fantôme", desc: "Un client ne répond plus depuis 3 semaines mais son contrat est toujours actif. Facturer ou pas ?", dimension: "communication" }
        ],
        imposteur: [
            { title: "Le syndrome installé", desc: "Vous êtes invité à parler dans une conférence. Le syndrome de l'imposteur vous paralyse : 'je ne suis pas légitime'.", dimension: "leadership" },
            { title: "La comparaison toxique", desc: "Sur LinkedIn, vos pairs affichent des succès en continu. Vous vous sentez en retard malgré des résultats solides.", dimension: "empathie" },
            { title: "Le faux niveau", desc: "Vous avez vendu une mission qui dépasse légèrement votre zone de confort technique. Le premier atelier est dans 3 jours.", dimension: "adaptabilite" }
        ],
        perequation: [
            { title: "Le mois à 2", desc: "Vous n'avez facturé que 2 jours ce mois. Le loyer, l'URSSAF, la mutuelle tombent quand même.", dimension: "strategie" },
            { title: "La tentation salariale", desc: "Une entreprise vous propose un CDI attractif. Après 18 mois de freelance, la stabilité est tentante mais la liberté vous manque.", dimension: "adaptabilite" },
            { title: "La formation non financée", desc: "Vous avez besoin d'une certification coûteuse mais entre deux missions, le budget et le temps manquent.", dimension: "strategie" }
        ],
        croissance_rapide: [
            { title: "L'équipe qui double", desc: "Votre équipe passe de 8 à 20 personnes en 4 mois. Les process n'ont pas suivi et la culture se dilue.", dimension: "leadership" },
            { title: "Le système qui craque", desc: "L'infrastructure technique n'absorbe plus la croissance. 3 pannes critiques ce mois. Les clients s'énervent.", dimension: "strategie" },
            { title: "Le recrutement express", desc: "Vous devez embaucher 5 personnes en 1 mois. La tentation de baisser la barre de qualité est forte.", dimension: "adaptabilite" }
        ],
        pivot: [
            { title: "Le virage à 180°", desc: "Le CEO annonce un pivot complet de l'offre. 6 mois de travail de l'équipe sont obsolètes du jour au lendemain.", dimension: "communication" },
            { title: "Le fondateur qui change d'avis", desc: "Pour la 3ème fois ce trimestre, le CEO réoriente la stratégie. L'équipe ne suit plus.", dimension: "leadership" },
            { title: "Le marché qui bascule", desc: "L'IA menace votre cœur de marché. L'équipe est tiraillée entre défendre l'existant et innover.", dimension: "strategie" }
        ],
        dette_tech: [
            { title: "La cascade de bugs", desc: "La dette technique accumulée provoque une cascade de bugs en production. Le client principal menace de partir.", dimension: "strategie" },
            { title: "Le refactoring interdit", desc: "L'équipe tech demande 2 mois de refactoring. Le product owner refuse : 'on doit livrer des features'.", dimension: "communication" },
            { title: "Le crash du vendredi", desc: "Un déploiement a planté le service 4h. C'est la 3ème fois ce mois. La confiance du client est au plus bas.", dimension: "leadership" }
        ],
        burnout: [
            { title: "Le signal d'alarme", desc: "Votre meilleure élève, Sarah, a perdu 5kg, travaille le week-end et pleure aux toilettes. Elle dit que tout va bien.", dimension: "empathie" },
            { title: "L'absentéisme mystère", desc: "3 arrêts maladie en 1 mois dans votre équipe. Les médecins parlent de burn-out mais personne ne veut l'admettre.", dimension: "leadership" },
            { title: "La culture de la surcharge", desc: "Le CEO vante publiquement ceux qui font des nuits blanches. Vous voyez l'équipe s'épuiser mais contredire le boss est risqué.", dimension: "communication" }
        ],
        recrutement_masse: [
            { title: "L'onboarding expéditif", desc: "15 nouvelles personnes arrivent ce mois. L'onboarding dure 2 heures au lieu de 2 jours. L'intégration est chaos.", dimension: "leadership" },
            { title: "Le mauvais recrutement", desc: "Vous avez embauché en urgence un profil qui ne correspond pas du tout à la culture. L'équipe le rejette.", dimension: "empathie" },
            { title: "La promesse non tenue", desc: "Pendant le recrutement, on a promis du remote à 100%. Le CEO revient dessus 1 mois après l'arrivée.", dimension: "communication" }
        ],
        statut: [
            { title: "L'inamovible", desc: "Un agent titulaire refuse ouvertement de suivre la nouvelle méthode. Vous ne pouvez ni le licencier ni le déplacer.", dimension: "leadership" },
            { title: "La prime impossible", desc: "Vous ne pouvez pas récompenser les performeurs par des primes. Le statut impose l'égalité de traitement.", dimension: "strategie" },
            { title: "Le fonctionnaire détaché", desc: "Un cadre détaché du ministère impose sa vision sans comprendre le terrain. Son autorité statutaire est absolue.", dimension: "communication" }
        ],
        lenteur: [
            { title: "Le projet qui s'endort", desc: "Votre projet est bloqué depuis 6 mois par une validation hiérarchique. Personne ne sait quand la décision viendra.", dimension: "adaptabilite" },
            { title: "Le comité permanent", desc: "Chaque décision nécessite un comité qui se réunit tous les 2 mois. L'équipe est paralysée entre les sessions.", dimension: "strategie" },
            { title: "La signature introuvable", desc: "Un dossier attend la signature du directeur depuis 4 semaines. Le dossier est complet, le directeur est 'en déplacement'.", dimension: "communication" }
        ],
        reforme: [
            { title: "La 47ème réforme", desc: "Nouvelle réforme structurelle annoncée. L'équipe est cynique : 'on a vu les 46 précédentes, rien n'a changé'.", dimension: "communication" },
            { title: "Le discours vs la réalité", desc: "Le ministre annonce l'innovation et l'agilité. Le même jour, une circulaire impose un processus de validation en 12 étapes.", dimension: "adaptabilite" },
            { title: "Le changement forcé", desc: "Une réforme impose un nouvel outil à toute la direction. Les agents n'ont été ni consultés ni formés.", dimension: "empathie" }
        ],
        budget_zero: [
            { title: "Le budget amputé", desc: "Votre budget opérationnel est réduit de 30% en milieu d'année. Les projets en cours doivent continuer.", dimension: "strategie" },
            { title: "L'innovation sans moyens", desc: "On vous demande d'innover mais avec 0 budget. 'Soyez créatifs' est la réponse à chaque demande de moyens.", dimension: "leadership" },
            { title: "Le matériel obsolète", desc: "L'équipe travaille sur des PC de 8 ans. Les demandes de renouvellement sont classées 'non prioritaire'.", dimension: "empathie" }
        ],
        culture_ancree: [
            { title: "Le 'on a toujours fait comme ça'", desc: "Toute proposition de changement se heurte à : 'ça fait 20 ans qu'on fait comme ça et ça fonctionne'.", dimension: "adaptabilite" },
            { title: "Le réseau informel", desc: "Les vraies décisions se prennent au café du 3ème étage entre les anciens. Les jeunes n'y ont pas accès.", dimension: "communication" },
            { title: "Le changement qui dérange", desc: "Vous proposez une nouvelle organisation. Un collectif interne se mobilise secrètement contre vous.", dimension: "leadership" }
        ],
        saisonnalite: [
            { title: "La clôture qui écrase", desc: "C'est la saison de clôture. 12h/jour pendant 3 mois. Un collaborateur s'effondre en réunion.", dimension: "empathie" },
            { title: "Le creux mortel", desc: "Entre deux saisons, le cabinet est en sous-activité. Les managers se battent pour affecter leurs équipes.", dimension: "strategie" },
            { title: "Le planning de guerre", desc: "La planification des missions de clôture est un casse-tête : 60 consultants, 30 missions, des contraintes partout.", dimension: "leadership" }
        ],
        cloture: [
            { title: "L'erreur de dernière minute", desc: "2 jours avant la signature du rapport, vous découvrez une erreur matérielle dans les travaux. La rectification est complexe.", dimension: "communication" },
            { title: "Le client qui retarde", desc: "Le client fournit les documents avec 3 semaines de retard. La deadline légale ne bouge pas.", dimension: "strategie" },
            { title: "Le point de contrôle bloquant", desc: "Un point de contrôle qualité révèle des lacunes. Le partner refuse de signer tant que ce n'est pas parfait.", dimension: "leadership" }
        ],
        independance: [
            { title: "Le client trop proche", desc: "Un client vous offre des invitations à des événements et des cadeaux. La frontière entre relation professionnelle et personnelle s'estompe.", dimension: "leadership" },
            { title: "La pression du chiffre", desc: "Le partner vous demande de qualifier un doute comme 'observation mineure' pour ne pas perdre le renouvellement du mandat.", dimension: "communication" },
            { title: "Le conflit d'intérêt caché", desc: "Vous découvrez que le directeur financier du client audité est un ancien du cabinet. L'équipe ne le sait pas.", dimension: "strategie" }
        ],
        surcharge: [
            { title: "Le 80ème heure", desc: "Un manager de votre équipe en est à 80h/semaine depuis 6 semaines. Il refuse d'admettre que c'est insoutenable.", dimension: "empathie" },
            { title: "La mission en trop", desc: "On vous affecte une 5ème mission alors que vous êtes déjà à 110% de votre capacité.", dimension: "communication" },
            { title: "Le choix impossible", desc: "Deux missions critiques tombent en même temps. Vous ne pouvez en honorer qu'une. L'autre client sera lésé.", dimension: "strategie" }
        ],
        benevole: [
            { title: "Le bénévole incontrôlable", desc: "Votre meilleur bénévole est passionné mais prend des libertés dangereuses avec l'image de l'organisation.", dimension: "leadership" },
            { title: "Le bénévole fantôme", desc: "Un bénévole clé disparaît sans prévenir. Tout un programme est paralysé.", dimension: "adaptabilite" },
            { title: "La fracture salarie-benevole", desc: "Les bénévoles estiment que les salariés sont 'payés pour rien'. Les salariés trouvent les bénévoles incompétents.", dimension: "communication" }
        ],
        budget: [
            { title: "Le budget qui fond", desc: "Le budget opérationnel est réduit de 40%. Vous devez choisir entre couper des programmes ou licencier.", dimension: "strategie" },
            { title: "Le financement précaire", desc: "Le financement principal est reconductible chaque année. L'incertitude empêche tout recrutement pérenne.", dimension: "leadership" },
            { title: "Le donateur exigeant", desc: "Un donateur majeur veut diriger les programmes. Sa vision est en contradiction avec votre mission.", dimension: "communication" }
        ],
        mission_vs_moyens: [
            { title: "La mission impossible", desc: "Le CA lance un programme ambitieux sans moyens supplémentaires. L'équipe est déjà à 120% de charge.", dimension: "strategie" },
            { title: "Le bénéficiaire ignoré", desc: "Les statistiques montrent que vos programmes n'atteignent pas les bénéficiaires ciblés. L'équipe refuse d'admettre l'échec.", dimension: "communication" },
            { title: "Le compromis éthique", desc: "Pour obtenir un financement, il faut accepter des conditions qui détournent légèrement votre mission originelle.", dimension: "leadership" }
        ],
        burnout_ideologique: [
            { title: "L'épuisement par conviction", desc: "L'équipe s'investit au-delà du raisonnable par conviction. Des signes de burn-out sont visibles mais personne ne veut s'arrêter.", dimension: "empathie" },
            { title: "Le désespoir silencieux", desc: "Face à l'ampleur des problèmes, une collaboratrice sombre dans le cynisme. Elle reste mais est désengagée.", dimension: "empathie" },
            { title: "Le missionnaire épuisé", desc: "Après 5 ans sur le terrain, un cadre clé veut tout quitter. 'Je n'ai plus l'impression de servir à quelque chose.'", dimension: "leadership" }
        ],
        gouvernance: [
            { title: "Le CA déconnecté", desc: "Le Conseil d'Administration prend des décisions sans consulter le terrain. L'équipe est frustrée.", dimension: "communication" },
            { title: "Le fondateur omniprésent", desc: "Le fondateur, officiellement retiré, intervient chaque jour dans les opérations et contourne votre autorité.", dimension: "leadership" },
            { title: "La gouvernance floue", desc: "Personne ne sait vraiment qui décide quoi. Le CA, le directeur, les salariés et les bénévoles se marchent dessus.", dimension: "strategie" }
        ]
    },

    choiceStyles: {
        leadership: [
            { prefix: "Trancher", patterns: ["Imposer votre décision et assumer", "Prendre le lead et mobiliser l'équipe", "Trancher rapidement et communiquer la décision", "Affirmer votre position avec conviction"] },
            { prefix: "Protéger", patterns: ["Protéger votre équipe en fixant des limites claires", "Prendre la responsabilité devant la direction", "Faire front commun et défendre l'équipe", "Couvrir l'équipe et absorber la pression"] },
            { prefix: "Arbitrer", patterns: ["Choisir le moindre mal et l'assumer", "Prioriser avec transparence les critères de choix", "Arbitrer en faveur du long terme", "Décider en concertation mais trancher seul"] }
        ],
        communication: [
            { prefix: "Éclairer", patterns: ["Organiser une réunion transparente pour informer", "Expliquer le contexte et le 'pourquoi' avant le 'quoi'", "Partager l'information complète sans filtre", "Présenter les faits avec un plan d'action clair"] },
            { prefix: "Écouter", patterns: ["Organiser un atelier d'écoute pour comprendre les attentes", "Faire un tour de table pour entendre chaque position", "Recueillir les feedbacks individuels avant de décider", "Créer un espace de parole safe"] },
            { prefix: "Relayer", patterns: ["Remonter le problème à la bonne décision avec des faits", "Servir de traducteur entre deux parties", "Faciliter un échange direct entre les concernés", "Faire le pont entre le terrain et la direction"] }
        ],
        empathie: [
            { prefix: "Accompagner", patterns: ["Proposer un 1-to-1 bienveillant pour comprendre", "Offrir du soutien concret sans juger", "Adapter la charge et proposer un plan de récupération", "Écouter d'abord, solutionner ensuite"] },
            { prefix: "Valider", patterns: ["Reconnaître l'émotion avant de chercher des solutions", "Normaliser le sentiment : 'c'est légitime de ressentir ça'", "Montrer que vous prenez la situation au sérieux", "Valider l'expérience vécue par la personne"] },
            { prefix: "Soulager", patterns: ["Redistribuer la charge pour alléger immédiatement", "Donner du temps et de l'espace sans pression", "Offrir une perspective à court terme pour réduire l'anxiété", "Créer un filet de sécurité concret"] }
        ],
        strategie: [
            { prefix: "Structurer", patterns: ["Analyser les données avant de décider", "Construire un plan par phases avec des KPIs", "Prioriser avec une matrice impact/effort", "Proposer un MVP pour valider avant de s'engager"] },
            { prefix: "Anticiper", patterns: ["Préparer un plan B dès maintenant", "Diversifier les options pour réduire le risque", "Scenario planning : que se passe-t-il si... ?", "Construire des marges de manœuvre"] },
            { prefix: "Négocier", patterns: ["Négocier un compromis gagnant-gagnant", "Trouver le tiers inclus : une option que personne n'a vue", "Utiliser les données pour renforcer votre position", "Créer une coalition de soutien avant de proposer"] }
        ],
        adaptabilite: [
            { prefix: "Expérimenter", patterns: ["Tester une approche nouvelle sur un périmètre réduit", "Proposer une période d'essai de 3 mois", "Prototyper rapidement et itérer", "Lancer un pilote pour prouver le concept"] },
            { prefix: "Concilier", patterns: ["Proposer un compromis qui respecte les deux parties", "Créer un modèle hybride qui intègre les deux visions", "Chercher le point de convergence entre les positions", "Construire un cadre qui permet la coexistence"] },
            { prefix: "Réorienter", patterns: ["Changer d'approche : ce qui ne marche pas doit évoluer", "Accepter la nouvelle donne et rebondir", "Transformer la contrainte en opportunité", "S'approprier le changement et le réinventer"] }
        ]
    },

    profiles: {
        leadership: {
            low: {
                title: "Leader en devenir",
                description: "Vous avez des instincts de leader mais hésitez encore à trancher et porter des décisions difficiles. La confiance viendra de l'action.",
                actions: [
                    "Pratiquez la prise de décision rapide sur des sujets à faible risque chaque semaine",
                    "Identifiez un leader que vous admirez et analysez ses comportements clés",
                    "Osez exprimer votre position même quand elle est minoritaire",
                    "Fixez-vous un 'muscle decision' : 3 décisions sans délai par jour",
                    "Lisez 'The Hard Thing About Hard Things' de Ben Horowitz"
                ]
            },
            medium: {
                title: "Leader en progression",
                description: "Vous montrez de réelles qualités de leader mais hésitez quand les enjeux sont flous ou les conséquences humaines lourdes.",
                actions: [
                    "Entraînez-vous aux décisions dans l'ambiguïté avec des cas pratiques",
                    "Développez votre courage managérial : affrontez une conversation difficile par semaine",
                    "Cherchez des feedbacks 360° sur votre leadership auprès de votre équipe",
                    "Prenez le lead sur un projet transverse pour élargir votre influence",
                    "Formez-vous au leadership situationnel (Hersey & Blanchard)"
                ]
            },
            high: {
                title: "Leader affirmé",
                description: "Vous savez prendre des décisions, porter la responsabilité et inspirer. Votre leadership est naturel et authentique.",
                actions: [
                    "Mentorez un manager junior pour renforcer votre impact",
                    "Partagez vos pratiques de leadership dans une communauté interne",
                    "Travaillez votre legacy : quel impact voulez-vous laisser ?",
                    "Développez votre leadership systémique au-delà de votre équipe",
                    "Explorez le servant leadership pour approfondir votre approche"
                ]
            }
        },
        communication: {
            low: {
                title: "Communicant discret",
                description: "Vous privilégiez l'action à la parole, mais votre équipe manque parfois de repères et de transparence.",
                actions: [
                    "Instaurez un rituel : weekly + 1-to-1 hebdomadaire systématique",
                    "Pratiquez la reformulation avant de répondre dans les conversations tendues",
                    "Partagez le 'pourquoi' avant le 'quoi' dans chaque directive",
                    "Formez-vous à la Communication Non Violente (CNV)",
                    "Notez 3 points clés avant chaque réunion importante"
                ]
            },
            medium: {
                title: "Communicant en devenir",
                description: "Vous communiquez mais peinez parfois à trouver le bon ton ou moment. L'information circule mais n'est pas toujours captée.",
                actions: [
                    "Adaptez votre message à votre audience : dirigeants, équipe, pairs",
                    "Pratiquez le storytelling pour rendre vos messages mémorables",
                    "Multipliez les canaux : écrit, oral, visuel pour toucher tout le monde",
                    "Demandez un feedback sur votre communication lors des 1-to-1",
                    "Formez-vous à la gestion des communications de crise"
                ]
            },
            high: {
                title: "Communicant inspirant",
                description: "Vous maîtrisez l'art du bon message au bon moment. Votre transparence et clarté inspirent la confiance.",
                actions: [
                    "Aidez d'autres managers à améliorer leur communication",
                    "Créez un guide de communication d'équipe partagé",
                    "Développez votre présence en public pour les grandes présentations",
                    "Pratiquez le 'radical candor' : challenge directly + care personally",
                    "Enregistrez-vous en présentation et analysez votre impact"
                ]
            }
        },
        empathie: {
            low: {
                title: "Manager rationnel",
                description: "Centré résultats, vous êtes efficace mais risquez de perdre vos collaborateurs par manque d'attention humaine.",
                actions: [
                    "Pratiquez l'écoute active : reformulez et validez les émotions avant de répondre",
                    "Commencez chaque 1-to-1 par 'Comment vas-tu ?' et écoutez vraiment",
                    "Identifiez les signaux faibles du mal-être (isolement, baisse de qualité)",
                    "Lisez 'L'Intelligence Émotionnelle' de Daniel Goleman",
                    "Tenez un journal empathique : notez chaque jour un sentiment observé"
                ]
            },
            medium: {
                title: "Empathie en éveil",
                description: "Attentif aux autres mais la pression vous fait parfois oublier l'humain. L'empathie est là mais pas toujours en première intention.",
                actions: [
                    "Systématisez le check-in émotionnel en début de réunion d'équipe",
                    "Créez un espace psychologique safe (règle : on peut dire quand ça ne va pas)",
                    "Pratiquez la vulnérabilité : partager vos difficultés encourage les autres",
                    "Formez-vous au coaching empathique (modèle GROW)",
                    "Développez votre intelligence émotionnelle avec le modèle de Barrett"
                ]
            },
            high: {
                title: "Manager bienveillant",
                description: "L'humain est au centre de votre management. Vous créez un environnement de confiance et de sécurité psychologique.",
                actions: [
                    "Équilibrez empathie et exigence : bienveillance ne veut pas dire complaisance",
                    "Formez les autres managers à l'empathie au travail",
                    "Mesurez le bien-être de votre équipe avec des enquêtes régulières",
                    "Partagez vos pratiques dans un réseau de managers",
                    "Explorez la compassion fatigue pour vous protéger émotionnellement"
                ]
            }
        },
        strategie: {
            low: {
                title: "Tacticien",
                description: "Vous êtes dans l'action immédiate mais manquez de recul stratégique. Vous réagissez au lieu d'anticiper.",
                actions: [
                    "Prenez 30 min/semaine pour la réflexion stratégique (pas de mails, pas de réunions)",
                    "Cartographiez vos stakeholders et leurs intérêts",
                    "Formulez votre vision à 6 mois pour l'équipe et partagez-la",
                    "Lisez 'Good Strategy Bad Strategy' de Richard Rumelt",
                    "Pratiquez le '5 Whys' pour aller au-delà des symptômes"
                ]
            },
            medium: {
                title: "Stratège en construction",
                description: "Vous comprenez les enjeux stratégiques mais avez du mal à les traduire en actions concrètes et priorisées.",
                actions: [
                    "Utilisez la matrice Impact/Effort pour prioriser vos initiatives",
                    "Construisez des OKRs (Objectives + Key Results) pour votre équipe",
                    "Identifiez les signaux faibles de votre environnement pour anticiper",
                    "Pratiquez le scenario planning : que se passe-t-il si... ?",
                    "Trouvez un mentor stratège dans votre organisation"
                ]
            },
            high: {
                title: "Stratège avisé",
                description: "Vous voyez les grandes lignes, anticipez les obstacles et construisez des plans solides. Votre vision inspire.",
                actions: [
                    "Partagez votre vision stratégique largement pour aligner les parties prenantes",
                    "Développez votre pensée systémique pour voir les interdépendances",
                    "Mentorez des managers sur la pensée stratégique",
                    "Explorez les méthodes d'innovation (Design Thinking, Lean Startup)",
                    "Construisez votre stratégie personnelle de carrière à 3-5 ans"
                ]
            }
        },
        adaptabilite: {
            low: {
                title: "Ancre stable",
                description: "Vous préférez la stabilité et la prévisibilité. Les changements vous déstabilisent et vous résistez aux nouveautés.",
                actions: [
                    "Exposez-vous volontairement à des situations nouvelles chaque semaine",
                    "Pratiquez le 'Oui, et...' au lieu du 'Oui, mais...' face aux propositions",
                    "Identifiez vos croyances limitantes sur le changement",
                    "Lisez 'Who Moved My Cheese' de Spencer Johnson",
                    "Expérimentez la méthode Kaizen : petits changements continus"
                ]
            },
            medium: {
                title: "Adaptatif en devenir",
                description: "Vous vous adaptez quand c'est nécessaire mais le changement reste un effort. Vous préférez les transitions douces.",
                actions: [
                    "Pratiquez le changement proactif : proposez une nouveauté par mois",
                    "Développez votre tolérance à l'ambiguïté avec des exercices de créativité",
                    "Construisez des routines de résilience (méditation, sport, journal)",
                    "Formez-vous à la gestion du changement (modèle ADKAR)",
                    "Analysez vos réactions passées au changement pour identifier vos patterns"
                ]
            },
            high: {
                title: "Caméléon managérial",
                description: "Vous naviguez le changement avec agilité. Vous voyez les opportunités dans les disruptions et entraînez l'équipe.",
                actions: [
                    "Aidez votre équipe à développer sa propre adaptabilité",
                    "Créez un cadre de changement reproductible pour votre organisation",
                    "Formez les autres managers à naviguer l'incertitude",
                    "Développez votre capacité à transformer les crises en opportunités",
                    "Explorez les pratiques de leadership agile (Scrum, Kanban pour le management)"
                ]
            }
        }
    },

    sceneIllustrations: {
        leadership_epreuve: [
            { scene: "throne_room", elements: ["long_table", "suits", "slides", "tension"] },
            { scene: "war_room", elements: ["whiteboard", "postits", "screens", "coffee"] }
        ],
        communication_epreuve: [
            { scene: "press_room", elements: ["presentation", "microphones", "slides", "suits"] },
            { scene: "negotiation", elements: ["long_table", "documents", "tension", "coffee"] }
        ],
        empathie_epreuve: [
            { scene: "circle_talk", elements: ["circle_chairs", "warmth", "plants", "silence"] },
            { scene: "one_on_one", elements: ["desk", "coffee", "handmade", "warmth"] }
        ],
        strategie_epreuve: [
            { scene: "chess_room", elements: ["long_table", "focus", "documents", "screens"] },
            { scene: "planning", elements: ["whiteboard", "postits", "spreadsheets", "coffee"] }
        ],
        adaptabilite_epreuve: [
            { scene: "pivot_space", elements: ["beanbag", "whiteboard", "chaos", "vision"] },
            { scene: "innovation_lab", elements: ["screens", "postits", "energy_drinks", "diversity"] }
        ],
        crisis_epreuve: [
            { scene: "emergency", elements: ["screens", "tension", "phones", "chaos"] },
            { scene: "pressure_cooker", elements: ["long_table", "suits", "documents", "tension"] }
        ],
        esn: [
            { scene: "open_space", elements: ["desk", "screens", "headphones", "coffee"] },
            { scene: "client_meeting", elements: ["table", "suits", "slides", "tension"] },
            { scene: "intercontract", elements: ["empty_chair", "laptop_closed", "clock"] }
        ],
        conseil: [
            { scene: "boardroom", elements: ["marble_table", "powerpoint", "suits"] },
            { scene: "hotel_lobby", elements: ["luggage", "laptop", "coffee"] },
            { scene: "comex", elements: ["long_table", "screens", "pressure"] }
        ],
        banque: [
            { scene: "trading_floor", elements: ["screens", "phones", "tension"] },
            { scene: "compliance_office", elements: ["documents", "stamps", "red_tape"] },
            { scene: "vault_hallway", elements: ["doors", "cameras", "silence"] }
        ],
        independant: [
            { scene: "home_office", elements: ["desk", "cat", "coffee", "laptop"] },
            { scene: "coworking", elements: ["open_desk", "plants", "diversity"] },
            { scene: "client_site", elements: ["badge", "meeting_room", "new_faces"] }
        ],
        scaleup: [
            { scene: "startup_office", elements: ["beanbag", "pingpong", "whiteboard"] },
            { scene: "war_room", elements: ["postits", "energy_drinks", "chaos"] },
            { scene: "all_hands", elements: ["stage", "clapping", "vision"] }
        ],
        public: [
            { scene: "ministry_office", elements: ["wooden_desk", "files", "stamp"] },
            { scene: "committee_room", elements: ["long_table", "microphones", "protocol"] },
            { scene: "hallway", elements: ["marble", "echoes", "slowness"] }
        ],
        audit: [
            { scene: "client_vault", elements: ["files", "spreadsheets", "focus"] },
            { scene: "late_night_office", elements: ["pizza_boxes", "screens", "exhaustion"] },
            { scene: "debrief", elements: ["whiteboard", "findings", "tension"] }
        ],
        ngo: [
            { scene: "field_office", elements: ["maps", "photos", "passion"] },
            { scene: "community_hall", elements: ["circle_chairs", "handmade", "warmth"] },
            { scene: "fundraising", elements: ["presentation", "donors", "pressure"] }
        ]
    },

    reactionTypes: {
        positive: { icon: "✨", color: "#4ECB71", label: "Excellent choix !" },
        good: { icon: "👍", color: "#00D9FF", label: "Bon réflexe" },
        neutral: { icon: "🤔", color: "#FFD93D", label: "Peut mieux faire" },
        weak: { icon: "⚠️", color: "#FF9F43", label: "Réflexe à revoir" },
        poor: { icon: "🔴", color: "#FF6B6B", label: "Point critique" }
    },

    analysisSteps: [
        { text: "Initialisation de l'analyse comportementale...", delay: 600 },
        { text: "Compilation des patterns décisionnels...", delay: 900 },
        { text: "Cross-référencement des dimensions managériales...", delay: 800 },
        { text: "Évaluation du profil empathique...", delay: 700 },
        { text: "Calibration du score de leadership...", delay: 900 },
        { text: "Mapping des compétences de communication...", delay: 600 },
        { text: "Analyse de la capacité stratégique...", delay: 800 },
        { text: "Évaluation de l'adaptabilité comportementale...", delay: 700 },
        { text: "Corrélation avec les benchmarks sectoriels...", delay: 1000 },
        { text: "Génération du profil personnalisé...", delay: 1200 },
        { text: "Construction du plan d'action prioritaire...", delay: 1000 }
    ],

    debriefNotes: {
        intro: "Note de transparence",
        points: [
            "Ce diagnostic est basé sur 8 scénarios simulés. Il reflète vos tendances comportementales, pas une évaluation exhaustive de vos compétences.",
            "Le contexte influence fortement les réponses : un bon réflexe dans un environnement peut être contre-productif dans un autre.",
            "L'auto-évaluation comporte toujours un biais de perception. Pour un diagnostic complet, combinez avec un feedback 360° de votre équipe.",
            "Les scores évoluent avec l'expérience. Refaites le test tous les 3 mois pour mesurer votre progression."
        ],
        disclaimer: "Cet outil est un support de réflexion, pas un instrument psychométrique validé."
    },

    employeePerspective: {
        intro: "Votre manager vu par votre équipe",
        scenarios: [
            { title: "Mon manager prend des décisions sans nous consulter", dimension: "leadership", score: -2 },
            { title: "Je me sens écouté(e) lors des entretiens individuels", dimension: "empathie", score: 2 },
            { title: "Les objectifs sont clairs et bien communiqués", dimension: "communication", score: 2 },
            { title: "Mon manager anticipe les problèmes plutôt que les subir", dimension: "strategie", score: 2 },
            { title: "Il/elle s'adapte rapidement aux changements de priorité", dimension: "adaptabilite", score: 2 },
            { title: "Mon manager impose ses décisions unilatéralement", dimension: "leadership", score: -1 },
            { title: "Je n'ose pas partager mes difficultés avec mon manager", dimension: "empathie", score: -2 },
            { title: "Les informations importantes ne sont pas partagées à temps", dimension: "communication", score: -2 }
        ]
    }
};
