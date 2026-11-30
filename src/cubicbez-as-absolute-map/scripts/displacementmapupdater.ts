export default class DisplacementMapUpdater {
  nsAttr = "http://www.w3.org/2000/svg";
  slicedTemplateArr: string[] = [];
  feImgEl: SVGFEImageElement | null;
  feImgInputEl: Element | null = null;
  redPathData = "";
  bluePathData = "";
  redblur: Element | null = null;
  blueblur: Element | null = null;
  update: (col: string, pathData: string) => void = () => {};

  constructor(feimgQuery: string, applyToFeImage: boolean) {
    this.feImgEl = document.querySelector(feimgQuery);
    const feImgInputElemId =
      this.feImgEl?.getAttribute("xlink:href") || this.feImgEl?.getAttribute("xlink") || null;
    this.feImgInputEl = feImgInputElemId ? document.querySelector(feImgInputElemId) : null;

    if (
      !this.feImgEl ||
      !this.feImgInputEl ||
      !feImgInputElemId ||
      /data:image\/svg\+xml/gi.test(feImgInputElemId) ||
      /blob:/gi.test(feImgInputElemId)
    ) {
      return;
    }

    if (!this.feImgInputEl.getAttribute("xmlns")) {
      this.feImgInputEl.setAttribute("xmlns", this.nsAttr);
    }

    if (applyToFeImage) {
      this.redblur = this.feImgInputEl.querySelector(".red-blur");
      this.blueblur = this.feImgInputEl.querySelector(".blue-blur");
      this.update = this.updatePath;
    } else {
      this.update = this.updateFeImageUri;
      const slicedHTMLString = this.feImgInputEl.outerHTML.replace(/100%/g, "256").split('d=""');
      this.slicedTemplateArr = slicedHTMLString.map((d) => {
        return encodeURIComponent(d);
      });
    }
  }

  updateFeImageUri(col: string, pathData: string) {
    if (col === "red") this.redPathData = pathData;
    else if (col === "blue") this.bluePathData = pathData;
    const templateString = `${this.slicedTemplateArr[0]}d%3D%22${this.redPathData}%22${this.slicedTemplateArr[1]}d%3D%22${this.bluePathData}%22${this.slicedTemplateArr[2]}`;

    requestAnimationFrame(() => {
      this.feImgEl?.setAttribute(
        "xlink:href",
        `data:image/svg+xml;charset=utf-8,${templateString}`,
      );
    });
  }

  updatePath(col: string, pathData: string) {
    const blur = col === "red" ? this.redblur : col === "blue" ? this.blueblur : null;
    requestAnimationFrame(() => {
      blur?.setAttribute("d", pathData);
    });
  }
}
