import { svg } from "../../js/query";

const info = svg<HTMLElement>("#infotext");
const filter = svg<Element>("#simpleglitchfilter");
const feDisplacementMap = svg<SVGFEDisplacementMapElement>("feDisplacementMap");
const fragment = new DocumentFragment();

const showDisplacementMap = () => {
  fragment.appendChild(feDisplacementMap);
  info.innerText = "Click anywhere to inspect displacement filter effect";
  document.removeEventListener("click", showDisplacementMap);
  document.addEventListener("click", showFilter);
};

const showFilter = () => {
  filter.appendChild(fragment);
  info.innerText = "Click anywhere to inspect displacement map";
  document.removeEventListener("click", showFilter);
  document.addEventListener("click", showDisplacementMap);
};

document.addEventListener("click", showDisplacementMap);
