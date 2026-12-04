// Stage Definitions, Waves, Props, and Hero/Boss Metadata

export const HERO_DEFS = {
  tariq: {
    id: 'tariq',
    name: 'TARIQ',
    role: 'SPEED / STRIKER',
    portrait: 'assets/portrait_tariq.jpg',
    maxHp: 130,
    speed: 248,
    dashSpeed: 425,
    damage: 14,
    specialName: 'HURRICANE KICK',
    colors: {
      jacket: '#1c2028',
      jacketHi: '#3d4554',
      shirt: '#ece9df',
      pants: '#2f5f8f',
      skin: '#e0a574',
      hair: '#5c361e',
      accent: '#f5b82e',
      shoes: '#c92f28',
    },
  },
  vega: {
    id: 'vega',
    name: 'VEGA',
    role: 'TECH / BALANCED',
    portrait: 'assets/portrait_vega.jpg',
    maxHp: 125,
    speed: 228,
    dashSpeed: 395,
    damage: 16,
    specialName: 'WRENCH CYCLONE',
    colors: {
      jacket: '#1e7874',
      jacketHi: '#39b5ad',
      shirt: '#1d2026',
      pants: '#283645',
      skin: '#e6ae81',
      hair: '#3b2419',
      accent: '#f07d24',
      shoes: '#383d47',
    },
  },
  knox: {
    id: 'knox',
    name: 'KNOX',
    role: 'POWER / BRAWLER',
    portrait: 'assets/portrait_knox.jpg',
    maxHp: 155,
    speed: 196,
    dashSpeed: 345,
    damage: 20,
    specialName: 'SEISMIC SLAM',
    colors: {
      jacket: '#4f5d34',
      jacketHi: '#788c4f',
      shirt: '#d6996a',
      pants: '#6b5a3e',
      skin: '#d99866',
      hair: '#2b1b12',
      accent: '#d93829',
      shoes: '#3a2c22',
    },
  },
};

export const BOSS_DEFS = {
  boss1: {
    id: 'boss1',
    name: 'IRONJAW',
    subtitle: 'WASTELAND WARLORD',
    portrait: 'assets/portrait_boss1.jpg',
    maxHp: 340,
    bars: 3,
    speed: 138,
    damage: 18,
    scale: 1.24,
  },
  boss2: {
    id: 'boss2',
    name: 'VIPER',
    subtitle: 'HIGHWAY ASSASSIN',
    portrait: 'assets/portrait_boss2.jpg',
    maxHp: 400,
    bars: 4,
    speed: 205,
    damage: 17,
    scale: 1.08,
  },
  boss3: {
    id: 'boss3',
    name: 'APEX-REX',
    subtitle: 'CYBER-SAURUS OVERLORD',
    portrait: 'assets/portrait_boss3.jpg',
    maxHp: 560,
    bars: 5,
    speed: 165,
    damage: 22,
    scale: 1.48,
  },
};

