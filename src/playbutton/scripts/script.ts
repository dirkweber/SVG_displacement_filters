import Spinner from "../../js/spinner";
import { svg } from "../../js/query";

const spinner = new Spinner("#spinner", 24, 359.9, 50, 1500, -8000, false);
const button = svg<HTMLElement>("#playbut");
const displaceInAni = svg<SVGAnimateElement>("#displaceAnimIn");
const displaceRepeatAni = svg<SVGAnimateElement>("#displaceAnimRepeat");
const labelPlay = svg<HTMLElement>("#labelplay");
const labelStop = svg<HTMLElement>("#labelstop");

const play = () => {
  labelPlay.classList.remove("playbut__text--active");
  labelPlay.classList.add("playbut__text--inactive");
  labelStop.classList.remove("playbut__text--inactive");
  labelStop.classList.add("playbut__text--active");
  labelPlay.setAttribute("aria-hidden", "true");
  labelStop.setAttribute("aria-hidden", "false");
  displaceInAni.beginElement();
  button.removeEventListener("click", play);
  button.addEventListener("click", stop);

  spinner.start();
};

const stop = () => {
  labelPlay.classList.add("playbut__text--active");
  labelPlay.classList.remove("playbut__text--inactive");
  labelStop.classList.add("playbut__text--inactive");
  labelStop.classList.remove("playbut__text--active");
  labelPlay.setAttribute("aria-hidden", "false");
  labelStop.setAttribute("aria-hidden", "true");
  displaceRepeatAni.endElement();
  button.removeEventListener("click", stop);
  document.body.addEventListener("spinnerStopped", buttonFunc);

  spinner.stop();
};

const buttonFunc = () => {
  button.addEventListener("click", play);
  document.body.removeEventListener("spinnerStopped", buttonFunc);
};

button.addEventListener("click", play);
