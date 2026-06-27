import Phaser from "phaser";
import type { HazardData } from "../game/types";

export class Hazard extends Phaser.Physics.Arcade.Image {
  readonly hazardData: HazardData;

  constructor(scene: Phaser.Scene, data: HazardData) {
    super(scene, data.x, data.y, "hazard");
    this.hazardData = data;
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDisplaySize(data.width, data.height);
    this.refreshBody();
    this.setDepth(4);
    scene.add
      .text(data.x, data.y - 2, data.label, {
        fontFamily: "Courier New",
        fontSize: "12px",
        color: "#fff7d6",
      })
      .setOrigin(0.5);
  }
}
