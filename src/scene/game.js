import k from '../kaplayCtx';
import { makeSonic } from '../entities/sonic';
import { makeObstacle } from '../entities/obstacle';
import { GAME } from '../content';

export default function game() {
  k.setGravity(3100);
  k.setCamPos(k.vec2(960, 540));

  let gameSpeed = 400;
  let score = 0;
  let alive = true;

  const bgPieces = [
    k.add([k.sprite('chemical-bg'), k.pos(0, 0), k.opacity(0.95), k.z(-10)]),
    k.add([k.sprite('chemical-bg'), k.pos(1920, 0), k.opacity(0.95), k.z(-10)]),
  ];

  const platforms = [
    k.add([k.sprite('platform'), k.pos(0, 750), k.scale(1.5), k.z(-1)]),
    k.add([k.sprite('platform'), k.pos(1920, 750), k.scale(1.5), k.z(-1)]),
  ];

  // Solid ground under Sonic (fixed in place).
  k.add([
    k.rect(1920, 300),
    k.pos(0, 850),
    k.area(),
    k.body({ isStatic: true }),
    k.opacity(0),
  ]);

  const sonic = makeSonic(k.vec2(200, 745));
  k.wait(0.2, () => {
    if (!alive) return;
    sonic.setControls();
    sonic.setEvents();
  });

  const scoreText = k.add([
    k.text(`${GAME.scoreLabel}: 0`, { size: 42 }),
    k.pos(40, 40),
    k.fixed(),
    k.color(255, 220, 40),
    k.z(100),
  ]);

  k.add([
    k.text(GAME.name.toUpperCase(), { size: 24 }),
    k.pos(40, 100),
    k.fixed(),
    k.color(255, 220, 40),
    k.z(100),
  ]);

  k.add([
    k.text('SPACE = JUMP', { size: 28 }),
    k.pos(40, 140),
    k.fixed(),
    k.color(200, 200, 220),
    k.z(100),
  ]);

  // Scroll background + platforms (Sonic stays put, world moves).
  k.onUpdate(() => {
    if (!alive) return;

    const move = gameSpeed * k.dt();

    bgPieces[0].move(-gameSpeed * 0.35, 0);
    bgPieces[1].move(-gameSpeed * 0.35, 0);
    if (bgPieces[1].pos.x < 0) {
      bgPieces[0].moveTo(bgPieces[1].pos.x + 1920, 0);
      bgPieces.push(bgPieces.shift());
    }

    platforms[0].move(-gameSpeed, 0);
    platforms[1].move(-gameSpeed, 0);
    if (platforms[1].pos.x < 0) {
      platforms[0].moveTo(platforms[1].pos.x + 1920, 0);
      platforms.push(platforms.shift());
    }

    // Score from distance run.
    score += move * 0.05;
    scoreText.text = `${GAME.scoreLabel}: ${Math.floor(score)}`;

    // Speed ramps up over time.
    gameSpeed = Math.min(900, gameSpeed + 8 * k.dt());
  });

  // Spawn obstacles from the right.
  function spawnObstacle() {
    if (!alive) return;

    const obstacle = makeObstacle(k.vec2(2000, 850));

    obstacle.onUpdate(() => {
      if (!alive) return;
      obstacle.move(-gameSpeed, 0);

      // Passed successfully.
      if (!obstacle.scored && obstacle.pos.x + 80 < sonic.pos.x) {
        obstacle.scored = true;
        score += 25;
      }

      if (obstacle.pos.x < -200) {
        k.destroy(obstacle);
      }
    });

    const waitTime = k.rand(0.9, 2.0);
    k.wait(waitTime, spawnObstacle);
  }

  k.wait(1.0, spawnObstacle);

  // Touching an obstacle = game over.
  sonic.onCollide('obstacle', () => {
    if (!alive) return;
    alive = false;
    k.go('gameOver', Math.floor(score));
  });
}
