import type { Survivor } from "../data/types";
import type { Scene } from "../engine/scene";
import { createJusticeScene } from "./justice";
import { createMatrixScene } from "./matrix";
import { createPressScene } from "./press";
import { createProfitScene } from "./profit";
import { createSignalScene } from "./signal";
import { createStaticScene } from "./static";
import { createVoicesScene } from "./voices";
import { createZoomScene } from "./zoom";

/** The running order of the installation. */
export const createScenes = (on: { voice(voice: Survivor | null): void }): Scene[] => [
  createStaticScene(),
  createMatrixScene(),
  createSignalScene(),
  createZoomScene(),
  createJusticeScene(),
  createPressScene(),
  createProfitScene(),
  createVoicesScene(on.voice),
];
