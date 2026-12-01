import type { Survivor } from "../data/types";
import type { Scene } from "../engine/scene";
import { createJusticeScene } from "./justice";
import { createMatrixScene } from "./matrix";
import { createOriginScene } from "./origin";
import { createPressScene } from "./press";
import { createProfitScene } from "./profit";
import { createSignalScene } from "./signal";
import { createStaticScene } from "./static";
import { createSumScene } from "./sum";
import { createVoicesScene } from "./voices";
import { createZoomScene } from "./zoom";

/** The running order of the installation. */
export const createScenes = (on: { voice(voice: Survivor | null): void }): Scene[] => [
  createStaticScene(),
  createMatrixScene(),
  createOriginScene(),
  createSignalScene(),
  createZoomScene(),
  createJusticeScene(),
  createPressScene(),
  createProfitScene(),
  createSumScene(),
  createVoicesScene(on.voice),
];
