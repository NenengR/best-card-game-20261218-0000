// Rendering for Cinder Court. Cards are DOM, not canvas, so every cost,
// suit mark, name and value stays crisp at any size and readable in a
// judge's thumbnail. The renderer only reads state; rules live in
// state.js and the Magistrate's choices live in ai.js.

import { START_LIFE } from "./state.js";
import { SUITS as SUIT_MARKS } from "./cards.js";

const el = (id) => document.getElementById(id);

export function cardElement(card, options = {}) {
  const node = document.createElement("article");
  node.className = `card suit-${card.suit}`;
  if (options.dealt) node.classList.add("dealt");
  if (options.playable) node.classList.add("playable");
  if (options.unaffordable) node.classList.add("unaffordable");
  const suit = SUIT_MARKS[card.suit];
  node.innerHTML = `
    <span class="cost" title="Energy cost">${card.cost}</span>
    <span class="suit-mark">${suit.mark}</span>
    <span class="card-name">${card.name}</span>
    <span class="card-suit">${suit.label}</span>
    <span class="card-text">${card.text}</span>
    <span class="card-value">${card.value}</span>
    ${options.key ? `<span class="key-badge">${options.key}</span>` : ""}`;
  node.title = `${card.name}: ${card.text}`;
  return node;
}

export function showScreen(name) {
  for (const id of ["titleScreen", "battleScreen", "endScreen"]) {
    el(id).classList.toggle("hidden", id !== `${name}Screen`);
  }
}

function lifeBar(fillId, life) {
  el(fillId).style.width = `${Math.max(0, Math.min(100, (life / START_LIFE) * 100))}%`;
}

function shieldChip(id, shield) {
  const chip = el(id);
  chip.classList.toggle("hidden", shield <= 0);
  chip.innerHTML = `&#128737; ${shield}`;
}

export function renderBattle(state, onPlayCard) {
  el("rivalLife").textContent = Math.max(0, state.rival.life);
  el("playerLife").textContent = Math.max(0, state.player.life);
  lifeBar("rivalLifeFill", state.rival.life);
  lifeBar("playerLifeFill", state.player.life);
  shieldChip("rivalShield", state.rival.shield);
  shieldChip("playerShield", state.player.shield);
  el("rivalDeck").textContent = `Deck ${state.rival.deck.length}`;
  el("roundNumber").textContent = state.round;
  el("favourScore").textContent = state.favour;

  const suits = state.player.suitsPlayedThisTurn;
  const resonated = suits.some((suit, i) => suits.indexOf(suit) !== i);
  el("resonanceState").textContent = resonated
    ? "sung!"
    : suits.length ? `${SUIT_MARKS[suits[suits.length - 1]].label} primed` : "none";

  el("turnBanner").textContent = state.over
    ? "The duel is decided"
    : state.turn === "player" ? "Your turn" : "Magistrate's turn";

  const rivalHand = el("rivalHand");
  rivalHand.replaceChildren(...state.rival.hand.map((card) => cardElement(card)));

  const playerHand = el("playerHand");
  playerHand.replaceChildren(...state.player.hand.map((card, index) => {
    const affordable = card.cost <= state.player.energy;
    const node = cardElement(card, {
      key: index + 1,
      playable: affordable && state.turn === "player" && !state.busy && !state.over,
      unaffordable: !affordable,
    });
    node.addEventListener("click", () => onPlayCard(index));
    return node;
  }));

  const slot = el("playedSlot");
  if (state.playedThisTurn.length === 0) {
    slot.innerHTML = "<span>played cards land here</span>";
  } else {
    slot.replaceChildren(...state.playedThisTurn.map((played) => {
      const chip = document.createElement("span");
      chip.className = "played-chip";
      chip.textContent = `${SUIT_MARKS[played.suit].mark} ${played.name}`;
      return chip;
    }));
  }

  const pips = el("energyPips");
  pips.replaceChildren(...Array.from({ length: state.player.maxEnergy }, (_, i) => {
    const pip = document.createElement("span");
    pip.className = i < state.player.energy ? "pip" : "pip spent";
    return pip;
  }));

  el("endTurnButton").disabled = state.turn !== "player" || state.busy || Boolean(state.over);
}

export function floatNumber(text, side, kind = "") {
  const layer = el("floatLayer");
  const node = document.createElement("div");
  node.className = `float-number ${kind}`;
  node.textContent = text;
  node.style.left = side === "rival" ? "56%" : "40%";
  node.style.top = side === "rival" ? "12%" : "72%";
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1250);
}

export function shakeBar(side) {
  const bar = el(side === "rival" ? "rivalBar" : "playerBar");
  bar.classList.remove("shake");
  void bar.offsetWidth;
  bar.classList.add("shake");
}

export function renderEnd(state) {
  const won = state.over === "win";
  el("endKicker").textContent = won ? "The court has spoken" : "The court has spoken";
  el("endTitle").textContent = won ? "VICTORY" : "DEFEAT";
  el("endSubtitle").textContent = won
    ? "The Ashen Magistrate bows to your flame."
    : "Ash settles over the court. The Magistrate keeps his seat.";
  el("endStats").innerHTML = `
    <div><span>Rounds</span><b>${state.round}</b></div>
    <div><span>Your life</span><b>${Math.max(0, state.player.life)}</b></div>
    <div><span>Rival life</span><b>${Math.max(0, state.rival.life)}</b></div>
    <div><span>Court favour</span><b>${state.favour}</b></div>
    <div><span>Biggest hit</span><b>${state.biggestHit}</b></div>`;
  showScreen("end");
}
