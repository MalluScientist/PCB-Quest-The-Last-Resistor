import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "./constants";
import { BootScene } from "../scenes/BootScene";
import { PreloadScene } from "../scenes/PreloadScene";
import { MainMenuScene } from "../scenes/MainMenuScene";
import { WorldMapScene } from "../scenes/WorldMapScene";
import { LevelSelectScene } from "../scenes/LevelSelectScene";
import { LevelIntroScene } from "../scenes/LevelIntroScene";
import { LEDPlainsScene } from "../scenes/LEDPlainsScene";
import { ButtonBounceForestScene } from "../scenes/ButtonBounceForestScene";
import { RelayFactoryScene } from "../scenes/RelayFactoryScene";
import { ESP32JungleScene } from "../scenes/ESP32JungleScene";
import { PCBRoutingCastleScene } from "../scenes/PCBRoutingCastleScene";
import { BossFightScene } from "../scenes/BossFightScene";
import { LevelCompleteScene } from "../scenes/LevelCompleteScene";
import { GameOverScene } from "../scenes/GameOverScene";
import { LearningSummaryScene } from "../scenes/LearningSummaryScene";
import { CreditsScene } from "../scenes/CreditsScene";
import { HowToPlayScene } from "../scenes/HowToPlayScene";

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: "app",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#071819",
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 900, x: 0 },
      debug: false,
    },
  },
  scene: [
    BootScene,
    PreloadScene,
    MainMenuScene,
    HowToPlayScene,
    WorldMapScene,
    LevelSelectScene,
    LevelIntroScene,
    LEDPlainsScene,
    ButtonBounceForestScene,
    RelayFactoryScene,
    ESP32JungleScene,
    PCBRoutingCastleScene,
    BossFightScene,
    LevelCompleteScene,
    GameOverScene,
    LearningSummaryScene,
    CreditsScene,
  ],
};
