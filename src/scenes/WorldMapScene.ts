import Phaser from "phaser";
import { LEVEL_LIST, LEVELS } from "../data/levels";
import { loadSave } from "../game/saveSystem";
import { AudioSystem } from "../systems/AudioSystem";
import { addMenuButton } from "../ui/ProgressPanel";

export class WorldMapScene extends Phaser.Scene {
  private readonly audio = new AudioSystem();

  constructor() {
    super("WorldMapScene");
  }

  create(): void {
    this.audio.startMusic("menu");
    const save = loadSave();
    this.add.rectangle(640, 360, 1280, 720, 0x071819);
    this.drawTraces();
    this.add
      .text(640, 78, "PCB Kingdom World Map", {
        fontFamily: "Courier New",
        fontSize: "40px",
        color: "#2af4a6",
      })
      .setOrigin(0.5);
    this.add
      .text(640, 122, "Completed levels unlock the next broken board region.", {
        fontFamily: "Courier New",
        fontSize: "18px",
        color: "#e9fff5",
      })
      .setOrigin(0.5);
    this.add
      .text(640, 154, `Datasheet archive: ${save.totalDatasheetPages} pages`, {
        fontFamily: "Courier New",
        fontSize: "16px",
        color: "#b7c9ff",
      })
      .setOrigin(0.5);

    LEVEL_LIST.forEach((level, index) => {
      const unlocked = save.unlockedWorlds.includes(level.id) || index === 0;
      const x = 260 + (index % 3) * 380;
      const y = 270 + Math.floor(index / 3) * 185;
      const completed = save.completedLevels.includes(level.id);
      const panel = this.add.rectangle(x, y, 320, 130, unlocked ? 0x12332f : 0x1d2228, 0.95);
      panel.setStrokeStyle(3, unlocked ? 0x2af4a6 : 0x65717a);
      this.add.circle(x - 132, y - 45, 14, completed ? 0x2af4a6 : unlocked ? 0xf7d06b : 0x65717a, 0.9);
      this.add
        .text(x - 132, y - 45, completed ? "OK" : unlocked ? "!" : "X", {
          fontFamily: "Courier New",
          fontSize: "11px",
          color: "#071819",
        })
        .setOrigin(0.5);
      this.add
        .text(x, y - 32, level.worldName, {
          fontFamily: "Courier New",
          fontSize: "17px",
          color: unlocked ? "#f7d06b" : "#98a2a8",
          align: "center",
          wordWrap: { width: 270 },
        })
        .setOrigin(0.5);
      this.add
        .text(x, y + 8, completed ? "RESTORED" : unlocked ? "OPEN REPAIR" : "LOCKED", {
          fontFamily: "Courier New",
          fontSize: "15px",
          color: unlocked ? "#e9fff5" : "#98a2a8",
        })
        .setOrigin(0.5);
      this.add
        .text(x, y + 42, `Best score: ${save.bestScores[level.id] ?? 0}`, {
          fontFamily: "Courier New",
          fontSize: "13px",
          color: unlocked ? "#b7c9ff" : "#65717a",
        })
        .setOrigin(0.5);

      if (unlocked) {
        panel.setInteractive({ useHandCursor: true });
        panel.on("pointerover", () => panel.setFillStyle(0x1e5948, 0.95));
        panel.on("pointerout", () => panel.setFillStyle(0x12332f, 0.95));
        panel.on("pointerdown", () => this.scene.start("LevelIntroScene", { levelId: level.id, level: LEVELS[level.id] }));
      }
    });

    addMenuButton(this, 500, 640, "Level Select", () => this.scene.start("LevelSelectScene"));
    addMenuButton(this, 780, 640, "Main Menu", () => this.scene.start("MainMenuScene"));
  }

  private drawTraces(): void {
    for (let x = 160; x < 1120; x += 190) {
      this.add.line(x, 0, 0, 190, 0, 570, 0xc78530, 0.28).setOrigin(0);
      this.add.circle(x, 190, 7, 0xffd166, 0.35);
      this.add.circle(x, 570, 7, 0xffd166, 0.35);
    }
  }
}
