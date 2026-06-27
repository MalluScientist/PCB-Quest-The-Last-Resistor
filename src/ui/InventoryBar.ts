import Phaser from "phaser";

export class InventoryBar {
  private readonly text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.text = scene.add
      .text(1234, 76, "E: repair gates", {
        fontFamily: "Courier New",
        fontSize: "13px",
        color: "#b7c9ff",
        align: "right",
        wordWrap: { width: 450 },
      })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(110);
  }

  setHint(hint: string): void {
    this.text.setText(hint);
  }
}
