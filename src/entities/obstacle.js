import k from '../kaplayCtx';

/**
 * Hazard the player must jump over. Touching it ends the run.
 */
export function makeObstacle(pos) {
  const kind = k.randi(0, 3);

  if (kind === 0) {
    // Spike block
    return k.add([
      k.rect(48, 48),
      k.pos(pos),
      k.anchor('botleft'),
      k.area(),
      k.color(220, 40, 50),
      k.outline(4, k.rgb(255, 200, 40)),
      'obstacle',
      { scored: false },
    ]);
  }

  if (kind === 1) {
    // Tall pipe
    return k.add([
      k.rect(40, 90),
      k.pos(pos),
      k.anchor('botleft'),
      k.area(),
      k.color(70, 160, 90),
      k.outline(4, k.rgb(40, 100, 50)),
      'obstacle',
      { scored: false },
    ]);
  }

  // Wide low barrier
  return k.add([
    k.rect(70, 36),
    k.pos(pos),
    k.anchor('botleft'),
    k.area(),
    k.color(90, 95, 120),
    k.outline(4, k.rgb(255, 210, 0)),
    'obstacle',
    { scored: false },
  ]);
}
