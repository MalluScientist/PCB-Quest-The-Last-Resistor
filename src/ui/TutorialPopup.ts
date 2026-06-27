import Phaser from "phaser";

export class TutorialPopup {
  private readonly text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.text = scene.add
      .text(640, 108, "", {
        fontFamily: "Courier New",
        fontSize: "16px",
        color: "#061315",
        backgroundColor: "#2af4a6",
        padding: { x: 14, y: 8 },
        align: "center",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(180)
      .setVisible(false);
  }

  show(message: string): void {
    this.text.setText(message);
    this.text.setVisible(true);
    this.text.scene.time.delayedCall(2600, () => this.text.setVisible(false));
  }
}
