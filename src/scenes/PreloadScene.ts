import Phaser from "phaser";

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("PreloadScene");
  }

  preload(): void {
    const bar = this.add.rectangle(640, 360, 520, 24, 0x12332f).setStrokeStyle(2, 0x2af4a6);
    const fill = this.add.rectangle(382, 360, 0, 18, 0x2af4a6).setOrigin(0, 0.5);
    this.load.on("progress", (value: number) => fill.setSize(516 * value, 18));
    this.load.on("complete", () => {
      bar.destroy();
      fill.destroy();
    });
  }

  create(): void {
    this.createTextures();
    this.scene.start("MainMenuScene");
  }

  private createTextures(): void {
    this.makeBitBotTexture("bitbot-idle", 0x4ed6ff, false);
    this.makeBitBotTexture("bitbot-run", 0x68f29a, true);
    this.makeBitBotTexture("bitbot-jump", 0xffd166, false);

    this.makePlatform("platform-pcb", 0x0b6e47, 0x22c77a);
    this.makePlatform("platform-trace", 0xc78530, 0xffd166);
    this.makePlatform("platform-chip", 0x18222a, 0x6bd6ff);
    this.makePlatform("platform-ground", 0x174a3a, 0x9fffd0);
    this.makePlatform("platform-unstable", 0x31506d, 0x7cf7ff);
    this.makePlatform("platform-thin", 0x9c7835, 0xfff36d);

    this.makeCircleTexture("component-solder", 0xdde6ee, 12);
    this.makeResistorTexture();
    this.makeCapacitorTexture();
    this.makeDiodeTexture();
    this.makeTransistorTexture();
    this.makeSimpleTexture("component-regulator", 28, 22, 0x262f3a, 0x68f29a);
    this.makeSimpleTexture("component-ground", 28, 24, 0x0f3b30, 0x2af4a6);
    this.makeSimpleTexture("component-trace", 34, 14, 0xc78530, 0xffd166);
    this.makeCircleTexture("component-via", 0x7cf7ff, 14);
    this.makeSimpleTexture("component-clearance", 28, 28, 0x241a35, 0xc7a4ff);
    this.makeSimpleTexture("component-datasheet", 24, 30, 0xf4f1df, 0x2b3543);

    this.makeSimpleTexture("enemy-spark", 32, 30, 0xffc247, 0xff5d4a);
    this.makeSimpleTexture("hazard", 64, 18, 0xff4f3d, 0xffd166);
    this.makeSimpleTexture("checkpoint", 28, 54, 0x185d54, 0x74ffe1);
    this.makeSimpleTexture("checkpoint-on", 28, 54, 0x2af4a6, 0xf7d06b);

    this.makeGate("gate-led", 0xf7d06b);
    this.makeGate("gate-button", 0x7cf7ff);
    this.makeGate("gate-relay", 0xff8a47);
    this.makeGate("gate-esp32", 0x68f29a);
    this.makeGate("gate-drc", 0xc7a4ff);
    this.makeGate("gate-boss", 0xff5d8f);
    this.makeGate("gate-open", 0x2af4a6);
  }

  private makeBitBotTexture(key: string, bodyColor: number, running: boolean): void {
    const g = this.add.graphics();
    g.fillStyle(0x071819, 1).fillRect(4, 6, 28, 28);
    g.fillStyle(bodyColor, 1).fillRect(6, 8, 24, 24);
    g.fillStyle(0xe9fff5, 1).fillRect(11, 15, 4, 4).fillRect(21, 15, 4, 4);
    g.fillStyle(0xffd166, 1).fillRect(17, 2, 2, 6).fillRect(15, 1, 6, 2);
    g.fillStyle(0xf7d06b, 1).fillRect(30, 19, 5, 5);
    g.fillStyle(0x071819, 1).fillRect(running ? 9 : 11, 32, 5, 5).fillRect(running ? 23 : 21, 32, 5, 5);
    g.generateTexture(key, 38, 40);
    g.destroy();
  }

  private makePlatform(key: string, fill: number, stroke: number): void {
    const g = this.add.graphics();
    g.fillStyle(fill, 1).fillRect(0, 0, 64, 24);
    g.lineStyle(3, stroke, 1).strokeRect(0, 0, 64, 24);
    g.fillStyle(0xf1d27a, key.includes("trace") || key.includes("thin") ? 0.28 : 0.08).fillRect(5, 5, 54, 14);
    g.lineStyle(2, stroke, 0.75).lineBetween(10, 12, 54, 12);
    g.lineStyle(2, 0xffe08a, 0.9).strokeCircle(12, 12, 5).strokeCircle(52, 12, 5);
    g.fillStyle(0x071819, 0.5).fillCircle(12, 12, 2).fillCircle(52, 12, 2);
    if (key.includes("chip")) {
      g.fillStyle(0x0b1118, 1).fillRect(7, 3, 50, 18);
      g.lineStyle(1, stroke, 1).strokeRect(7, 3, 50, 18);
      g.fillStyle(0xd8fff0, 0.8);
      for (let pin = 0; pin < 6; pin += 1) {
        g.fillRect(11 + pin * 8, 0, 3, 5);
        g.fillRect(11 + pin * 8, 19, 3, 5);
      }
    }
    g.generateTexture(key, 64, 24);
    g.destroy();
  }

  private makeSimpleTexture(key: string, width: number, height: number, fill: number, stroke: number): void {
    const g = this.add.graphics();
    g.fillStyle(fill, 1).fillRect(0, 0, width, height);
    g.lineStyle(2, stroke, 1).strokeRect(0, 0, width, height);
    g.generateTexture(key, width, height);
    g.destroy();
  }

  private makeCircleTexture(key: string, fill: number, radius: number): void {
    const g = this.add.graphics();
    g.fillStyle(fill, 1).fillCircle(radius, radius, radius);
    g.lineStyle(2, 0x071819, 1).strokeCircle(radius, radius, radius - 1);
    g.generateTexture(key, radius * 2, radius * 2);
    g.destroy();
  }

  private makeResistorTexture(): void {
    const g = this.add.graphics();
    g.lineStyle(3, 0xe9fff5, 1).lineBetween(0, 12, 8, 12).lineBetween(40, 12, 48, 12);
    g.fillStyle(0xd6a856, 1).fillRect(8, 4, 32, 16);
    g.fillStyle(0x6b3dff, 1).fillRect(15, 4, 4, 16).fillRect(25, 4, 4, 16);
    g.generateTexture("component-resistor", 48, 24);
    g.destroy();
  }

  private makeCapacitorTexture(): void {
    const g = this.add.graphics();
    g.fillStyle(0x7cf7ff, 1).fillRect(8, 2, 8, 26).fillRect(22, 2, 8, 26);
    g.lineStyle(2, 0xe9fff5, 1).lineBetween(0, 28, 38, 28);
    g.generateTexture("component-capacitor", 38, 32);
    g.destroy();
  }

  private makeDiodeTexture(): void {
    const g = this.add.graphics();
    g.fillStyle(0xffd166, 1).fillTriangle(4, 4, 4, 28, 27, 16).fillRect(28, 4, 4, 24);
    g.generateTexture("component-diode", 38, 32);
    g.destroy();
  }

  private makeTransistorTexture(): void {
    const g = this.add.graphics();
    g.fillStyle(0x262f3a, 1).fillRect(7, 4, 28, 22);
    g.lineStyle(2, 0xe9fff5, 1).strokeRect(7, 4, 28, 22).lineBetween(12, 26, 12, 34).lineBetween(21, 26, 21, 34).lineBetween(30, 26, 30, 34);
    g.generateTexture("component-transistor", 42, 36);
    g.destroy();
  }

  private makeGate(key: string, color: number): void {
    const g = this.add.graphics();
    g.fillStyle(0x071819, 1).fillRect(0, 0, 78, 92);
    g.lineStyle(4, color, 1).strokeRect(4, 4, 70, 84);
    g.fillStyle(color, 0.28).fillRect(18, 18, 42, 54);
    g.lineStyle(2, color, 0.8).lineBetween(18, 45, 60, 45).strokeCircle(39, 45, 10);
    g.generateTexture(key, 78, 92);
    g.destroy();
  }
}
