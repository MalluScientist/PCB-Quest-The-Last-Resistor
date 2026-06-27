import Phaser from "phaser";
import { MAX_MAGIC_SMOKE, PLAYER_MAX_HEALTH } from "../game/constants";
import type { LevelData, LevelResult, PlatformKind } from "../game/types";
import { LEVELS } from "../data/levels";
import { completeLevel } from "../game/saveSystem";
import { Player } from "../entities/Player";
import { Collectible } from "../entities/Collectible";
import { Enemy } from "../entities/Enemy";
import { Checkpoint } from "../entities/Checkpoint";
import { CircuitGate } from "../entities/CircuitGate";
import { Hazard } from "../entities/Hazard";
import { PlayerController } from "../systems/PlayerController";
import { ComponentInventory } from "../systems/ComponentInventory";
import { AudioSystem } from "../systems/AudioSystem";
import { Hud } from "../ui/Hud";
import { DialogueBox } from "../ui/DialogueBox";
import { TutorialPopup } from "../ui/TutorialPopup";
import { InventoryBar } from "../ui/InventoryBar";

interface PlatformSprite {
  sprite: Phaser.Physics.Arcade.Image;
  kind: PlatformKind;
}

interface BoardTheme {
  mask: number;
  grid: number;
  copper: number;
  copperHighlight: number;
  accent: number;
  plane: number;
  silk: string;
  silkColor: number;
  title: string;
}

export abstract class BaseLevelScene extends Phaser.Scene {
  protected readonly levelId: string;
  protected level!: LevelData;
  protected player!: Player;
  protected controller!: PlayerController;
  protected inventory = new ComponentInventory();
  protected audio = new AudioSystem();
  protected health = PLAYER_MAX_HEALTH;
  protected score = 0;
  protected smoke = 0;
  protected datasheets = 0;
  protected checkpoint = { x: 100, y: 600 };
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private readonly platformSprites: PlatformSprite[] = [];
  private enemies!: Phaser.GameObjects.Group;
  private gates: CircuitGate[] = [];
  private hud!: Hud;
  private dialogue!: DialogueBox;
  private tutorial!: TutorialPopup;
  private inventoryBar!: InventoryBar;
  private damageCooldownUntil = 0;
  private nextRunParticleAt = 0;

  protected constructor(sceneKey: string, levelId: string) {
    super(sceneKey);
    this.levelId = levelId;
  }

  create(): void {
    this.level = LEVELS[this.levelId];
    this.inventory = new ComponentInventory();
    this.health = PLAYER_MAX_HEALTH;
    this.score = 0;
    this.smoke = 0;
    this.datasheets = 0;
    this.checkpoint = { ...this.level.playerStart };
    this.gates = [];
    this.platformSprites.length = 0;

    this.physics.world.setBounds(0, 0, this.level.width, 720);
    this.cameras.main.setBounds(0, 0, this.level.width, 720);
    this.drawBackground();
    this.audio.startMusic(this.level.id === "final_debug" ? "boss" : "level");
    this.controller = new PlayerController(this);
    this.platforms = this.physics.add.staticGroup();
    this.createPlatforms();
    this.player = new Player(this, this.level.playerStart.x, this.level.playerStart.y);
    this.cameras.main.startFollow(this.player, true, 0.11, 0.11);

    this.physics.add.collider(this.player, this.platforms);
    this.createCollectibles();
    this.createEnemies();
    this.createHazards();
    this.createCheckpoints();
    this.createGates();

    this.hud = new Hud(this, this.level.objective);
    this.dialogue = new DialogueBox(this);
    this.tutorial = new TutorialPopup(this);
    this.inventoryBar = new InventoryBar(this);
    this.dialogue.show(`${this.level.levelName}\n${this.level.objective}`, 4200);
    this.updateHud();
  }

