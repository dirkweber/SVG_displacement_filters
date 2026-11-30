import { svg } from "../../js/query";

const modal = svg<HTMLElement>("#modal");
const klikbut = svg<HTMLElement>("#klikbut");
const closebut = svg<HTMLElement>("#closebut");
const modalEvt = new CustomEvent("triggerModal");

const fadeIn = () => {
  modal.classList.remove("modal--inactive");
  modal.classList.add("modal--active");
  klikbut.removeEventListener("click", fadeIn);
  closebut.addEventListener("click", fadeOut);
  document.body.dispatchEvent(modalEvt);
};

const fadeOut = () => {
  modal.classList.remove("modal--active");
  modal.classList.add("modal--inactive");
  closebut.removeEventListener("click", fadeOut);
  klikbut.addEventListener("click", fadeIn);
  document.body.dispatchEvent(modalEvt);
};

export default function initUI() {
  klikbut.addEventListener("click", fadeIn);
}
