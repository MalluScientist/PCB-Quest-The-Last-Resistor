import Phaser from "phaser";
import { PLAYER_JUMP_SPEED, PLAYER_MOVE_SPEED } from "../game/constants";
import type { PlayerController } from "../systems/PlayerController";
import { arcadeBody } from "../systems/CollisionSystem";

const COYOTE_MS = 110;
const JUMP_BUFFER_MS = 130;

export class Player extends Phaser.Physics.Arcade.Sprite {
  private lastGroundedAt = 0;
  private jumpBufferedUntil = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "bitbot-idle");
    scene.add.existing(this);
    scene.physics.add.existing(this);

    const body = arcadeBody(this);
    body.setSize(24, 30);
    body.setOffset(4, 6);
    body.setCollideWorldBounds(true);
    this.setDepth(10);
  }

  updatePlayer(time: number, controller: PlayerController): boolean {
    const body = arcadeBody(this);
    let jumped = false;
    const axis = controller.horizontalAxis();
    body.setVelocityX(axis * PLAYER_MOVE_SPEED);

    if (axis !== 0) {
      this.setFlipX(axis < 0);
      this.setTexture("bitbot-run");
    } else {
      this.setTexture("bitbot-idle");
    }

    if (body.blocked.down || body.touching.down) {
      this.lastGroundedAt = time;
    }

    if (controller.jumpPressed()) {
      this.jumpBufferedUntil = time + JUMP_BUFFER_MS;
    }

    const canUseCoyote = time - this.lastGroundedAt <= COYOTE_MS;
    const hasBufferedJump = time <= this.jumpBufferedUntil;
    if (canUseCoyote && hasBufferedJump) {
      body.setVelocityY(-PLAYER_JUMP_SPEED);
      this.jumpBufferedUntil = 0;
      this.lastGroundedAt = 0;
      this.setTexture("bitbot-jump");
      jumped = true;
    }

    if (!controller.jumpHeld() && body.velocity.y < -210) {
      body.setVelocityY(-210);
    }

    if (!body.blocked.down && !body.touching.down) {
      this.setTexture("bitbot-jump");
    }

    return jumped;
  }
}
