import { svg } from "../../js/query";

fetch(new URL("../img/fedm_horizontal-distortionmap.webp", import.meta.url), {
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
  });

const info = svg<HTMLElement>("#infotext");
const filter = svg<Element>("#dm-filter");
const feDisplacementMap = svg<SVGFEDisplacementMapElement>("feDisplacementMap");
const feGaussianBlur = svg<SVGFEGaussianBlurElement>("feGaussianBlur");
const feConvolveMatrix = svg<SVGFEConvolveMatrixElement>("feConvolveMatrix");
const fragment = new DocumentFragment();

const showDisplacementMap = () => {
  fragment.appendChild(feDisplacementMap);
  fragment.appendChild(feGaussianBlur);
  fragment.appendChild(feConvolveMatrix);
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
