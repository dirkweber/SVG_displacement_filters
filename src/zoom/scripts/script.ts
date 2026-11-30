import absolutemap from "../../js/absolutemap";
import { screenMatrix, svg } from "../../js/query";
import magnifyer from "./magnifyer";

const feImage1 = svg<Element>("#absmap");
const feImage2 = svg<Element>("#magnifyer");
const map = encodeURIComponent(absolutemap);
const mag = encodeURIComponent(magnifyer);
const img = svg<HTMLImageElement>("#filteredimage");
const wrapper = svg<HTMLElement>("#wrapper");
const filtered = svg<HTMLElement>("#filtered");
const marsSVG = svg<SVGSVGElement>("#mars_svg");
const pt = marsSVG.createSVGPoint();
const xMin = 340;
const xMax = 2710;
const yMin = 0;
const yMax = 1800;
const magOffset = -350;
let isMoving = false;
const speed = 30;
let delta = 0;
let svgCoords: [number, number];
let xInverse: number;
let xOld: number;
let xPos: number;

const setFilter = () => {
  filtered.classList.add("filtered");
  feImage1.setAttribute("href", `data:image/svg+xml;charset=utf-8,${map}`);
  feImage2.setAttribute("href", `data:image/svg+xml;charset=utf-8,${mag}`);
};

if (!img.complete) {
  img.onload = () => {
    setFilter();
  };
} else {
  setFilter();
}

const screen2SVG = (x = 0, y = 0): [number, number] => {
  pt.x = x;
  pt.y = y;

  const svgPt = pt.matrixTransform(screenMatrix(marsSVG).inverse());

  return [svgPt.x, svgPt.y];
};

const slide = () => {
  const threshold = 0.75;

  delta -= delta / speed;
  xPos = xOld + delta;
  wrapper.style.transform = `translate(${xPos}px, 0)`;

  if (Math.abs(delta) > threshold) {
    requestAnimationFrame(slide);
    isMoving = true;
    xOld = xPos;
  } else {
    isMoving = false;
  }
};

const move = (e: PointerEvent) => {
  svgCoords = screen2SVG(e.clientX, e.clientY);

  if (
    !(svgCoords[0] < xMax && svgCoords[0] > xMin) ||
    !(svgCoords[1] < yMax && svgCoords[1] > yMin)
  ) {
    return;
  }

  xInverse = svgCoords[0] * -1;
  delta = (xInverse - xOld) / speed;

  if (!isMoving) {
    slide();
  }

  feImage2.setAttribute("x", String(svgCoords[0] + magOffset));
  feImage2.setAttribute("y", String(svgCoords[1] + magOffset));
};

svgCoords = screen2SVG(Math.floor(img.offsetLeft));
xInverse = svgCoords[0] * -1;
xOld = svgCoords[0];
xPos = xOld;

wrapper.style.transform = `translate(${svgCoords.join(",")}px, 0)`;
marsSVG.addEventListener("pointermove", move);
