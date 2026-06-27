import Phaser from "phaser";

export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  private activated = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "checkpoint");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    this.setDepth(5);
  }

  activate(): void {
    this.activated = true;
    this.setTexture("checkpoint-on");
  }

  isActivated(): boolean {
    return this.activated;
  }
}
