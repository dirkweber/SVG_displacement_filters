# SVG Displacement Filter Experiments

This repo accompanies the article [A Deep Dive Into The Wonderful World Of SVG Displacement Filtering](https://www.smashingmagazine.com/2021/09/deep-dive-wonderful-world-svg-displacement-filtering/) on Smashing Magazine by me.

The piece explains the SVG `feDisplacementMap` filter: how a displacement map’s color channels shift pixels, how to build those maps in SVG, and how to animate them with SMIL and JavaScript. The pages in `src/` are the working demos behind that article, plus a few further experiments that explore the same technique.

Each demo is a small standalone page. Start the dev server with `pnpm install` and `pnpm dev`, then open the printed local URL.

## Experiments

### From the article

- **[Map tester](src/maptester/index.html)** — An interactive viewer that swaps displacement maps made by distorting an absolute map, and shows how each one warps the source image.
- **[Cubic Bézier map](src/cubicbez-as-absolute-map/index.html)** — Builds an absolute map from thick, blurred cubic Bézier paths. Drag the anchors and the filtered image updates with the curve.
- **[Jagged edges](src/aliasingedges/index.html)** — Shows the pixelated edges displacement leaves on high-contrast artwork, and softens them with a slight blur and a `feConvolveMatrix` contrast boost.
- **[Magnifying glass](src/zoom/index.html)** — A radial “lens” map merged with an absolute map, driven by the pointer.
- **[Simple glitch](src/simpleglitch/index.html)** — A short horizontal tear. One `feFlood` holds a neutral map and a second, animated `feFlood` slides a strip of horizontal displacement across the image.
- **[Moving map](src/moving-displacementmap/index.html)** — A seamless warped pattern is slid along the x-axis with SMIL, so the source keeps rippling as the map repeats.
- **[Dripping map](src/dripping-displacementmap/index.html)** — The same moving-map idea, pushed further: blur, color splits, and a vertical gradient mask turn the motion into a dripping “Jelly Drip” title.
- **[Progress indicator](src/progressindicator/index.html)** — How to spice up a download bar that is warped by a small animated map.
- **[Play button](src/playbutton/index.html)** — A play control that morphs into a pulsing sound wave. The map is a row of blurred `feFlood` strips, and SMIL animates the displacement scale.
- **[Bitmap glitch](src/animated-bitmap-glitch/index.html)** — Two independently animated maps, one per color channel, blended with offset color shadows to make a glitch transition between states.
- **[Dwayne](src/dwayne/index.html)** — Morphs a portrait by animating a blurred polyline on top of an absolute map. Anime.js rewrites the map each frame so the warp runs outside WebKit as well.
- **[Ripple modal](src/ripplemodal/index.html)** — A dialog that appears through a water ripple. JavaScript animates a radial gradient in the map and feeds each frame back into `feImage`.
- **[Pool](src/pool/index.html)** — Typographic distortion built with Anime.js stagger and grid: a field of circles is animated as the displacement map.
- **[Cyberpunk menu](src/cyberpunk/index.html)** — A second-level navigation that fades in like a waving flag, by sliding a striped map horizontally across the submenu.
- **[Bright 2](src/bright/index.html)** — Chromatic split effect: Two displacement maps pull the top and bottom of the letters in opposite directions, masked to a horizontal band.
