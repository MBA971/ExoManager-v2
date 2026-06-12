const GAME_DATA = {
epreuves: [
{
id: "enigmes",
name: "Énigmes Logiques",
icon: "🔮",
color: "#A855F7",
tagline: "Déduction, patterns, pensée latérale",
illustration: "enigmes",
challenges: ["deduction", "pattern", "lateral", "sequence", "paradoxe"]
},
{
id: "eq",
name: "Intelligence Émotionnelle",
icon: "❤️",
color: "#F43F5E",
tagline: "Empathie, lecture émotionnelle, réactions sociales",
illustration: "eq",
challenges: ["visage", "situation_sociale", "reaction_emotion", "conflit_interne", "empathie_profonde"]
},
{
id: "biais",
name: "Biais Cognitifs",
icon: "🎭",
color: "#F59E0B",
tagline: "Pièges mentaux, heuristiques, illusions de jugement",
illustration: "biais",
challenges: ["ancrage", "confirmation", "sunk_cost", "dunning_kruger", "surconfiance"]
},
{
id: "creativite",
name: "Créativité & Innovation",
icon: "💡",
color: "#10B981",
tagline: "Pensée divergente, associations, résolution créative",
illustration: "creativite",
challenges: ["usages_alternatifs", "associations", "scenarios_creatifs", "contraintes_creatives", "metaphores"]
},
{
id: "resolution",
name: "Résolution de Problèmes",
icon: "🧩",
color: "#3B82F6",
tagline: "Analyse, décomposition, prise de décision sous pression",
illustration: "resolution",
challenges: ["optimisation", "priorisation", "decision_ambiguë", "triage", "planification"]
},
{
id: "memoire",
name: "Mémoire & Attention",
icon: "👁️",
color: "#8B5CF6",
tagline: "Mémoire de travail, attention sélective, focus",
illustration: "memoire",
challenges: ["nback", "stroop", "details", "changement_blind", "memoire_sequence"]
}
],

dimensions: [
{ id: "logique", name: "Logique", icon: "🔮", color: "#A855F7" },
{ id: "emotionnelle", name: "Intelligence Émotionnelle", icon: "❤️", color: "#F43F5E" },
{ id: "metacognition", name: "Métacognition", icon: "🎭", color: "#F59E0B" },
{ id: "creativite", name: "Créativité", icon: "💡", color: "#10B981" },
{ id: "resolution", name: "Résolution", icon: "🧩", color: "#3B82F6" },
{ id: "attention", name: "Attention", icon: "👁️", color: "#8B5CF6" },
{ id: "adaptabilite", name: "Adaptabilité", icon: "🔄", color: "#06B6D4" }
],

scenarioTemplates: {
deduction: [
{ title: "Le coupable среди cinq", desc: "Cinq suspects : Alice (cheveux roux), Bob (tache d'encre), Clara (gauchère), David (montre cassée), Eve (parfum de rose). L'assassin a du sang sur les mains et porte des gants. Seul Bob a une tache qui pourrait être du sang, mais Clara est la seule à pouvoir mettre des gants sans être remarquée (gauchère = outils différents). Qui est le coupable ?", visual: "suspects", dimension: "logique" },
{ title: "L'ordre des sièges", desc: "5 personnes sont assises en ligne. Marie est à gauche de Jean. Pierre n'est pas à côté de Marie. Sophie est entre Pierre et Jean. Luc est à une extrémité. Qui est au centre ?", visual: "seating", dimension: "logique" },
{ title: "Le menteur et le véridique", desc: "Trois personnes : l'une ment toujours, l'une dit toujours la vérité, l'une alterne. A dit 'B ment', B dit 'C dit la vérité', C dit 'A ment parfois'. Qui est le menteur ?", visual: "triangles", dimension: "logique" }
],
pattern: [
{ title: "La suite impossible", desc: "Quelle est la suite ? 2, 6, 12, 20, 30, ?", visual: "numbers", dimension: "logique" },
{ title: "La grille mystère", desc: "Dans une grille 3x3, chaque ligne et colonne contient un cercle, un triangle et un carré. Laquelle manque en bas à droite ? Ligne 1: ● ▲ ■ | Ligne 2: ■ ● ▲ | Ligne 3: ▲ ? ●", visual: "grid", dimension: "logique" },
{ title: "Le code crypté", desc: "Si A=1, B=2... et chaque mot est la somme de ses lettres, que vaut 'MIND' ? M=13, I=9, N=14, D=4.", visual: "cipher", dimension: "logique" }
],
lateral: [
{ title: "L'homme au bar", desc: "Un homme demande de l'eau au barman. Le barman sort un fusil et vise l'homme. L'homme dit merci et part. Pourquoi ?", visual: "bar", dimension: "creativite" },
{ title: "Le parachute", desc: "Un homme est retrouvé mort dans un champ, avec un sac à côté de lui. Il n'y a personne d'autre. Que s'est-il passé ?", visual: "field", dimension: "creativite" },
{ title: "L'ascenseur", desc: "Une personne habite au 10ème étage. Chaque matin elle prend l'ascenseur jusqu'au RDC. Le soir, elle monte au 7ème puis marche les 3 étages. Sauf les jours de pluie. Pourquoi ?", visual: "elevator", dimension: "creativite" }
],
sequence: [
{ title: "La cascade de nombres", desc: "1, 11, 21, 1211, 111221, ? — Chaque terme décrit le précédent. Quel est le suivant ?", visual: "cascade", dimension: "logique" },
{ title: "La double série", desc: "Quel nombre vient après : 3, 14, 159, 2653, 58979, ? (Indice: pensez aux décimales d'un nombre célèbre)", visual: "pi", dimension: "logique" },
{ title: "Le miroir numérique", desc: "Trouvez le nombre manquant : 12→21, 34→43, 56→65, 78→?", visual: "mirror", dimension: "logique" }
],
paradoxe: [
{ title: "Le paradoxe du menteur", desc: "Un homme dit 'Je mens en ce moment'. Si il ment, alors il dit la vérité. Si il dit la vérité, alors il ment. Comment résolvez-vous cette contradiction ?", visual: "ouroboros", dimension: "metacognition" },
{ title: "L'omniscience vs libre arbitre", desc: "Si un être omniscient connaît votre choix futur, pouvez-vous librement choisir autre chose ?", visual: "fork", dimension: "metacognition" },
{ title: "Le tas de sable", desc: "Enlever un grain de sable d'un tas ne le détruit pas. Donc enlever tous les grains un par un ne le détruit jamais. Où est l'erreur ?", visual: "sand_heap", dimension: "metacognition" }
],
visage: [
{ title: "Le micro-expressions", desc: "Vous voyez une photo d'une personne qui sourit. Ses yeux ne sont pas plissés (pas de 'crinkling'). Est-ce un sourire sincère ou forcé ?", visual: "face_smile", dimension: "emotionnelle" },
{ title: "L'émotion cachée", desc: "Un collègue vous dit 'Tout va bien' mais ses mains sont serrées, son regard fuit légèrement et sa voix est plus aiguë que d'habitude. Que ressentez-vous réellement ?", visual: "hidden_emotion", dimension: "emotionnelle" },
{ title: "Le regard qui en dit long", desc: "Lors d'une réunion, une personne regarde brièvement vers la porte puis vers vous. Que communique ce regard ?", visual: "eyes", dimension: "emotionnelle" }
],
situation_sociale: [
{ title: "Le dîner tendu", desc: "Vous êtes à un dîner. Votre hôte sert un plat qu'il a cuisiné avec fierté, mais il est vraiment mauvais. Tout le monde feint d'apprécier. Que faites-vous ?", visual: "dinner", dimension: "emotionnelle" },
{ title: "L'ami en crise", desc: "Un ami vous appelle à 3h du matin, en pleurs. Il vient de se faire quitter. Il vous demande de venir. Vous avez un meeting crucial à 7h. Que faites-vous ?", visual: "phone_call", dimension: "emotionnelle" },
{ title: "Le compliment involontaire", desc: "On vous dit : 'Tu es très intelligent pour quelqu'un de ton âge !' Comment interprétez-vous cette remarque ?", visual: "compliment", dimension: "emotionnelle" }
],
reaction_emotion: [
{ title: "La colère froide", desc: "Votre voisin fait du bruit tous les soirs. Vous avez demandé poliment 3 fois. Ce soir, il rigole en vous voyant. Quelle est votre réaction la plus constructive ?", visual: "neighbor", dimension: "emotionnelle" },
{ title: "Le choc émotionnel", desc: "Vous apprenez qu'un proche a menti depuis des mois. Votre première réaction est-elle : analyser pourquoi, ou ressentir la trahison d'abord ?", visual: "betrayal", dimension: "emotionnelle" },
{ title: "La compassion sélective", desc: "Vous voyez un SDF et un chat errant souffrir tous les deux du froid. Vers qui votre compassion va-t-elle spontanément en premier ?", visual: "compassion", dimension: "metacognition" }
],
conflit_interne: [
{ title: "Le dilemme des valeurs", desc: "Vous découvrez que votre entreprise triche sur ses chiffres. Personne d'autre ne le sait. Dénoncer = perdre votre job. Que faites-vous ?", visual: "whistle", dimension: "emotionnelle" },
{ title: "L'amitié vs la justice", desc: "Votre meilleur ami a commis une petite fraude. Si vous le dénoncez, il perd tout. Si vous vous taisez, quelqu'un d'autre sera accusé à tort.", visual: "scales", dimension: "emotionnelle" },
{ title: "La promesse impossible", desc: "Vous avez promis à votre enfant d'être à son spectacle. Un imprévu professionnel majeur se présente au même moment.", visual: "promise", dimension: "emotionnelle" }
],
empathie_profonde: [
{ title: "Le deuil silencieux", desc: "Un collègue revient de congé deuil. Tout le monde l'évite par maladresse. Vous constatez qu'il est isolé. Comment l'approchez-vous ?", visual: "grief", dimension: "emotionnelle" },
{ title: "Le surdoué incompris", desc: "Un enfant surdoué s'ennuie en classe et perturbe. Le professeur veut le punir. Vous êtes parent. Que défendez-vous ?", visual: "gifted", dimension: "emotionnelle" },
{ title: "Le patient invisible", desc: "Une personne décrit des douleurs chroniques qu'aucun examen ne confirme. Les médecins pensent que c'est psychosomatique. La personne souffre réellement.", visual: "pain", dimension: "emotionnelle" }
],
ancrage: [
{ title: "Le prix suggestif", desc: "On vous montre une montre à 5000€, puis on vous propose une autre à 500€. Avez-vous l'impression que 500€ est un bon prix pour une montre ?", visual: "price_tag", dimension: "metacognition" },
{ title: "Le premier chiffre", desc: "Avant de négocier, on vous dit 'Le marché est à environ 300 000€'. Puis on vous propose 250 000€. Cette offre vous paraît-elle intéressante ?", visual: "negotiation", dimension: "metacognition" },
{ title: "L'avis du premier", desc: "Vous lisez un article. Le premier commentaire est très critique. Comment cela influence-t-il votre perception de l'article ?", visual: "comments", dimension: "metacognition" }
],
confirmation: [
{ title: "Le test qui confirme", desc: "Vous pensez qu'un ami vous évite. Vous lui envoyez un message, il met 4h à répondre. Confirme-t-il votre hypothèse ou y a-t-il d'autres explications ?", visual: "message", dimension: "metacognition" },
{ title: "Le politique convaincu", desc: "Vous lisez uniquement des médias qui partagent vos opinions. Un ami vous présente un article d'un média opposé. Comment réagissez-vous ?", visual: "media", dimension: "metacognition" },
{ title: "Le verdict hâtif", desc: "Vous rencontrez quelqu'un de froid en entretien. Vous déduisez qu'il est incompétent. Puis vous apprenez qu'il vient de perdre un proche. Votre jugement initial ?", visual: "interview", dimension: "metacognition" }
],
sunk_cost: [
{ title: "Le film raté", desc: "Vous avez payé 15€ pour un film. Au bout de 30 min, il est nul. Restez-vous parce que vous avez payé, ou partez-vous ?", visual: "cinema", dimension: "metacognition" },
{ title: "Le projet qui s'enlise", desc: "Vous avez investi 6 mois dans un projet. Il y a 80% de chances qu'il échoue. Recommencer de zéro coûterait 2 mois. Que faites-vous ?", visual: "project", dimension: "resolution" },
{ title: "La relation usée", desc: "Vous êtes dans une relation depuis 5 ans. Vous n'êtes plus heureux mais 'on a tant investi'. Quelle est la bonne façon de penser ?", visual: "relationship", dimension: "metacognition" }
],
dunning_kruger: [
{ title: "L'expert auto-proclamé", desc: "Après avoir lu 3 articles sur un sujet, vous vous sentez capable de débattre avec un expert. Est-ce de la confiance légitime ?", visual: "debate", dimension: "metacognition" },
{ title: "L'imposteur réel", desc: "Vous êtes compétent mais vous doutez constamment. Des collègues moins qualifiés se projettent avec assurance. Pourquoi ?", visual: "mirror_impostor", dimension: "metacognition" },
{ title: "Le test de calibration", desc: "On vous demande d'estimer votre score à un test de culture générale. Vous pensez être dans le top 10%. En réalité, vous êtes dans le top 40%. Que révèle cet écart ?", visual: "calibration", dimension: "metacognition" }
],
surconfiance: [
{ title: "La prédiction impossible", desc: "Vous êtes sûr à 90% qu'un événement va se produire. Statistiquement, quand les gens sont 'sûrs à 90%', ils ont raison seulement 60% du temps. Pourquoi ?", visual: "prediction", dimension: "metacognition" },
{ title: "Le plan parfait", desc: "Vous avez un plan détaillé pour les 2 prochaines années. L'histoire montre que même les meilleurs plans échouent face aux 'cygnes noirs'. Votre confiance ?", visual: "plan", dimension: "adaptabilite" },
{ title: "Le conducteur Above Average", desc: "80% des conducteurs se croient au-dessus de la moyenne. C'est statistiquement impossible. Où vous situez-vous ?", visual: "driving", dimension: "metacognition" }
],
usages_alternatifs: [
{ title: "Le trombone magique", desc: "Combien d'usages alternatifs pour un trombone pouvez-vous imaginer en 30 secondes ? (Pensez : au-delà de 'maintenir des papiers ensemble')", visual: "paperclip", dimension: "creativite" },
{ title: "La brique réinventée", desc: "Trouvez 5 usages inattendus pour une brique. Plus vos usages sont éloignés de 'construire un mur', plus votre créativité est forte.", visual: "brick", dimension: "creativite" },
{ title: "Le seau transformé", desc: "Un seau sans fond : est-ce un problème ou une opportunité ? Trouvez 3 usages valorisants.", visual: "bucket", dimension: "creativite" }
],
associations: [
{ title: "Le lien impossible", desc: "Reliez ces 3 mots par une histoire commune : PIANNEAU — OCÉAN — SIESTE. Quelle est la connexion la plus créative ?", visual: "words", dimension: "creativite" },
{ title: "L'analogie forcée", desc: "Comment un réfrigérateur est-il comme un livre ? Trouvez au moins 3 points commoins inattendus.", visual: "analogy", dimension: "creativite" },
{ title: "Le mashup créatif", desc: "Combinez les concepts de 'jardinage' et de 'réseaux sociaux'. Quel produit ou service en résulte ?", visual: "mashup", dimension: "creativite" }
],
scenarios_creatifs: [
{ title: "Le monde sans gravité", desc: "Imaginez que la gravité disparaisse pendant 1h par jour, à midi. Comment la société s'adapterait-elle ?", visual: "zero_gravity", dimension: "creativite" },
{ title: "L'objet qui parle", desc: "Si les objets du quotidien pouvaient parler pendant 5 minutes au réveil, que changeriez-vous dans votre routine ?", visual: "talking_objects", dimension: "creativite" },
{ title: "La règle inversée", desc: "Et si mentir était la norme et dire la vérité était puni ? Comment fonctionnerait une entreprise ?", visual: "inverse_world", dimension: "creativite" }
],
contraintes_creatives: [
{ title: "Le résumé en 6 mots", desc: "Résumez votre vie en exactement 6 mots. La contrainte force la créativité. Que choisissez-vous ?", visual: "six_words", dimension: "creativite" },
{ title: "L'alphabet interdit", desc: "Décrivez votre travail sans utiliser les lettres A, E, I, O, U. Forçant la pensée latérale. Tentez une phrase.", visual: "alphabet", dimension: "creativite" },
{ title: "Le budget zéro", desc: "Vous devez organiser un événement pour 100 personnes avec 0€. Comment ?", visual: "zero_budget", dimension: "resolution" }
],
metaphores: [
{ title: "Le manager-guérisseur", desc: "Si vous deviez décrire un bon manager comme un guérisseur traditionnel, quels seraient ses remèdes et rituels ?", visual: "healer", dimension: "creativite" },
{ title: "La ville-cerveau", desc: "Si une ville était un cerveau, quel quartier serait la conscience ? Les souvenirs ? L'instinct ?", visual: "brain_city", dimension: "creativite" },
{ title: "Le code-émotion", desc: "Si les émotions étaient du code informatique, à quoi ressemblerait la fonction tristesse() ?", visual: "code_emotion", dimension: "creativite" }
],
optimisation: [
{ title: "Le trajet optimal", desc: "Vous avez 5 rendez-vous dans la journée à des endroits différents. Comment minimisez-vous le temps de trajet ?", visual: "map_route", dimension: "resolution" },
{ title: "Le sac à dos", desc: "Vous pouvez emporter 10kg de matériel pour une expédition. Chaque objet a un poids et une valeur. 15 objets, 10kg max. Comment choisissez-vous ?", visual: "backpack", dimension: "resolution" },
{ title: "La file d'attente", desc: "3 files au supermarché : A=3 personnes (rapides), B=1 personne (lente), C=2 personnes (moyennes). Quelle file choisissez-vous ?", visual: "queue", dimension: "resolution" }
],
priorisation: [
{ title: "L'urgence écrasante", desc: "5 tâches arrivent en même temps : un client furieux, un bug en production, un rapport pour demain, un collègue en détresse, une réunion dans 10 min. Dans quel ordre ?", visual: "priority_matrix", dimension: "resolution" },
{ title: "Le temps limité", desc: "Vous avez 2h pour sauver soit un projet client, soit la motivation de votre équipe. Vous ne pouvez pas faire les deux. Que choisissez-vous ?", visual: "time_limit", dimension: "resolution" },
{ title: "Le tri massif", desc: "1000 emails, 30 min. Comment identifiez-vous les 10 qui nécessitent vraiment votre attention ?", visual: "inbox", dimension: "resolution" }
],
"decision_ambiguë": [
{ title: "Le choix sans données", desc: "Vous devez choisir entre 2 candidats. A est expérimenté mais rigide. B est junior mais adaptable. Le poste évolue constamment. Qui choisissez-vous ?", visual: "candidates", dimension: "resolution" },
{ title: "Le pari calculé", desc: "On vous offre : A) 1 million certain, B) 50% de chances pour 5 millions, 50% pour 0. Que choisissez-vous et pourquoi ?", visual: "gamble", dimension: "resolution" },
{ title: "La direction inconnue", desc: "Deux chemins s'offrent à vous. L'un est sûr mais lent. L'autre est rapide mais incertain. Vous n'avez pas d'information supplémentaire. Comment décidez-vous ?", visual: "paths", dimension: "adaptabilite" }
],
triage: [
{ title: "L'hôpital sous pression", desc: "3 patients arrivent en urgence : un enfant (chute), un adulte (crise cardiaque), un senior (confusion). Un seul médecin. Qui soigner en premier ?", visual: "hospital", dimension: "emotionnelle" },
{ title: "Le serveur en feu", desc: "3 systèmes tombent en même temps : le site client (1000 utilisateurs), la base interne (50 employés), l'outil de paie (échéance demain). Par où commencez-vous ?", visual: "servers", dimension: "resolution" },
{ title: "Le sauvetage impossible", desc: "Vous ne pouvez sauver qu'une personne : votre meilleur ami ou un médecin qui pourrait sauver 10 vies plus tard. Que faites-vous ?", visual: "rescue", dimension: "emotionnelle" }
],
planification: [
{ title: "Le projet complexe", desc: "Vous organisez un événement pour 500 personnes dans 3 mois. Pas de budget, pas d'équipe, pas de lieu. Par où commencez-vous ?", visual: "event", dimension: "resolution" },
{ title: "La migration risquée", desc: "Vous devez migrer un système critique sans interruption de service. L'ancien système est fragile, le nouveau non testé. Comment planifiez-vous ?", visual: "migration", dimension: "resolution" },
{ title: "La course contre la montre", desc: "Vous avez 4 semaines pour lancer un produit. Le dev en demande 6, le marketing veut lancer maintenant, le QA n'a pas testé. Votre plan ?", visual: "launch", dimension: "resolution" }
],
nback: [
{ title: "La séquence flash", desc: "Vous allez voir une séquence de symboles. Appuyez quand le symbole actuel est le même que celui d'il y a 2 positions. Prêt ? ◆ ★ ◆ ▲ ★ ?", visual: "symbols", dimension: "attention" },
{ title: "Le mémoire auditif", desc: "On vous dicte : BLEU — ROUGE — VERT — BLEU — JAUNE — ROUGE — ?. Quel était le 3ème mot ?", visual: "audio_wave", dimension: "attention" },
{ title: "La double tâche", desc: "Comptez les lettres A dans un texte tout en retenant le dernier mot de chaque phrase. C'est possible ?", visual: "dual_task", dimension: "attention" }
],
stroop: [
{ title: "Le mot coloré", desc: "Le mot 'ROUGE' est écrit en bleu. Le mot 'VERT' est écrit en rouge. Le mot 'BLEU' est écrit en vert. Quelle est la COULEUR du 3ème mot ?", visual: "stroop_test", dimension: "attention" },
{ title: "L'inversion sensorielle", desc: "On vous montre 'HAUT' écrit en bas de l'écran et 'BAS' écrit en haut. Localisez le mot 'HAUT' physiquement — où est-il ?", visual: "spatial_stroop", dimension: "attention" },
{ title: "Le chiffre nombre", desc: "'3' est écrit en grand. '7' est écrit en petit. Quelle est la taille physique du chiffre '3' ?", visual: "number_size", dimension: "attention" }
],
details: [
{ title: "L'image changeante", desc: "Deux images quasi-identiques sont montrées. 7 différences existent. Combien trouvez-vous en 15 secondes ?", visual: "spot_diff", dimension: "attention" },
{ title: "Le texte mutant", desc: 'Relisez : "Je suis allé au marché pour acheter des fruits pour mon ami qui m\'attendait à la maison pour manger" — Combien de fois avez-vous lu "pour" ?', visual: "text_count", dimension: "attention" },
{ title: "Le visage parmi les visages", desc: "Parmi 20 visages similaires, un seul a les yeux fermés. Combien de temps pour le trouver ?", visual: "crowd", dimension: "attention" }
],
changement_blind: [
{ title: "La scène qui change", desc: "Vous regardez une scène animée. Un objet change de couleur pendant un 'cut'. Le remarquerez-vous ?", visual: "scene_change", dimension: "attention" },
{ title: "La conversation surprise", desc: "Quelqu'un vous demande son chemin. Pendant la conversation, un 2ème personne prend sa place sans que vous ne le remarquiez. C'est réel. Seriez-vous dupe ?", visual: "door_expert", dimension: "attention" },
{ title: "Le gorille invisible", desc: "Vous comptez les passes d'une équipe de basket. Une personne en costume de gorille traverse la scène. La verrez-vous ?", visual: "gorilla", dimension: "attention" }
],
memoire_sequence: [
{ title: "La liste grandissante", desc: "Retenez cette séquence : Soleil — Lune — Étoile. On ajoute : Mars. Puis : Vénus. Puis : Jupiter. Quelle était la 3ème position ?", visual: "planets", dimension: "attention" },
{ title: "Le numéro éphémère", desc: "Mémorisez : 7 2 9 4 1. Maintenant, calculez 17 + 28. Quel était le 3ème chiffre ?", visual: "digits", dimension: "attention" },
{ title: "Le chemin mental", desc: "Gauche — Droite — Gauche — Haut — Bas — Droite — Gauche. Quelle était la 5ème direction ?", visual: "arrows", dimension: "attention" }
]
},

choiceStyles: {
logique: [
{ prefix: "Déduire", patterns: ["Analyser les prémisses et conclure logiquement", "Éliminer les impossibles par déduction", "Construire une chaîne de raisonnement formelle", "Isoler les variables et les tester une par une"] },
{ prefix: "Inférer", patterns: ["Utiliser l'abduction pour trouver la meilleure explication", "Observer les patterns et inférer la règle", "Appliquer le rasoir d'Ockham", "Tester par contre-exemple"] }
],
emotionnelle: [
{ prefix: "Ressentir", patterns: ["Écouter ce que votre intuition émotionnelle vous dit", "Vous mettre à la place de l'autre immédiatement", "Accepter l'émotion avant de l'analyser", "Faire confiance à votre première impression affective"] },
{ prefix: "Analyser", patterns: ["Décomposer l'émotion en signaux spécifiques", "Identifier le besoin non exprimé derrière l'émotion", "Séparer l'émotion ressentie de l'émotion affichée", "Considérer le contexte émotionnel global"] }
],
metacognition: [
{ prefix: "Questionner", patterns: ["Demander-vous : 'Pourquoi je pense ça ?'", "Identifier le biais potentiel dans votre raisonnement", "Chercher la disconfirmation plutôt que la confirmation", "Estimer votre propre incertitude"] },
{ prefix: "Reculer", patterns: ["Prendre du recul pour voir le système de pensée", "Reconnaître les limites de votre propre jugement", "Considérer que vous pourriez avoir tort", "Distinguer ce que vous savez de ce que vous croyez"] }
],
creativite: [
{ prefix: "Imaginer", patterns: ["Penser au-delà des conventions sans filtre", "Laisser votre esprit associer librement", "Inverser les suppositions de base", "Trouver une métaphore inattendue"] },
{ prefix: "Combiner", patterns: ["Fusionner deux concepts apparemment sans rapport", "Adapter une solution d'un domaine à un autre", "Créer un mashup d'idées existantes", "Bricoler avec les contraintes comme levier"] }
],
resolution: [
{ prefix: "Structurer", patterns: ["Découper le problème en sous-problèmes", "Prioriser avec une matrice impact/urgence", "Identifier la contrainte principale et la traiter", "Construire un plan par étapes avec des jalons"] },
{ prefix: "Optimiser", patterns: ["Chercher la solution au meilleur ratio effort/résultat", "Utiliser le principe de Pareto (80/20)", "Éliminer les goulots d'étranglement", "Itérer rapidement plutôt que planifier longuement"] }
],
attention: [
{ prefix: "Focaliser", patterns: ["Concentrer toute votre attention sur un seul point", "Filtrer activement les distractions", "Appliquer une attention sélective renforcée", "Ralentir pour traiter plus précisément"] },
{ prefix: "Distribuer", patterns: ["Répartir votre attention sur plusieurs sources", "Utiliser des indices contextuels pour compenser", "Chercher les patterns plutôt que les détails", "Faire confiance à votre mémoire de travail"] }
],
adaptabilite: [
{ prefix: "Réorienter", patterns: ["Changer d'approche quand les données changent", "Accepter l'incertitude et naviguer avec", "Transformer la contrainte en opportunité", "Embrasser l'ambiguïté comme un espace de possibilités"] },
{ prefix: "Expérimenter", patterns: ["Tester rapidement et itérer", "Proposer un prototype plutôt qu'une solution finale", "Apprendre de l'échec et ajuster", "Adopter une posture d'explorateur"] }
]
},

profiles: {
logique: {
low: { title: "Intuitif", description: "Vous fonctionnez davantage à l'intuition qu'à la déduction formelle. Vous arrivez souvent à la bonne réponse sans savoir pourquoi.", actions: ["Pratiquez des puzzles logiques 10 min/jour (Sudoku, énigmes)", "Apprenez les bases de la logique formelle (syllogismes, tables de vérité)", "Forcez-vous à expliciter votre raisonnement avant de conclure", "Lisez 'Thinking, Fast and Slow' de Kahneman", "Jouez à des jeux de déduction comme Mastermind"] },
medium: { title: "Rationnel en construction", description: "Vous maîtrisez les bases de la logique mais perdez le fil quand les problèmes se complexifient.", actions: ["Entraînez-vous aux problèmes à plusieurs étapes de déduction", "Pratiquez la pensée algorithmique (pseudocode, flowcharts)", "Identifiez vos erreurs logiques récurrentes (sophismes)", "Résolvez des énigmes de pensée latérale", "Formez-vous à la pensée critique (critical thinking)"] },
high: { title: "Esprit cartésien", description: "Votre pensée logique est tranchante. Vous structurez naturellement les problèmes et identifiez les failles dans les raisonnements.", actions: ["Mentorez d'autres personnes en logique", "Explorez la logique modale et non-classique", "Participez à des compétitions de résolution de problèmes", "Appliquez votre logique à des domaines créatifs", "Développez la pensée systémique pour élargir votre portée"] }
},
emotionnelle: {
low: { title: "Analytique émotionnel", description: "Vous traitez les émotions comme des données. Pratique mais parfois déconnecté du ressenti.", actions: ["Pratiquez l'identification des émotions dans les films (sans son)", "Tenez un journal émotionnel quotidien", "Faites le test de lecture mentale des yeux (Baron-Cohen)", "Apprenez les 7 émotions universelles d'Ekman", "Pratiquez l'écoute active dans chaque conversation"] },
medium: { title: "Empathie en éveil", description: "Vous ressentez les émotions mais avez du mal à les nommer et les utiliser stratégiquement.", actions: ["Entraînez-vous à nommer les émotions avec précision (plus de 50 mots)", "Pratiquez la reformulation émotionnelle", "Observez les micro-expressions dans les interactions réelles", "Lisez 'Emotional Intelligence 2.0' de Bradberry", "Demandez du feedback sur votre intelligence émotionnelle"] },
high: { title: "Empathe naturel", description: "Vous lisez les émotions comme un livre ouvert. Attention à ne pas absorber celles des autres.", actions: ["Apprenez à vous protéger de la surcharge empathique", "Canalisez votre empathy en leadership émotionnel", "Aidez les autres à développer leur EQ", "Pratiquez la compassion plutôt que l'empathie pure", "Formez-vous au coaching émotionnel"] }
},
metacognition: {
low: { title: "Penseur confiant", description: "Vous faites confiance à votre jugement. Mais vous confondez parfois conviction et certitude.", actions: ["Pratiquez la calibration : estimez votre confiance puis vérifiez", "Tenez un journal des prédictions et de leur exactitude", "Identifiez vos 3 biais cognitifs principaux", "Lisez 'The Art of Thinking Clearly' de Dobelli", "Cherchez activement des opinions contraires aux vôtres"] },
medium: { title: "Penseur critique", description: "Vous connaissez vos biais mais ne les attrapez pas toujours à temps.", actions: ["Instaurez un 'biens check' avant chaque décision importante", "Pratiquez le 'pre-mortem' : imaginez que votre décision a échoué, pourquoi ?", "Formez-vous aux biais cognitifs avancés (disponibilité, représentativité)", "Trouvez un 'contradicteur' régulier", "Méditez pour renforcer la métacognition en temps réel"] },
high: { title: "Méta-penseur", description: "Vous observez votre propre pensée en temps réel. Vous attrapez vos biais avant qu'ils ne décident pour vous.", actions: ["Enseignez la métacognition à d'autres", "Développez des outils de decision-making structurés", "Explorez la rationalité bayésienne", "Publiez vos réflexions métacognitives", "Formez-vous à la prise de décision en incertitude profonde"] }
},
creativite: {
low: { title: "Pragmatique", description: "Vous êtes ancré dans le réel. L'imagination est un outil que vous utilisez rarement.", actions: ["Pratiquez le brainstorming forcé : 20 idées en 5 min sur n'importe quoi", "Lisez de la science-fiction pour élargir votre imaginaire", "Faites des exercices d'usages alternatifs (trombone, brique...)", "Essayez le 'SCAMPER' sur un objet du quotidien", "Dessinez même si vous êtes nul — le processus importe"] },
medium: { title: "Créatif en herbe", description: "Vous avez des idées créatives mais vous ne leur faites pas confiance ou ne les développez pas.", actions: ["Tenez un carnet d'idées et relisez-le chaque semaine", "Pratiquez la pensée latérale avec des exercices de Bono", "Forcez-vous à trouver 3 solutions à chaque problème", "Combinez des concepts de domaines éloignés chaque jour", "Suivez un cours de design thinking"] },
high: { title: "Esprit divergent", description: "Votre imagination est vive et vous voyez des connexions que personne ne voit. Canalisez-la.", actions: ["Structurez votre créativité avec des frameworks (TRIZ, biomimétisme)", "Transformez vos idées créatives en projets concrets", "Mentorez des personnes moins créatives", "Explorez la créativité collective (brainwriting, Lego Serious Play)", "Équilibrez divergence et convergence"] }
},
resolution: {
low: { title: "Réactif", description: "Vous réagissez aux problèmes au lieu de les anticiper et structurer. Vous manquez de méthode.", actions: ["Apprenez une méthode de résolution : PDCA, DMAIC, 8D", "Pratiquez la décomposition : coupez chaque problème en 3 sous-problèmes", "Utilisez la matrice d'Eisenhower pour prioriser", "Identifiez le problème racine avec les 5 Pourquoi", "Lisez 'Problem Solving 101' de Watanabe"] },
medium: { title: "Solveur en devenir", description: "Vous avez des réflexes de résolution mais vous vous perdez dans les problèmes complexes.", actions: ["Pratiquez la résolution sous contraintes (timeboxing)", "Apprenez à identifier les problèmes 'wicked' vs 'tame'", "Entraînez-vous à la priorisation en situation d'incertitude", "Développez votre pensée algorithmique", "Trouvez un mentor 'problem solver'"] },
high: { title: "Résolveur stratégique", description: "Vous décomposez les problèmes avec méthode et trouvez des solutions élégantes sous pression.", actions: ["Enseignez la résolution de problèmes à d'autres", "Attaquez des problèmes 'wicked' complexes et interdisciplinaires", "Développez des frameworks de résolution réutilisables", "Formez-vous à la pensée systémique (Stock & Flow)", "Explorez la game theory pour les problèmes multi-acteurs"] }
},
attention: {
low: { title: "Esprit vagabond", description: "Votre attention saute facilement. C'est un atout pour la créativité mais un frein pour la précision.", actions: ["Pratiquez la méditation de pleine conscience 10 min/jour", "Faites des exercices de Stroop en ligne quotidiennement", "Entraînez votre mémoire de travail (n-back, dual n-back)", "Réduisez le multitâche : une chose à la fois", "Utilisez la technique Pomodoro pour structurer votre focus"] },
medium: { title: "Attention sélective", description: "Vous pouvez vous concentrer mais perdez le fil dans les tâches longues ou les doubles tâches.", actions: ["Entraînez-vous à la double tâche cognitive", "Pratiquez le changement de tâche rapide (task switching)", "Faites des exercices de détection de changement", "Améliorez votre mémoire de travail avec des jeux cognitifs", "Identifiez vos pics d'attention dans la journée"] },
high: { title: "Laser mental", description: "Votre attention est précise et durable. Vous ne ratez presque rien.", actions: ["Équilibrez attention sélective et attention ouverte", "Pratiquez l'attention distribuée (awareness périphérique)", "Aidez les autres à développer leur focus", "Explorez les états de flow pour maximiser votre performance", "Formez-vous à la mindfulness avancée"] }
},
adaptabilite: {
low: { title: "Ancre stable", description: "Vous préférez la stabilité. Les changements vous déstabilisent plus qu'ils ne vous stimulent.", actions: ["Exposez-vous volontairement à des situations nouvelles chaque semaine", "Pratiquez le 'Oui, et...' face aux propositions inattendues", "Identifiez vos croyances limitantes sur le changement", "Lisez 'Who Moved My Cheese' de Spencer Johnson", "Expérimentez la méthode Kaizen : petits changements continus"] },
medium: { title: "Adaptatif en devenir", description: "Vous vous adaptez quand c'est nécessaire mais le changement reste un effort conscient.", actions: ["Pratiquez le changement proactif : proposez une nouveauté par mois", "Développez votre tolérance à l'ambiguïté avec des exercices de créativité", "Construisez des routines de résilience (méditation, sport, journal)", "Formez-vous à la gestion du changement (modèle ADKAR)", "Analysez vos réactions passées au changement pour identifier vos patterns"] },
high: { title: "Caméléon cognitif", description: "Vous naviguez l'incertitude avec agilité. Vous voyez les opportunités dans les disruptions.", actions: ["Aidez les autres à développer leur adaptabilité", "Créez un cadre de changement reproductible", "Formez les autres à naviguer l'incertitude", "Développez votre capacité à transformer les crises en opportunités", "Explorez les pratiques de leadership agile"] }
}
},

sceneIllustrations: {
enigmes: [
{ scene: "puzzle_room", elements: ["screens", "tension", "whiteboard", "postits"] },
{ scene: "logic_lab", elements: ["desk", "spreadsheets", "focus", "coffee"] },
{ scene: "deduction_hall", elements: ["long_table", "documents", "marble_table", "suits"] }
],
eq: [
{ scene: "therapy", elements: ["circle_chairs", "warmth", "handmade", "plants"] },
{ scene: "social_hall", elements: ["diversity", "tension", "presentation"] },
{ scene: "emotion_room", elements: ["beanbag", "silence", "laptop", "coffee"] }
],
biais: [
{ scene: "mind_palace", elements: ["screens", "marble", "documents", "echoes"] },
{ scene: "judgment_hall", elements: ["long_table", "protocol", "suits", "slides"] },
{ scene: "bias_lab", elements: ["whiteboard", "postits", "chaos", "energy_drinks"] }
],
creativite: [
{ scene: "studio", elements: ["whiteboard", "postits", "beanbag", "pingpong"] },
{ scene: "workshop", elements: ["handmade", "diversity", "warmth", "plants"] },
{ scene: "brainstorm", elements: ["postits", "energy_drinks", "chaos", "vision"] }
],
resolution: [
{ scene: "war_room", elements: ["screens", "tension", "spreadsheets", "coffee"] },
{ scene: "command_center", elements: ["long_table", "phones", "tension", "slides"] },
{ scene: "optimization", elements: ["desk", "spreadsheets", "focus", "files"] }
],
memoire: [
{ scene: "memory_lab", elements: ["screens", "focus", "headphones", "coffee"] },
{ scene: "attention_test", elements: ["screens", "tension", "silence", "clock"] },
{ scene: "recall_room", elements: ["desk", "documents", "laptop", "focus"] }
]
},

reactionTypes: {
positive: { icon: "✨", color: "#10B981", label: "Excellente réponse !" },
good: { icon: "🎯", color: "#3B82F6", label: "Bon réflexe" },
neutral: { icon: "🤔", color: "#F59E0B", label: "Peut mieux faire" },
weak: { icon: "⚠️", color: "#F97316", label: "Réflexe à revoir" },
poor: { icon: "🔴", color: "#EF4444", label: "Point critique" }
},

analysisSteps: [
{ text: "Initialisation du modèle d'analyse cognitive...", delay: 600 },
{ text: "Mapping des patterns de raisonnement...", delay: 900 },
{ text: "Évaluation de la pensée logique et déductive...", delay: 800 },
{ text: "Analyse de l'intelligence émotionnelle...", delay: 700 },
{ text: "Calibration des biais cognitifs détectés...", delay: 900 },
{ text: "Mesure de la créativité divergente...", delay: 600 },
{ text: "Évaluation de la capacité de résolution...", delay: 800 },
{ text: "Scoring de l'attention et de la mémoire de travail...", delay: 700 },
{ text: "Cross-référencement avec les benchmarks cognitifs...", delay: 1000 },
{ text: "Génération du profil cognitif personnalisé...", delay: 1200 },
{ text: "Construction du plan de développement cognitif...", delay: 1000 }
]
};
