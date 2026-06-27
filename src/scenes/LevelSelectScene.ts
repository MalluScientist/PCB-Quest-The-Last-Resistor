import Phaser from "phaser";
import { LEVEL_LIST } from "../data/levels";
import { loadSave } from "../game/saveSystem";
import { addMenuButton } from "../ui/ProgressPanel";

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super("LevelSelectScene");
  }

  create(): void {
    const save = loadSave();
    this.add.rectangle(640, 360, 1280, 720, 0x071819);
    this.add
      .text(640, 72, "Level Select", {
        fontFamily: "Courier New",
        fontSize: "42px",
        color: "#2af4a6",
      })
      .setOrigin(0.5);

    LEVEL_LIST.forEach((level, index) => {
      const unlocked = save.unlockedWorlds.includes(level.id) || index === 0;
      const y = 145 + index * 76;
      const label = `${unlocked ? ">" : "X"} ${level.levelName}`;
      const button = addMenuButton(this, 640, y, label, () => {
        if (unlocked) {
          this.scene.start("LevelIntroScene", { levelId: level.id });
        }
      });
      if (!unlocked) {
        button.setAlpha(0.45);
      }
    });

    addMenuButton(this, 640, 640, "Back", () => this.scene.start("WorldMapScene"));
  }
}
