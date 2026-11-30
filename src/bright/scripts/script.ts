import { applyFeImageSources } from "../../js/applyFeImageSources";

applyFeImageSources((map) => new URL(`../../img/${map}.webp`, import.meta.url));
