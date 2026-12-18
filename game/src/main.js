// Cinder Court: Ashen Duels. Entry point and turn choreography.
//
// Flow: title screen, then alternating turns on one open table. The
// player clicks a card or presses its number key; End Turn (or Space)
// hands the table to the Magistrate, who plays his affordable cards one
// at a time with a beat between them so each can be read. First life
// total to reach zero ends the duel on the win or loss screen.

import { cardById } from "./cards.js";
import { newDuel, playCard, beginTurn } from "./state.js";
import { chooseRivalCard } from "./ai.js";
import { sounds, toggleMute } from "./audio.js";
import {
  cardElement, showScreen, renderBattle, renderEnd, floatNumber, shakeBar,
} from "./render.js";
import { shotState } from "./shots.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
let state = newDuel();

function paintEmbers() {
  const field = document.getElementById("emberField");
  for (let i = 0; i < 26; i += 1) {
    const ember = document.createElement("i");
    ember.style.left = `${(i * 37) % 100}%`;
    ember.style.bottom = `${(i * 13) % 22}%`;
    ember.style.animationDelay = `${(i % 7) * 0.9}s`;
    field.appendChild(ember);
  }
}

function paintTitleCards() {
  const showcase = ["court-pyromancer", "undertow-sage", "thorn-advocate", "obsidian-judge"];
  const holder = document.getElementById("titleCards");
  holder.replaceChildren(...showcase.map((id, i) => {
    const node = cardElement(cardById(id));
    node.style.setProperty("--tilt", `${(i - 1.5) * 4}deg`);
    return node;
  }));
}

function announce(report) {
  const foeSide = report.side === "player" ? "rival" : "player";
  if (report.damage > 0) {
    floatNumber(`-${report.damage}`, foeSide);
    shakeBar(foeSide);
    sounds.hit();
  } else if (report.absorbed > 0) {
    floatNumber("blocked", foeSide, "info");
    sounds.shield();
  }
  if (report.healed > 0) {
    floatNumber(`+${report.healed} life`, report.side, "good");
    sounds.heal();
  }
  if (report.shielded > 0) {
    floatNumber(`+${report.shielded} shield`, report.side, "info");
    sounds.shield();
  }
  if (report.resonates) {
    floatNumber("RESONANCE +2", report.side, "info");
    sounds.resonance();
  }
}

function finishIfOver() {
  if (!state.over) return false;
  renderBattle(state, playFromHand);
  setTimeout(() => {
    renderEnd(state);
    if (state.over === "win") sounds.win(); else sounds.loss();
  }, 900);
  return true;
}

function playFromHand(index) {
  if (state.turn !== "player" || state.busy || state.over) return;
  const report = playCard(state, "player", index);
  if (!report) return;
  sounds.card();
  announce(report);
  renderBattle(state, playFromHand);
  finishIfOver();
}

function rivalTurn() {
  state.busy = true;
  renderBattle(state, playFromHand);
  const step = () => {
    if (state.over) { state.busy = false; finishIfOver(); return; }
    const index = chooseRivalCard(state);
    if (index < 0) {
      state.busy = false;
      state.round += 1;
      beginTurn(state, "player");
      sounds.turn();
      renderBattle(state, playFromHand);
      return;
    }
    const report = playCard(state, "rival", index);
    if (report) { sounds.card(); announce(report); }
    renderBattle(state, playFromHand);
    setTimeout(step, 850);
  };
  setTimeout(step, 650);
}

function endPlayerTurn() {
  if (state.turn !== "player" || state.busy || state.over) return;
  beginTurn(state, "rival");
  sounds.turn();
  rivalTurn();
}

function startDuel() {
  state = newDuel();
  showScreen("battle");
  renderBattle(state, playFromHand);
  sounds.turn();
}

document.getElementById("startButton").addEventListener("click", startDuel);
document.getElementById("againButton").addEventListener("click", startDuel);
document.getElementById("endTurnButton").addEventListener("click", endPlayerTurn);
document.addEventListener("keydown", (event) => {
  if (event.key === "m" || event.key === "M") { toggleMute(); return; }
  if ((event.key === "r" || event.key === "R") && state.over) { startDuel(); return; }
  if (event.key === " " || event.key === "Enter") {
    const titleVisible = !document.getElementById("titleScreen").classList.contains("hidden");
    if (titleVisible) startDuel(); else endPlayerTurn();
    event.preventDefault();
    return;
  }
  const number = Number(event.key);
  if (number >= 1 && number <= 7) playFromHand(number - 1);
});

paintEmbers();
paintTitleCards();
if (shot === "battle") {
  state = shotState("battle");
  showScreen("battle");
  renderBattle(state, playFromHand);
} else if (shot === "win" || shot === "loss") {
  state = shotState(shot);
  renderEnd(state);
} else {
  showScreen("title");
}
