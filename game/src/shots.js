// Deterministic screenshot poses. A ?shot= parameter deals a fixed,
// mid-duel table from the game's own cards and state, so screenshots are
// real renders of this code with hands, costs, life totals and scores
// exactly as a player would see them. Normal play ignores the parameter.

import { cardById } from "./cards.js";
import { newDuel } from "./state.js";

function handOf(ids) {
  return ids.map((id) => cardById(id));
}

export function shotState(name) {
  const state = newDuel(20261218);
  if (name === "battle") {
    state.round = 4;
    state.favour = 185;
    state.cardsPlayed = 9;
    state.biggestHit = 9;
    state.player.life = 17;
    state.player.shield = 4;
    state.player.energy = 4;
    state.player.maxEnergy = 6;
    state.player.hand = handOf([
      "court-pyromancer", "cinder-lash", "mending-rain", "thorn-advocate", "granite-page",
    ]);
    state.player.suitsPlayedThisTurn = ["ember"];
    state.playedThisTurn = [{ side: "player", name: "Spark Duelist", suit: "ember" }];
    state.rival.life = 13;
    state.rival.shield = 3;
    state.rival.hand = handOf([
      "ashfall-verdict", "bastion-clerk", "tide-reader", "briar-squire",
    ]);
    state.rival.deck = state.rival.deck.slice(0, 14);
    state.player.deck = state.player.deck.slice(0, 13);
  }
  if (name === "win" || name === "loss") {
    state.round = name === "win" ? 7 : 8;
    state.favour = name === "win" ? 640 : 310;
    state.cardsPlayed = name === "win" ? 21 : 24;
    state.biggestHit = name === "win" ? 12 : 9;
    state.player.life = name === "win" ? 9 : 0;
    state.rival.life = name === "win" ? 0 : 6;
    state.over = name;
  }
  return state;
}
