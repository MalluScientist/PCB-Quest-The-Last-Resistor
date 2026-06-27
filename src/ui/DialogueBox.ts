import Phaser from "phaser";

export class DialogueBox {
  private readonly container: Phaser.GameObjects.Container;
  private readonly text: Phaser.GameObjects.Text;
  private readonly background: Phaser.GameObjects.Rectangle;
  private timer?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene) {
    this.background = scene.add
      .rectangle(640, 610, 980, 94, 0x071819, 0.92)
      .setStrokeStyle(3, 0x2af4a6)
      .setScrollFactor(0);
    this.text = scene.add
      .text(190, 574, "", {
        fontFamily: "Courier New",
        fontSize: "19px",
        color: "#e9fff5",
        wordWrap: { width: 900 },
        lineSpacing: 5,
      })
      .setScrollFactor(0);
    this.container = scene.add.container(0, 0, [this.background, this.text]).setDepth(200).setVisible(false);
  }

  show(message: string, durationMs = 3600): void {
    this.text.setText(message);
    this.container.setVisible(true);
    this.timer?.remove(false);
    this.timer = this.container.scene.time.delayedCall(durationMs, () => this.hide());
  }

  hide(): void {
    this.container.setVisible(false);
  }
}