export const STAGES = [
  {
    id: 1,
    code: 'STAGE 1',
    title: 'SUNKEN SKYLINE',
    subtitle: 'FLOODED BOARDWALK DISTRICT',
    bgAsset: 'assets/bg_stage1.jpg',
    bgm: 'stage1',
    length: 3000,
    walkTop: 340,
    walkBottom: 512,
    tint: 'rgba(255, 198, 92, 0.08)',
    weather: 'spray',
    props: [
      { x: 480, y: 372, kind: 'crate', drop: 'pipe' },
      { x: 740, y: 470, kind: 'barrel', drop: 'burger' },
      { x: 1180, y: 365, kind: 'crate', drop: 'shotgun' },
      { x: 1560, y: 480, kind: 'barrel', drop: 'gold' },
      { x: 1940, y: 375, kind: 'crate', drop: 'turkey' },
      { x: 2340, y: 465, kind: 'barrel', drop: 'knife' },
      { x: 2660, y: 370, kind: 'crate', drop: 'burger' },
    ],
    zones: [
      {
        lockX: 280,
        waves: [
          [
            { type: 'punk', side: 'right', y: 390 },
            { type: 'punk', side: 'right', y: 465 },
            { type: 'knife', side: 'left', y: 425 },
          ],
          [
            { type: 'punk', side: 'right', y: 375 },
            { type: 'raptor', side: 'right', y: 455 },
            { type: 'punk', side: 'left', y: 420 },
          ],
        ],
      },
      {
        lockX: 1020,
        waves: [
          [
            { type: 'bruiser', side: 'right', y: 415 },
            { type: 'punk', side: 'right', y: 365 },
            { type: 'knife', side: 'left', y: 475 },
          ],
          [
            { type: 'raptor', side: 'right', y: 390 },
            { type: 'raptor', side: 'left', y: 465 },
            { type: 'gunner', side: 'right', y: 430 },
          ],
        ],
      },
      {
        lockX: 1800,
        waves: [
          [
            { type: 'triceratops', side: 'right', y: 435 },
            { type: 'punk', side: 'right', y: 370 },
            { type: 'knife', side: 'right', y: 480 },
            { type: 'bruiser', side: 'left', y: 420 },
          ],
        ],
      },
      {
        lockX: 2040,
        isBoss: true,
        bossType: 'boss1',
        waves: [
          [
            { type: 'boss1', side: 'right', y: 425 },
            { type: 'punk', side: 'left', y: 375 },
            { type: 'punk', side: 'right', y: 485 },
          ],
        ],
      },
    ],
  },
  {
    id: 2,
    code: 'STAGE 2',
    title: 'FURY CANYON',
    subtitle: 'BONE ARCH HIGHWAY',
    bgAsset: 'assets/bg_stage2.jpg',
    bgm: 'stage2',
    length: 3100,
    walkTop: 345,
    walkBottom: 515,
    tint: 'rgba(255, 110, 42, 0.1)',
    weather: 'dust',
    props: [
      { x: 450, y: 375, kind: 'barrel', drop: 'knife' },
      { x: 860, y: 475, kind: 'crate', drop: 'smg' },
      { x: 1280, y: 370, kind: 'crate', drop: 'burger' },
      { x: 1680, y: 485, kind: 'barrel', drop: 'dynamite' },
      { x: 2040, y: 375, kind: 'crate', drop: 'turkey' },
      { x: 2440, y: 470, kind: 'barrel', drop: 'shotgun' },
      { x: 2760, y: 375, kind: 'crate', drop: 'ruby' },
    ],
    zones: [
      {
        lockX: 300,
        waves: [
          [
            { type: 'knife', side: 'right', y: 385 },
            { type: 'punk', side: 'right', y: 460 },
            { type: 'raptor', side: 'left', y: 425 },
          ],
          [
            { type: 'gunner', side: 'right', y: 380 },
            { type: 'bruiser', side: 'right', y: 455 },
            { type: 'knife', side: 'left', y: 410 },
          ],
        ],
      },
      {
        lockX: 1120,
        waves: [
          [
            { type: 'triceratops', side: 'right', y: 400 },
            { type: 'raptor', side: 'right', y: 475 },
            { type: 'gunner', side: 'left', y: 430 },
          ],
          [
            { type: 'bruiser', side: 'right', y: 385 },
            { type: 'bruiser', side: 'left', y: 465 },
            { type: 'knife', side: 'right', y: 425 },
          ],
        ],
      },
      {
        lockX: 1920,
        waves: [
          [
            { type: 'raptor', side: 'right', y: 380 },
            { type: 'raptor', side: 'right', y: 470 },
            { type: 'gunner', side: 'left', y: 415 },
            { type: 'punk', side: 'left', y: 485 },
          ],
        ],
      },
      {
        lockX: 2140,
        isBoss: true,
        bossType: 'boss2',
        waves: [
          [
            { type: 'boss2', side: 'right', y: 425 },
            { type: 'knife', side: 'left', y: 380 },
            { type: 'raptor', side: 'right', y: 480 },
          ],
        ],
      },
    ],
  },
  {
    id: 3,
    code: 'FINAL STAGE',
    title: 'MAGMA CITADEL',
    subtitle: 'APEX BIO-FORGE CORE',
    bgAsset: 'assets/bg_stage3.jpg',
    bgm: 'stage3',
    length: 3200,
    walkTop: 348,
    walkBottom: 516,
    tint: 'rgba(255, 64, 24, 0.11)',
    weather: 'embers',
    props: [
      { x: 460, y: 378, kind: 'crate', drop: 'shotgun' },
      { x: 880, y: 482, kind: 'barrel', drop: 'espresso' },
      { x: 1320, y: 372, kind: 'crate', drop: 'smg' },
      { x: 1740, y: 482, kind: 'barrel', drop: 'turkey' },
      { x: 2160, y: 376, kind: 'crate', drop: 'dynamite' },
      { x: 2560, y: 475, kind: 'barrel', drop: 'turkey' },
      { x: 2880, y: 378, kind: 'crate', drop: 'shotgun' },
    ],
    zones: [
      {
        lockX: 320,
        waves: [
          [
            { type: 'gunner', side: 'right', y: 380 },
            { type: 'bruiser', side: 'right', y: 455 },
            { type: 'raptor', side: 'left', y: 415 },
          ],
          [
            { type: 'knife', side: 'right', y: 375 },
            { type: 'raptor', side: 'right', y: 450 },
            { type: 'gunner', side: 'left', y: 480 },
            { type: 'punk', side: 'left', y: 395 },
          ],
        ],
      },
      {
        lockX: 1180,
        waves: [
          [
            { type: 'triceratops', side: 'right', y: 415 },
            { type: 'bruiser', side: 'right', y: 480 },
            { type: 'gunner', side: 'left', y: 380 },
          ],
          [
            { type: 'raptor', side: 'right', y: 390 },
            { type: 'raptor', side: 'left', y: 460 },
            { type: 'bruiser', side: 'right', y: 430 },
          ],
        ],
      },
      {
        lockX: 2020,
        waves: [
          [
            { type: 'bruiser', side: 'right', y: 385 },
            { type: 'gunner', side: 'right', y: 475 },
            { type: 'raptor', side: 'left', y: 420 },
            { type: 'knife', side: 'left', y: 485 },
          ],
        ],
      },
      {
        lockX: 2240,
        isBoss: true,
        bossType: 'boss3',
        waves: [
          [
            { type: 'boss3', side: 'right', y: 430 },
            { type: 'raptor', side: 'left', y: 385 },
            { type: 'raptor', side: 'right', y: 485 },
          ],
        ],
      },
    ],
  },
];
