import kaplay from 'kaplay';

const k = kaplay({
  width: 1920,
  height: 1080,
  letterbox: true,
  background: [10, 12, 28],
  global: false,
  touchToMouse: true,
  buttons: {
    jump: {
      keyboard: ['space'],
    },
  },
  debug: false,
});

export default k;
