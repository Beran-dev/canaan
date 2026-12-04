// Gamepad reader (standard mapping: DualSense, DualShock, Xbox…). Polls while a pad is
// connected and reports button presses, with auto-repeat for held directions.
// The left stick doubles the directional pad.

const DIRECTIONS = { 12: "up", 13: "down", 14: "left", 15: "right" };
const STICK_THRESHOLD = 0.55;
const REPEAT_DELAY = 380;
const REPEAT_RATE = 120;

export class GamepadReader {
  /**
   * @param {(button:number, info:{repeat:boolean, pad:Gamepad}) => void} onPress
   * @param {{ onConnect?: (pad:Gamepad|null) => void, isActive?: () => boolean }} options
   */
  constructor(onPress, { onConnect = () => {}, isActive = () => true } = {}) {
    this.onPress = onPress;
    this.onConnect = onConnect;
    this.isActive = isActive;
    this.held = new Map(); // button -> { since, last }
    this.frame = 0;
    this.capture = null; // (button) => void, for remapping
    this.loop = this.loop.bind(this);
    this.connected = (event) => { this.onConnect(event.gamepad); this.start(); };
    this.disconnected = () => { this.onConnect(this.firstPad()); if (!this.firstPad()) this.stop(); };
    addEventListener("gamepadconnected", this.connected);
    addEventListener("gamepaddisconnected", this.disconnected);
    // A pad already connected before the page loaded shows up on its first button press.
    if (this.firstPad()) this.start();
    else this.probe = setInterval(() => { if (this.firstPad()) { clearInterval(this.probe); this.onConnect(this.firstPad()); this.start(); } }, 1000);
  }
  firstPad() {
    try {
      return [...(navigator.getGamepads?.() ?? [])].find((pad) => pad && pad.connected) ?? null;
    } catch {
      return null; // permissions policy may deny gamepads in a frame
    }
  }
  start() {
    if (!this.frame) this.frame = requestAnimationFrame(this.loop);
  }
  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.held.clear();
  }
  /** Pressed buttons of a pad, the left stick folded into the directional pad. */
  static pressed(pad) {
    const pressed = new Set();
    pad.buttons.forEach((button, index) => { if (button.pressed || button.value > 0.6) pressed.add(index); });
    const [x = 0, y = 0] = pad.axes;
    if (y < -STICK_THRESHOLD) pressed.add(12);
    if (y > STICK_THRESHOLD) pressed.add(13);
    if (x < -STICK_THRESHOLD) pressed.add(14);
    if (x > STICK_THRESHOLD) pressed.add(15);
    return pressed;
  }
  loop(now) {
    this.frame = requestAnimationFrame(this.loop);
    const pad = this.firstPad();
    if (!pad || document.hidden) { this.held.clear(); return; }
    const pressed = GamepadReader.pressed(pad);
    const active = this.isActive();
    for (const button of pressed) {
      const hold = this.held.get(button);
      if (!hold) {
        this.held.set(button, { since: now, last: now });
        if (this.capture) { const capture = this.capture; this.capture = null; capture(button, pad); continue; }
        if (active) this.onPress(button, { repeat: false, pad });
      } else if (active && !this.capture && DIRECTIONS[button] && now - hold.since > REPEAT_DELAY && now - hold.last > REPEAT_RATE) {
        hold.last = now;
        this.onPress(button, { repeat: true, pad });
      }
    }
    for (const button of [...this.held.keys()]) if (!pressed.has(button)) this.held.delete(button);
  }
  /** Calls back with the next button pressed (Controls panel). */
  captureNext(callback) {
    this.capture = callback;
    return () => { if (this.capture === callback) this.capture = null; };
  }
  destroy() {
    this.stop();
    clearInterval(this.probe);
    removeEventListener("gamepadconnected", this.connected);
    removeEventListener("gamepaddisconnected", this.disconnected);
  }
}
