// Duel state and rules for Cinder Court.
//
// Both duelists start at 24 life with a five card hand lying face up, so
// every turn is a reading exercise: you see the Magistrate's threats and
// he, in fiction, sees yours. Energy refills each turn and grows by one
// per round, from 3 up to 8. The second card of the same suit played in
// one turn resonates: its numbers grow by 2 and the court awards favour.

import { buildDeck } from "./cards.js";

export const START_LIFE = 24;
export const OPENING_HAND = 5;
export const MAX_HAND = 7;
export const RESONANCE_BONUS = 2;

export function seededRng(seed) {
  let value = seed >>> 0 || 1;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function freshDuelist(rng) {
  const deck = buildDeck(rng);
  return {
    life: START_LIFE,
    shield: 0,
    energy: 3,
    maxEnergy: 3,
    deck,
    discard: [],
    hand: deck.splice(0, OPENING_HAND),
    suitsPlayedThisTurn: [],
  };
}

export function newDuel(seed = (Math.random() * 1e9) | 0) {
  const rng = seededRng(seed);
  return {
    seed,
    rng,
    round: 1,
    turn: "player",
    busy: false,
    over: null,
    favour: 0,
    cardsPlayed: 0,
    biggestHit: 0,
    player: freshDuelist(rng),
    rival: freshDuelist(rng),
    playedThisTurn: [],
    log: [],
  };
}

export function drawCards(state, duelist, count) {
  let drawn = 0;
  while (drawn < count && duelist.hand.length < MAX_HAND) {
    if (duelist.deck.length === 0) {
      if (duelist.discard.length === 0) break;
      // The court clerk reshuffles the discard pile back into the deck.
      duelist.deck = duelist.discard.splice(0);
      for (let i = duelist.deck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(state.rng() * (i + 1));
        [duelist.deck[i], duelist.deck[j]] = [duelist.deck[j], duelist.deck[i]];
      }
    }
    duelist.hand.push(duelist.deck.shift());
    drawn += 1;
  }
  return drawn;
}

function applyDamage(target, amount) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const through = amount - absorbed;
  target.life -= through;
  return { absorbed, through };
}

// Plays one card for `side` ("player" or "rival"). Returns a report the
// renderer turns into floating numbers, or null when the play is illegal.
export function playCard(state, side, handIndex) {
  const actor = state[side];
  const foe = side === "player" ? state.rival : state.player;
  const card = actor.hand[handIndex];
  if (!card || state.over || card.cost > actor.energy) return null;

  const resonates = actor.suitsPlayedThisTurn.includes(card.suit);
  const bonus = resonates ? RESONANCE_BONUS : 0;
  actor.energy -= card.cost;
  actor.hand.splice(handIndex, 1);
  actor.discard.push(card);
  actor.suitsPlayedThisTurn.push(card.suit);
  state.playedThisTurn.push({ side, name: card.name, suit: card.suit });

  const report = { card, side, resonates, damage: 0, healed: 0, shielded: 0, drew: 0 };
  const fx = card.effect;
  if (fx.damage) {
    const hit = applyDamage(foe, fx.damage + bonus);
    report.damage = hit.through;
    report.absorbed = hit.absorbed;
    if (side === "player") {
      state.favour += hit.through * 10 + (resonates ? 25 : 0);
      state.biggestHit = Math.max(state.biggestHit, hit.through);
    }
  }
  if (fx.heal) {
    const before = actor.life;
    actor.life = Math.min(START_LIFE, actor.life + fx.heal + bonus);
    report.healed = actor.life - before;
  }
  if (fx.shield) {
    actor.shield += fx.shield + bonus;
    report.shielded = fx.shield + bonus;
  }
  if (fx.draw) report.drew = drawCards(state, actor, fx.draw);

  if (side === "player") state.cardsPlayed += 1;
  if (foe.life <= 0) state.over = side === "player" ? "win" : "loss";
  if (actor.life <= 0) state.over = side === "player" ? "loss" : "win";
  return report;
}

export function beginTurn(state, side) {
  const actor = state[side];
  actor.maxEnergy = Math.min(8, 2 + state.round);
  actor.energy = actor.maxEnergy;
  actor.suitsPlayedThisTurn = [];
  state.playedThisTurn = [];
  state.turn = side;
  drawCards(state, actor, 1);
  // From round 10 the falling ash chokes the court: escalating damage at
  // the start of each turn, so a duel of shields and mending still ends.
  const ash = Math.max(0, state.round - 9);
  if (ash > 0 && !state.over) {
    actor.life -= ash;
    state.lastAsh = { side, amount: ash };
    if (actor.life <= 0) state.over = side === "player" ? "loss" : "win";
  }
}

export function endRoundIfNeeded(state) {
  if (state.turn === "rival") state.round += 1;
}
