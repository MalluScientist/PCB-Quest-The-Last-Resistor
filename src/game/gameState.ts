import type { ComponentType } from "./types";

export interface RuntimeLevelState {
  health: number;
  score: number;
  smoke: number;
  checkpoint: { x: number; y: number };
  inventory: Map<ComponentType, number>;
}
