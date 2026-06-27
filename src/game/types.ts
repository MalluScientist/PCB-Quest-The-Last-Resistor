export type ComponentType =
  | "resistor"
  | "capacitor_100nf"
  | "capacitor_10uf"
  | "diode"
  | "flyback_diode"
  | "transistor"
  | "mosfet"
  | "pullup_resistor"
  | "pulldown_resistor"
  | "ground"
  | "regulator_3v3"
  | "wide_trace"
  | "via"
  | "clearance"
  | "ground_plane"
  | "datasheet_page"
  | "solder_drop";

export type EnemyType =
  | "spark_bug"
  | "overcurrent_blob"
  | "floating_pin_ghost"
  | "bounce_bug"
  | "kickback_spark"
  | "noise_mosquito"
  | "solder_bridge_slime"
  | "drc_goblin"
  | "magic_smoke_cloud";

export type GateType = "led" | "button" | "relay" | "esp32" | "drc" | "boss";

export type PlatformKind = "pcb" | "trace" | "chip" | "ground" | "unstable" | "thin";

export interface ComponentItem {
  id: string;
  name: string;
  type: ComponentType;
  scoreValue: number;
  isInventoryItem: boolean;
  lessonText: string;
}

export interface Lesson {
  id: string;
  title: string;
  shortText: string;
  explanation: string;
  realWorldExample: string;
}

export interface PlatformData {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: PlatformKind;
}

export interface CollectibleData {
  x: number;
  y: number;
  type: ComponentType;
}

export interface EnemyData {
  x: number;
  y: number;
  type: EnemyType;
  patrolDistance?: number;
}

export interface HazardData {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  damage: number;
  smoke: number;
  message: string;
}

export interface GateData {
  id: string;
  x: number;
  y: number;
  gateType: GateType;
  gateName: string;
  requiredComponents: ComponentType[];
  missingMessage: string;
  successMessage: string;
  lessonText: string;
  completeOnSuccess: boolean;
}

export interface LevelSummary {
  fixed: string;
  concept: string;
  realWorldExample: string;
}

export interface LevelData {
  id: string;
  sceneKey: string;
  worldId: string;
  worldName: string;
  levelName: string;
  intro: string;
  objective: string;
  concept: string;
  width: number;
  playerStart: { x: number; y: number };
  platforms: PlatformData[];
  collectibles: CollectibleData[];
  enemies: EnemyData[];
  hazards: HazardData[];
  checkpoints: { x: number; y: number }[];
  gates: GateData[];
  summary: LevelSummary;
  nextLevelId?: string;
}

export interface EnemyDefinition {
  type: EnemyType;
  name: string;
  damage: number;
  tint: number;
  educationalHint: string;
  hitMessage: string;
  movement: "patrol" | "float" | "chase";
}

export interface SaveData {
  completedLevels: string[];
  unlockedWorlds: string[];
  bestScores: Record<string, number>;
  totalDatasheetPages: number;
  muted: boolean;
}

export interface LevelResult {
  levelId: string;
  levelName: string;
  score: number;
  smoke: number;
  datasheets: number;
  collectedItems: string[];
  summary: LevelSummary;
  nextLevelId?: string;
}
