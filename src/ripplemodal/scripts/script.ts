import { createTimeline, utils, type Timeline, type TimelineParams } from "animejs";
import testSVGFragmentToFeImage from "../../js/testSVGFragmentToFeimg";
import adjustSafariScreenDensity from "../../js/adjustsafariscreendensity";
import setupMap from "./setupMap";
import initUI from "./initui";
import { svg } from "../../js/query";

setupMap();

testSVGFragmentToFeImage().then((fragmentInFeImageSupported) => {
  const animDur = 1350;
  const ripplFragment = svg<SVGElement>("#radial-waves-fragment");
  const ripplFeImg = svg<Element>("#radial-waves-feimage");
  const numOfStops = ripplFragment.querySelectorAll('[offset="0%"]').length;
  const timelineOffsetDelta = Math.floor(animDur / numOfStops);
  const animeTimelineConf: TimelineParams = {
    autoplay: false,
    defaults: {
      duration: animDur,
      ease: "outQuad",
      modifier: utils.round(1),
    },
  };

  let timelineOffset = 0;
  let animeTimeline: Timeline;

  if (!fragmentInFeImageSupported) {
    const animeTgt: Record<string, string> = {};
    const uriArr = encodeURIComponent(
      ripplFragment.outerHTML.replace(/offset="0%"/g, 'offset="~"'),
    ).split("~");

    animeTimelineConf.onUpdate = () => {
      let hrefVal = "data:image/svg+xml;charset=utf-8,";

      for (let i = 0; i < numOfStops; i++) {
        hrefVal += `${uriArr[i]}${animeTgt[`offset_${numOfStops - i - 1}`]}`;
      }

      hrefVal += `${uriArr[uriArr.length - 1]}`;
      ripplFeImg.setAttribute("href", hrefVal);
    };

    animeTimeline = createTimeline(animeTimelineConf);

    for (let i = 0; i < numOfStops; i++) {
      const id = `offset_${i}`;
      animeTgt[id] = "0%";

      animeTimeline.add(animeTgt, { [id]: "100%" }, timelineOffset);
      timelineOffset += timelineOffsetDelta;
    }
  } else {
    adjustSafariScreenDensity(ripplFragment);
    animeTimeline = createTimeline(animeTimelineConf);

    for (let i = 0; i < numOfStops; i++) {
      const className = `offset_${i}`;
      const el = ripplFragment.querySelector(`[offset="0%"]:nth-of-type(${numOfStops - i})`);
      if (!el) continue;
      el.classList.add(className);

      animeTimeline.add(`.${className}`, { offset: "99%" }, timelineOffset);
      timelineOffset += timelineOffsetDelta;
    }

    ripplFeImg.setAttribute("href", "#radial-waves-fragment");
  }

  document.body.addEventListener("triggerModal", () => {
    animeTimeline.restart();
  });

  initUI();
});
