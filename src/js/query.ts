export function svg<T extends Element>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el as T;
}

export function screenMatrix(el: SVGGraphicsElement): DOMMatrix {
  const matrix = el.getScreenCTM();
  if (!matrix) throw new Error("Missing screen CTM");
  return matrix;
}
