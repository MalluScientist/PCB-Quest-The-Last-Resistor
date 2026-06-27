export const GAME_TITLE = "PCB Quest: The Last Resistor";
export const GAME_SUBTITLE = "Run. Jump. Debug. Restore the Circuit.";

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const PLAYER_MOVE_SPEED = 250;
export const PLAYER_JUMP_SPEED = 520;
export const PLAYER_MAX_HEALTH = 3;
export const MAX_MAGIC_SMOKE = 100;

export const LEVEL_ORDER = [
  "led_plains",
  "button_bounce_forest",
  "relay_factory",
  "esp32_jungle",
  "pcb_routing_castle",
  "final_debug",
] as const;
