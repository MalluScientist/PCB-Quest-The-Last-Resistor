import Phaser from "phaser";
import { addMenuButton, addPanel } from "../ui/ProgressPanel";

export class CreditsScene extends Phaser.Scene {
  constructor() {
    super("CreditsScene");
  }

  create(): void {
    addPanel(
      this,
      "Credits",
      [
        "PCB Quest: The Last Resistor",
        "",
        "Built with Phaser 3, TypeScript, and Vite.",
        "",
        "Educational focus: electronics basics, circuit debugging, and PCB design habits.",
        "",
        "All current assets are original procedural placeholder graphics generated in code. No copyrighted sprites, music, or remote assets are used.",
      ].join("\n"),
    );
    addMenuButton(this, 640, 610, "Back", () => this.scene.start("MainMenuScene"));
  }
}
