import Phaser from "phaser";
import { getComponent } from "../data/components";
import type { ComponentItem, ComponentType } from "../game/types";

const TEXTURE_BY_COMPONENT: Partial<Record<ComponentType, string>> = {
  resistor: "component-resistor",
  pullup_resistor: "component-resistor",
  pulldown_resistor: "component-resistor",
  capacitor_100nf: "component-capacitor",
  capacitor_10uf: "component-capacitor",
  flyback_diode: "component-diode",
  diode: "component-diode",
  transistor: "component-transistor",
  mosfet: "component-transistor",
  regulator_3v3: "component-regulator",
  ground: "component-ground",
  wide_trace: "component-trace",
  via: "component-via",
  clearance: "component-clearance",
  ground_plane: "component-ground",
  datasheet_page: "component-datasheet",
  solder_drop: "component-solder",
};

export class Collectible extends Phaser.Physics.Arcade.Sprite {
  readonly item: ComponentItem;

  constructor(scene: Phaser.Scene, x: number, y: number, type: ComponentType) {
    super(scene, x, y, TEXTURE_BY_COMPONENT[type] ?? "component-solder");
    this.item = getComponent(type);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(7);
    this.setImmovable(true);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
  }
}
