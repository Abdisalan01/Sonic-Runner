import k from '../kaplayCtx';
import { makeSonic } from '../entities/sonic';
import { GAME } from '../content';

export default function mainMenu() {
  if (!k.getData('best-score')) k.setData('best-score', 0);

  k.add([k.sprite('chemical-bg'), k.pos(0, 0), k.opacity(0.95)]);

  k.add([
    k.rect(1920, 300),
    k.pos(0, 850),
    k.area(),
    k.body({ isStatic: true }),
    k.opacity(0),
  ]);

  k.add([k.sprite('platform'), k.pos(0, 750), k.scale(1.5)]);

  const sonic = makeSonic(k.vec2(200, 745));
  sonic.play('run');

  k.add([
    k.text(GAME.name.toUpperCase(), { size: 84 }),
    k.pos(k.center().x, 180),
    k.anchor('center'),
    k.color(255, 220, 40),
  ]);

  k.add([
    k.text(GAME.tagline, { size: 32 }),
    k.pos(k.center().x, 270),
    k.anchor('center'),
    k.color(180, 220, 255),
  ]);

  k.add([
    k.text(GAME.story, { size: 26 }),
    k.pos(k.center().x, 330),
    k.anchor('center'),
    k.color(255, 160, 120),
  ]);

  const prompt = k.add([
    k.text(GAME.pressPlay, { size: 42 }),
    k.pos(k.center().x, 430),
    k.anchor('center'),
    k.color(255, 255, 255),
  ]);

  k.add([
    k.text(GAME.howToPlay, { size: 24 }),
    k.pos(k.center().x, 520),
    k.anchor('center'),
    k.color(200, 200, 220),
  ]);

  const best = Math.floor(k.getData('best-score') ?? 0);
  k.add([
    k.text(`${GAME.bestLabel}: ${best}`, { size: 28 }),
    k.pos(k.center().x, 580),
    k.anchor('center'),
    k.color(255, 220, 40),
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
