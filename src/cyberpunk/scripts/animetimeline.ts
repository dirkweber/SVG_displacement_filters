import { createTimeline, utils, type Timeline, type TimelineParams } from "animejs";

const animeConfig: TimelineParams = {
  autoplay: false,
  loop: 0,
  defaults: {
    ease: "outQuad",
    duration: 1800,
    modifier: utils.round(2),
  },
};

const wipeInTarget: { current: HTMLElement | null } = { current: null };
const wipeOutTarget: { current: HTMLElement | null } = { current: null };

const WIPE_COVERED = 100;
const WIPE_CLEAR = 54.55;
const WIPE_OUT_START = 45.45;

const animeTimelineIn = (conf: TimelineParams): Timeline => {
  const timeline = createTimeline({ ...animeConfig, ...conf });
  const wipe = { value: WIPE_COVERED };

  timeline
    .add("#filter-in-wave-map", { x: 0 }, 0)
    .add("#filter-in-wave-displ", { scale: 0 }, 0)
    .add(
      wipe,
      {
        value: WIPE_CLEAR,
        onUpdate: () => {
          wipeInTarget.current?.style.setProperty("--wipe", `${wipe.value}%`);
        },
      },
      0,
    );

  return timeline;
};

const animeTimelineOut = (conf: TimelineParams): Timeline => {
  const timeline = createTimeline({ ...animeConfig, ...conf });
  const wipe = { value: WIPE_OUT_START };

  timeline
    .add("#filter-out-wave-map", { x: 0 }, 0)
    .add("#filter-out-wave-displ", { scale: 200 }, 0)
    .add(
      wipe,
      {
        value: 0,
        onUpdate: () => {
          wipeOutTarget.current?.style.setProperty("--wipe", `${wipe.value}%`);
        },
      },
      0,
    );

  return timeline;
};

export { animeTimelineIn, animeTimelineOut, wipeInTarget, wipeOutTarget };
