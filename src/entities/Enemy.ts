import Phaser from "phaser";
import { ENEMIES } from "../data/enemies";
import type { EnemyDefinition, EnemyType } from "../game/types";
import { arcadeBody } from "../systems/CollisionSystem";

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  readonly definition: EnemyDefinition;
  private readonly startX: number;
  private readonly startY: number;
  private readonly patrolDistance: number;
  private direction = 1;

  constructor(scene: Phaser.Scene, x: number, y: number, type: EnemyType, patrolDistance = 180) {
    super(scene, x, y, "enemy-spark");
    this.definition = ENEMIES[type];
    this.startX = x;
    this.startY = y;
    this.patrolDistance = patrolDistance;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setTint(this.definition.tint);
    this.setDepth(8);

    const body = arcadeBody(this);
    body.setSize(28, 24);
    body.setOffset(2, 6);
    body.setCollideWorldBounds(false);
    if (this.definition.movement !== "patrol") {
      body.setAllowGravity(false);
    }
  }

  updateEnemy(time: number, player?: Phaser.GameObjects.Sprite): void {
    const body = arcadeBody(this);
    if (this.definition.movement === "patrol") {
      body.setVelocityX(90 * this.direction);
      if (Math.abs(this.x - this.startX) > this.patrolDistance) {
        this.direction *= -1;
      }
      this.setFlipX(this.direction < 0);
      return;
    }

    if (this.definition.movement === "float") {
      this.x = this.startX + Math.sin(time / 520) * this.patrolDistance * 0.45;
      this.y = this.startY + Math.cos(time / 410) * 34;
      return;
    }

    if (player) {
      const chaseX = Phaser.Math.Clamp(player.x - this.x, -85, 85);
      const chaseY = Phaser.Math.Clamp(player.y - this.y, -55, 55);
      body.setVelocity(chaseX, chaseY);
    }
  }
}
