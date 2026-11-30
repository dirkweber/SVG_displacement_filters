/* Spinners. Who doesn't love them? */
export default class Spinner {
  arcEl: SVGPathElement;
  radius: number;
  angleArcStart: number;
  angleArc: number;
  angleRotate: number;
  arcIncr: number;
  rotateIncr: number;
  f: [number, number] = [0, 1];
  pi = Math.PI;
  animFrame = 0;
  animStopped = false;
  animStoppedEvt = new CustomEvent("spinnerStopped");
  p1: [string, string];

  constructor(
    pathEl: string,
    r: number,
    angleArc: number,
    angleRotate: number,
    speedDraw: number,
    speedRotate: number,
    autoplay = true,
  ) {
    this.angleArcStart = this.toRadian(angleArc);
    this.animate = this.animate.bind(this);
    const arcEl = document.querySelector(pathEl);
    if (!(arcEl instanceof SVGPathElement)) throw new Error(`Missing ${pathEl}`);
    this.arcEl = arcEl;
    this.radius = r;
    this.angleArc = this.toRadian(angleArc);
    this.angleRotate = this.toRadian(angleRotate);
    this.p1 = this.calcPointOnArc(0);
    this.arcIncr = (this.pi * 34) / speedDraw;
    this.rotateIncr = (this.pi * 34) / speedRotate;

    if (autoplay) {
      this.animate();
      this.animStopped = false;
    } else {
      this.drawArc();
      this.animStopped = true;
    }
  }

  toRadian(angle: number) {
    return (angle * this.pi) / 180;
  }

  calcPointOnArc(angle: number): [string, string] {
    const x = this.radius * Math.sin(angle);
    const y = this.radius * Math.cos(angle);

    return [x.toFixed(3), y.toFixed(3)];
  }

  drawArc() {
    const p2 = this.calcPointOnArc(this.angleArc);
    const largeArcFlag = Math.abs(this.angleArc) < this.pi ? this.f[0] : this.f[1];
    const sweepFlag = this.f[0];
    // A single arc with identical ends is omitted, so a full turn is two semicircles.
    const pathData =
      p2[0] === this.p1[0] && p2[1] === this.p1[1]
        ? this.circlePath(sweepFlag)
        : `M${this.p1[0]},${this.p1[1]} A ${this.radius} ${this.radius} 0 ${largeArcFlag} ${sweepFlag} ${p2[0]} ${p2[1]}`;

    this.arcEl.setAttribute("d", pathData);
  }

  circlePath(sweepFlag: number) {
    const mid = this.calcPointOnArc(this.pi);
    return `M${this.p1[0]},${this.p1[1]} A ${this.radius} ${this.radius} 0 1 ${sweepFlag} ${mid[0]} ${mid[1]} A ${this.radius} ${this.radius} 0 1 ${sweepFlag} ${this.p1[0]} ${this.p1[1]}`;
  }

  animate() {
    if (this.animStopped && Math.abs(this.angleArc - this.angleArcStart) <= this.arcIncr) {
      if (this.f[0] === 0) {
        this.stopAnimate();
        return;
      }
    }

    this.drawArc();
    this.angleArc += this.arcIncr;
    this.angleRotate += this.rotateIncr;

    // Keep the leftover past ±360°. Snapping to 0 or 2π makes the arc ends
    // identical, and SVG drops that segment, so the stroke flashes for a frame.
    const tau = 2 * this.pi;
    while (this.angleArc >= tau) {
      [this.f[0], this.f[1]] = [this.f[1], this.f[0]];
      this.angleArc -= tau;
    }
    while (this.angleArc < 0) {
      [this.f[0], this.f[1]] = [this.f[1], this.f[0]];
      this.angleArc += tau;
    }

    if (this.angleRotate >= 2 * this.pi) {
      this.angleRotate = 0;
    } else if (this.angleRotate < 0) {
      this.angleRotate = 2 * this.pi;
    }

    this.arcEl.setAttribute("style", `transform: rotate(${this.angleRotate}rad)`);

    this.animFrame = requestAnimationFrame(this.animate);
  }
  stopAnimate() {
    cancelAnimationFrame(this.animFrame);
    this.angleArc = this.angleArcStart;
    this.drawArc();
    document.body.dispatchEvent(this.animStoppedEvt);
  }
  start() {
    this.animStopped = false;
    this.animate();
  }

  stop() {
    this.animStopped = true;
  }
}
