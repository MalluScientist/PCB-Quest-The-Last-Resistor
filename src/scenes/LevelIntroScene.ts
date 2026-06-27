import Phaser from "phaser";
import { LEVELS } from "../data/levels";
import type { LevelData } from "../game/types";
import { getComponent } from "../data/components";
import { AudioSystem } from "../systems/AudioSystem";
import { addMenuButton } from "../ui/ProgressPanel";

export class LevelIntroScene extends Phaser.Scene {
  private readonly audio = new AudioSystem();
  private readonly leftX = 175;
  private readonly leftWidth = 470;
  private readonly rightX = 870;
  private readonly rightWidth = 360;

  constructor() {
    super("LevelIntroScene");
  }

  create(data: { levelId?: string; level?: LevelData }): void {
    this.audio.startMusic(data.levelId === "final_debug" ? "boss" : "menu");
    const level = data.level ?? LEVELS[data.levelId ?? "led_plains"];
    this.add.rectangle(640, 360, 1280, 720, 0x071819);
    this.drawBackdrop();
    this.add.rectangle(640, 360, 1080, 610, 0x0a1f1e, 0.95).setStrokeStyle(3, 0x2af4a6);
    this.add.rectangle(640, 112, 900, 64, 0x12332f, 1).setStrokeStyle(2, 0xffd166);
    this.add
      .text(640, 95, "REPAIR TICKET", {
        fontFamily: "Courier New",
        fontSize: "18px",
        color: "#86ffd0",
      })
      .setOrigin(0.5);
    this.add
      .text(640, 124, level.levelName, {
        fontFamily: "Courier New",
        fontSize: "26px",
        color: "#f7d06b",
        align: "center",
      })
      .setOrigin(0.5);

    this.addBlock(this.leftX, 185, "Region", level.worldName, "#b7c9ff", this.leftWidth);
    this.addBlock(this.leftX, 275, "Client complaint", level.intro, "#e9fff5", this.leftWidth);
    this.addBlock(this.leftX, 410, "Concept", level.concept, "#2af4a6", this.leftWidth);
    this.addBlock(this.leftX, 500, "Mission", level.objective, "#f7d06b", this.leftWidth);

    const required = [...new Set(level.gates.flatMap((gate) => gate.requiredComponents))]
      .map((type) => getComponent(type).name)
      .slice(0, 6);
    this.add
      .text(this.rightX, 185, "Required parts", {
        fontFamily: "Courier New",
        fontSize: "16px",
        color: "#86ffd0",
      })
      .setOrigin(0.5);
    required.forEach((part, index) => {
      const y = 228 + index * 38;
      this.add.rectangle(this.rightX, y, this.rightWidth, 30, 0x12332f, 1).setStrokeStyle(1, 0x2af4a6);
      this.add
        .text(this.rightX, y, part, {
          fontFamily: "Courier New",
          fontSize: "13px",
          color: "#e9fff5",
          align: "center",
          wordWrap: { width: this.rightWidth - 28 },
        })
        .setOrigin(0.5);
    });
    this.add.rectangle(this.rightX, 505, this.rightWidth, 120, 0x101f25, 0.78).setStrokeStyle(1, 0xff9fb9);
    this.addBlock(this.rightX - this.rightWidth / 2 + 20, 462, "Bonus objectives", "Low smoke, collect datasheets, repair cleanly.", "#ff9fb9", this.rightWidth - 40);

    this.add.rectangle(640, 640, 980, 52, 0x071819, 0.82).setStrokeStyle(1, 0x2af4a6);
    addMenuButton(this, 500, 640, "Start Repair", () => this.scene.start(level.sceneKey));
    addMenuButton(this, 780, 640, "World Map", () => this.scene.start("WorldMapScene"));
  }

  private addBlock(x: number, y: number, label: string, body: string, color: string, width = 560): void {
    this.add
      .text(x, y, label.toUpperCase(), {
        fontFamily: "Courier New",
        fontSize: "13px",
        color: "#86ffd0",
      })
      .setOrigin(0, 0);
    this.add
      .text(x, y + 22, body, {
        fontFamily: "Courier New",
        fontSize: "17px",
        color,
        wordWrap: { width },
        lineSpacing: 5,
      })
      .setOrigin(0, 0);
  }

  private drawBackdrop(): void {
    for (let x = 90; x < 1280; x += 150) {
      this.add.line(x, 0, 0, 70, 0, 660, 0x0f6f4a, 0.28).setOrigin(0);
      this.add.circle(x + 50, 150 + (x % 360), 8, 0x2af4a6, 0.25);
    }
  }
}
