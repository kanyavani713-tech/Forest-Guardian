(function (root) {
  const FG = (root.ForestGuardian = root.ForestGuardian || {});

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function distance(ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  }

  function resolveCircleRect(circle, rect) {
    const nearestX = clamp(circle.x, rect.x, rect.x + rect.w);
    const nearestY = clamp(circle.y, rect.y, rect.y + rect.h);
    const dx = circle.x - nearestX;
    const dy = circle.y - nearestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= circle.r * circle.r) return false;

    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const overlap = circle.r - dist;
      circle.x += (dx / dist) * overlap;
      circle.y += (dy / dist) * overlap;
      return true;
    }

    const leftPen = circle.x - rect.x;
    const rightPen = rect.x + rect.w - circle.x;
    const topPen = circle.y - rect.y;
    const bottomPen = rect.y + rect.h - circle.y;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

    if (minPen === leftPen) circle.x = rect.x - circle.r;
    else if (minPen === rightPen) circle.x = rect.x + rect.w + circle.r;
    else if (minPen === topPen) circle.y = rect.y - circle.r;
    else circle.y = rect.y + rect.h + circle.r;

    return true;
  }

  function resolveCircleWalls(circle, walls, width, height, margin) {
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < walls.length; i++) {
        resolveCircleRect(circle, walls[i]);
      }
      circle.x = clamp(circle.x, margin + circle.r, width - margin - circle.r);
      circle.y = clamp(circle.y, margin + circle.r, height - margin - circle.r);
    }
  }

  FG.Collision = { clamp, distance, resolveCircleRect, resolveCircleWalls };
})(typeof globalThis !== "undefined" ? globalThis : window);
