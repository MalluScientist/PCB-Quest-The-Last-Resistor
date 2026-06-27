import Phaser from "phaser";
import { addMenuButton, addPanel } from "../ui/ProgressPanel";

export class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super("HowToPlayScene");
  }

  create(): void {
    addPanel(
      this,
      "How To Play",
      [
        "A / Left Arrow: move left",
        "D / Right Arrow: move right",
        "W / Up / Space: jump",
        "E: interact with circuit gates",
        "R: restart level",
        "M: mute or unmute",
        "Esc: return to world map",
        "",
        "Collect components, avoid electrical hazards, and use the right parts at gates. Wrong repairs increase the Magic Smoke Meter. At 100%, the lab strongly suggests a break.",
      ].join("\n"),
    );
    addMenuButton(this, 640, 610, "Back", () => this.scene.start("MainMenuScene"));
  }
}
