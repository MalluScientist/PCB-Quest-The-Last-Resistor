import Phaser from "phaser";
import { GAME_SUBTITLE, GAME_TITLE } from "../game/constants";
import { DIALOGUE } from "../data/dialogue";
import { loadSave } from "../game/saveSystem";
import { LEVELS } from "../data/levels";
import { addMenuButton } from "../ui/ProgressPanel";
import { AudioSystem } from "../systems/AudioSystem";

export class MainMenuScene extends Phaser.Scene {
  private readonly audio = new AudioSystem();

  constructor() {
    super("MainMenuScene");
  }

  create(): void {
    this.audio.startMusic("menu");
    this.add.rectangle(640, 360, 1280, 720, 0x071819);
    this.drawCircuitBackdrop();
    this.add.rectangle(640, 375, 900, 470, 0x071819, 0.72).setStrokeStyle(3, 0x2af4a6);
    this.add
      .text(640, 108, GAME_TITLE, {
        fontFamily: "Courier New",
        fontSize: "48px",
        color: "#2af4a6",
        align: "center",
      })
      .setOrigin(0.5);
    this.add
      .text(640, 160, GAME_SUBTITLE, {
        fontFamily: "Courier New",
        fontSize: "22px",
        color: "#f7d06b",
      })
      .setOrigin(0.5);
    this.add
      .text(640, 220, DIALOGUE.intro, {
        fontFamily: "Courier New",
        fontSize: "18px",
        color: "#d8fff0",
        wordWrap: { width: 820 },
        align: "center",
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    const bot = this.add.sprite(318, 420, "bitbot-idle").setScale(3);
    this.tweens.add({ targets: bot, y: 405, duration: 900, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    this.add
      .text(318, 502, "BitBot online", {
        fontFamily: "Courier New",
        fontSize: "16px",
        color: "#86ffd0",
      })
      .setOrigin(0.5);

    addMenuButton(this, 690, 325, "Start Game", () => this.startBestLevel());
    addMenuButton(this, 690, 385, "World Map", () => this.scene.start("WorldMapScene"));
    addMenuButton(this, 690, 445, "How To Play", () => this.scene.start("HowToPlayScene"));
    addMenuButton(this, 690, 505, "Credits", () => this.scene.start("CreditsScene"));
    addMenuButton(this, 690, 565, this.audio.isMuted() ? "Unmute Music" : "Mute Music", () => {
      this.audio.toggleMute();
      this.scene.restart();
    });
  }

  private startBestLevel(): void {
    const save = loadSave();
    const levelId = save.unlockedWorlds.at(-1) ?? "led_plains";
    this.scene.start("LevelIntroScene", { levelId, level: LEVELS[levelId] });
  }

  private drawCircuitBackdrop(): void {
    for (let x = 80; x < 1280; x += 130) {
      this.add.line(x, 0, 0, 70, 0, 650, 0x0f6f4a, 0.4).setOrigin(0);
      const led = this.add.circle(x + 30, 170 + (x % 260), 8, 0x2af4a6, 0.35);
      this.tweens.add({
        targets: led,
        alpha: 0.85,
        duration: 550 + (x % 4) * 160,
        yoyo: true,
        repeat: -1,
      });
    }
    this.add.rectangle(640, 650, 940, 20, 0xc78530, 0.8).setStrokeStyle(2, 0xffd166);
    const scan = this.add.rectangle(640, 682, 90, 8, 0x2af4a6, 0.7);
    this.tweens.add({ targets: scan, x: 1090, duration: 2300, repeat: -1, yoyo: true, ease: "Sine.inOut" });
  }
}
