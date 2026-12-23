(function (root) {
  const FG = (root.ForestGuardian = root.ForestGuardian || {});

  FG.CONSTANTS = {
    CANVAS_WIDTH: 900,
    CANVAS_HEIGHT: 540,
    WALL_THICKNESS: 18,
    PLAYER_RADIUS: 14,
    PLAYER_SPEED: 230,
    PLAYER_MAX_HEARTS: 3,
    PLAYER_INVULN_TIME: 1.5,
    SPRING_RADIUS: 18,
    SOIL_RADIUS: 16,
    COLORS: {
      grassBg: "#112819",
      grassPatch: "#163320",
      rockFill: "#334155",
      rockTop: "#475569",
      springDry: "#64748b",
      springFull: "#38bdf8",
      soilEmpty: "#78350f",
      soilTree: "#22c55e",
      playerBody: "#4ade80",
      playerHead: "#fef08a",
      blockerRed: "#ef4444",
      blockerWarn: "#facc15"
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
