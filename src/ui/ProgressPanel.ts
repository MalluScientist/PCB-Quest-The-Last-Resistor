import Phaser from "phaser";

export function addMenuButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
): Phaser.GameObjects.Text {
  const arrow = scene.add
    .triangle(x - 96, y + 1, 0, 0, 0, 14, 12, 7, 0xffd166, 0.95)
    .setVisible(false);
  const button = scene.add
    .text(x, y, `  ${label}`, {
      fontFamily: "Courier New",
      fontSize: "24px",
      color: "#e9fff5",
      backgroundColor: "#12332f",
      padding: { x: 18, y: 10 },
    })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });

  button.on("pointerover", () => {
    arrow.setVisible(true);
    button.setStyle({ backgroundColor: "#2d6b52", color: "#ffffff" });
    scene.tweens.add({ targets: button, scale: 1.04, duration: 90 });
  });
  button.on("pointerout", () => {
    arrow.setVisible(false);
    button.setStyle({ backgroundColor: "#12332f", color: "#e9fff5" });
    scene.tweens.add({ targets: button, scale: 1, duration: 90 });
  });
  button.on("pointerdown", () => {
    scene.tweens.add({ targets: button, scale: 0.96, duration: 55, yoyo: true });
    onClick();
  });
  return button;
}

export function addPanel(scene: Phaser.Scene, title: string, body: string): void {
  scene.add.rectangle(640, 360, 920, 500, 0x071819, 0.9).setStrokeStyle(3, 0x2af4a6);
  scene.add
    .text(640, 150, title, {
      fontFamily: "Courier New",
      fontSize: "34px",
      color: "#f7d06b",
      align: "center",
    })
    .setOrigin(0.5);
  scene.add
    .text(240, 210, body, {
      fontFamily: "Courier New",
      fontSize: "20px",
      color: "#e9fff5",
      wordWrap: { width: 800 },
      lineSpacing: 8,
    });
}
