import { svg } from "../../js/query";
import BezBtn from "./button";
import type DisplacementMapUpdater from "./displacementmapupdater";

type Point = [number, number];

export default class PathData {
  col: string;
  map: DisplacementMapUpdater;
  path = "";
  uriPath = "";
  pathArr: NodeListOf<SVGPathElement>;
  bezHandles: BezBtn[] = [];
  sp: Point = [0, 0];
  ep: Point = [0, 0];
  cp: Point[] = [];
  update: (n: number) => void;
  targetSVG: SVGSVGElement;

  constructor(
    col: string,
    map: DisplacementMapUpdater,
    pathArr: NodeListOf<SVGPathElement>,
    rootEl: HTMLElement,
    targetSVG: string,
    applyToFeImage: boolean,
  ) {
    this.update = applyToFeImage ? this.updateDataAtrib : this.updateURI;
    this.col = col;
    this.map = map;
    this.pathArr = pathArr;
    this.sp = col == "red" ? [0, -128] : [-128, 0];
    this.ep = col == "red" ? [0, 384] : [384, 0];
    this.cp =
      col == "red"
        ? [
            [0, 120],
            [0, 134],
          ]
        : [
            [120, 0],
            [134, 0],
          ];
    this.targetSVG = svg<SVGSVGElement>(targetSVG);

    this.bezHandles[0] = new BezBtn(
      this.targetSVG,
      `bezpoint-${col}`,
      this.sp,
      this.cp[0] ?? [0, 0],
      rootEl,
      () => {
        this.update(0);
      },
    );
    this.bezHandles[1] = new BezBtn(
      this.targetSVG,
      `bezpoint-${col}`,
      this.ep,
      this.cp[1] ?? [0, 0],
      rootEl,
      () => {
        this.update(1);
      },
    );
    this.update(0);
    this.update(1);
  }

  calcPathData(n: number) {
    const startHandle = this.bezHandles[0];
    const endHandle = this.bezHandles[1];
    const activeHandle = this.bezHandles[n];
    if (!startHandle || !endHandle || !activeHandle) return;

    this.sp = [startHandle.svgPt_start.x, startHandle.svgPt_start.y];
    this.ep = [endHandle.svgPt_start.x, endHandle.svgPt_start.y];
    this.cp[n] = [activeHandle.svgPt_end.x, activeHandle.svgPt_end.y];
    const cp0 = this.cp[0] ?? [0, 0];
    const cp1 = this.cp[1] ?? [0, 0];
    this.path = `M${this.sp} C${cp0} ${cp1} ${this.ep}`;
    this.pathArr.forEach((path) => {
      path.setAttribute("d", this.path);
    });
  }

  updateDataAtrib(n: number) {
    this.calcPathData(n);
    this.map.update(this.col, this.path);
  }

  updateURI(n: number) {
    this.calcPathData(n);
    this.uriPath = encodeURIComponent(this.path);

    this.map.update(this.col, this.uriPath);
  }
}
