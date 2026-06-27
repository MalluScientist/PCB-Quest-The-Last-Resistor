import type { ComponentType } from "../game/types";

export class ComponentInventory {
  private readonly items = new Map<ComponentType, number>();

  add(type: ComponentType): void {
    this.items.set(type, this.count(type) + 1);
  }

  count(type: ComponentType): number {
    return this.items.get(type) ?? 0;
  }

  has(type: ComponentType): boolean {
    return this.count(type) > 0;
  }

  hasAll(types: ComponentType[]): boolean {
    return types.every((type) => this.has(type));
  }

  missing(types: ComponentType[]): ComponentType[] {
    return types.filter((type) => !this.has(type));
  }

  labels(): string[] {
    return [...this.items.entries()]
      .filter(([, count]) => count > 0)
      .map(([type, count]) => `${type.replaceAll("_", " ")} x${count}`);
  }

  entries(): Array<{ type: ComponentType; count: number }> {
    return [...this.items.entries()]
      .filter(([, count]) => count > 0)
      .map(([type, count]) => ({ type, count }));
  }
}
