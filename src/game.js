(function (root) {
  const FG = (root.ForestGuardian = root.ForestGuardian || {});

  class ForestGame {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new FG.Renderer(this.canvas);
      this.hud = new FG.HudController(document);
      this.sound = new FG.SoundManager();

      this.levels = FG.LEVELS;
      this.levelIndex = 0;
      this.score = 0;
      this.levelStartScore = 0;
      this.mode = "menu";
      this.state = FG.Entities.createLevelState(this.levels[0]);

      this.input = { up: false, down: false, left: false, right: false };
      this.lastTime = 0;

      this.bindEvents();
      this.hud.updateHud(this.state, this.score, this.levels.length);
      this.renderer.render(this.state);
      this.showStartMenu();

      requestAnimationFrame((ts) => this.loop(ts));
    }

    bindEvents() {
      window.addEventListener("keydown", (e) => this.onKeyDown(e));
      window.addEventListener("keyup", (e) => this.onKeyUp(e));
      this.canvas.addEventListener("pointerdown", (e) => this.onCanvasPointer(e));

      this.hud.el.btnRestart.addEventListener("click", () => this.restartLevel());
      this.hud.el.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.hud.setMuteLabel(muted);
      });
      this.hud.el.btnLevels.addEventListener("click", () => this.showLevelSelect());
    }

    onKeyDown(e) {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        e.preventDefault();
      }
      if (k === "w" || k === "arrowup") this.input.up = true;
      if (k === "s" || k === "arrowdown") this.input.down = true;
      if (k === "a" || k === "arrowleft") this.input.left = true;
      if (k === "d" || k === "arrowright") this.input.right = true;

      if (this.mode === "playing" && k === "r") {
        this.restartLevel();
      } else if (
        this.mode !== "playing" &&
        k === "enter" &&
        this.hud.el.btnPrimary &&
        this.hud.el.btnPrimary.onclick
      ) {
        this.hud.el.btnPrimary.onclick();
      }
    }

    onKeyUp(e) {
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") this.input.up = false;
      if (k === "s" || k === "arrowdown") this.input.down = false;
      if (k === "a" || k === "arrowleft") this.input.left = false;
      if (k === "d" || k === "arrowright") this.input.right = false;
    }

    onCanvasPointer(e) {
      if (this.mode !== "playing") return;
      this.sound.ensureContext();
      const rect = this.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) * this.canvas.width) / rect.width;
      const y = ((e.clientY - rect.top) * this.canvas.height) / rect.height;
      this.state.player.moveTarget = { x, y };
    }

    addScore(points) {
      this.score += points;
    }

    loadLevel(idx, keepScore = false) {
      this.levelIndex = Math.max(0, Math.min(this.levels.length - 1, idx));
      if (!keepScore) this.score = 0;
      this.levelStartScore = this.score;
      this.state = FG.Entities.createLevelState(this.levels[this.levelIndex]);
      this.mode = "playing";
      this.hud.hideOverlay();
      this.hud.updateHud(this.state, this.score, this.levels.length);
    }

    restartLevel() {
      this.sound.ensureContext();
      this.score = this.levelStartScore;
      this.loadLevel(this.levelIndex, true);
    }

    showStartMenu() {
      this.mode = "menu";
      this.hud.showOverlay({
        tag: "G0476 • NATURE • HARD",
        title: "Forest Guardian",
        desc: "Protect the forest by restoring water springs and planting trees across 6 zones!",
        showTips: true,
        showLevels: false,
        primaryLabel: "Start Zone 1",
        onPrimary: () => {
          this.sound.ensureContext();
          this.loadLevel(0, false);
        },
        secondaryLabel: "Choose Zone",
        onSecondary: () => this.showLevelSelect()
      });
    }

    showLevelSelect() {
      this.mode = "paused";
      this.hud.showOverlay({
        tag: "ZONE SELECT • 6 LEVELS",
        title: "Choose a Forest Zone",
        desc: "Pick any zone to play.",
        showTips: false,
        showLevels: true,
        levels: this.levels,
        onSelectLevel: (idx) => {
          this.sound.ensureContext();
          this.loadLevel(idx, false);
        },
        primaryLabel: "Back to Current",
        onPrimary: () => {
          this.mode = "playing";
          this.hud.hideOverlay();
        }
      });
    }

    handleWin() {
      const timeBonus = this.state.level.timeLimit > 0 ? Math.ceil(this.state.timeLeft) * 5 : 100;
      this.addScore(timeBonus);
      this.hud.updateHud(this.state, this.score, this.levels.length);
      this.sound.playWin();

      const isFinal = this.levelIndex === this.levels.length - 1;
      if (isFinal) {
        this.mode = "victory";
        this.hud.showOverlay({
          tag: "ALL 6 ZONES PROTECTED",
          title: "Forest Saved!",
          desc: `You restored every spring and planted every tree! Final Score: ${this.score}`,
          showTips: false,
          primaryLabel: "Play Again",
          onPrimary: () => this.loadLevel(0, false),
          secondaryLabel: "Choose Zone",
          onSecondary: () => this.showLevelSelect()
        });
        return;
      }

      this.mode = "won";
      const nextNum = this.levelIndex + 2;
      this.hud.showOverlay({
        tag: `ZONE ${this.state.level.id} COMPLETE`,
        title: `${this.state.level.name} Restored!`,
        desc: `Time bonus: +${timeBonus} • Total Score: ${this.score}`,
        showTips: false,
        primaryLabel: `Next: Zone ${nextNum}`,
        onPrimary: () => this.loadLevel(this.levelIndex + 1, true),
        secondaryLabel: "Replay Zone",
        onSecondary: () => this.restartLevel()
      });
    }

    handleLose(reason) {
      this.mode = "lost";
      this.sound.playLose();
      this.hud.showOverlay({
        tag: `ZONE ${this.state.level.id} FAILED`,
        title: "Forest in Danger!",
        desc: `${reason} Score: ${this.score}`,
        showTips: false,
        primaryLabel: "Restart Zone",
        onPrimary: () => this.restartLevel(),
        secondaryLabel: "Choose Zone",
        onSecondary: () => this.showLevelSelect()
      });
    }

    update(dt) {
      const state = this.state;
      state.elapsed += dt;
      if (state.level.timeLimit > 0) {
        state.timeLeft = Math.max(0, state.timeLeft - dt);
      }

      FG.Entities.updatePlayer(state, this.input, dt, this.sound, (pts) => this.addScore(pts));
      FG.Entities.updateBlockers(state, dt, this.sound);
      FG.Entities.updateEffects(state, dt);

      this.hud.updateHud(state, this.score, this.levels.length);

      const allWater = state.springs.every((s) => s.restored);
      const allTrees = state.soils.every((s) => s.planted);
      if (allWater && allTrees) {
        this.handleWin();
        return;
      }

      if (state.player.hearts <= 0) {
        this.handleLose("You ran out of guardian hearts.");
      } else if (state.level.timeLimit > 0 && state.timeLeft <= 0) {
        this.handleLose("The timer ran out.");
      }
    }

    loop(ts) {
      if (!this.lastTime) this.lastTime = ts;
      const dt = Math.min(0.05, (ts - this.lastTime) / 1000);
      this.lastTime = ts;

      if (this.mode === "playing") {
        this.update(dt);
      }

      this.renderer.render(this.state);
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
  }

  FG.ForestGame = ForestGame;

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    window.addEventListener("DOMContentLoaded", () => {
      root.forestGame = new ForestGame();
    });
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
