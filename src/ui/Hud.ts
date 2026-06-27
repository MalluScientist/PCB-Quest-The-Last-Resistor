import Phaser from "phaser";
import type { ComponentInventory } from "../systems/ComponentInventory";
import type { ComponentType } from "../game/types";

interface HudState {
  health: number;
  score: number;
  smoke: number;
  objective: string;
  inventory: ComponentInventory;
  datasheets: number;
}

const ICON_LABELS: Partial<Record<ComponentType, string>> = {
  resistor: "R",
  pullup_resistor: "PU",
  pulldown_resistor: "PD",
  capacitor_100nf: "C",
  capacitor_10uf: "C+",
  flyback_diode: "D",
  transistor: "Q",
  mosfet: "M",
  ground: "G",
  regulator_3v3: "3V3",
  wide_trace: "W",
  via: "VIA",
  clearance: "CLR",
  ground_plane: "GND",
};

export class Hud {
  private readonly batteryCells: Phaser.GameObjects.Rectangle[] = [];
  private readonly smokeFill: Phaser.GameObjects.Rectangle;
  private readonly smokeText: Phaser.GameObjects.Text;
  private readonly scoreText: Phaser.GameObjects.Text;
  private readonly datasheetText: Phaser.GameObjects.Text;
  private readonly objectiveText: Phaser.GameObjects.Text;
  private readonly slotLabels: Phaser.GameObjects.Text[] = [];

  constructor(scene: Phaser.Scene, objective: string) {
    const background = scene.add.rectangle(640, 58, 1240, 104, 0x071819, 0.9).setStrokeStyle(2, 0x2af4a6);
    background.setScrollFactor(0).setDepth(100);

    scene.add
      .text(34, 16, "BATTERY", {
        fontFamily: "Courier New",
        fontSize: "12px",
        color: "#86ffd0",
      })
      .setScrollFactor(0)
      .setDepth(101);

    for (let index = 0; index < 3; index += 1) {
      const cell = scene.add
        .rectangle(48 + index * 31, 44, 24, 28, 0x2af4a6, 1)
        .setStrokeStyle(2, 0xe9fff5)
        .setScrollFactor(0)
        .setDepth(101);
      this.batteryCells.push(cell);
    }

    this.scoreText = this.addChip(scene, 250, 30, 166, "SCORE 0", "#f7d06b");
    this.datasheetText = this.addChip(scene, 465, 30, 166, "DATA 0", "#b7c9ff");

    scene.add
      .text(635, 16, "SMOKE", {
        fontFamily: "Courier New",
        fontSize: "12px",
        color: "#ff9fb9",
      })
      .setScrollFactor(0)
      .setDepth(101);
    scene.add.rectangle(719, 45, 154, 22, 0x241a35, 1).setStrokeStyle(2, 0xff73a8).setScrollFactor(0).setDepth(101);
    this.smokeFill = scene.add.rectangle(644, 45, 0, 16, 0xff5d8f, 1).setOrigin(0, 0.5).setScrollFactor(0).setDepth(102);
    this.smokeText = scene.add
      .text(805, 36, "0%", {
        fontFamily: "Courier New",
        fontSize: "16px",
        color: "#ffd9e4",
      })
      .setScrollFactor(0)
      .setDepth(102);

    scene.add
      .text(870, 14, "PARTS", {
        fontFamily: "Courier New",
        fontSize: "12px",
        color: "#86ffd0",
      })
      .setScrollFactor(0)
      .setDepth(101);
    for (let index = 0; index < 5; index += 1) {
      scene.add
        .rectangle(888 + index * 54, 45, 44, 34, 0x12332f, 1)
        .setStrokeStyle(2, 0x2af4a6)
        .setScrollFactor(0)
        .setDepth(101);
      const label = scene.add
        .text(888 + index * 54, 45, "-", {
          fontFamily: "Courier New",
          fontSize: "13px",
          color: "#e9fff5",
          align: "center",
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(102);
      this.slotLabels.push(label);
    }

    this.objectiveText = scene.add
      .text(34, 76, `MISSION: ${objective}`, {
        fontFamily: "Courier New",
        fontSize: "13px",
        color: "#f7d06b",
        wordWrap: { width: 700 },
        align: "left",
      })
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(101);
  }

  update(state: HudState): void {
    this.batteryCells.forEach((cell, index) => {
      cell.setFillStyle(index < state.health ? 0x2af4a6 : 0x243039, 1);
    });
    this.scoreText.setText(`SCORE ${state.score}`);
    this.datasheetText.setText(`DATA ${state.datasheets}`);
    this.smokeFill.width = Phaser.Math.Clamp(state.smoke, 0, 100) * 1.5;
    this.smokeFill.setFillStyle(state.smoke > 70 ? 0xff3d3d : 0xff5d8f);
    this.smokeText.setText(`${state.smoke}%`);
    const entries = state.inventory.entries().slice(0, 5);
    this.slotLabels.forEach((label, index) => {
      const entry = entries[index];
      label.setText(entry ? `${ICON_LABELS[entry.type] ?? "?"}x${entry.count}` : "-");
      label.setColor(entry ? "#e9fff5" : "#4b665f");
    });
    this.objectiveText.setText(`MISSION: ${state.objective}`);
  }

  private addChip(scene: Phaser.Scene, x: number, y: number, width: number, label: string, color: string): Phaser.GameObjects.Text {
    scene.add.rectangle(x, 44, width, 34, 0x12332f, 1).setStrokeStyle(2, 0x2af4a6).setScrollFactor(0).setDepth(101);
    return scene.add
      .text(x, y, label, {
        fontFamily: "Courier New",
        fontSize: "16px",
        color,
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(102);
  }
}
