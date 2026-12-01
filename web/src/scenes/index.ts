import type { Survivor } from "../data/types";
import type { Scene } from "../engine/scene";
import { createMatrixScene } from "./matrix";
import { createOriginScene } from "./origin";
import { createProfitScene } from "./profit";
import { createStaticScene } from "./static";
import { createSumScene } from "./sum";
import { createVoicesScene } from "./voices";

/**
 * The running order of the installation. Kept short on purpose: the signal (purposes), zoom (US funnel),
 * justice (US cases) and press (news) scenes still exist in this folder and can be put back here.
 */
export const createScenes = (on: { voice(voice: Survivor | null): void }): Scene[] => [
  createStaticScene(),
  createMatrixScene(),
  createOriginScene(),
  createProfitScene(),
  createSumScene(),
  createVoicesScene(on.voice),
];
