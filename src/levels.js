(function (root) {
  const FG = (root.ForestGuardian = root.ForestGuardian || {});

  const LEVELS = [
    {
      id: 1,
      name: "Training Glade",
      subtitle: "Calm training zone: restore 2 water springs and plant 2 trees with no time limit.",
      hint: "Walk over grey-blue springs to restore water, then walk over brown soil to plant trees!",
      timeLimit: 0, // 0 = no time pressure
      spawn: { x: 90, y: 270 },
      rocks: [
        { x: 320, y: 120, w: 36, h: 120 },
        { x: 540, y: 300, w: 36, h: 120 }
      ],
      springs: [
        { x: 210, y: 130 },
        { x: 690, y: 410 }
      ],
      soils: [
        { x: 210, y: 410 },
        { x: 690, y: 130 }
      ],
      blockers: []
    },
    {
      id: 2,
      name: "Timber Trail",
      subtitle: "Moving loggers patrol the trails! Restore 3 springs and plant 3 trees in 75s.",
      hint: "Avoid red moving blockers! Restore all 3 springs and plant 3 trees before 75s runs out.",
      timeLimit: 75,
      spawn: { x: 85, y: 270 },
      rocks: [
        { x: 280, y: 18, w: 28, h: 180 },
        { x: 280, y: 340, w: 28, h: 182 },
        { x: 600, y: 150, w: 28, h: 240 }
      ],
      springs: [
        { x: 165, y: 110 },
        { x: 445, y: 270 },
        { x: 760, y: 430 }
      ],
      soils: [
        { x: 165, y: 430 },
        { x: 445, y: 95 },
        { x: 760, y: 110 }
      ],
      blockers: [
        { x1: 445, y1: 145, x2: 445, y2: 425, r: 17, speed: 105 },
        { x1: 710, y1: 150, x2: 710, y2: 390, r: 17, speed: 95 }
      ]
    },
    {
      id: 3,
      name: "Dry Creek",
      subtitle: "Cross the dry creek bed while 2 fast blockers guard the banks.",
      hint: "Use the rock cover in the middle to dodge patrol blockers.",
      timeLimit: 75,
      spawn: { x: 80, y: 90 },
      rocks: [
        { x: 260, y: 210, w: 380, h: 32 },
        { x: 430, y: 90, w: 40, h: 120 },
        { x: 430, y: 242, w: 40, h: 130 }
      ],
      springs: [
        { x: 140, y: 430 },
        { x: 450, y: 455 },
        { x: 770, y: 110 }
      ],
      soils: [
        { x: 330, y: 120 },
        { x: 570, y: 120 },
        { x: 770, y: 430 }
      ],
      blockers: [
        { x1: 180, y1: 310, x2: 720, y2: 310, r: 18, speed: 125 },
        { x1: 720, y1: 165, x2: 180, y2: 165, r: 18, speed: 115 }
      ]
    },
    {
      id: 4,
      name: "Ash Ridge",
      subtitle: "Restore 4 springs and plant 4 trees across the ridge.",
      hint: "Keep moving! Watch the 3 patrolling blockers.",
      timeLimit: 80,
      spawn: { x: 450, y: 270 },
      rocks: [
        { x: 210, y: 120, w: 120, h: 28 },
        { x: 570, y: 120, w: 120, h: 28 },
        { x: 210, y: 390, w: 120, h: 28 },
        { x: 570, y: 390, w: 120, h: 28 }
      ],
      springs: [
        { x: 110, y: 90 },
        { x: 790, y: 90 },
        { x: 110, y: 450 },
        { x: 790, y: 450 }
      ],
      soils: [
        { x: 270, y: 70 },
        { x: 630, y: 70 },
        { x: 270, y: 470 },
        { x: 630, y: 470 }
      ],
      blockers: [
        { x1: 150, y1: 200, x2: 750, y2: 200, r: 18, speed: 130 },
        { x1: 750, y1: 340, x2: 150, y2: 340, r: 18, speed: 130 },
        { x1: 450, y1: 90, x2: 450, y2: 450, r: 17, speed: 105 }
      ]
    },
    {
      id: 5,
      name: "Pine Hollow",
      subtitle: "Tighter paths and 4 springs + 4 trees to restore.",
      hint: "Loop around the outer pine rocks to stay safe.",
      timeLimit: 80,
      spawn: { x: 80, y: 450 },
      rocks: [
        { x: 220, y: 110, w: 30, h: 320 },
        { x: 435, y: 18, w: 30, h: 220 },
        { x: 435, y: 310, w: 30, h: 212 },
        { x: 650, y: 110, w: 30, h: 320 }
      ],
      springs: [
        { x: 120, y: 95 },
        { x: 330, y: 445 },
        { x: 550, y: 95 },
        { x: 775, y: 445 }
      ],
      soils: [
        { x: 330, y: 95 },
        { x: 550, y: 445 },
        { x: 775, y: 95 },
        { x: 450, y: 270 }
      ],
      blockers: [
        { x1: 130, y1: 270, x2: 340, y2: 270, r: 17, speed: 115 },
        { x1: 560, y1: 270, x2: 780, y2: 270, r: 17, speed: 115 },
        { x1: 330, y1: 150, x2: 330, y2: 390, r: 17, speed: 110 }
      ]
    },
    {
      id: 6,
      name: "Heartwood Crown",
      subtitle: "Final zone! Restore 5 springs and plant 5 trees under heavy patrol.",
      hint: "Use every gap between the 4 blockers to save Heartwood Crown!",
      timeLimit: 90,
      spawn: { x: 450, y: 270 },
      rocks: [
        { x: 250, y: 150, w: 120, h: 26 },
        { x: 530, y: 150, w: 120, h: 26 },
        { x: 250, y: 365, w: 120, h: 26 },
        { x: 530, y: 365, w: 120, h: 26 }
      ],
      springs: [
        { x: 100, y: 85 },
        { x: 450, y: 75 },
        { x: 800, y: 85 },
        { x: 100, y: 455 },
        { x: 800, y: 455 }
      ],
      soils: [
        { x: 180, y: 270 },
        { x: 720, y: 270 },
        { x: 310, y: 460 },
        { x: 590, y: 460 },
        { x: 450, y: 465 }
      ],
      blockers: [
        { x1: 150, y1: 115, x2: 750, y2: 115, r: 18, speed: 140 },
        { x1: 750, y1: 420, x2: 150, y2: 420, r: 18, speed: 140 },
        { x1: 220, y1: 180, x2: 220, y2: 350, r: 17, speed: 115 },
        { x1: 680, y1: 350, x2: 680, y2: 180, r: 17, speed: 115 }
      ]
    }
  ];

  FG.LEVELS = LEVELS;
})(typeof globalThis !== "undefined" ? globalThis : window);
