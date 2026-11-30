import { screenMatrix } from "../../js/query";

type HandleKind = "start" | "end";
type Point = [number, number];

export default class BezBtn {
  container: HTMLElement;
  b: HTMLElement;
  hContainer: SVGSVGElement;
  svg: SVGSVGElement;
  svgOffset: [number, number];
  svgNS: string | null;
  screenPt_start: DOMPoint;
  screenPt_end: DOMPoint;
  svgPt_start: DOMPoint;
  svgPt_end: DOMPoint;
  screenCoordsStart: [string, string];
  screenCoordsEnd: [string, string];
  startButton: HTMLButtonElement;
  endButton: HTMLButtonElement;
  callback?: () => void;
  line: SVGLineElement;
  maxZ = 20000;
  currentType: HandleKind = "start";

  constructor(
    svg: SVGSVGElement,
    cName: string,
    startPoint: Point,
    endPoint: Point,
    containerElem: HTMLElement = document.body,
    callback?: () => void,
  ) {
    this.svg = svg;
    this.b = document.body;
    this.container = containerElem;
    const rect = this.svg.getBoundingClientRect();
    this.svgOffset = [rect.left, rect.top];
    this.svgNS = this.svg.getAttribute("xmlns");
    this.svgPt_start = this.svg.createSVGPoint();
    this.svgPt_end = this.svg.createSVGPoint();
    this.screenPt_start = this.svg.createSVGPoint();
    this.screenPt_end = this.svg.createSVGPoint();
    this.screenCoordsStart = this.svg2Screen(...startPoint, "start");
    this.screenCoordsEnd = this.svg2Screen(...endPoint, "end");
    this.svgPt_start.x = startPoint[0];
    this.svgPt_start.y = startPoint[1];
    this.svgPt_end.x = endPoint[0];
    this.svgPt_end.y = endPoint[1];
    const inverse = screenMatrix(this.svg).inverse();
    this.svgPt_start.matrixTransform(inverse);
    this.svgPt_end.matrixTransform(inverse);

    this.startButton = this.createButton(`${cName}-start`, this.screenCoordsStart, "start");
    this.endButton = this.createButton(`${cName}-end`, this.screenCoordsEnd, "end");
    this.hContainer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    this.createHandle(startPoint);
    this.moveBez = this.moveBez.bind(this);
    this.stopMoveBez = this.stopMoveBez.bind(this);
    this.preventScroll = this.preventScroll.bind(this);
    this.restoreScroll = this.restoreScroll.bind(this);

    if (callback) {
      this.callback = callback;
    }
  }

  createButton(cName: string, coords: [string, string], type: HandleKind) {
    const button = document.createElement("button");
    button.classList.add(cName);
    button.style.left = `${coords[0]}px`;
    button.style.top = `${coords[1]}px`;
    button.style.zIndex = String(this.maxZ);
    button.dataset.type = type;
    this.container.appendChild(button);
    button.addEventListener("pointerdown", this.initMove);
    return button;
  }

  updateHandle(x: string, y: string) {
    const num = this.currentType === "start" ? 1 : 2;
    this.line.setAttribute(`x${num}`, x);
    this.line.setAttribute(`y${num}`, y);
  }

  createHandle(sp: Point) {
    this.hContainer.setAttribute("width", "50%");
    this.hContainer.setAttribute("height", "100%");
    this.hContainer.setAttribute(
      "style",
      `overflow:visible;position:absolute;top:0px; left:0px;z-index: 3000;pointer-events: none;`,
    );
    this.line.setAttribute("x1", String(Math.floor(sp[0])));
    this.line.setAttribute("y1", String(Math.floor(sp[1])));
    this.line.setAttribute("x2", String(Math.floor(Number(this.screenCoordsEnd[0]))));
    this.line.setAttribute("y2", String(Math.floor(Number(this.screenCoordsEnd[1]))));
    this.line.setAttribute("stroke", "#fff");
    this.hContainer.appendChild(this.line);
    this.container.appendChild(this.hContainer);
  }

  private point(kind: HandleKind, space: "screen" | "svg") {
    if (space === "screen") return kind === "start" ? this.screenPt_start : this.screenPt_end;
    return kind === "start" ? this.svgPt_start : this.svgPt_end;
  }

  private buttonFor(kind: HandleKind) {
    return kind === "start" ? this.startButton : this.endButton;
  }

  svg2Screen(x: number, y: number, svgPt: HandleKind): [string, string] {
    const point = this.point(svgPt, "screen");
    point.x = x - this.svgOffset[0];
    point.y = y - this.svgOffset[1];
    const screenPMT = point.matrixTransform(screenMatrix(this.svg));

    return [screenPMT.x.toFixed(2), screenPMT.y.toFixed(2)];
  }

  screen2SVG(x: number, y: number, svgPt: HandleKind) {
    const point = this.point(svgPt, "svg");
    point.x = x - this.svgOffset[0];
    point.y = y - this.svgOffset[1];
    const svgPMT = point.matrixTransform(screenMatrix(this.svg).inverse());

    return [svgPMT.x, svgPMT.y];
  }

  moveBez(e: PointerEvent) {
    e.preventDefault();
    const btn = this.buttonFor(this.currentType);
    const x = `${e.clientX - this.svgOffset[0]}px`;
    const y = `${e.clientY - this.svgOffset[1]}px`;
    btn.style.left = x;
    btn.style.top = y;
    this.updateHandle(x, y);
    this.screen2SVG(e.clientX, e.clientY, this.currentType);

    if (this.callback) {
      this.callback();
    }
  }

  stopMoveBez(e: PointerEvent) {
    this.restoreScroll(e);
    const btn = this.buttonFor(this.currentType);
    btn.style.zIndex = String(this.maxZ - 10);
    this.b.removeEventListener("pointermove", this.moveBez);
    this.b.removeEventListener("pointerup", this.stopMoveBez);
    btn.addEventListener("pointerdown", this.initMove);
  }

  initMove = (e: PointerEvent) => {
    e.preventDefault();
    this.preventScroll(e);
    const btn = e.currentTarget;
    if (!(btn instanceof HTMLButtonElement)) return;

    btn.removeEventListener("pointerdown", this.initMove);
    this.b.addEventListener("pointermove", this.moveBez);
    this.b.addEventListener("pointerup", this.stopMoveBez);
    this.currentType = btn.dataset.type === "end" ? "end" : "start";
    btn.style.zIndex = String(this.maxZ);

    const rect = this.svg.getBoundingClientRect();
    this.svgOffset = [rect.left, rect.top];
  };

  preventScroll(_e: Event) {
    document.body.classList.add("block-scroll");
  }

  restoreScroll(_e: Event) {
    document.body.classList.remove("block-scroll");
  }
}
