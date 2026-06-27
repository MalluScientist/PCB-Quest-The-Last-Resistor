import { LEVEL_ORDER } from "./constants";
import type { SaveData } from "./types";

const SAVE_KEY = "pcb-quest-save-v1";

const DEFAULT_SAVE: SaveData = {
  completedLevels: [],
  unlockedWorlds: ["led_plains"],
  bestScores: {},
  totalDatasheetPages: 0,
  muted: false,
};

export function loadSave(): SaveData {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) {
    return { ...DEFAULT_SAVE };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      completedLevels: parsed.completedLevels ?? [],
      unlockedWorlds: parsed.unlockedWorlds ?? ["led_plains"],
      bestScores: parsed.bestScores ?? {},
      totalDatasheetPages: parsed.totalDatasheetPages ?? 0,
      muted: parsed.muted ?? false,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveGame(data: SaveData): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export function completeLevel(levelId: string, score: number, datasheetPages: number): SaveData {
  const save = loadSave();
  if (!save.completedLevels.includes(levelId)) {
    save.completedLevels.push(levelId);
  }

  const currentBest = save.bestScores[levelId] ?? 0;
  save.bestScores[levelId] = Math.max(currentBest, score);
  save.totalDatasheetPages += datasheetPages;

  const nextIndex = LEVEL_ORDER.indexOf(levelId as (typeof LEVEL_ORDER)[number]) + 1;
  const nextLevel = LEVEL_ORDER[nextIndex];
  if (nextLevel && !save.unlockedWorlds.includes(nextLevel)) {
    save.unlockedWorlds.push(nextLevel);
  }

  saveGame(save);
  return save;
}

export function setMuted(muted: boolean): SaveData {
  const save = loadSave();
  save.muted = muted;
  saveGame(save);
  return save;
}
