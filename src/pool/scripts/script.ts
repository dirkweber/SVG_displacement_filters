import { animate, stagger, type AnimationParams, type TargetsParam } from "animejs";
import { bubbles } from "./bubbles";
import testSVGFragmentToFeImage from "../../js/testSVGFragmentToFeimg";

const prefix = "data:image/svg+xml;charset=utf-8,";
const defs = document.querySelector("defs");
const feAbs = document.getElementById("feabs");
const radiusMax = 24;

if (!defs || !feAbs) throw new Error("Missing pool filter markup");
const href = feAbs.getAttribute("href");
if (!href) throw new Error("Missing feabs href");
const absMapElem = document.querySelector(href);
if (!absMapElem) throw new Error(`Missing ${href}`);

const fixFeImageScalingInWebkit = (
  dimensions: [number, number],
  mapEl: Element,
  scaleFactor: number,
  maxWidth: number,
) => {
  const size = Math.min(dimensions[0], dimensions[1]);
  const currentScale = (Math.pow(maxWidth, 2) * scaleFactor) / size;

  mapEl.setAttribute("width", String(currentScale));
  mapEl.setAttribute("height", String(currentScale));
};

feAbs.setAttribute("href", `${prefix}${encodeURIComponent(absMapElem.outerHTML)}`);
const ripplFeImg = defs.querySelector("#ripples");
if (!ripplFeImg) throw new Error("Missing ripples");
const params: AnimationParams = {
  autoplay: true,
  loop: 1000,
  r: [
    { to: radiusMax, ease: "outCubic", duration: 600 },
    { to: 1, ease: "inOutQuad", duration: 400 },
  ],
  delay: stagger(210, { grid: [8, 8], from: "center" }),
};

testSVGFragmentToFeImage().then((fragmentInFeImageSupported) => {
  let targets: TargetsParam;

  if (!fragmentInFeImageSupported) {
    // feImage will not paint an internal SVG fragment, so the map is written as a data URL.
    const ripplTmpl = encodeURIComponent(bubbles()).split("~");
    const count = ripplTmpl.length - 1;
    const animTargets: { r: number }[] = [];

    for (let i = 0; i < count; i++) {
      animTargets.push({
        r: 1,
      });
    }

    targets = animTargets;

    params.onUpdate = () => {
      let hrefVal = prefix;
      let index = 0;
      for (let i = 0; i < count; i++) {
        hrefVal += `${ripplTmpl[i]}${animTargets[index]?.r}`;
        index++;
      }

      hrefVal += `${ripplTmpl[ripplTmpl.length - 1]}`;
      ripplFeImg.setAttribute("href", hrefVal);
    };
  } else {
    targets = "circle";
    defs.insertAdjacentHTML("afterbegin", bubbles().replace(/~/g, "1"));

    const devicePixelRatio = window.devicePixelRatio ? window.devicePixelRatio : 1;
    const container = document.querySelector("#poool");
    if (!(container instanceof HTMLElement)) return;
    const maxWidth = parseFloat(getComputedStyle(container).maxWidth);
    const map = container.querySelector("#displacementmap");
    const scaleFactor = 1 / devicePixelRatio;

    if (scaleFactor === 1 || !map) {
      return;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const size: [number, number] = [entry.target.clientWidth, entry.target.clientHeight];
      fixFeImageScalingInWebkit(size, map, scaleFactor, maxWidth);
    });

    const observed = document.querySelector("#resizeobserverwrapper");
    if (observed) resizeObserver.observe(observed);
  }

  animate(targets, params);
});
