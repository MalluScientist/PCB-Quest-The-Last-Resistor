export class ScoreSystem {
  private value = 0;

  add(points: number): number {
    this.value += points;
    return this.value;
  }

  current(): number {
    return this.value;
  }
}
