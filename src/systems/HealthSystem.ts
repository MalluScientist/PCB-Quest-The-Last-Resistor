import { PLAYER_MAX_HEALTH } from "../game/constants";

export class HealthSystem {
  private value = PLAYER_MAX_HEALTH;

  current(): number {
    return this.value;
  }

  damage(amount: number): number {
    this.value = Math.max(0, this.value - amount);
    return this.value;
  }

  reset(): void {
    this.value = PLAYER_MAX_HEALTH;
  }
}
