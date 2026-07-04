import k from '../kaplayCtx';


export function makeSonic(pos) {
  const sonic = k.add([
    k.sprite('sonic', { anim: 'run' }),
    k.scale(4),
    k.area({ shape: new k.Rect(k.vec2(-10, -2), 20, 30) }),
    k.anchor('center'),
    k.pos(pos),
    k.body({ jumpForce: 1700 }),
    {
      animState: 'run',

      setControls() {
        k.onButtonPress('jump', () => {
          if (sonic.isGrounded()) {
            sonic.play('jump');
            sonic.animState = 'jump';
            sonic.jump();
          }
        });

        // Variable jump height.
        k.onButtonRelease('jump', () => {
          if (sonic.vel.y < -200) {
            sonic.vel.y *= 0.5;
          }
        });

        sonic.onUpdate(() => {
          if (sonic.isGrounded()) return;

          if (sonic.vel.y < 0 && sonic.animState !== 'jump') {
            sonic.play('jump');
            sonic.animState = 'jump';
          } else if (sonic.vel.y >= 0 && sonic.animState !== 'fall') {
            sonic.play('fall');
            sonic.animState = 'fall';
          }
        });
      },

      setEvents() {
        sonic.onGround(() => {
          sonic.play('run');
          sonic.animState = 'run';
        });
      },
    },
  ]);

  return sonic;
}
