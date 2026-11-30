import { svg } from "../../js/query";
import adjustSafariScreenDensity from "../../js/adjustsafariscreendensity";
import testForFEImgFilterInput from "../../js/testSVGFragmentToFeimg";
import DisplacementMapUpdater from "./displacementmapupdater";
import PathData from "./pathdata";

const filteredPic = svg<Element>("#filteredSVG__img");
const feDisplacementMap = svg<SVGFEDisplacementMapElement>("#fedisplacementmap");
const slider = svg<HTMLInputElement>("#scale");
const demoEl = svg<HTMLElement>("#fe-filter-demo-wrapper");
const thumbs = document.querySelectorAll<Element>(".wrapper__thumb");

const setMapScale = (e: Event) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;
  feDisplacementMap.setAttribute("scale", target.value);
};

testForFEImgFilterInput().then((val) => {
  const urlEncodedDisplacementMap = new DisplacementMapUpdater("#feimg", val);

  const feImageInput = document.getElementById("feimage-input");
  if (feImageInput instanceof SVGElement) adjustSafariScreenDensity(feImageInput, { maxScale: 2 });
  feDisplacementMap.setAttribute("scale", slider.value);
  const redPathElems = document.querySelectorAll<SVGPathElement>(".red-path");
  const bluePathElems = document.querySelectorAll<SVGPathElement>(".blue-path");

  new PathData("red", urlEncodedDisplacementMap, redPathElems, demoEl, "#feimage-input", val);
  new PathData("blue", urlEncodedDisplacementMap, bluePathElems, demoEl, "#feimage-input", val);

  for (const el of thumbs) {
    el.addEventListener("click", (e: Event) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const src = target.getAttribute("src");
      if (src) filteredPic.setAttribute("href", src);
    });
  }
  slider.addEventListener("input", setMapScale, false);
  slider.addEventListener("change", setMapScale, false);
});
