// Données communes aux trois maquettes du nouveau site de Racha.
// Source : les FICHE.md et 00_SITE/TEXTE.md de chaque projet du dossier Portfolio (relevés le 10/12/2026).
// Les champs « annee: null » sont « à compléter » dans les fiches.
// « une » et « verdict » servent à la maquette « Filmé ou fabriqué ? » : ils ne disent « vrai » que pour ce que la
// fiche décrit comme filmé ; le reste est à faire valider par Sacha.
window.RACHA = {
  nom: "Racha",
  metier: "Images 3D & interfaces",
  instagram: "https://www.instagram.com/callmerachaa/",
  email: "bonjour@callmeracha.fr", // adresse provisoire : elle n'existe pas encore
};

window.PROJETS = [
  {
    slug: "facade-fleurie", titre: "Façade fleurie", accroche: "Silence, ça pousse",
    client: "Creative Fair", lieu: "Le Comptoir Général, Paris", annee: 2025, duree: 14.7, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Une rue parisienne bien réelle où les fleurs percent le bitume puis recouvrent toute la façade du pop-up.",
    texte: "Pour le lancement d'un pop-up store au Comptoir Général, au bord du canal Saint-Martin, Creative Fair m'a laissé carte blanche, avec deux semaines de délai. Une façade familière que le printemps aurait envahie : des fleurs qui débordent, une lumière presque magique, l'impression que quelque chose se passe à l'intérieur.",
    credits: "Idée, 3D, compositing et montage : Racha. Assets 3D extérieurs : Sketchfab, licence CC0.",
    une: "Une façade du canal Saint-Martin disparaît sous les fleurs",
    verdict: "La rue est vraie. Les fleurs sont en 3D.",
    couleur: "#5f8a3a",
  },
  {
    slug: "paris-drapee", titre: "Paris drapée", accroche: "Rideau sur Beaubourg",
    client: "Creative Fair", lieu: "Beaubourg, Paris", annee: 2024, duree: 19.8, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Une façade haussmannienne réelle, drapée de grandes voiles sombres, et un ciel de Paris peuplé de montgolfières.",
    texte: "Pour l'ouverture d'un pop-up store face au Centre Pompidou, une semaine de délai et un lieu longtemps incertain. Plutôt que des effets tapageurs, une façade discrète et intrigante : des voiles translucides tombent sur l'immeuble, des montgolfières aux couleurs de la marque passent au-dessus de Paris. Un petit « Charlie » se cache dans l'image : il lançait le jeu de l'événement.",
    credits: "Idée, prise de vue, 3D, compositing et montage : Racha.",
    une: "Un immeuble haussmannien emballé de noir en plein Paris",
    verdict: "L'immeuble est vrai. Les voiles et les montgolfières sont en 3D.",
    couleur: "#2b2f3a",
  },
  {
    slug: "golden-pixel", titre: "Golden Pixel Company", accroche: "Hello world",
    client: "Golden Pixel Company", lieu: "Paris", annee: null, duree: 6.0, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Un logo transformé en immeuble au cœur d'une rue parisienne, du jour à la nuit.",
    texte: "Une seule contrainte pour le lancement de l'agence : faire vivre le logo existant. J'ai imaginé un immeuble à son image, graphique et ancré, aux fenêtres qui ne dorment jamais, glissé entre les façades haussmanniennes. La scène passe du jour au crépuscule, les fenêtres s'allument, les phares tracent des traînées de lumière. Réalisé en une semaine.",
    credits: "Idée, 3D, compositing et montage : Racha.",
    une: "Un immeuble en forme de logo apparaît dans une rue de Paris",
    verdict: "L'immeuble est en 3D.",
    couleur: "#c8952e",
  },
  {
    slug: "noel-a-aix", titre: "Noël à Aix", accroche: "Ho ho ho",
    client: "Centre commercial Avant-Cap", lieu: "Aix-en-Provence", annee: 2024, duree: 7.7, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Le traîneau du Père Noël survole le parking réel d'un centre commercial, puis se pose devant l'entrée.",
    texte: "Un brief simple : émerveiller. Un moment de magie crédible, juste assez réaliste pour qu'on se dise « et si… », là où la neige n'arrive jamais. Le traîneau, les rennes et la traînée de boules colorées sont en 3D, intégrés à une prise de vue réelle du parking et de l'entrée sud. Produit en un mois, malgré une météo capricieuse.",
    credits: "Idée, prise de vue, 3D, compositing et montage : Racha.",
    une: "Le Père Noël survole un centre commercial d'Aix-en-Provence",
    verdict: "Le parking est vrai. Le traîneau et les rennes sont en 3D.",
    couleur: "#b3262e",
  },
  {
    slug: "bouh", titre: "BOUH", accroche: "Tempête émotionnelle",
    client: "Centre commercial Avant-Cap", lieu: "Aix-en-Provence", annee: 2024, duree: 12.8, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Pour Halloween, une araignée géante en 3D dévale l'allée bien réelle d'un centre commercial.",
    texte: "Une scène ultra courte, comme si un client l'avait filmée en allant faire ses courses : spooky, mais gentil. Faute de pouvoir tourner sur place, l'araignée a été mise en scène en 3D puis intégrée aux vidéos de la community manager du centre, en s'adaptant à leurs plans, à leurs angles et à la lumière existante.",
    credits: "Idée, 3D, compositing et montage : Racha. Modèle de l'araignée : Sketchfab, licence CC0. Prise de vue : la community manager d'Avant-Cap.",
    une: "Une araignée géante dans les allées d'un centre commercial",
    verdict: "L'allée est vraie. L'araignée, heureusement, est en 3D.",
    couleur: "#1d1d1f",
    comparaison: true,
  },
  {
    slug: "drift-au-pompidou", titre: "Drift au Pompidou", accroche: "When life gives you lemons",
    client: "Creative Fair", lieu: "Beaubourg, Paris", annee: 2025, duree: 25.4, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Des parasols-montgolfières chargés de glaçons, puis une Mini qui drifte devant le Centre Pompidou en semant des citrons.",
    texte: "Un mois de défilés, de projections et de DJ sets à Beaubourg : il fallait donner envie d'un été, pas vendre un produit. Le vrai défi était la physique des citrons, des centaines de corps rigides dont il fallait régler le poids pour éviter à la fois l'absence d'inertie et le dessin animé.",
    credits: "Idée, prise de vue, 3D, simulation, compositing et montage : Racha.",
    une: "Une Mini drifte devant le Centre Pompidou et sème des centaines de citrons",
    verdict: "Beaubourg est vrai. Les parasols, les glaçons, la Mini et les citrons sont en 3D.",
    couleur: "#e8c21b",
  },
  {
    slug: "show-me-love", titre: "Show me Love", sousTitre: "Escada", accroche: "Coup de foudre en 30 mL",
    client: "Escada, via l'agence Mister G", lieu: "Paris", annee: 2022, duree: 29.8, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Le parfum Show me Love d'Escada mis en scène en 3D devant un rideau de théâtre rouge.",
    texte: "La campagne était déjà posée : un concept, une direction artistique, des visuels shootés dans un vrai théâtre. Il fallait la prolonger sans lui voler la vedette, dans un cadre serré : une scène, un rideau, quelques consignes. Mettre le parfum en lumière, au sens propre comme au figuré.",
    credits: "Film 3D, compositing et montage : Racha. Concept, direction artistique et shooting de la campagne : Mister G.",
    une: "Un flacon en forme de cœur s'ouvre seul sur une scène de théâtre",
    verdict: "Le film est entièrement réalisé en 3D.",
    couleur: "#a3122a",
  },
  {
    slug: "galerie-ecrin", titre: "Une galerie est un écrin", accroche: "Ta-dah !",
    client: "Galerie Victor Edouard", lieu: "Rue Mazarine, Paris", annee: null, duree: 13.0, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Une galerie d'art présentée comme une boîte à trésors : un voile noir se lève, une vitrine s'éclaire, la salle se révèle.",
    texte: "Pas une bande-annonce, pas un teaser spectaculaire : juste un mouvement, délicat, presque cérémoniel, qui dit que le lieu est précieux. Ouvrir sans trop dévoiler. Tout repose sur l'équilibre de la lumière, des ombres, des textures et du rythme.",
    credits: "Idée, 3D, compositing et montage : Racha.",
    une: "Une galerie de la rue Mazarine se dévoile sous un drapé noir",
    verdict: "Le drapé, la vitrine et la salle sont en 3D.",
    couleur: "#111214",
  },
  {
    slug: "vuitton-a-la-mer", titre: "Vuitton à la mer", accroche: "Plouf",
    client: "Projet personnel, sur un faux brief", lieu: null, annee: 2023, duree: 13.5, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Une montre perlée d'eau flotte au-dessus de l'océan, puis un mannequin défile sur un podium miroir posé sur la mer.",
    texte: "Pas de client, mais un prétexte : « Et si Louis Vuitton me commandait une vidéo pour sa nouvelle montre ? » L'idée était de jouer avec les codes du luxe, le flottant, le théâtral, le presque mystique, entre le podium et l'océan. Deux versions, verticale et horizontale.",
    credits: "Idée, modélisation de la montre et du mannequin, rendu, compositing et montage : Racha.",
    une: "Un défilé Louis Vuitton en plein océan",
    verdict: "Tout est en 3D, et Louis Vuitton n'a rien commandé : c'est un projet personnel.",
    couleur: "#1f3b63",
    paysage: "vuitton-a-la-mer-paysage",
  },
  {
    slug: "allo-docteur", titre: "Allo Docteur", accroche: "Simuler l'eau comme avatar",
    client: "Médicale Formation", lieu: "Martinique", annee: 2024, duree: 11.9, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Une mascotte 3D en blouse blanche se promène sur une plage tropicale, puis un panneau donne les informations pratiques.",
    texte: "Pour annoncer une session de formation médicale en Martinique, j'ai mis en scène Ignaz, la mascotte que j'ai créée pour Médicale Formation. Faire passer l'information sans lourdeur. Le défi : un ressac crédible en 3D, assez complet pour évoquer la plage, sans faire exploser le temps de calcul.",
    credits: "Création de la mascotte, mise en scène, 3D, simulation, compositing et montage : Racha.",
    une: "Un médecin en blouse blanche se promène sur une plage de Martinique",
    verdict: "Tout est en 3D : la plage, l'eau et Ignaz.",
    couleur: "#2f8f9d",
  },
  {
    slug: "deco-bot", titre: "Le déco-bot", accroche: "Un robot",
    client: "BabyCreatives", lieu: "Paris", annee: 2023, duree: 61.1, format: "vertical",
    outils: ["Blender", "Photoshop", "After Effects", "Premiere Pro"],
    phrase: "Roger, un petit robot en 3D devenu vendeur, mascotte et univers de marque.",
    texte: "BabyCreatives vend des meubles chinés, réparés ou réinventés. Il lui fallait un visage : Roger, un robot qui porte la marque partout. Ses animations ont annoncé le lancement du site, teasé les brocantes et décoré les pages web. La preuve que la 3D peut vivre au quotidien sans perdre sa magie.",
    credits: "Site, direction artistique, animation 3D, développement web : Racha. Discours et vision, chine des objets : Alexis Maillard et Constant Boyer.",
    une: "Un petit robot prend le métro pour sauver son couple",
    verdict: "Roger est en 3D.",
    couleur: "#0b3aa8",
    extra: "deco-bot-apparition",
  },
  {
    slug: "oatly", titre: "OATLY", accroche: "Du grain au verre",
    client: "Projet personnel de recherche", lieu: null, annee: 2023, duree: 14.4, format: "carre",
    outils: ["Blender", "Premiere Pro"],
    phrase: "Une pluie de flocons d'avoine engloutit une brique, puis une vague de boisson d'avoine l'en dégage.",
    texte: "Sans commande ni brief : montrer d'où vient la boisson sans un mot. Des milliers de flocons tombent sur un fond bleu pâle et recouvrent la brique, avant qu'une vague blanche et onctueuse ne la révèle. Simulation physique pour les flocons, simulation de liquide pour la vague.",
    credits: "Idée, 3D, simulations, rendu et montage : Racha. Design du packaging : Oatly.",
    une: "Une brique de lait d'avoine engloutie par ses propres flocons",
    verdict: "Tout est en 3D : les flocons, la vague et la brique.",
    couleur: "#9cc3e6",
  },
];