  update(time: number): void {
    const jumped = this.player.updatePlayer(time, this.controller);
    if (jumped) {
      this.audio.playJump();
      this.spawnSparkBurst(this.player.x, this.player.y + 18, 0x86ffd0, 4);
    }
    this.spawnRunParticles(time);
    this.enemies.getChildren().forEach((child) => {
      if (child instanceof Enemy) {
        child.updateEnemy(time, this.player);
      }
    });
    this.updateSpecialPlatforms(time);

    if (this.controller.interactPressed()) {
      this.tryGateInteraction();
    }
    if (this.controller.restartPressed()) {
      this.scene.restart();
    }
    if (this.controller.menuPressed()) {
      this.scene.start("WorldMapScene");
    }
    if (this.controller.mutePressed()) {
      const muted = this.audio.toggleMute();
      this.tutorial.show(muted ? "Audio muted" : "Audio unmuted");
    }

    const gate = this.gates.find((candidate) => !candidate.isOpen() && candidate.isNear(this.player));
    this.inventoryBar.setHint(gate ? `E: repair ${gate.gateData.gateName}` : "E: repair gates  |  R: restart  |  Esc: map");
  }

  private drawBackground(): void {
    const theme = this.getBoardTheme();
    this.add.rectangle(this.level.width / 2, 360, this.level.width, 720, theme.mask);
    this.drawSolderMaskGrid();
    this.drawCopperNetwork();
    this.drawBoardFurniture();
    this.add
      .text(28, 128, this.level.worldName, {
        fontFamily: "Courier New",
        fontSize: "22px",
        color: "#86ffd0",
      })
      .setScrollFactor(0)
      .setDepth(90);
  }

  private textureForPlatform(kind: PlatformKind): string {
    return `platform-${kind}`;
  }

  private createPlatforms(): void {
    this.level.platforms.forEach((platform) => {
      const image = this.physics.add.staticImage(platform.x, platform.y, this.textureForPlatform(platform.kind));
      image.setDisplaySize(platform.width, platform.height).refreshBody();
      image.setDepth(4);
      this.decoratePlatform(platform.x, platform.y, platform.width, platform.height, platform.kind);
      this.platforms.add(image);
      this.platformSprites.push({ sprite: image, kind: platform.kind });
    });
  }

  private createCollectibles(): void {
    const group = this.physics.add.group({ allowGravity: false });
    this.level.collectibles.forEach((data, index) => {
      this.drawPickupFootprint(data.x, data.y, index);
      const collectible = new Collectible(this, data.x, data.y, data.type);
      this.tweens.add({
        targets: collectible,
        y: data.y - 8,
        duration: 900 + (index % 3) * 120,
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
      });
      group.add(collectible);
    });
    this.physics.add.overlap(this.player, group, (_player, item) => {
      if (item instanceof Collectible) {
        this.collect(item);
      }
    });
  }

  private collect(item: Collectible): void {
    this.animateCollectedItem(item);
    item.disableBody(true, true);
    this.score += item.item.scoreValue;
    if (item.item.isInventoryItem) {
      this.inventory.add(item.item.type);
    }
    if (item.item.type === "datasheet_page") {
      this.datasheets += 1;
    }
    this.audio.playCollect();
    this.showScorePopup(item.x, item.y - 24, item.item.scoreValue);
    this.spawnSparkBurst(item.x, item.y, item.item.isInventoryItem ? 0x2af4a6 : 0xffd166, 8);
    this.tutorial.show(item.item.lessonText);
    this.updateHud();
  }

  private createEnemies(): void {
    this.enemies = this.add.group();
    this.level.enemies.forEach((data) => this.enemies.add(new Enemy(this, data.x, data.y, data.type, data.patrolDistance)));
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.overlap(this.player, this.enemies, (_player, enemy) => {
      if (enemy instanceof Enemy) {
        this.takeDamage(enemy.definition.damage, 10, enemy.definition.hitMessage);
      }
    });
  }

  private createHazards(): void {
    this.level.hazards.forEach((data) => {
      const hazard = new Hazard(this, data);
      this.physics.add.overlap(this.player, hazard, () => this.takeDamage(data.damage, data.smoke, data.message));
    });
  }

