/* Œuvres de David Zhornski. r = ratio largeur/hauteur de l'image. Chaque salle : 3 murs (gauche, fond, droite). */
const SALLES = [
  {
    gauche: [
      { slug: "origine", titre: "Origine", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.774 },
      { slug: "avant", titre: "Avant", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.734 },
      { slug: "initiation", titre: "Initiation", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.759 },
    ],
    fond: [
      { slug: "incertitude", titre: "Incertitude", support: "Tirage argentique sur papier Hanji", dim: "30 x 30 cm", r: 1 },
      { slug: "les-amants", titre: "Les Amants", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.741 },
      { slug: "theogonie", titre: "Théogonie", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 1.349 },
      { slug: "meditation", titre: "Méditation", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.79 },
    ],
    droite: [
      { slug: "reminiscence", titre: "Réminiscence", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.758 },
      { slug: "vanite", titre: "Vanité", support: "Tirage argentique sur lin ancien", dim: "48 x 48 cm", r: 1 },
      { slug: "allegorie", titre: "Allégorie", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.742 },
    ],
  },
  {
    gauche: [
      { slug: "connexion", titre: "Connexion", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.793 },
      { slug: "tentative", titre: "Tentative", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 0.744 },
      { slug: "cancan", titre: "Cancan", support: "Tirage argentique sur lin ancien", dim: "48 x 48 cm", r: 1 },
    ],
    fond: [
      { slug: "totem", titre: "Totem", support: "Tirage argentique sur papier Hanji", dim: "24 x 36 cm", r: 0.657 },
      { slug: "rencontre", titre: "Rencontre", support: "Tirage argentique sur lin ancien", dim: "35 x 48 cm", r: 1.403 },
      { slug: "verite-supposee", titre: "Vérité Supposée", support: "Tirage argentique sur papier Hanji", dim: "24 x 36 cm", r: 1.496 },
      { slug: "nouvelle-peau", titre: "Nouvelle Peau", support: "Tirage argentique sur papier Hanji", dim: "24 x 36 cm", r: 0.672 },
    ],
    droite: [
      { slug: "hypothetique-golem", titre: "Hypothétique Golem", support: "Tirage argentique sur lin ancien", dim: "48 x 48 cm", r: 1 },
      { slug: "carcan", titre: "Carcan", support: "Tirage argentique sur papier Hanji", dim: "30 x 30 cm", r: 1.006 },
      { slug: "supposition", titre: "Supposition", support: "Tirage argentique sur papier Hanji", dim: "20 x 30 cm", r: 0.661 },
    ],
  },
];
