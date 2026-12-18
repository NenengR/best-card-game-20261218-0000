// The card pool of Cinder Court: four suits, each with its own shape,
// colour and temperament, so a card reads at thumbnail size by silhouette
// and hue before a single word is read.
//
//   Ember (triangle, orange)  direct damage, the court's fire
//   Tide  (circle, blue)      drawing and mending, the court's water
//   Thorn (leaf diamond, green) damage that also guards you
//   Stone (square diamond, violet) shields and heavy finishers
//
// Every card carries an energy cost, a printed value (the big number at
// the foot of the card) and one plain-language effect.

export const SUITS = {
  ember: { label: "Ember", mark: "▲" },
  tide: { label: "Tide", mark: "●" },
  thorn: { label: "Thorn", mark: "◆" },
  stone: { label: "Stone", mark: "■" },
};

export const CARD_POOL = [
  { id: "spark-duelist", name: "Spark Duelist", suit: "ember", cost: 1, value: 3,
    text: "Deal 3 damage.", effect: { damage: 3 } },
  { id: "cinder-lash", name: "Cinder Lash", suit: "ember", cost: 2, value: 5,
    text: "Deal 5 damage.", effect: { damage: 5 } },
  { id: "court-pyromancer", name: "Court Pyromancer", suit: "ember", cost: 3, value: 7,
    text: "Deal 7 damage.", effect: { damage: 7 } },
  { id: "ashfall-verdict", name: "Ashfall Verdict", suit: "ember", cost: 4, value: 10,
    text: "Deal 10 damage.", effect: { damage: 10 } },
  { id: "tide-reader", name: "Tide Reader", suit: "tide", cost: 1, value: 2,
    text: "Draw 2 cards.", effect: { draw: 2 } },
  { id: "mending-rain", name: "Mending Rain", suit: "tide", cost: 2, value: 5,
    text: "Restore 5 life.", effect: { heal: 5 } },
  { id: "undertow-sage", name: "Undertow Sage", suit: "tide", cost: 3, value: 4,
    text: "Deal 4, draw 1 card.", effect: { damage: 4, draw: 1 } },
  { id: "floodgate", name: "Floodgate", suit: "tide", cost: 3, value: 6,
    text: "Restore 4, gain 4 shield.", effect: { heal: 4, shield: 4 } },
  { id: "briar-squire", name: "Briar Squire", suit: "thorn", cost: 1, value: 2,
    text: "Deal 2, gain 2 shield.", effect: { damage: 2, shield: 2 } },
  { id: "thorn-advocate", name: "Thorn Advocate", suit: "thorn", cost: 2, value: 4,
    text: "Deal 4, gain 3 shield.", effect: { damage: 4, shield: 3 } },
  { id: "grove-warden", name: "Grove Warden", suit: "thorn", cost: 3, value: 6,
    text: "Gain 6 shield, draw 1.", effect: { shield: 6, draw: 1 } },
  { id: "rootbound-giant", name: "Rootbound Giant", suit: "thorn", cost: 4, value: 8,
    text: "Deal 8, gain 4 shield.", effect: { damage: 8, shield: 4 } },
  { id: "granite-page", name: "Granite Page", suit: "stone", cost: 1, value: 4,
    text: "Gain 4 shield.", effect: { shield: 4 } },
  { id: "bastion-clerk", name: "Bastion Clerk", suit: "stone", cost: 2, value: 7,
    text: "Gain 7 shield.", effect: { shield: 7 } },
  { id: "quake-notary", name: "Quake Notary", suit: "stone", cost: 3, value: 6,
    text: "Deal 6 damage.", effect: { damage: 6 } },
  { id: "obsidian-judge", name: "Obsidian Judge", suit: "stone", cost: 5, value: 12,
    text: "Deal 12 damage.", effect: { damage: 12 } },
];

const COPIES_PER_CARD = { 1: 2, 2: 2, 3: 1, 4: 1, 5: 1 };

// A 24 card deck: cheap cards twice, heavy cards once, so every opening
// hand has a play and every late hand has a threat worth reading.
export function buildDeck(rng) {
  const deck = [];
  for (const card of CARD_POOL) {
    const copies = COPIES_PER_CARD[card.cost] ?? 1;
    for (let i = 0; i < copies; i += 1) deck.push({ ...card, uid: `${card.id}-${i}` });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardById(id) {
  const found = CARD_POOL.find((card) => card.id === id);
  return { ...found, uid: `${id}-shot` };
}
