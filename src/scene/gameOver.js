import k from '../kaplayCtx';
import { GAME } from '../content';

export default function gameOver(score = 0) {
  const best = k.getData('best-score') ?? 0;
  if (score > best) k.setData('best-score', score);

  k.add([k.sprite('chemical-bg'), k.pos(0, 0), k.opacity(0.7)]);

  k.add([
    k.text(GAME.gameOver, { size: 84 }),
    k.pos(k.center().x, 260),
    k.anchor('center'),
    k.color(255, 80, 80),
  ]);

  k.add([
    k.text(GAME.name.toUpperCase(), { size: 32 }),
    k.pos(k.center().x, 340),
    k.anchor('center'),
    k.color(255, 220, 40),
  ]);

  k.add([
    k.text(`${GAME.scoreLabel}: ${Math.floor(score)}`, { size: 48 }),
    k.pos(k.center().x, 430),
    k.anchor('center'),
    k.color(255, 220, 40),
  ]);

  k.add([
    k.text(`${GAME.bestLabel}: ${Math.floor(k.getData('best-score') ?? 0)}`, {
      size: 40,
    }),
    k.pos(k.center().x, 500),
    k.anchor('center'),
    k.color(180, 220, 255),
  ]);

  const prompt = k.add([
    k.text(GAME.pressRetry, { size: 40 }),
    k.pos(k.center().x, 600),
    k.anchor('center'),
  ]);

  let blink = 0;
  prompt.onUpdate(() => {
    blink += k.dt();
    prompt.opacity = Math.abs(Math.sin(blink * 3));
  });

  k.wait(0.15, () => {
    k.onButtonPress('jump', () => {
      k.go('game');
    });
  });
}
