# PCB Quest: The Last Resistor

**Run. Jump. Debug. Restore the Circuit.**

PCB Quest is a browser-based retro platformer built with Phaser 3, TypeScript, and Vite. You play as BitBot, a tiny PCB repair robot restoring a damaged circuit kingdom after Lord Short Circuit releases floating inputs, solder bridges, brownouts, relay kickback, and other electronics mistakes.

## Tech Stack

- Vite
- TypeScript
- Phaser 3 Arcade Physics
- LocalStorage saves
- Procedural placeholder art generated in Phaser
- Procedural Web Audio chiptune music and sound effects
- No backend, authentication, remote assets, analytics, or paid APIs

## Run Locally

```bash
npm install
npm run dev
```

Then open the localhost URL shown by Vite.

## Controls

- `A` / Left Arrow: move left
- `D` / Right Arrow: move right
- `W` / Up Arrow / Space: jump
- `E`: interact with circuit gates
- `R`: restart level
- `M`: mute or unmute
- `Esc`: world map

## Worlds And Concepts

- **LED Plains: The Missing Resistor** teaches LED current limiting.
- **Button Bounce Forest: Ghost Input Trouble** teaches floating inputs and pull-up resistors.
- **Relay Factory: Kickback Attack** teaches relay drivers, flyback diodes, and common ground.
- **ESP32 Jungle: Brownout Beast** teaches 3.3V regulation, decoupling, and sensor pull-ups.
- **PCB Routing Castle: DRC Disaster** teaches trace width, clearance, vias, ground planes, and DRC.
- **The Final Debug** combines all previous lessons in a Lord Short Circuit boss repair sequence.

## Current Features

- Main menu, how-to-play screen, world map, level select, credits, intro scenes, game-over screen, and learning summaries.
- Smooth platformer movement with coyote time and jump buffering.
- Battery health, score, datasheet count, component inventory, objective HUD, and Magic Smoke Meter.
- Collectible electronics components with short educational popups.
- Reusable circuit gates that check inventory, show funny failure messages, explain the technical issue, and allow retry.
- Checkpoints, enemies, hazards, camera follow, world bounds, and generated retro PCB visuals.
- Cleaner PCB-themed level art with thin copper trace buses, via holes, IC packages, pad arrays, component footprints, silkscreen labels, ground-plane markings, solder pads, and chip-pin details.
- LocalStorage save progress for completed levels, unlocked worlds, best scores, datasheet pages, and mute state.
- Original procedural chiptune music for menus, levels, danger states, boss play, and victory.
- More responsive game feel: score popups, spark particles, camera shake, gate pulse/shake feedback, animated menu LEDs, and hover/click button feedback.
- Progression hooks: debug ranks, bonus objective badges, best-score display, datasheet archive progress, and repair-ticket level intros.
- Procedural placeholder art and generated sound effects, with mute support.

## Folder Structure

```txt
src/
  main.ts
  game/
    config.ts
    constants.ts
    types.ts
    saveSystem.ts
    gameState.ts
  scenes/
    BaseLevelScene.ts
    BootScene.ts
    PreloadScene.ts
    MainMenuScene.ts
    WorldMapScene.ts
    LevelSelectScene.ts
    LevelIntroScene.ts
    LEDPlainsScene.ts
    ButtonBounceForestScene.ts
    RelayFactoryScene.ts
    ESP32JungleScene.ts
    PCBRoutingCastleScene.ts
    BossFightScene.ts
    LevelCompleteScene.ts
    GameOverScene.ts
    LearningSummaryScene.ts
    CreditsScene.ts
  entities/
    Player.ts
    Enemy.ts
    Collectible.ts
    CircuitGate.ts
    Checkpoint.ts
    Hazard.ts
  systems/
    PlayerController.ts
    CollisionSystem.ts
    ComponentInventory.ts
    ScoreSystem.ts
    HealthSystem.ts
    LessonSystem.ts
    AudioSystem.ts
  data/
    levels.ts
    lessons.ts
    components.ts
    enemies.ts
    dialogue.ts
  ui/
    Hud.ts
    DialogueBox.ts
    TutorialPopup.ts
    InventoryBar.ts
    ProgressPanel.ts
```

## Asset Note

All current visual assets are generated placeholder textures or simple original shapes created in code. No copyrighted characters, sprites, maps, sounds, or remote assets are included.

## Future Improvements

- Proper pixel art sprites
- Tilemap support using Tiled
- More levels per world
- More enemy types
- More educational mini challenges
- Web deployment
- Mobile controls
- Controller support
- Accessibility options
- Achievement system
- Level editor
- Boss cutscenes
- Hand-composed recorded soundtrack
- Real electronics quiz bonus rooms