  private createCheckpoints(): void {
    const group = this.physics.add.group({ allowGravity: false });
    this.level.checkpoints.forEach((data) => group.add(new Checkpoint(this, data.x, data.y)));
    this.physics.add.overlap(this.player, group, (_player, checkpoint) => {
      if (checkpoint instanceof Checkpoint && !checkpoint.isActivated()) {
        checkpoint.activate();
        this.checkpoint = { x: checkpoint.x, y: checkpoint.y - 20 };
        this.audio.playTone(880, 90);
        this.tutorial.show("Checkpoint solder pad activated.");
      }
    });
  }

  private createGates(): void {
    this.level.gates.forEach((data) => this.gates.push(new CircuitGate(this, data)));
  }

  private tryGateInteraction(): void {
    const gate = this.gates.find((candidate) => !candidate.isOpen() && candidate.isNear(this.player));
    if (!gate) {
      this.tutorial.show("No circuit gate nearby.");
      return;
    }

    if (!gate.canOpen(this.inventory)) {
      this.smoke = Math.min(MAX_MAGIC_SMOKE, this.smoke + 22);
      const missing = gate.missingLabel(this.inventory);
      this.audio.playGateFailure();
      this.cameras.main.shake(180, 0.006);
      this.tweens.add({ targets: gate, x: gate.x + 8, duration: 45, yoyo: true, repeat: 3 });
      this.spawnSparkBurst(gate.x, gate.y, 0xff5d8f, 12);
      this.dialogue.show(`${gate.gateData.missingMessage}\nMissing: ${missing}\nFix: collect the right component and try again.`);
      this.updateHud();
      if (this.smoke >= MAX_MAGIC_SMOKE) {
        this.failLevel("Magic Smoke reached 100%. The lab has opened a window.");
      }
      return;
    }

    this.animateRepair(gate);
    gate.open();
    this.score += 500;
    this.audio.playGateSuccess();
    this.showScorePopup(gate.x, gate.y - 70, 500);
    this.spawnSparkBurst(gate.x, gate.y, 0x2af4a6, 18);
    this.dialogue.show(`${gate.gateData.successMessage}\n${gate.gateData.lessonText}`, 3800);
    this.updateHud();
    if (gate.gateData.completeOnSuccess) {
      this.time.delayedCall(900, () => this.completeLevel());
    }
  }

  private takeDamage(amount: number, smoke: number, message: string): void {
    if (this.time.now < this.damageCooldownUntil) {
      return;
    }
    this.damageCooldownUntil = this.time.now + 1100;
    this.health = Math.max(0, this.health - amount);
    this.smoke = Math.min(MAX_MAGIC_SMOKE, this.smoke + smoke);
    this.audio.playDamage();
    this.cameras.main.shake(160, 0.006);
    this.spawnSparkBurst(this.player.x, this.player.y, 0xff5d8f, 10);
    this.dialogue.show(message, 2600);
    this.player.setTint(0xff6b6b);
    this.time.delayedCall(220, () => this.player.clearTint());

    if (this.health <= 0) {
      if (this.smoke >= MAX_MAGIC_SMOKE) {
        this.failLevel("Lab evacuated. Learning achieved.");
        return;
      }
      this.health = PLAYER_MAX_HEALTH;
      this.player.setPosition(this.checkpoint.x, this.checkpoint.y);
      this.dialogue.show("Battery rebooted at the last solder pad.");
    }

    if (this.smoke >= MAX_MAGIC_SMOKE) {
      this.failLevel("Lab evacuated. Learning achieved.");
      return;
    }
    this.updateHud();
  }

  private updateSpecialPlatforms(time: number): void {
    const hasStabilizer = this.inventory.has("pullup_resistor") || this.inventory.has("capacitor_100nf");
    this.platformSprites.forEach(({ sprite, kind }) => {
      const body = sprite.body as Phaser.Physics.Arcade.StaticBody;
      if (kind === "unstable") {
        const active = hasStabilizer || Math.sin(time / 260 + sprite.x * 0.01) > -0.35;
        sprite.setAlpha(active ? 1 : 0.28);
        body.checkCollision.none = !active;
      }
      if (kind === "thin") {
        const reinforced = this.inventory.has("wide_trace");
        sprite.setAlpha(reinforced ? 1 : 0.62);
      }
    });
  }

