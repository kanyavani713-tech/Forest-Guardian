import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const rootDir = path.resolve(import.meta.dirname, "..");

function loadScript(relPath, context) {
  const code = fs.readFileSync(path.join(rootDir, relPath), "utf8");
  vm.runInContext(code, context, { filename: relPath });
}

const context = vm.createContext({
  globalThis: null,
  Math,
  console
});
context.globalThis = context;

loadScript("src/constants.js", context);
loadScript("src/audio.js", context);
loadScript("src/collision.js", context);
loadScript("src/levels.js", context);
loadScript("src/entities.js", context);

const FG = context.ForestGuardian;
const sound = new FG.SoundManager();

// 1. Validate 6 levels
assert.equal(FG.LEVELS.length, 6, "Expected 6 forest zones");

FG.LEVELS.forEach((lvl, idx) => {
  assert.equal(lvl.id, idx + 1, `Level ${idx} id mismatch`);
  assert.ok(lvl.name && lvl.subtitle && lvl.hint, `Level ${lvl.id} missing text`);
  assert.ok(lvl.springs.length >= 2, `Level ${lvl.id} needs at least 2 springs`);
  assert.ok(lvl.soils.length >= 2, `Level ${lvl.id} needs at least 2 soil spots`);
});

// 2. Simulate Level 1 water restore + tree planting
let score = 0;
const state1 = FG.Entities.createLevelState(FG.LEVELS[0]);
state1.springs.forEach((sp) => {
  state1.player.x = sp.x;
  state1.player.y = sp.y;
  FG.Entities.updatePlayer(state1, { up: false, down: false, left: false, right: false }, 0.016, sound, (pts) => (score += pts));
});
state1.soils.forEach((so) => {
  state1.player.x = so.x;
  state1.player.y = so.y;
  FG.Entities.updatePlayer(state1, { up: false, down: false, left: false, right: false }, 0.016, sound, (pts) => (score += pts));
});

assert.equal(state1.springs.every((s) => s.restored), true, "All springs should be restored");
assert.equal(state1.soils.every((s) => s.planted), true, "All trees should be planted");
assert.equal(score, 500, "2 springs (200) + 2 trees (300) should equal 500");

console.log("ALL 6 ZONES & FOREST GUARDIAN VERIFICATION PASSED (score=" + score + ")");
