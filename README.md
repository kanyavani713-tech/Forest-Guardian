# G0476: Forest Guardian

**Genre:** Nature  
**Difficulty:** Hard  
**Engine:** Single-screen 2D HTML5 Canvas + JavaScript

## How to Play

Protect the forest across 6 zones by restoring water and planting trees:

- **Move:** `WASD`, `Arrow Keys`, or click/tap the forest floor
- **Restore Water:** Walk onto dry grey-blue springs to fill them
- **Plant Trees:** Walk onto brown soil spots to grow new trees
- **Avoid Hazards:** Dodge red moving blockers or you lose 1 guardian heart
- **Restart:** Press `R` or click **Restart**

## The 6 Forest Zones

1. **Training Glade:** Calm starter zone with no time limit (2 springs, 2 trees).
2. **Timber Trail:** Moving blockers and a 75s timer (3 springs, 3 trees).
3. **Dry Creek:** Fast patrol blockers guarding the creek banks.
4. **Ash Ridge:** 4 springs and 4 trees with 3 patrolling blockers.
5. **Pine Hollow:** Tighter rock paths and 3 blockers.
6. **Heartwood Crown:** Final zone with 5 springs, 5 trees, and 4 blockers.

## Run Locally

Open `index.html` in any modern web browser, or serve the folder locally:

```bash
npx serve .
```

## Verify Tests

```bash
node tests/verify.mjs
```
