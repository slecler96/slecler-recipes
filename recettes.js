/*
  Données des recettes.

  Pour ajouter une recette, copier un bloc { ... } et l'adapter.

  Champs d'une recette :
    id        identifiant (lettres minuscules, chiffres et tirets)
    titre, sousTitre, source, couleur (fond de la carte)
    base      nombre de personnes pour lequel les quantités sont écrites
    prep, cuisson   textes courts ("20 min")
    groupes   [{ titre, ingredients: [...] }]
    etapes    textes des étapes
    conseils  textes libres

  Champs d'un ingrédient :
    q, q2     quantité (q2 = borne haute d'une fourchette « 1,2 à 1,5 kg »)
              sans q : ingrédient non chiffré (« Sel, poivre »)
    u         unité : g, kg, ml, cac (c. à café), cas (c. à soupe), gousse, brin
    n         nom au singulier (sert aussi de clé pour regrouper la liste de courses)
    p         nom au pluriel si différent de n + "s"
    d         précision affichée après le nom
    txt       texte affiché à la place, pour un ingrédient sans quantité
    rayon     rayon pour la liste de courses
    placard   true : à vérifier dans le placard plutôt qu'à acheter
    achat     false : jamais dans la liste de courses (eau…)

  Dans d, etapes et conseils, {{2.1|kg}} est une quantité qui suit le nombre de personnes.
*/
const RAYONS = ["Fruits et légumes", "Boucherie et poissonnerie", "Crèmerie", "Épicerie", "Épices et condiments", "Placard"];

