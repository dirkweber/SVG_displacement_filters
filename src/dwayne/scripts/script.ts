import { animate, utils, type AnimationParams, type TargetsParam } from "animejs";
import absolutemap from "../../js/absolutemap";
import testSVGFragmentToFeImage from "../../js/testSVGFragmentToFeimg";
import { svg } from "../../js/query";

const feImageAbsMap = svg<Element>("#feimage-abs-map");
const feImagePolyline = svg<Element>("#feimage-polyline");
const pStart = "141,90 220,168 118,210 138,210 36,168";
const pEnd = "140,40 230,105 30,190 220,190 26,85";
const animeBaseConfig: AnimationParams = {
  duration: 4000,
  loop: 100,
  alternate: true,
  ease: "inOutQuad",
  modifier: utils.round(1),
};
let polyTpl =
  `<svg id="polylinemap" width="256" height="256" preserveAspectRatio="none" version="1.1" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <filter id="blurfilter" color-interpolation-filters="sRGB">
            <feGaussianBlur stdDeviation="7"/>
        </filter>
    </defs>
    <polyline id="line" filter="url(#blurfilter)" fill="rgb(127, 0,127)"
    points="~" />
</svg>`.split("~");

testSVGFragmentToFeImage().then((fragmentInFeImageSupported) => {
  feImageAbsMap.setAttribute(
    "href",
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(absolutemap)}`,
  );

  let targets: TargetsParam;
  let animeConfig: AnimationParams;

  if (!fragmentInFeImageSupported) {
    const points = {
      p: pStart,
    };
    polyTpl = polyTpl.map((part) => encodeURIComponent(part));
    targets = points;
    animeConfig = {
      p: pEnd,
      onUpdate: function () {
        feImagePolyline.setAttribute(
          "href",
          `data:image/svg+xml;charset=utf-8,${polyTpl[0]}${points.p}${polyTpl[1]}`,
        );
      },
    };
  } else {
    const filter = svg<Element>("#filter");
    targets = "#line";
    animeConfig = {
      points: pEnd,
    };

    filter.insertAdjacentHTML("beforebegin", `${polyTpl[0]}${pStart}${polyTpl[1]}`);
    feImagePolyline.setAttribute("href", "#polylinemap");
  }

  animate(targets, {
    ...animeBaseConfig,
    ...animeConfig,
  });
});
