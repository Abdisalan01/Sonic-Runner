import k from './kaplayCtx';
import mainMenu from './scene/mainMenu';
import game from './scene/game';
import gameOver from './scene/gameOver';

k.loadSprite('chemical-bg', 'graphics/chemical-bg.png');
k.loadSprite('platform', 'graphics/platform.png');
k.loadSprite('sonic', 'graphics/sonic.png', {
  sliceX: 8,
  sliceY: 2,
  anims: {
    idle: { from: 0, to: 3, loop: true, speed: 6 },
    run: { from: 4, to: 11, loop: true, speed: 28 },
    jump: { from: 12, to: 12, loop: true, speed: 1 },
    fall: { from: 13, to: 13, loop: true, speed: 1 },
    land: { from: 14, to: 15, loop: false, speed: 12 },
  },
});
k.loadSprite('ring', 'graphics/ring.png', {
  sliceX: 8,
  sliceY: 1,
  anims: {
    spin: { from: 0, to: 7, loop: true, speed: 20 },
  },
});

k.scene('mainMenu', mainMenu);
k.scene('game', game);
k.scene('gameOver', gameOver);

k.onLoad(() => {
  k.go('mainMenu');
});