const RECETTES = [
  {
    id: "pates-carottes-miso",
    titre: "Pâtes carottes miso",
    sousTitre: "beurre noisette au paprika fumé",
    source: "d’après @laurenbouffe",
    couleur: "#e8590c",
    base: 6,
    prep: "20 min",
    cuisson: "25 min",
    groupes: [
      {
        titre: "Pour les pâtes et la sauce",
        ingredients: [
          { q: 1.2, q2: 1.5, u: "kg", n: "carotte", p: "carottes", rayon: "Fruits et légumes" },
          { q: 600, u: "g", n: "pâtes", d: "(rigatoni, fusilli…)", rayon: "Épicerie" },
          { q: 12, n: "tomate séchée", p: "tomates séchées", rayon: "Épicerie" },
          { q: 180, u: "g", n: "chèvre frais", rayon: "Crèmerie" },
          { q: 6, u: "cac", n: "miso", d: "foncé ou clair", rayon: "Épices et condiments" },
          { txt: "Quelques louches d’eau de cuisson des pâtes", n: "eau", achat: false },
          { txt: "Sel, poivre", n: "sel, poivre", placard: true },
          { txt: "Parmesan râpé pour servir", n: "parmesan râpé", rayon: "Crèmerie" }
        ]
      },
      {
        titre: "Pour les chips de carotte",
        ingredients: [
          { q: 3, n: "carotte", p: "carottes", rayon: "Fruits et légumes" },
          { txt: "Huile", n: "huile", placard: true }
        ]
      },
      {
        titre: "Pour le beurre noisette au paprika fumé",
        ingredients: [
          { q: 90, u: "g", n: "beurre salé", rayon: "Crèmerie" },
          { q: 3, u: "cac", n: "paprika fumé", rayon: "Épices et condiments" }
        ]
      }
    ],
    etapes: [
      "Éplucher les carottes, les couper en tronçons et les cuire à la vapeur 15 à 20 min, jusqu’à ce qu’elles soient bien fondantes.",
      "Pendant ce temps, cuire les pâtes en conservant de leur eau de cuisson.",
      "Mixer les carottes avec les tomates séchées, le chèvre frais, le miso et quelques louches d’eau de cuisson, jusqu’à obtenir une sauce très crémeuse. Ajuster la quantité d’eau selon la texture souhaitée. Saler et poivrer.",
      "Chips : couper les carottes réservées en rondelles très fines, les enduire d’huile et les cuire au air fryer 8 à 10 min, jusqu’à ce qu’elles soient dorées et croustillantes. Elles durcissent en refroidissant.",
      "Beurre noisette : faire fondre le beurre salé dans une petite casserole à feu moyen jusqu’à ce qu’il prenne une couleur et une odeur de noisette, environ 5 min. Le retirer du feu un peu avant qu’il paraisse prêt, sinon il devient amer. Hors du feu, ajouter le paprika fumé et bien mélanger.",
      "Mélanger les pâtes avec la crème de carotte, en ajoutant de l’eau de cuisson si besoin. Servir avec du parmesan, le beurre noisette au paprika fumé et les chips de carotte."
    ],
    conseils: [
      "La sauce peut être mixée à l’avance et réchauffée avec un peu d’eau de cuisson.",
      "Sans air fryer, les chips se font au four à 200 °C pendant 10 à 15 min, en surveillant.",
      "Le miso est salé : goûter la sauce avant de saler."
    ]
  },
  {
    id: "orzotto-crevettes-citron",
    titre: "Orzotto crevettes citron",
    sousTitre: "épinards et fromage frais",
    source: "d’après @crevette_laproteinejoyeuse et @louloukitchen_",
    couleur: "#b77900",
    base: 6,
    prep: "10 min",
    cuisson: "20 min",
    groupes: [
      {
        titre: "",
        ingredients: [
          { q: 400, u: "g", n: "crevettes crues décortiquées", rayon: "Boucherie et poissonnerie" },
          { q: 30, u: "g", n: "beurre", d: "(2 morceaux)", rayon: "Crèmerie" },
          { q: 300, u: "g", n: "orzo", rayon: "Épicerie" },
          { q: 400, u: "ml", n: "bouillon de légumes", d: "chaud, plus {{100|ml}} à {{200|ml}} en réserve", rayon: "Épicerie" },
          { q: 100, u: "g", n: "épinards frais", d: "(2 grosses poignées)", rayon: "Fruits et légumes" },
          { q: 300, u: "g", n: "fromage frais", d: "(type Saint Môret ou Philadelphia, boîtes de 150 g)", rayon: "Crèmerie" },
          { q: 2, u: "cac", n: "sel", placard: true },
          { q: 2, u: "cac", n: "paprika", rayon: "Épices et condiments" },
          { q: 1, n: "citron", d: "jaune (zeste et jus)", rayon: "Fruits et légumes" }
        ]
      }
    ],
    etapes: [
      "Assaisonner les crevettes avec le paprika et une pincée de sel.",
      "Faire fondre la moitié du beurre dans une sauteuse et saisir les crevettes 1 à 2 min par face, jusqu’à ce qu’elles soient dorées. Les réserver.",
      "Dans la même sauteuse, faire fondre le reste du beurre et nacrer l’orzo 1 à 2 min en remuant.",
      "Verser le bouillon chaud en plusieurs fois, comme pour un risotto, et cuire 10 à 12 min en remuant souvent. Ajouter du bouillon si l’orzo accroche avant d’être cuit.",
      "Hors du feu, incorporer le fromage frais, les épinards (ils fondent en 1 min), le zeste et le jus du citron. Rectifier le sel.",
      "Remettre les crevettes sur l’orzotto et servir aussitôt."
    ],
    conseils: [
      "Le bouillon est juste : garder du bouillon chaud à portée de main.",
      "Un peu de parmesan râpé et de ciboulette au service vont très bien avec.",
      "Les étapes sont reconstituées à partir de la liste d’ingrédients et de la méthode habituelle d’un orzotto : à vérifier avec la vidéo si un détail diffère."
    ]
  },
  {
    id: "crumble-potimarron-chevre-chorizo",
    titre: "Crumble salé potimarron",
    sousTitre: "chèvre et chorizo",
    source: "",
    couleur: "#c2410c",
    base: 6,
    prep: "25 min",
    cuisson: "50 min",
    groupes: [
      {
        titre: "Pour la garniture",
        ingredients: [
          { q: 1, n: "potimarron", d: "d’environ 1,3 kg", rayon: "Fruits et légumes" },
          { q: 200, u: "g", n: "chèvre frais", rayon: "Crèmerie" },
          { q: 1, n: "chorizo", d: "entier (environ {{200|g}} à {{250|g}})", rayon: "Boucherie et poissonnerie" },
          { q: 1, n: "oignon jaune", p: "oignons jaunes", rayon: "Fruits et légumes" },
          { q: 2, u: "gousse", n: "ail", rayon: "Fruits et légumes" },
          { q: 2, u: "cas", n: "huile d’olive", placard: true },
          { txt: "Quelques brins de thym", n: "thym", rayon: "Fruits et légumes" },
          { txt: "Sel, poivre", n: "sel, poivre", placard: true }
        ]
      },
      {
        titre: "Pour le crumble",
        ingredients: [
          { q: 120, u: "g", n: "farine", placard: true },
          { q: 80, u: "g", n: "beurre doux", d: "bien froid, en dés", rayon: "Crèmerie" },
          { q: 60, u: "g", n: "parmesan râpé", rayon: "Crèmerie" },
          { q: 50, u: "g", n: "poudre d’amande", rayon: "Épicerie" }
        ]
      }
    ],
    etapes: [
      "Préchauffer le four à 200 °C. Laver le potimarron (inutile de l’éplucher), l’épépiner et le couper en cubes de 2 cm.",
      "Mélanger les cubes avec l’huile d’olive, le thym, du sel et du poivre. Les rôtir 20 à 25 min sur une plaque, jusqu’à ce qu’ils soient tendres et légèrement dorés.",
      "Pendant ce temps, couper le chorizo en petits dés, émincer l’oignon et hacher l’ail. Faire revenir le chorizo 2 min à sec dans une poêle, puis ajouter l’oignon et l’ail et cuire 5 min.",
      "Préparer le crumble : mélanger farine, parmesan et poudre d’amande, ajouter le beurre froid et sabler du bout des doigts jusqu’à obtenir de gros grumeaux. Réserver au frais.",
      "Baisser le four à 180 °C. Dans un plat à gratin, répartir le potimarron et le mélange chorizo-oignon, puis le chèvre frais déposé en petites cuillerées. Poivrer.",
      "Recouvrir uniformément de crumble et enfourner 25 à 30 min, jusqu’à ce que le dessus soit bien doré."
    ],
    conseils: [
      "Le plat se monte à l’avance (étapes 1 à 5) et se garde au frais ; ajouter le crumble juste avant d’enfourner.",
      "Servir avec une salade verte un peu acidulée pour équilibrer le chorizo et le chèvre."
    ]
  },
  {
    id: "poulet-safran-noisettes-miel",
    titre: "Poulet rôti au safran",
    sousTitre: "noisettes et miel",
    source: "d’après Ottolenghi : The Cookbook (Yotam Ottolenghi et Sami Tamimi)",
    couleur: "#b45309",
    base: 6,
    prep: "20 min + marinade 1 h",
    cuisson: "45 min",
    groupes: [
      {
        titre: "Pour le poulet et la marinade",
        ingredients: [
          { q: 6, n: "cuisse de poulet", p: "cuisses de poulet", d: "ou hauts de cuisse, avec peau et os (environ {{2.1|kg}})", rayon: "Boucherie et poissonnerie" },
          { q: 3, n: "oignon jaune", p: "oignons jaunes", d: "(émincés grossièrement)", rayon: "Fruits et légumes" },
          { q: 6, u: "cas", n: "huile d’olive", placard: true },
          { q: 1.5, u: "cac", n: "gingembre en poudre", rayon: "Épices et condiments" },
          { q: 1.5, u: "cac", n: "cannelle en poudre", rayon: "Épices et condiments" },
          { q: 0.2, u: "g", n: "safran", d: "(1 dose = 0,1 g)", rayon: "Épices et condiments" },
          { q: 1.5, q2: 2, n: "citron", d: "(pour le jus)", rayon: "Fruits et légumes" },
          { q: 6, u: "cas", n: "eau froide", achat: false },
          { q: 3, u: "cac", n: "gros sel", d: "ou fleur de sel", placard: true },
          { q: 1.5, u: "cac", n: "poivre noir", placard: true }
        ]
      },
      {
        titre: "Pour la croûte de noisettes",
        ingredients: [
          { q: 150, u: "g", n: "noisettes émondées", rayon: "Épicerie" },
          { q: 100, u: "g", n: "miel liquide", rayon: "Épicerie" },
          { q: 3, u: "cas", n: "eau de rose", d: "(ou eau de fleur d’oranger, selon le goût)", rayon: "Épicerie" },
          { q: 3, q2: 4, u: "cas", n: "eau froide", achat: false }
        ]
      },
      {
        titre: "Pour la finition",
        ingredients: [
          { q: 3, n: "oignon nouveau", p: "oignons nouveaux", d: "(émincés)", rayon: "Fruits et légumes" },
          { txt: "Un peu de coriandre fraîche (optionnel)", n: "coriandre fraîche", rayon: "Fruits et légumes" },
          { txt: "Un filet de mélasse de grenade au service (optionnel)", n: "mélasse de grenade", rayon: "Épicerie" }
        ]
      }
    ],
    etapes: [
      "Mariner : dans un grand saladier, mélanger le poulet avec les oignons, l’huile, le gingembre, la cannelle, le safran, le jus de citron, l’eau, le sel et le poivre. Couvrir et laisser au frais au moins 1 h, idéalement une nuit.",
      "Préchauffer le four à 190 °C. Étaler le poulet côté peau vers le haut dans un grand plat avec les oignons et toute la marinade. Enfourner 35 min.",
      "Pendant ce temps, torréfier les noisettes 10 min sur une plaque au four. Les laisser tiédir puis les concasser grossièrement.",
      "Mélanger les noisettes avec le miel, l’eau de rose et l’eau froide pour obtenir une pâte grossière.",
      "Sortir le poulet après 35 min et répartir une bonne cuillerée de pâte de noisettes sur chaque morceau. Remettre au four 5 à 10 min, en surveillant que les noisettes ne brûlent pas.",
      "Laisser reposer quelques minutes, parsemer d’oignons nouveaux (et de coriandre), puis servir avec le jus de cuisson."
    ],
    conseils: [
      "Les hauts de cuisse peuvent demander 5 min de plus : la chair doit se détacher facilement de l’os.",
      "Si la croûte colore trop vite, couvrir le plat d’une feuille d’aluminium pour les dernières minutes.",
      "Accompagnement : riz, boulgour ou semoule pour profiter de la sauce."
    ]
  },
  {
    id: "tenders-chou-fleur",
    titre: "Tenders de chou-fleur",
    sousTitre: "sauce mangue-curry",
    source: "",
    couleur: "#8a6d00",
    base: 3,
    prep: "20 min",
    cuisson: "20 à 25 min",
    groupes: [
      {
        titre: "Pour le chou-fleur croustillant",
        ingredients: [
          { q: 1, n: "chou-fleur", p: "choux-fleurs", rayon: "Fruits et légumes" },
          { q: 1, n: "œuf", rayon: "Crèmerie" },
          { q: 90, u: "g", n: "farine", placard: true },
          { q: 150, u: "g", n: "fromage blanc", rayon: "Crèmerie" },
          { q: 25, u: "ml", n: "eau", achat: false },
          { q: 1, u: "cac", n: "curry", rayon: "Épices et condiments" },
          { q: 1, u: "cac", n: "curcuma", rayon: "Épices et condiments" },
          { q: 180, u: "g", n: "cornflakes", d: "(nature, non sucrés)", rayon: "Épicerie" },
          { txt: "Sel", n: "sel", placard: true }
        ]
      },
      {
        titre: "Pour la sauce mangue-curry",
        ingredients: [
          { q: 1, n: "mangue", d: "(bien mûre)", rayon: "Fruits et légumes" },
          { q: 100, u: "g", n: "fromage blanc", rayon: "Crèmerie" },
          { q: 1, u: "cac", n: "curry", rayon: "Épices et condiments" },
          { q: 1, u: "cac", n: "curcuma", rayon: "Épices et condiments" },
          { q: 1, u: "cac", n: "miel liquide", rayon: "Épicerie" },
          { q: 2, u: "cas", n: "sauce soja", rayon: "Épices et condiments" }
        ]
      },
      {
        titre: "Pour la garniture",
        ingredients: [
          { q: 1, n: "poivron rouge", p: "poivrons rouges", rayon: "Fruits et légumes" },
          { txt: "Quelques brins de persil", n: "persil", rayon: "Fruits et légumes" }
        ]
      }
    ],
    etapes: [
      "Détailler le chou-fleur en bouquets de taille moyenne, les rincer et bien les sécher.",
      "Pâte d’enrobage : fouetter l’œuf, la farine, le fromage blanc, l’eau, le curry, le curcuma et une pincée de sel jusqu’à obtenir une pâte épaisse et lisse.",
      "Écraser grossièrement les cornflakes, dans un sac congélation, au rouleau à pâtisserie.",
      "Tremper chaque bouquet dans la pâte, laisser égoutter l’excédent, puis le rouler dans les cornflakes en appuyant pour bien les faire adhérer.",
      "Cuire 20 à 25 min au air fryer, vers 180 à 190 °C, en une seule couche, en retournant à mi-cuisson. Procéder en plusieurs fournées si besoin.",
      "Sauce : mixer la chair de la mangue avec le fromage blanc, le curry, le curcuma, le miel et la sauce soja jusqu’à ce que ce soit lisse.",
      "Couper le poivron rouge en petits dés et ciseler le persil. Servir les tenders parsemés de poivron et de persil, avec la sauce mangue-curry à côté."
    ],
    conseils: [
      "Quantités pour 1 chou-fleur : environ 3 personnes en plat, 4 à 6 en apéritif.",
      "Sans air fryer : four à 210 °C pendant 25 à 30 min sur plaque recouverte de papier cuisson, avec un filet d’huile, en retournant à mi-cuisson.",
      "La recette d’origine ne donne pas la température du air fryer : 180 à 190 °C est la valeur habituelle pour ce type de panure."
    ]
  },
  {
    id: "risotto-poire-gorgonzola",
    titre: "Risotto poire gorgonzola",
    sousTitre: "poires rôties au balsamique et noix",
    source: "d’après Galbani",
    couleur: "#6f7d1c",
    base: 4,
    prep: "15 min",
    cuisson: "30 min",
    groupes: [
      {
        titre: "",
        ingredients: [
          { q: 300, u: "g", n: "riz à risotto", d: "(arborio)", rayon: "Épicerie" },
          { q: 1, n: "oignon jaune", p: "oignons jaunes", rayon: "Fruits et légumes" },
          { q: 100, u: "g", n: "beurre", rayon: "Crèmerie" },
          { q: 150, u: "ml", n: "vin blanc sec", d: "(1 verre)", rayon: "Épicerie" },
          { q: 800, u: "ml", n: "bouillon de légumes", d: "chaud", rayon: "Épicerie" },
          { q: 2, n: "poire", rayon: "Fruits et légumes" },
          { q: 2, u: "cas", n: "vinaigre balsamique", rayon: "Épices et condiments" },
          { q: 200, u: "g", n: "gorgonzola", d: "(crémeux, type Gorgonzola Cremoso)", rayon: "Crèmerie" },
          { q: 50, u: "g", n: "parmesan râpé", rayon: "Crèmerie" },
          { txt: "Quelques cerneaux de noix", n: "cerneaux de noix", rayon: "Épicerie" },
          { txt: "Sel, poivre", n: "sel, poivre", placard: true }
        ]
      }
    ],
    etapes: [
      "Faire chauffer le bouillon dans une casserole et le maintenir frémissant pendant toute la cuisson.",
      "Éplucher et émincer finement l’oignon. Éplucher les poires, retirer le cœur et les couper en petits dés.",
      "Faire fondre la moitié du beurre dans une sauteuse et y faire revenir l’oignon quelques minutes, sans coloration.",
      "Ajouter le riz et remuer jusqu’à ce que les grains soient bien enrobés de beurre et deviennent translucides (nacrés).",
      "Verser le vin blanc et remuer jusqu’à ce qu’il soit évaporé.",
      "Ajouter une louche de bouillon chaud sans cesser de remuer, puis une autre dès que le riz a tout absorbé. Continuer ainsi jusqu’à épuisement du bouillon, environ 20 min à feu doux, jusqu’à ce que le riz soit tendre et crémeux.",
      "Pendant ce temps, faire fondre le reste du beurre dans une poêle, ajouter la moitié des dés de poire et le vinaigre balsamique, et laisser dorer quelques minutes. Réserver.",
      "Hors du feu, incorporer au risotto le reste des dés de poire, le gorgonzola et le parmesan. Rectifier en sel et en poivre et bien mélanger.",
      "Servir bien chaud, garni des poires rôties au balsamique et des noix concassées."
    ],
    conseils: [
      "La recette d’origine ne donne ni temps de préparation ni temps de cuisson : 15 min et 30 min sont des estimations.",
      "« 1 verre de vin blanc » a été converti en {{150|ml}}.",
      "La source parle à la fois de 80 cl de bouillon et de « faire bouillir le bouillon dans 1 litre d’eau » (sans doute un cube de bouillon) : prévoir un peu d’eau chaude en plus si le riz n’est pas cuit une fois le bouillon épuisé.",
      "Goûter avant de saler : le gorgonzola et le parmesan sont déjà salés."
    ]
  },
  {
    id: "dahl-lentilles-corail-cookeo",
    titre: "Dahl de lentilles corail",
    sousTitre: "au Cookeo, lait de coco et tomate",
    source: "d’après Bérengère sur 750g",
    couleur: "#9c4a1a",
    base: 4,
    prep: "15 min",
    cuisson: "28 min",
    groupes: [
      {
        titre: "",
        ingredients: [
          { q: 300, u: "g", n: "lentilles corail", rayon: "Épicerie" },
          { q: 1, n: "oignon jaune", p: "oignons jaunes", rayon: "Fruits et légumes" },
          { q: 2, u: "gousse", n: "ail", rayon: "Fruits et légumes" },
          { q: 15, u: "g", n: "gingembre frais", d: "(un morceau d’environ 3 cm)", rayon: "Fruits et légumes" },
          { q: 1, u: "cas", n: "curcuma", rayon: "Épices et condiments" },
          { q: 1, u: "cas", n: "garam masala", rayon: "Épices et condiments" },
          { q: 250, u: "ml", n: "coulis de tomate", rayon: "Épicerie" },
          { q: 250, u: "ml", n: "lait de coco", rayon: "Épicerie" },
          { q: 600, u: "ml", n: "eau", achat: false },
          { txt: "Un filet d’huile d’olive", n: "huile d’olive", placard: true },
          { txt: "Sel, poivre", n: "sel, poivre", placard: true },
          { txt: "Coriandre fraîche pour servir", n: "coriandre fraîche", rayon: "Fruits et légumes" }
        ]
      }
    ],
    etapes: [
      "Éplucher et émincer finement l’oignon. Éplucher et hacher l’ail. Éplucher et râper le gingembre.",
      "Mettre le Cookeo en mode « Dorer » et y faire revenir l’oignon quelques instants avec un filet d’huile d’olive.",
      "Ajouter l’ail, le gingembre et le curcuma, mélanger et laisser dorer 4 min en remuant de temps en temps avec une cuillère en bois.",
      "Ajouter les lentilles corail et mélanger. Verser l’eau, saler et poivrer.",
      "Fermer le Cookeo et lancer le mode « Cuisson rapide » (ou « Cuisson sous pression ») pour 2 min. Ouvrir une fois la vapeur échappée.",
      "Verser le lait de coco et le coulis de tomate, ajouter le garam masala et mélanger. Goûter et rectifier en sel et en poivre.",
      "Passer en mode « Cuisson douce » (ou « Mijotage ») pour 20 min, jusqu’à obtenir un dahl épais et fondant.",
      "Servir bien chaud, parsemé de coriandre fraîche."
    ],
    conseils: [
      "« 3 cm de gingembre frais » a été converti en environ {{15|g}} pour la liste de courses.",
      "Un avis sur 750g signale un Cookeo en erreur pendant la cuisson sous pression et des lentilles déjà en purée : bien décoller le fond après le mode « Dorer » (en grattant avec un peu d’eau) avant de fermer, car les lentilles corail attachent facilement.",
      "Sans Cookeo : même recette dans une cocotte, en laissant cuire les lentilles dans l’eau 10 à 15 min à couvert avant d’ajouter lait de coco et coulis, puis 10 min de mijotage à feu doux (temps habituel, non donné par la source).",
      "Se sert avec du riz basmati ou des naans. Se garde 3 jours au frais et épaissit en refroidissant : détendre avec un peu d’eau en réchauffant."
    ]
  },
  {
    id: "gratin-bi-gout-legumineuses",
    titre: "Gratin bi-goût",
    sousTitre: "patate douce, chou-fleur et haricots blancs",
    source: "d’après un réel Instagram",
    couleur: "#b5462a",
    base: 4,
    prep: "20 min",
    cuisson: "1 h 15 à 1 h 25",
    groupes: [
      {
        titre: "Pour les légumes rôtis",
        ingredients: [
          { q: 2, n: "patate douce", p: "patates douces", d: "belles", rayon: "Fruits et légumes" },
          { q: 1, n: "chou-fleur", p: "choux-fleurs", d: "petit", rayon: "Fruits et légumes" },
          { q: 3, u: "cas", n: "huile d’olive", d: "plus un peu pour le plat", placard: true },
          { txt: "Paprika", n: "paprika", rayon: "Épices et condiments" },
          { txt: "Thym", n: "thym séché", rayon: "Épices et condiments" },
          { txt: "Sel, poivre", n: "sel, poivre", placard: true }
        ]
      },
      {
        titre: "Pour l’appareil et le gratin",
        ingredients: [
          { q: 1, n: "boîte de haricots blancs", p: "boîtes de haricots blancs", d: "(environ {{400|g}}), rincés et égouttés", rayon: "Épicerie" },
          { q: 2, n: "œuf", rayon: "Crèmerie" },
          { q: 200, u: "ml", n: "lait", d: "végétal ou non", rayon: "Crèmerie" },
          { q: 1, u: "cas", n: "levure nutritionnelle", d: "ou maltée (facultatif)", rayon: "Épicerie" },
          { txt: "1 pincée de sel", n: "sel", placard: true },
          { txt: "Une fine couche de chapelure", n: "chapelure", rayon: "Épicerie" },
          { txt: "Parmesan ou comté râpé", n: "parmesan râpé", rayon: "Crèmerie" }
        ]
      }
    ],
    etapes: [
      "Préchauffer le four à 180 °C.",
      "Couper le chou-fleur en fleurettes et les patates douces en cubes. Les étaler sur une plaque de cuisson, arroser de {{3|cas}} d’huile d’olive, puis assaisonner de paprika, de thym, de sel et de poivre.",
      "Enfourner pour environ 45 min : les patates douces doivent être bien cuites pour s’écraser facilement.",
      "Pendant ce temps, mixer les œufs avec le lait, les haricots blancs rincés et égouttés, la levure nutritionnelle si vous en utilisez et une pincée de sel, jusqu’à obtenir un appareil lisse.",
      "Huiler un plat à gratin et y déposer les cubes de patate douce. Saler, poivrer, ajouter un peu de thym, puis les écraser avec le fond d’un verre.",
      "Saupoudrer d’une fine couche de chapelure, puis répartir le chou-fleur par-dessus. Verser l’appareil aux œufs et aux haricots blancs.",
      "Parsemer de parmesan ou de comté râpé et donner un tour de moulin à poivre.",
      "Enfourner pour 30 à 40 min à 180 °C, jusqu’à ce que le dessus soit doré et l’appareil pris.",
      "Laisser tiédir quelques minutes avant de découper : c’est important pour que le gratin se tienne bien."
    ],
    conseils: [
      "Délicieux avec une belle salade de mâche.",
      "La recette d’origine ne précise ni le nombre de personnes ni le poids de la boîte de haricots : 4 personnes et une boîte standard de {{400|g}} (environ {{240|g}} égouttés) sont des estimations.",
      "Pour une version sans lactose, prendre un lait végétal et remplacer le fromage par de la levure nutritionnelle."
    ]
  }
];
