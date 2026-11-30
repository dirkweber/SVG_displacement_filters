import { svg } from "../../js/query";

const filterTarget = svg<HTMLElement>("#target");
const progress = svg<HTMLElement>("#progress");
const btn = svg<HTMLElement>("#btn-download");
const labelWrapper = svg<HTMLElement>(".progress-label");
const label = svg<HTMLElement>("#progress-valuenow");
const syncedAnims = document.querySelectorAll<SVGAnimateElement>(".js_syncStart");
const displaceAnim = svg<SVGAnimateElement>("#displAnim");
const arrowHoverAnimIn = svg<SVGAnimateElement>("#arrowHoverAnimIn");
const arrowHoverAnimOut = svg<SVGAnimateElement>("#arrowHoverAnimOut");
const gradientHoverAnimIn = svg<SVGAnimateElement>("#gradientHoverAnimIn");
const gradientHoverAnimOut = svg<SVGAnimateElement>("#gradientHoverAnimOut");
const progressbar = svg<HTMLElement>(".progress-indicator__pill");
const dropShadow = svg<HTMLElement>(".progress-indicator__shadow");
const duration = 12000;
const totalLength = 360;
const labelAnimTiming: KeyframeAnimationOptions = {
  duration: 500,
  fill: "forwards",
  easing: "ease-in",
};

let cancelled = false;
let startTime = 0;
let valueAnimReq = 0;

fetch(new URL("../img/fedm_progressbar.webp", import.meta.url), {
  method: "GET",
  headers: new Headers(),
  mode: "cors",
  cache: "default",
})
  .then((response) => {
    return response.blob();
  })
  .then((blob) => {
    return URL.createObjectURL(blob);
  })
  .then((url) => {
    svg<Element>("#feimage").setAttribute("href", url);
    setUp();
  });

const progressAnim = () => {
  const currentTime = Date.now() - startTime;

  if (currentTime >= duration) {
    return;
  }

  const percent = currentTime / duration;
  const position = percent * totalLength;
  const status = `${Math.round(percent * 100)}%`;

  label.setAttribute("style", `transform: translate3d(${position.toFixed(2)}px, 0px, 0);`);
  label.innerHTML = status;
  progress.setAttribute("aria-valuenow", status);
  valueAnimReq = requestAnimationFrame(progressAnim);
};

const labelAnimConf = (animateIn = true): Keyframe[] => {
  const opacityIn = animateIn ? 0 : 1;
  const opacityout = !animateIn ? 0 : 1;

  return [{ opacity: opacityIn }, { opacity: opacityout }];
};

const startProgressAnim = () => {
  startTime = Date.now();
  label.animate(labelAnimConf(), labelAnimTiming);

  label.setAttribute("style", `transform: translate3d(0, 0, 0);`);
  valueAnimReq = requestAnimationFrame(progressAnim);
};

const start = () => {
  cancelled = false;
  filterTarget.classList.add("filtered");

  /* As SMIL syncing is screwed in Webkit and Blink we must roll something on our own:  */

  for (const anim of syncedAnims) {
    anim.beginElement();
  }

  btn.removeEventListener("click", start);
  btn.addEventListener("click", stop);
  startProgressAnim();
};

const stop = () => {
  cancelled = true;

  for (const anim of syncedAnims) {
    anim.endElement();
  }
};

const end = () => {
  const delay = cancelled ? 0 : 900;

  cancelAnimationFrame(valueAnimReq);
  progress.setAttribute("aria-valuenow", "0%");
  label.animate(labelAnimConf(false), labelAnimTiming);

  btn.removeEventListener("click", stop);

  setTimeout(() => {
    filterTarget.classList.remove("filtered");
    btn.addEventListener("click", start);
  }, delay);
};

const hoverInFunc = () => {
  labelWrapper.classList.add("progress-label--hover");
  progressbar.classList.add("progress-indicator__pill--hover");
  dropShadow.classList.add("progress-indicator__shadow--hover");
  arrowHoverAnimIn.beginElement();
  gradientHoverAnimIn.beginElement();
};

const hoverOutFunc = () => {
  labelWrapper.classList.remove("progress-label--hover");
  progressbar.classList.remove("progress-indicator__pill--hover");
  dropShadow.classList.remove("progress-indicator__shadow--hover");
  arrowHoverAnimOut.beginElement();
  gradientHoverAnimOut.beginElement();
};

function setUp() {
  displaceAnim.addEventListener("endEvent", end);
  btn.addEventListener("click", start);
  btn.addEventListener("mouseenter", hoverInFunc);
  btn.addEventListener("mouseleave", hoverOutFunc);
}
