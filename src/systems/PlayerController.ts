import Phaser from "phaser";

export class PlayerController {
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private readonly keys: Record<"A" | "D" | "W" | "E" | "P" | "R" | "M" | "SPACE" | "ESC", Phaser.Input.Keyboard.Key>;

  constructor(scene: Phaser.Scene) {
    if (!scene.input.keyboard) {
      throw new Error("Keyboard input is required for PCB Quest.");
    }

    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keys = scene.input.keyboard.addKeys("A,D,W,E,P,R,M,SPACE,ESC") as Record<
      "A" | "D" | "W" | "E" | "P" | "R" | "M" | "SPACE" | "ESC",
      Phaser.Input.Keyboard.Key
    >;
  }

  horizontalAxis(): number {
    if (this.cursors.left.isDown || this.keys.A.isDown) {
      return -1;
    }
    if (this.cursors.right.isDown || this.keys.D.isDown) {
      return 1;
    }
    return 0;
  }

  jumpPressed(): boolean {
    return (
      Phaser.Input.Keyboard.JustDown(this.keys.SPACE) ||
      Phaser.Input.Keyboard.JustDown(this.keys.W) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up)
    );
  }

  jumpHeld(): boolean {
    return this.keys.SPACE.isDown || this.keys.W.isDown || this.cursors.up.isDown;
  }

  interactPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.E);
  }

  restartPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.R);
  }

  pausePressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.P);
  }

  mutePressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.M);
  }

  menuPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.ESC);
  }
}