  private completeLevel(): void {
    completeLevel(this.level.id, this.score, this.datasheets);
    const result: LevelResult = {
      levelId: this.level.id,
      levelName: this.level.levelName,
      score: this.score,
      smoke: this.smoke,
      datasheets: this.datasheets,
      collectedItems: this.inventory.labels(),
      summary: this.level.summary,
      nextLevelId: this.level.nextLevelId,
    };
    this.scene.start("LevelCompleteScene", result);
  }

  private failLevel(message: string): void {
    this.scene.start("GameOverScene", {
      levelId: this.level.id,
      message,
      reason: this.level.concept,
    });
  }

  private updateHud(): void {
    this.hud.update({
      health: this.health,
      score: this.score,
      smoke: this.smoke,
      objective: this.level.objective,
      inventory: this.inventory,
      datasheets: this.datasheets,
    });
    this.audio.setDangerMode(this.smoke >= 70 && this.level.id !== "final_debug");
  }

  private spawnRunParticles(time: number): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (!body.blocked.down || Math.abs(body.velocity.x) < 40 || time < this.nextRunParticleAt) {
      return;
    }
    this.nextRunParticleAt = time + 90;
    const dot = this.add.circle(this.player.x - Math.sign(body.velocity.x) * 14, this.player.y + 18, 4, 0xffd166, 0.75);
    dot.setDepth(3);
    this.tweens.add({
      targets: dot,
      x: dot.x - Math.sign(body.velocity.x) * 18,
      y: dot.y + 8,
      alpha: 0,
      scale: 0.35,
      duration: 320,
      onComplete: () => dot.destroy(),
    });
  }

  private spawnSparkBurst(x: number, y: number, color: number, count: number): void {
    for (let index = 0; index < count; index += 1) {
      const spark = this.add.rectangle(x, y, 5, 5, color, 0.95).setDepth(120);
      this.tweens.add({
        targets: spark,
        x: x + Phaser.Math.Between(-42, 42),
        y: y + Phaser.Math.Between(-38, 28),
        alpha: 0,
        angle: Phaser.Math.Between(90, 270),
        duration: Phaser.Math.Between(260, 520),
        ease: "Quad.out",
        onComplete: () => spark.destroy(),
      });
    }
  }

  private showScorePopup(x: number, y: number, points: number): void {
    const text = this.add
      .text(x, y, `+${points}`, {
        fontFamily: "Courier New",
        fontSize: "18px",
        color: "#f7d06b",
        stroke: "#071819",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(130);
    this.tweens.add({
      targets: text,
      y: y - 42,
      alpha: 0,
      duration: 850,
      ease: "Sine.out",
      onComplete: () => text.destroy(),
    });
  }

  private animateRepair(gate: CircuitGate): void {
    this.player.setTexture("bitbot-run");
    this.tweens.add({ targets: this.player, scaleX: 1.12, scaleY: 0.9, duration: 80, yoyo: true, repeat: 2 });
    this.tweens.add({ targets: gate, scaleX: 1.08, scaleY: 1.08, duration: 120, yoyo: true, repeat: 2 });
  }

  private getBoardTheme(): BoardTheme {
    const themes: Record<string, BoardTheme> = {
      led_plains: {
        mask: 0x06211d,
        grid: 0x0f6f4a,
        copper: 0xb77a2b,
        copperHighlight: 0xffd166,
        accent: 0x2af4a6,
        plane: 0x0b6e47,
        silk: "#d8fff0",
        silkColor: 0xd8fff0,
        title: "LED",
      },
      button_bounce_forest: {
        mask: 0x071b28,
        grid: 0x2c6a86,
        copper: 0xb98634,
        copperHighlight: 0x7cf7ff,
        accent: 0x7cf7ff,
        plane: 0x124f65,
        silk: "#dff8ff",
        silkColor: 0xdff8ff,
        title: "BTN",
      },
      relay_factory: {
        mask: 0x201811,
        grid: 0x72532f,
        copper: 0xd1842f,
        copperHighlight: 0xff9d47,
        accent: 0xffd166,
        plane: 0x5b3b20,
        silk: "#ffe6bf",
        silkColor: 0xffe6bf,
        title: "RLY",
      },
      esp32_jungle: {
        mask: 0x061f24,
        grid: 0x1e6d73,
        copper: 0xc08a31,
        copperHighlight: 0x68f29a,
        accent: 0x68f29a,
        plane: 0x0b665f,
        silk: "#d8fff0",
        silkColor: 0xd8fff0,
        title: "ESP32",
      },
      pcb_routing_castle: {
        mask: 0x161a26,
        grid: 0x4c567c,
        copper: 0xc48a34,
        copperHighlight: 0xc7a4ff,
        accent: 0xc7a4ff,
        plane: 0x2c3152,
        silk: "#eee7ff",
        silkColor: 0xeee7ff,
        title: "DRC",
      },
      final_debug: {
        mask: 0x190f1d,
        grid: 0x5c355f,
        copper: 0xb77a2b,
        copperHighlight: 0xff5d8f,
        accent: 0xff5d8f,
        plane: 0x452642,
        silk: "#ffe1ef",
        silkColor: 0xffe1ef,
        title: "BOSS",
      },
    };
    return themes[this.level.id] ?? themes.led_plains;
  }

  private drawPickupFootprint(x: number, y: number, index: number): void {
    const theme = this.getBoardTheme();
    const ref = `C${index + 1}`;
    this.add.rectangle(x, y + 20, 72, 30, 0xffffff, 0).setStrokeStyle(1, theme.silkColor, 0.26).setDepth(5);
    this.drawPad(x - 28, y + 20, 18, 9, theme.copperHighlight, 0.48, 5);
    this.drawPad(x + 28, y + 20, 18, 9, theme.copperHighlight, 0.48, 5);
    this.drawTracePath(
      [
        { x: x - 18, y: y + 20 },
        { x: x + 18, y: y + 20 },
      ],
      theme.copper,
      theme.copperHighlight,
      0.32,
      5,
    );
    const label = this.add
      .text(x, y + 44, ref, {
        fontFamily: "Courier New",
        fontSize: "11px",
        color: theme.silk,
      })
      .setOrigin(0.5)
      .setAlpha(0.46)
      .setDepth(5);
    this.tweens.add({
      targets: label,
      alpha: 0.72,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });
  }

  private animateCollectedItem(item: Collectible): void {
    const clone = this.add.sprite(item.x, item.y, item.texture.key).setDepth(140).setScale(item.scaleX, item.scaleY);
    this.tweens.add({
      targets: clone,
      x: this.cameras.main.scrollX + 980,
      y: 44,
      scale: 0.35,
      alpha: 0,
      duration: 520,
      ease: "Cubic.in",
      onComplete: () => clone.destroy(),
    });
  }

  private drawSolderMaskGrid(): void {
    const theme = this.getBoardTheme();
    for (let x = 0; x < this.level.width; x += 260) {
      this.add.line(x, 0, 0, 150, 0, 690, theme.grid, 0.055).setOrigin(0).setDepth(0);
    }
    for (let y = 210; y < 670; y += 180) {
      this.add.line(0, y, 0, 0, this.level.width, 0, theme.grid, 0.035).setOrigin(0).setDepth(0);
    }
    for (let x = 220; x < this.level.width; x += 460) {
      this.drawVia(x, 245 + ((x / 13) % 230), 5, theme.copperHighlight, 0.22, 0);
    }
  }

  private drawCopperNetwork(): void {
    const theme = this.getBoardTheme();
    const routePlatforms = this.level.platforms.filter((platform) => platform.kind !== "pcb");
    this.drawBoardPadFields(theme);
    routePlatforms.slice(0, -1).forEach((from, index) => {
      const to = routePlatforms[index + 1];
      const laneY = Phaser.Math.Clamp(Math.min(from.y, to.y) - 70 - (index % 2) * 30, 185, 610);
      const busCount = index % 3 === 0 ? 3 : 2;
      this.drawTraceBus(
        [
          { x: from.x, y: from.y },
          { x: from.x + 34, y: laneY + 20 },
          { x: to.x - 34, y: laneY },
          { x: to.x, y: to.y },
        ],
        theme.copper,
        theme.copperHighlight,
        0.52,
        1,
        busCount,
      );
    });

    this.level.gates.forEach((gate, index) => {
      const source = routePlatforms[Math.max(0, routePlatforms.length - 1 - index)] ?? this.level.platforms[0];
      const laneY = Phaser.Math.Clamp(gate.y - 110 - index * 28, 210, 610);
      this.drawTraceBus(
        [
          { x: source.x, y: source.y },
          { x: source.x + 48, y: laneY },
          { x: gate.x - 54, y: laneY + 24 },
          { x: gate.x, y: gate.y - 55 },
        ],
        theme.copper,
        theme.copperHighlight,
        0.5,
        1,
        2,
      );
    });

    routePlatforms.forEach((platform, index) => {
      if (index % 2 === 0) {
        this.drawFootprint(platform.x - platform.width * 0.33, platform.y - 54, `J${index + 1}`, 0);
      } else {
        this.drawChipPackage(platform.x + platform.width * 0.25, platform.y - 72, `U${index + 1}`, 0);
      }
    });
  }

  private drawBoardFurniture(): void {
    const theme = this.getBoardTheme();
    this.add.rectangle(this.level.width / 2, 706, this.level.width, 28, theme.plane, 0.72).setDepth(1);
    this.add.rectangle(this.level.width / 2, 686, this.level.width, 8, theme.accent, 0.3).setDepth(2);
    this.drawTraceBus(
      [
        { x: 120, y: 660 },
        { x: this.level.width * 0.38, y: 660 },
        { x: this.level.width * 0.38 + 32, y: 635 },
        { x: this.level.width - 180, y: 635 },
      ],
      theme.plane,
      theme.accent,
      0.32,
      2,
      3,
    );
    for (let x = 180; x < this.level.width; x += 420) {
      this.drawVia(x, 676, 8, theme.accent, 0.32, 3);
    }
    this.add
      .text(80, 640, `${theme.title}_GND_PLANE`, {
        fontFamily: "Courier New",
        fontSize: "14px",
        color: theme.silk,
      })
      .setAlpha(0.48)
      .setDepth(3);
  }

  private decoratePlatform(x: number, y: number, width: number, height: number, kind: PlatformKind): void {
    const depth = 5;
    const color = kind === "chip" ? 0x6bd6ff : kind === "ground" ? 0x9fffd0 : kind === "unstable" ? 0x7cf7ff : 0xffd166;
    this.add.rectangle(x, y - height / 2 - 5, width + 16, 4, color, 0.2).setDepth(depth);

    if (kind === "chip") {
      this.add
        .text(x, y - 42, "IC BUS", {
          fontFamily: "Courier New",
          fontSize: "12px",
          color: "#b7c9ff",
        })
        .setOrigin(0.5)
        .setAlpha(0.75)
        .setDepth(depth);
      for (let pinX = x - width / 2 + 22; pinX < x + width / 2; pinX += 24) {
        this.add.rectangle(pinX, y + height / 2 + 8, 8, 12, 0xd8fff0, 0.55).setDepth(depth);
      }
      return;
    }

    this.drawVia(x - width / 2 + 30, y, 7, color, 0.85, depth + 1);
    this.drawVia(x + width / 2 - 30, y, 7, color, 0.85, depth + 1);
    this.add
      .text(x, y - 31, kind === "ground" ? "GND" : kind === "thin" ? "THIN TRACE" : "COPPER TRACE", {
        fontFamily: "Courier New",
        fontSize: "11px",
        color: "#f4f1df",
      })
      .setOrigin(0.5)
      .setAlpha(0.72)
      .setDepth(depth + 1);
  }

  private drawTracePath(
    points: Array<{ x: number; y: number }>,
    color: number,
    highlight: number,
    alpha: number,
    depth: number,
  ): void {
    const graphics = this.add.graphics().setDepth(depth);
    graphics.lineStyle(7, color, alpha * 0.34);
    graphics.beginPath();
    graphics.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => graphics.lineTo(point.x, point.y));
    graphics.strokePath();
    graphics.lineStyle(3, highlight, alpha);
    graphics.beginPath();
    graphics.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => graphics.lineTo(point.x, point.y));
    graphics.strokePath();
    points.forEach((point) => this.drawVia(point.x, point.y, 5, highlight, alpha + 0.1, depth + 0.2));
  }

  private drawTraceBus(
    points: Array<{ x: number; y: number }>,
    color: number,
    highlight: number,
    alpha: number,
    depth: number,
    count: number,
  ): void {
    const spacing = 8;
    for (let index = 0; index < count; index += 1) {
      const offset = (index - (count - 1) / 2) * spacing;
      const shifted = points.map((point, pointIndex) => ({
        x: point.x + (pointIndex % 2 === 0 ? 0 : offset),
        y: point.y + offset,
      }));
      this.drawTracePath(shifted, color, highlight, alpha * (index === 0 ? 1 : 0.78), depth + index * 0.03);
    }
  }

  private drawVia(x: number, y: number, radius: number, color: number, alpha: number, depth: number): void {
    this.add.circle(x, y, radius, color, alpha * 0.16).setStrokeStyle(2, color, alpha).setDepth(depth);
    this.add.circle(x, y, Math.max(2, radius - 3), 0x061615, 0.68).setDepth(depth + 0.1);
  }

  private drawFootprint(x: number, y: number, label: string, depth: number): void {
    const theme = this.getBoardTheme();
    this.add.rectangle(x, y, 92, 34, 0xffffff, 0).setStrokeStyle(1, theme.silkColor, 0.18).setDepth(depth);
    this.drawPad(x - 34, y, 18, 9, theme.copperHighlight, 0.42, depth + 0.1);
    this.drawPad(x + 34, y, 18, 9, theme.copperHighlight, 0.42, depth + 0.1);
    this.add
      .text(x, y + 24, label, {
        fontFamily: "Courier New",
        fontSize: "12px",
        color: "#d8fff0",
      })
      .setOrigin(0.5)
      .setAlpha(0.28)
      .setDepth(depth + 0.1);
  }

  private drawChipPackage(x: number, y: number, label: string, depth: number): void {
    const theme = this.getBoardTheme();
    this.add.rectangle(x, y, 126, 70, 0x071019, 0.26).setStrokeStyle(1, theme.silkColor, 0.18).setDepth(depth);
    for (let pin = 0; pin < 8; pin += 1) {
      this.drawPad(x - 72, y - 30 + pin * 9, 14, 4, theme.copperHighlight, 0.28, depth + 0.1);
      this.drawPad(x + 72, y - 30 + pin * 9, 14, 4, theme.copperHighlight, 0.28, depth + 0.1);
    }
    this.add
      .text(x, y, label, {
        fontFamily: "Courier New",
        fontSize: "14px",
        color: "#d8fff0",
      })
      .setOrigin(0.5)
      .setAlpha(0.3)
      .setDepth(depth + 0.1);
  }

  private drawBoardPadFields(theme: BoardTheme): void {
    for (let x = 340; x < this.level.width; x += 720) {
      this.drawPadArray(x, 245 + ((x / 9) % 110), 4, 3, theme, 0);
      this.drawPadArray(x + 260, 390 + ((x / 7) % 120), 3, 4, theme, 0);
    }
  }

  private drawPadArray(x: number, y: number, columns: number, rows: number, theme: BoardTheme, depth: number): void {
    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        this.drawPad(
          x + (column - (columns - 1) / 2) * 24,
          y + (row - (rows - 1) / 2) * 18,
          14,
          9,
          theme.copperHighlight,
          0.34,
          depth + 0.1,
        );
      }
    }
    this.add.rectangle(x, y, columns * 28, rows * 22, 0xffffff, 0).setStrokeStyle(1, theme.silkColor, 0.12).setDepth(depth);
  }

  private drawPad(x: number, y: number, width: number, height: number, color: number, alpha: number, depth: number): void {
    this.add.rectangle(x, y, width, height, color, alpha).setStrokeStyle(1, color, alpha * 1.4).setDepth(depth);
  }
}