// Les interfaces : sites et applications conçus et développés par Racha, choisis avec Sacha le 20/12/2026.
// Les captures ne montrent aucune donnée réelle de tiers (voir medias/interfaces/PROVENANCE.md).
// format d'une image : "bureau" (écran d'ordinateur), "mobile" (téléphone en portrait), "large" (téléphone en paysage).
window.INTERFACES = [
  {
    slug: "apparts-3d", titre: "Apparts 3D", type: "Site 3D interactif", cadre: "Projet personnel", annee: 2026,
    barre: "Apparts 3D", couleur: "#ff8a5b", fond: "#1d1631",
    phrase: "Des appartements en maquettes 3D, à visiter, à réagencer et à partager par un simple lien.",
    texte: "Chaque logement est reconstitué d'après photos et posé comme une maison de poupée. On tourne autour, on entre, on déplace les meubles, on compare des variantes, puis on partage le résultat. L'interface reste éditoriale : un grand titre, peu de boutons, la 3D au centre.",
    role: "Conception, 3D et développement", outils: ["three.js", "TypeScript", "Vite"],
    etat: "En ligne", lien: null, credits: "",
    images: [
      { src: "apparts-3d/1.jpg", format: "bureau", legende: "L'accueil : un carrousel de maquettes" },
      { src: "apparts-3d/2.jpg", format: "bureau", legende: "La visite, avec les outils pour réagencer" },
      { src: "apparts-3d/4.jpg", format: "bureau", legende: "La vue de dessus, en plan" },
      { src: "apparts-3d/5.jpg", format: "bureau", legende: "Agencer : chaque meuble se déplace, ce qui gêne est signalé" },
      { src: "apparts-3d/6.jpg", format: "bureau", legende: "L'optimiseur cherche l'agencement qui libère le plus de sol" },
      { src: "apparts-3d/7.jpg", format: "mobile", legende: "Sur téléphone" },
      { src: "apparts-3d/3.jpg", format: "bureau", legende: "Le mobilier, pièce par pièce" },
    ],
  },
  {
    slug: "mission", titre: "Mission", type: "Applications iOS et Android, back-office Mac, site", cadre: "Client : Mission", annee: "2025-2026",
    barre: "mission.ovh", couleur: "#e98a8f", fond: "#fbeeee",
    phrase: "Une application qui fait découvrir des missions médicales événementielles aux professionnels de santé.",
    texte: "Côté soignants, une application mobile pour trouver une mission, postuler et suivre ses réponses. Côté organisateurs, MissionAdmin, une application Mac pour créer, diffuser et pourvoir les missions. Une seule charte, rose poudré et cartes arrondies, du téléphone au site vitrine.",
    role: "Conception de l'interface, développement des applications et du site", outils: ["SwiftUI", "Flutter", "Supabase", "Astro"],
    etat: "Site en ligne, applications en test", lien: "https://www.mission.ovh", credits: "Missions d'exemple sur les captures.",
    images: [
      { src: "mission/1.jpg", format: "bureau", legende: "Le site vitrine" },
      { src: "mission/2.jpg", format: "mobile", legende: "L'application : les dernières missions" },
      { src: "mission/3.jpg", format: "mobile", legende: "Le suivi d'une mission acceptée" },
      { src: "mission/4.jpg", format: "fenetre", legende: "MissionAdmin sur Mac : publier une mission" },
    ],
  },
  {
    slug: "marathon", titre: "Marathon RPG", type: "Application web sur trois écrans", cadre: "Projet personnel", annee: 2026,
    barre: "UESC Field Ops", couleur: "#d8ff3a", fond: "#070b24",
    phrase: "Le poste de pilotage d'un jeu de rôle sur table : la console du meneur, l'écran de la télévision, le téléphone de chaque joueur.",
    texte: "Trois écrans synchronisés pendant la partie. La direction « Cobalt » a été retenue parmi cinq pistes explorées : des aplats francs, une typographie affirmée, une lisibilité vérifiée sur un téléphone tenu en paysage. Un jeu de rôle maison, non commercial, dans l'univers du jeu Marathon.",
    role: "Direction artistique, conception et développement", outils: ["React", "Vite", "Tailwind CSS"],
    etat: "Deux missions jouables", lien: null,
    credits: "Univers Marathon : Bungie ; projet non commercial. Personnages modélisés avec Meshy à partir d'images générées.",
    images: [
      { src: "marathon/1.jpg", format: "bureau", legende: "L'écran de la télévision : l'escouade" },
      { src: "marathon/2.jpg", format: "bureau", legende: "La console du meneur : la carte tactique" },
      { src: "marathon/3.jpg", format: "bureau", legende: "La carte holographique du continent" },
      { src: "marathon/4.jpg", format: "large", legende: "Le terminal d'un joueur, sur téléphone" },
    ],
  },
  {
    slug: "medicale-formation", titre: "Médicale Formation", type: "Système de design, application de bureau, mails", cadre: "Client : Médicale Formation", annee: "2025-2026",
    barre: "MF Trainer", couleur: "#133d68", fond: "#e9eef5",
    phrase: "Une seule charte, de l'imprimé à l'écran, pour un organisme de formation médicale.",
    texte: "La même grammaire (un bord oblique, des cartes blanches, une seule action par écran) sert le site, les mails de la plateforme e-learning et MF Trainer, une application de bureau qui livre chaque mois un cas clinique à lire dans le logiciel du médecin, puis sa correction en vidéo et en PDF.",
    role: "Direction artistique, conception et développement", outils: ["Avalonia (.NET)", "WordPress", "HTML et CSS", "Blender"],
    etat: "Mails en service, MF Trainer en prototype", lien: null, credits: "Données de démonstration sur les captures.",
    images: [
      { src: "medicale-formation/1.jpg", format: "bureau", legende: "MF Trainer : les cas du mois" },
      { src: "medicale-formation/2.jpg", format: "bureau", legende: "MF Trainer : l'accueil du médecin" },
      { src: "medicale-formation/3.jpg", format: "bureau", legende: "La page d'une formation, dans la même charte" },
      { src: "medicale-formation/4.jpg", format: "bureau", legende: "Les mails de la plateforme e-learning" },
    ],
  },
  {
    slug: "le-desk", titre: "Le Desk", type: "Application iPhone", cadre: "Projet personnel", annee: 2026,
    barre: "Le Desk", couleur: "#d8f34a", fond: "#e6e8e1",
    phrase: "Chaque matin, des offres d'emploi triées, notées et suivies, sans jamais de doublon.",
    texte: "Un Mac fait la recherche ; l'iPhone présente le récapitulatif du matin et enregistre chaque réponse d'un geste. Néomorphisme et verre, un seul accent citron pour l'action qui compte, en clair comme en sombre.",
    role: "Conception, charte graphique et développement", outils: ["SwiftUI", "FastAPI", "SQLite"],
    etat: "En service", lien: null, credits: "Employeurs et offres fictifs sur les captures.",
    images: [
      { src: "le-desk/1.jpg", format: "planche", legende: "Aujourd'hui, Rappels et Suivi" },
      { src: "le-desk/2.jpg", format: "mobile", legende: "Le récapitulatif du matin" },
      { src: "le-desk/3.jpg", format: "mobile", legende: "Le suivi des candidatures" },
    ],
  },
  {
    slug: "soda", titre: "SODA", type: "Applications Mac, iPhone et iPad", cadre: "Projet personnel", annee: 2026,
    barre: "SODA", couleur: "#ffffff", fond: "#000000",
    phrase: "Un atelier de travail : projets, agenda, conversations avec des agents et état de la machine, au même endroit.",
    texte: "Une signature stricte : noir et blanc, une police à chasse fixe, des cadres titrés, l'élément actif en négatif. Chaque écran est un bento qui tient dans la fenêtre, du Mac au téléphone.",
    role: "Conception, direction artistique et développement", outils: ["Swift", "WebKit", "HTML et JavaScript"],
    etat: "En service", lien: null, credits: "Données fictives sur les captures.",
    images: [
      { src: "soda/1.jpg", format: "bureau", legende: "L'accueil en bento" },
      { src: "soda/2.jpg", format: "bureau", legende: "L'atelier : une conversation avec un agent" },
      { src: "soda/3.jpg", format: "fenetre", legende: "Le menu de la barre des menus" },
    ],
  },
];
window.imageInterface = (src) => `medias/interfaces/${src}`;

// Films dont la piste son n'est pas muette (mesuré le 10/12/2026 ; les autres pistes sont à -91 dB).
["allo-docteur", "bouh", "drift-au-pompidou", "facade-fleurie", "noel-a-aix", "paris-drapee"]
  .forEach((slug) => { const p = window.PROJETS.find((q) => q.slug === slug); if (p) p.son = true; });

window.media = (dossier, slug, ext = "mp4") => `medias/${dossier}/${slug}.${ext}`;
window.formatDuree = (s) => {
  const m = Math.floor(s / 60), r = Math.round(s % 60);
  return m ? `${m} min ${String(r).padStart(2, "0")} s` : `${r} s`;
};
