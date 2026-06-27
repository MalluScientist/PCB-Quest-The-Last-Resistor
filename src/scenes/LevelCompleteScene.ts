import Phaser from "phaser";
import type { LevelResult } from "../game/types";
import { LEVELS } from "../data/levels";
import { DIALOGUE } from "../data/dialogue";
import { AudioSystem } from "../systems/AudioSystem";
import { addMenuButton } from "../ui/ProgressPanel";

export class LevelCompleteScene extends Phaser.Scene {
  private readonly audio = new AudioSystem();

  constructor() {
    super("LevelCompleteScene");
  }

  create(result: LevelResult): void {
    this.audio.startMusic("victory");
    this.add.rectangle(640, 360, 1280, 720, 0x071819);
    this.drawCircuitBackdrop();
    this.add.rectangle(640, 352, 1020, 560, 0x071819, 0.94).setStrokeStyle(3, 0x2af4a6);
    this.add
      .text(640, 102, "Circuit Restored", {
        fontFamily: "Courier New",
        fontSize: "34px",
        color: "#f7d06b",
        align: "center",
      })
      .setOrigin(0.5);

    let y = 144;
    if (result.levelId === "final_debug") {
      y = this.addWrappedText(`${DIALOGUE.victory} ${DIALOGUE.ending}`, y, 18, "#e9fff5", 860) + 18;
    }

    y = this.addWrappedText(result.levelName, y, 21, "#ffffff", 860) + 8;
    y = this.addWrappedText(`Debug Rank: ${this.getRank(result)}    Score: ${result.score}    Smoke: ${result.smoke}%`, y, 17, "#f7d06b", 860) + 8;
    y = this.addWrappedText(`Components: ${this.formatInventory(result.collectedItems)}`, y, 15, "#b7c9ff", 860) + 18;

    y = this.addSection("Fixed", result.summary.fixed, y);
    y = this.addSection("Learned", result.summary.concept, y);
    y = this.addSection("Real world", result.summary.realWorldExample, y);
    this.addBonusBadges(result, y);

    if (result.nextLevelId) {
      addMenuButton(this, 500, 642, "Next World", () =>
        this.scene.start("LevelIntroScene", { levelId: result.nextLevelId, level: LEVELS[result.nextLevelId ?? "led_plains"] }),
      );
      addMenuButton(this, 780, 642, "World Map", () => this.scene.start("WorldMapScene"));
    } else {
      addMenuButton(this, 640, 642, "Main Menu", () => this.scene.start("MainMenuScene"));
    }
  }

  private addSection(label: string, body: string, y: number): number {
    const heading = this.add.text(220, y, `${label}:`, {
      fontFamily: "Courier New",
      fontSize: "16px",
      color: "#2af4a6",
    });
    const text = this.add.text(360, y, body, {
      fontFamily: "Courier New",
      fontSize: "16px",
      color: "#e9fff5",
      wordWrap: { width: 700 },
      lineSpacing: 4,
    });
    return Math.max(heading.getBottomCenter().y, text.getBottomCenter().y) + 18;
  }

  private addWrappedText(text: string, y: number, fontSize: number, color: string, width: number): number {
    const line = this.add.text(640, y, text, {
      fontFamily: "Courier New",
      fontSize: `${fontSize}px`,
      color,
      align: "center",
      wordWrap: { width },
      lineSpacing: 4,
    });
    line.setOrigin(0.5, 0);
    return line.getBottomCenter().y;
  }

  private formatInventory(items: string[]): string {
    if (items.length === 0) {
      return "bonus items only";
    }

    const compact = items.map((item) => item.replaceAll("_", " "));
    if (compact.length <= 6) {
      return compact.join(", ");
    }

    return `${compact.slice(0, 6).join(", ")} +${compact.length - 6} more`;
  }

  private getRank(result: LevelResult): string {
    if (result.smoke <= 15 && result.score >= 1400) {
      return "Senior Debugging Intern";
    }
    if (result.smoke <= 40) {
      return "Junior Board Whisperer";
    }
    if (result.smoke <= 70) {
      return "Apprentice Smoke Wrangler";
    }
    return "Still Learning, Technically";
  }

  private addBonusBadges(result: LevelResult, y: number): void {
    const badges = [
      { label: "LOW SMOKE", earned: result.smoke <= 40 },
      { label: "DATA HUNTER", earned: result.datasheets > 0 },
      { label: "CLEAN REPAIR", earned: result.score >= 1200 },
    ];
    badges.forEach((badge, index) => {
      const x = 430 + index * 210;
      this.add.rectangle(x, y + 18, 170, 34, badge.earned ? 0x12332f : 0x232b31, 1).setStrokeStyle(2, badge.earned ? 0x2af4a6 : 0x65717a);
      this.add
        .text(x, y + 18, `${badge.earned ? "PASS" : "MISS"} ${badge.label}`, {
          fontFamily: "Courier New",
          fontSize: "13px",
          color: badge.earned ? "#e9fff5" : "#98a2a8",
        })
        .setOrigin(0.5);
    });
  }

  private drawCircuitBackdrop(): void {
    for (let x = 120; x < 1280; x += 160) {
      this.add.line(x, 0, 0, 70, 0, 650, 0x0f6f4a, 0.24).setOrigin(0);
      this.add.circle(x + 48, 150 + (x % 320), 7, 0x2af4a6, 0.25);
    }
  }
}
