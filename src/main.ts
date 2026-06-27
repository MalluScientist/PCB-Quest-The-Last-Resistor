import Phaser from "phaser";
import "./styles.css";
import { gameConfig } from "./game/config";

declare global {
  interface Window {
    __PCB_QUEST_GAME__?: Phaser.Game;
  }
}

const game = new Phaser.Game(gameConfig);

if (import.meta.env.DEV) {
  window.__PCB_QUEST_GAME__ = game;
}
