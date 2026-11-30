import type { AcceptedPlugin } from "postcss";
import postcssPresetEnv from "postcss-preset-env";

const postcssConfig: { plugins: AcceptedPlugin[] } = {
  plugins: [
    postcssPresetEnv({
      browsers: "last 2 versions",
      stage: 1,
      features: {
        "nesting-rules": true,
        "custom-media-queries": true,
      },
    }),
  ],
};

export default postcssConfig;
