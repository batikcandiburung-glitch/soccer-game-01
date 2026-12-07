export class InputHandler {
  constructor() {
    this.keys = {};
    this.passTriggered = false;
    this.shootTriggered = false;
    this.actionTriggered = false;

    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      if (e.code === 'KeyX') this.passTriggered = true;
      if (e.code === 'KeyZ' || e.code === 'Space') this.shootTriggered = true;
      if (e.code === 'Enter') this.actionTriggered = true;
    });

    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    window.addEventListener('pointerdown', () => {
      this.actionTriggered = true;
    });
  }

  clearTriggers() {
    this.passTriggered = false;
    this.shootTriggered = false;
    this.actionTriggered = false;
  }
}
