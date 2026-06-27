import Phaser from "phaser";
import type { GateData } from "../game/types";
import type { ComponentInventory } from "../systems/ComponentInventory";

const TEXTURE_BY_GATE: Record<GateData["gateType"], string> = {
  led: "gate-led",
  button: "gate-button",
  relay: "gate-relay",
  esp32: "gate-esp32",
  drc: "gate-drc",
  boss: "gate-boss",
};

export class CircuitGate extends Phaser.GameObjects.Container {
  readonly gateData: GateData;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private opened = false;

  constructor(scene: Phaser.Scene, data: GateData) {
    const sprite = scene.add.sprite(0, 0, TEXTURE_BY_GATE[data.gateType]);
    const label = scene.add
      .text(0, 58, data.gateName, {
        fontFamily: "Courier New",
        fontSize: "14px",
        color: "#e9fff5",
        align: "center",
        backgroundColor: "#071819aa",
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5);
    super(scene, data.x, data.y, [sprite, label]);
    this.gateData = data;
    this.sprite = sprite;
    scene.add.existing(this);
    this.setDepth(6);
  }

  isNear(player: Phaser.GameObjects.Sprite): boolean {
    return Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y) < 95;
  }

  canOpen(inventory: ComponentInventory): boolean {
    return inventory.hasAll(this.gateData.requiredComponents);
  }

  missingLabel(inventory: ComponentInventory): string {
    return inventory
      .missing(this.gateData.requiredComponents)
      .map((type) => type.replaceAll("_", " "))
      .join(", ");
  }

  open(): void {
    this.opened = true;
    this.sprite.setTexture("gate-open");
    this.setAlpha(0.82);
  }

  isOpen(): boolean {
    return this.opened;
  }
}
