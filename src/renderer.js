(function (root) {
  const FG = (root.ForestGuardian = root.ForestGuardian || {});

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
    }

    drawForestFloor(ctx) {
      const C = FG.CONSTANTS;
      ctx.fillStyle = C.COLORS.grassBg;
      ctx.fillRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);

      ctx.fillStyle = C.COLORS.grassPatch;
      for (let x = 40; x < C.CANVAS_WIDTH - 40; x += 120) {
        for (let y = 40; y < C.CANVAS_HEIGHT - 40; y += 110) {
          ctx.beginPath();
          ctx.arc(x, y, 24, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.strokeStyle = "#28563c";
      ctx.lineWidth = C.WALL_THICKNESS * 2;
      ctx.strokeRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);
    }

    drawRocks(ctx, state) {
      const C = FG.CONSTANTS;
      state.level.rocks.forEach((r) => {
        ctx.fillStyle = C.COLORS.rockFill;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = C.COLORS.rockTop;
        ctx.fillRect(r.x + 2, r.y + 2, Math.max(0, r.w - 4), Math.min(7, r.h - 2));
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x, r.y, r.w, r.h);
      });
    }

    drawSpringsAndTrees(ctx, state) {
      const C = FG.CONSTANTS;

      // Water springs
      state.springs.forEach((sp) => {
        ctx.save();
        ctx.fillStyle = sp.restored ? "rgba(56, 189, 248, 0.25)" : "rgba(100, 116, 139, 0.2)";
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r + 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = sp.restored ? C.COLORS.springFull : C.COLORS.springDry;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = sp.restored ? "#bae6fd" : "#94a3b8";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#082f49";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sp.restored ? "WATER" : "DRY", sp.x, sp.y + 3);
        ctx.restore();
      });

      // Soil spots / planted trees
      state.soils.forEach((so) => {
        ctx.save();
        if (so.planted) {
          ctx.fillStyle = "rgba(34, 197, 94, 0.25)";
          ctx.beginPath();
          ctx.arc(so.x, so.y, so.r + 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = C.COLORS.soilTree;
          ctx.beginPath();
          ctx.arc(so.x, so.y, so.r + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#dcfce7";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "#052e16";
          ctx.font = "bold 10px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("TREE", so.x, so.y + 3);
        } else {
          ctx.fillStyle = C.COLORS.soilEmpty;
          ctx.beginPath();
          ctx.arc(so.x, so.y, so.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = "#fef3c7";
          ctx.font = "bold 10px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("PLANT", so.x, so.y + 3);
        }
        ctx.restore();
      });
    }

    drawBlockersAndPlayer(ctx, state) {
      const C = FG.CONSTANTS;

      // Moving blockers
      state.blockers.forEach((b) => {
        ctx.save();
        ctx.strokeStyle = "rgba(239, 68, 68, 0.22)";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.fillStyle = C.COLORS.blockerRed;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fecaca";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#fef2f2";
        ctx.font = "bold 10px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("HAZARD", b.x, b.y + 3);
        ctx.restore();
      });

      // Player
      const p = state.player;
      if (p.invulnTimer <= 0 || Math.floor(p.invulnTimer * 12) % 2 === 0) {
        const bob = Math.sin(p.walkBob) * 1.4;
        ctx.save();
        ctx.fillStyle = C.COLORS.playerBody;
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#052e16";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = C.COLORS.playerHead;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 2 + bob, p.r * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Particles & floating texts
      state.particles.forEach((pt) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      state.floatingTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.5));
        ctx.fillStyle = ft.color;
        ctx.font = "bold 14px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });
    }

    render(state) {
      const ctx = this.ctx;
      this.drawForestFloor(ctx);
      this.drawRocks(ctx, state);
      this.drawSpringsAndTrees(ctx, state);
      this.drawBlockersAndPlayer(ctx, state);
    }
  }

  FG.Renderer = Renderer;
})(typeof globalThis !== "undefined" ? globalThis : window);
