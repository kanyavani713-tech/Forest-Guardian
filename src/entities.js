(function (root) {
  const FG = (root.ForestGuardian = root.ForestGuardian || {});

  function createLevelState(levelDef) {
    const C = FG.CONSTANTS;
    return {
      level: levelDef,
      elapsed: 0,
      timeLeft: levelDef.timeLimit,
      player: {
        x: levelDef.spawn.x,
        y: levelDef.spawn.y,
        r: C.PLAYER_RADIUS,
        hearts: C.PLAYER_MAX_HEARTS,
        invulnTimer: 0,
        moveTarget: null,
        walkBob: 0
      },
      springs: levelDef.springs.map((s, idx) => ({
        id: idx,
        x: s.x,
        y: s.y,
        r: C.SPRING_RADIUS,
        restored: false
      })),
      soils: levelDef.soils.map((s, idx) => ({
        id: idx,
        x: s.x,
        y: s.y,
        r: C.SOIL_RADIUS,
        planted: false
      })),
      blockers: (levelDef.blockers || []).map((b, idx) => ({
        ...b,
        x: b.x1,
        y: b.y1,
        dir: 1,
        phase: idx * 0.7
      })),
      particles: [],
      floatingTexts: []
    };
  }

  function addFloatingText(state, x, y, text, color = "#bbf7d0") {
    state.floatingTexts.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
  }

  function spawnBurst(state, x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const spd = 35 + Math.random() * 75;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 2.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function updatePlayer(state, input, dt, sound, onScore) {
    const C = FG.CONSTANTS;
    const Col = FG.Collision;
    const p = state.player;
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy -= 1;
    if (input.down) dy += 1;

    if (dx !== 0 || dy !== 0) {
      p.moveTarget = null;
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    } else if (p.moveTarget) {
      const tx = p.moveTarget.x - p.x;
      const ty = p.moveTarget.y - p.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 8) {
        dx = tx / dist;
        dy = ty / dist;
      } else {
        p.moveTarget = null;
      }
    }

    p.x += dx * C.PLAYER_SPEED * dt;
    p.y += dy * C.PLAYER_SPEED * dt;
    if (dx !== 0 || dy !== 0) p.walkBob += dt * 12;

    Col.resolveCircleWalls(
      p,
      state.level.rocks,
      C.CANVAS_WIDTH,
      C.CANVAS_HEIGHT,
      C.WALL_THICKNESS
    );

    // Restore water springs
    state.springs.forEach((sp) => {
      if (!sp.restored && Col.distance(p.x, p.y, sp.x, sp.y) <= p.r + sp.r + 4) {
        sp.restored = true;
        sound.playWater();
        spawnBurst(state, sp.x, sp.y, "#7dd3fc", 14);
        addFloatingText(state, sp.x, sp.y - 16, "Water Restored! +100", "#7dd3fc");
        onScore(100);
      }
    });

    // Plant trees
    state.soils.forEach((so) => {
      if (!so.planted && Col.distance(p.x, p.y, so.x, so.y) <= p.r + so.r + 4) {
        so.planted = true;
        sound.playPlant();
        spawnBurst(state, so.x, so.y, "#86efac", 14);
        addFloatingText(state, so.x, so.y - 16, "Tree Planted! +150", "#86efac");
        onScore(150);
      }
    });
  }

  function updateBlockers(state, dt, sound) {
    const Col = FG.Collision;
    const p = state.player;

    state.blockers.forEach((b) => {
      const tx = b.dir > 0 ? b.x2 : b.x1;
      const ty = b.dir > 0 ? b.y2 : b.y1;
      const dx = tx - b.x;
      const dy = ty - b.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 4) {
        b.dir *= -1;
      } else {
        b.x += (dx / dist) * b.speed * dt;
        b.y += (dy / dist) * b.speed * dt;
      }

      if (p.invulnTimer <= 0 && Col.distance(p.x, p.y, b.x, b.y) <= p.r + b.r - 2) {
        p.hearts = Math.max(0, p.hearts - 1);
        p.invulnTimer = FG.CONSTANTS.PLAYER_INVULN_TIME;
        sound.playHurt();
        spawnBurst(state, p.x, p.y, "#f87171", 12);
        addFloatingText(state, p.x, p.y - 16, "-1 Heart!", "#f87171");
      }
    });
  }

  function updateEffects(state, dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 24 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  FG.Entities = {
    createLevelState,
    addFloatingText,
    spawnBurst,
    updatePlayer,
    updateBlockers,
    updateEffects
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
