/* Œuvres de David Zhornski — fichier à compléter (dimensions, supports).
   r = ratio largeur/hauteur de l'image. Chaque salle : 3 murs (gauche, fond, droite). */
const SUPPORT_LIN = "Tirage argentique unique sur lin ancien";
const SUPPORT_HANJI = "Tirage argentique unique sur papier Hanji";

const SALLES = [
  {
    gauche: [
      { slug: "origine", titre: "Origine", support: SUPPORT_LIN, dim: "", r: 0.774 },
      { slug: "avant", titre: "Avant", support: SUPPORT_LIN, dim: "", r: 0.734 },
      { slug: "initiation", titre: "Initiation", support: SUPPORT_LIN, dim: "", r: 0.759 },
    ],
    fond: [
      { slug: "incertitude", titre: "Incertitude", support: SUPPORT_HANJI, dim: "30 × 30 cm", r: 1 },
      { slug: "les-amants", titre: "Les amants", support: SUPPORT_LIN, dim: "49 × 36 cm", r: 0.741 },
      { slug: "theogonie", titre: "Théogonie", support: SUPPORT_LIN, dim: "49 × 36 cm", r: 1.349 },
      { slug: "meditation", titre: "Méditation", support: SUPPORT_LIN, dim: "", r: 0.79 },
    ],
    droite: [
      { slug: "reminiscence", titre: "Réminiscence", support: SUPPORT_LIN, dim: "", r: 0.758 },
      { slug: "vanite", titre: "Vanité", support: SUPPORT_LIN, dim: "", r: 1 },
      { slug: "allegorie", titre: "Allégorie", support: SUPPORT_LIN, dim: "", r: 0.742 },
    ],
  },
  {
    gauche: [
      { slug: "connexion", titre: "Connexion", support: SUPPORT_LIN, dim: "", r: 0.793 },
      { slug: "tentative", titre: "Tentative", support: SUPPORT_LIN, dim: "", r: 0.744 },
      { slug: "cancan", titre: "Cancan", support: SUPPORT_LIN, dim: "", r: 1 },
    ],
    fond: [
      { slug: "totem", titre: "Totem", support: SUPPORT_HANJI, dim: "", r: 0.657 },
      { slug: "rencontre", titre: "Rencontre", support: SUPPORT_LIN, dim: "", r: 1.403 },
      { slug: "verite-supposee", titre: "Vérité supposée", support: SUPPORT_HANJI, dim: "", r: 1.496 },
      { slug: "nouvelle-peau", titre: "Nouvelle peau", support: SUPPORT_HANJI, dim: "", r: 0.672 },
    ],
    droite: [
      { slug: "hypothetique-golem", titre: "Hypothétique Golem", support: SUPPORT_LIN, dim: "", r: 1 },
      { slug: "carcan", titre: "Carcan", support: SUPPORT_HANJI, dim: "", r: 1.006 },
      { slug: "supposition", titre: "Supposition", support: SUPPORT_HANJI, dim: "29 × 20 cm", r: 0.661 },
    ],
  },
];
