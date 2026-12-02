import type { Timeline } from "animejs";
import filterTmpl, {
  createDisplacementMapUrls,
  useTextBlockSize,
  waveParkedX,
} from "./filter-template";
import { animeTimelineIn, animeTimelineOut, wipeInTarget, wipeOutTarget } from "./animetimeline";
import { svg } from "../../js/query";

const activateNavButtons = document.querySelectorAll<HTMLElement>(".js_activate-subnav");
const subNavWrapper = svg<SVGSVGElement>("#subnav-wrapper");
const svgNs = "http://www.w3.org/2000/svg";
const defs = document.createElementNS(svgNs, "defs");

let expandedSubNav: SVGForeignObjectElement | undefined;
let collapsingSubNav: SVGForeignObjectElement | undefined;
let timelineIn: Timeline;
let timelineOut: Timeline;

const listOf = (panel: SVGForeignObjectElement): HTMLElement => {
  const list = panel.querySelector(".l2");
  if (!(list instanceof HTMLElement)) throw new Error("Missing subnav list");
  return list;
};

const activateNav = () => {
  for (const button of activateNavButtons) {
    button.addEventListener("click", expandSubnav);
    button.style.cursor = "pointer";
    button.setAttribute("tabindex", "0");
    button.removeAttribute("disabled");
  }
};

const disableNav = () => {
  for (const button of activateNavButtons) {
    button.removeEventListener("click", expandSubnav);
    button.style.cursor = "auto";
    button.setAttribute("tabindex", "-1");
    button.setAttribute("disabled", "disabled");
  }
};

const beginIn = (panel: SVGForeignObjectElement, list: HTMLElement) => {
  list.classList.add("filter-in");
  panel.dataset.expanded = "true";
  list.style.setProperty("--wipe", "100%");
  wipeInTarget.current = list;
  timelineIn.restart();
};

const beginOut = (panel: SVGForeignObjectElement, list: HTMLElement) => {
  list.classList.remove("filter-in");
  panel.dataset.expanded = "false";
  list.style.setProperty("--wipe", "45.45%");
  wipeOutTarget.current = list;

  requestAnimationFrame(() => {
    list.classList.add("filter-out");
  });

  timelineOut.restart();
};

const animateNav = () => {
  if (!expandedSubNav || !timelineIn || !timelineOut) return;

  const expandedList = listOf(expandedSubNav);
  const closingSamePanel = collapsingSubNav === expandedSubNav;

  if (!closingSamePanel) {
    beginIn(expandedSubNav, expandedList);
  }

  if (!collapsingSubNav) return;

  if (collapsingSubNav.dataset.expanded === "false") {
    if (closingSamePanel) beginIn(expandedSubNav, expandedList);
    return;
  }

  beginOut(collapsingSubNav, listOf(collapsingSubNav));
};

const expandSubnav = (e: Event) => {
  const target = e.target;
  if (!(target instanceof Element)) return;
  const subnavId = target.getAttribute("aria-controls");
  if (!subnavId) return;

  if (expandedSubNav) {
    collapsingSubNav = expandedSubNav;
  }

  const next = subNavWrapper.querySelector(`#${subnavId}`);
  if (!(next instanceof SVGForeignObjectElement)) return;
  expandedSubNav = next;
  expandedSubNav.classList.add("navi__expanded-wrapper--visible");

  disableNav();
  animateNav();
};

const collapseSubNav = () => {
  if (!collapsingSubNav) return;

  activateNav();
  listOf(collapsingSubNav).classList.remove("filter-out");
  collapsingSubNav.classList.remove("navi__expanded-wrapper--visible");
};

const removeFilter = () => {
  activateNav();
  if (!expandedSubNav) return;
  listOf(expandedSubNav).classList.remove("filter-in");
};

const measureTextBlock = async () => {
  await document.fonts.ready;
  let width = 0;
  let height = 0;

  for (const panel of document.querySelectorAll<SVGForeignObjectElement>(
    ".navi__expanded-wrapper",
  )) {
    panel.style.display = "block";
    panel.style.visibility = "hidden";
    const list = panel.querySelector<HTMLElement>(".l2");
    if (list) {
      width = Math.max(width, list.offsetWidth);
      height = Math.max(height, list.offsetHeight);
    }
    panel.style.display = "";
    panel.style.visibility = "";
  }

  return { width, height };
};

const boot = async () => {
  disableNav();

  const [{ absoluteUrl, waveUrl }, textBlock] = await Promise.all([
    createDisplacementMapUrls(),
    measureTextBlock(),
  ]);
  useTextBlockSize(textBlock.width, textBlock.height);
  const parked = waveParkedX();
  defs.innerHTML = `${filterTmpl("filter-in", absoluteUrl, waveUrl, parked, 80)}${filterTmpl("filter-out", absoluteUrl, waveUrl, parked, 0)}`;
  subNavWrapper.appendChild(defs);

  timelineIn = animeTimelineIn({ onComplete: removeFilter });
  timelineOut = animeTimelineOut({ onComplete: collapseSubNav });

  activateNav();
};

void boot();
