import Phaser from "phaser";
import { AudioSystem } from "../systems/AudioSystem";
import { addMenuButton } from "../ui/ProgressPanel";

export class GameOverScene extends Phaser.Scene {
  private readonly audio = new AudioSystem();

  constructor() {
    super("GameOverScene");
  }

  create(data: { levelId?: string; message?: string; reason?: string }): void {
    this.audio.playGateFailure();
    this.add.rectangle(640, 360, 1280, 720, 0x110d15);
    this.drawSmoke();
    this.add.rectangle(640, 350, 900, 500, 0x071819, 0.94).setStrokeStyle(3, 0xff5d8f);
    this.add
      .text(640, 140, "Debug Failed", {
        fontFamily: "Courier New",
        fontSize: "40px",
        color: "#ff9fb9",
      })
      .setOrigin(0.5);
    this.add
      .text(640, 210, data.message ?? "Lab evacuated. Learning achieved.", {
        fontFamily: "Courier New",
        fontSize: "22px",
        color: "#e9fff5",
        wordWrap: { width: 760 },
        align: "center",
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0);
    this.add
      .text(640, 355, `Technical clue: ${data.reason ?? "Check the missing component and try again."}`, {
        fontFamily: "Courier New",
        fontSize: "18px",
        color: "#f7d06b",
        wordWrap: { width: 740 },
        align: "center",
      })
      .setOrigin(0.5, 0);
    this.add
      .text(640, 445, "Practical fix: collect the required component, then press E near the circuit gate.", {
        fontFamily: "Courier New",
        fontSize: "18px",
        color: "#b7c9ff",
        wordWrap: { width: 720 },
        align: "center",
      })
      .setOrigin(0.5, 0);
    addMenuButton(this, 500, 620, "Retry Repair", () => this.scene.start("LevelIntroScene", { levelId: data.levelId ?? "led_plains" }));
    addMenuButton(this, 780, 620, "Main Menu", () => this.scene.start("MainMenuScene"));
  }

  private drawSmoke(): void {
    for (let index = 0; index < 16; index += 1) {
      const puff = this.add.circle(
        Phaser.Math.Between(80, 1200),
        Phaser.Math.Between(80, 680),
        Phaser.Math.Between(24, 68),
        0x8f69b8,
        0.11,
      );
      this.tweens.add({
        targets: puff,
        y: puff.y - Phaser.Math.Between(20, 70),
        alpha: 0.03,
        duration: Phaser.Math.Between(1800, 3200),
        yoyo: true,
        repeat: -1,
      });
    }
  }
}
