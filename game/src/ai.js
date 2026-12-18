// The Ashen Magistrate's judgement. He reads the same open table the
// player does: he takes lethal when it is there, mends when he is
// bleeding, raises stone when your hand shows heavy ember, and otherwise
// spends his energy on the largest numbers he can afford. He also hunts
// resonance, preferring a second card of a suit he already played.

export function chooseRivalCard(state) {
  const rival = state.rival;
  const player = state.player;
  const affordable = rival.hand
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => card.cost <= rival.energy);
  if (affordable.length === 0) return -1;

  const score = ({ card }) => {
    const fx = card.effect;
    let points = card.value + card.cost;
    if (rival.suitsPlayedThisTurn.includes(card.suit)) points += 4;
    if (fx.damage) {
      points += fx.damage * 2;
      if (fx.damage >= player.life + player.shield) points += 100;
      if (player.life <= 8) points += fx.damage;
    }
    if (fx.heal) points += rival.life <= 10 ? fx.heal * 2.2 : fx.heal * 0.4;
    if (fx.shield) {
      const yourThreat = player.hand.reduce(
        (sum, held) => sum + (held.effect.damage ?? 0), 0);
      points += yourThreat >= 9 ? fx.shield * 1.5 : fx.shield * 0.7;
    }
    if (fx.draw) points += rival.hand.length <= 3 ? 5 : 2;
    return points;
  };

  affordable.sort((a, b) => score(b) - score(a));
  const best = affordable[0];
  // A magistrate does not waste a mending rain on a scratch.
  if (best.card.effect.heal && !best.card.effect.damage && rival.life > 19) {
    const alternative = affordable.find(({ card }) => !card.effect.heal);
    if (alternative) return alternative.index;
    if (rival.energy < rival.maxEnergy) return -1;
  }
  return best.index;
}
