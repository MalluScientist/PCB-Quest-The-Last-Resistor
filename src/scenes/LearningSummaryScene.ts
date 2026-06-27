import Phaser from "phaser";
import { LESSONS } from "../data/lessons";
import { addMenuButton, addPanel } from "../ui/ProgressPanel";

export class LearningSummaryScene extends Phaser.Scene {
  constructor() {
    super("LearningSummaryScene");
  }

  create(): void {
    addPanel(
      this,
      "Learning Library",
      LESSONS.map((lesson) => `${lesson.title}: ${lesson.shortText}`).join("\n\n"),
    );
    addMenuButton(this, 640, 640, "Back", () => this.scene.start("MainMenuScene"));
  }
}
