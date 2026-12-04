// 1993 CPS-1 Comic-Arcade Layered Sprite & FX Renderer

function roundRect(ctx, x, y, w, h, r = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawShadow(ctx, x, y, rx, ry) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 14, 0.48)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLimb(ctx, x1, y1, x2, y2, width, color, outline = '#0c0a0e') {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = width + 4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawWeaponIcon(ctx, kind, x, y, facing = 1, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#0c0a0e';

  switch (kind) {
    case 'pipe':
      ctx.fillStyle = '#aeb8c4';
      roundRect(ctx, -4, -3, 38, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e5edf5';
      ctx.fillRect(0, -2, 30, 2);
      ctx.fillStyle = '#6c7785';
      ctx.fillRect(28, -4, 6, 8);
      ctx.strokeRect(28, -4, 6, 8);
      break;
    case 'knife':
      ctx.fillStyle = '#3b2419';
      roundRect(ctx, -6, -3, 10, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d9e4ee';
      ctx.beginPath();
      ctx.moveTo(4, -4);
      ctx.lineTo(24, -2);
      ctx.lineTo(28, 1);
      ctx.lineTo(4, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'shotgun':
      ctx.fillStyle = '#7a4520';
      roundRect(ctx, -10, -2, 16, 7, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38404d';
      roundRect(ctx, 4, -5, 30, 6, 1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92a0b3';
      ctx.fillRect(8, -4, 22, 2);
      ctx.fillStyle = '#5c3114';
      ctx.fillRect(12, 1, 11, 4);
      ctx.strokeRect(12, 1, 11, 4);
      break;
    case 'smg':
      ctx.fillStyle = '#2c333f';
      roundRect(ctx, -6, -6, 24, 9, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b1f27';
      ctx.fillRect(4, 3, 6, 10);
      ctx.strokeRect(4, 3, 6, 10);
      ctx.fillStyle = '#738296';
      ctx.fillRect(18, -4, 10, 4);
      ctx.strokeRect(18, -4, 10, 4);
      break;
    case 'dynamite':
      ctx.fillStyle = '#d93829';
      roundRect(ctx, -6, -5, 20, 10, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1c1d22';
      ctx.fillRect(-1, -5, 3, 10);
      ctx.fillRect(7, -5, 3, 10);
      ctx.strokeStyle = '#f5b82e';
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.quadraticCurveTo(20, -6, 24, -2);
      ctx.stroke();
      ctx.fillStyle = '#fff185';
      ctx.beginPath();
      ctx.arc(24, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'chain':
      ctx.strokeStyle = '#606b7a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(34, -4);
      ctx.stroke();
      ctx.fillStyle = '#333b47';
      ctx.beginPath();
      ctx.arc(40, -4, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0c0a0e';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#cfd8e3';
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(40 + Math.cos(ang) * 12, -4 + Math.sin(ang) * 12, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'tonfa':
      ctx.fillStyle = '#252b36';
      roundRect(ctx, -4, -3, 28, 6, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5ef2e3';
      ctx.fillRect(14, -2, 10, 4);
      break;
  }
  ctx.restore();
}

export function drawHero(ctx, p, time) {
  const colors = p.def.colors;
  const x = p.x;
  const y = p.y;
  const z = p.z;
  const f = p.facing;

  // Ground shadow
  const shadowScale = Math.max(0.55, 1 - z / 240);
  drawShadow(ctx, x, y + 4, 28 * shadowScale, 9 * shadowScale);

  // Blink during invulnerability
  if (p.invuln > 0 && Math.floor(time * 24) % 2 === 0 && p.state !== 'special') {
    return;
  }

  ctx.save();
  ctx.translate(x, y - z);

  // Special aura
  if (p.state === 'special') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 36);
    const grad = ctx.createRadialGradient(0, -44, 10, 0, -44, 78 + pulse * 14);
    grad.addColorStop(0, 'rgba(255, 240, 140, 0.85)');
    grad.addColorStop(0.5, 'rgba(240, 125, 36, 0.48)');
    grad.addColorStop(1, 'rgba(217, 56, 41, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -44, 84 + pulse * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  if (p.state === 'knockdown') {
    ctx.rotate(-f * Math.PI * 0.48);
    ctx.translate(0, -18);
  }

  ctx.scale(f, 1);

  const isMoving = Math.abs(p.vx) > 10 || Math.abs(p.vy) > 10;
  const walkCycle = isMoving ? Math.sin(time * (p.dashing ? 20 : 12)) : 0;
  const bob = p.state === 'idle' ? Math.sin(time * 6) * 1.8 : Math.abs(walkCycle) * 3;
  const bulky = p.def.id === 'knox' ? 1.15 : p.def.id === 'vega' ? 0.92 : 1.0;

  // Hit flash white tint
  const flash = p.hitFlash > 0;

  // Attack pose parameters
  let bodyLean = p.dashing ? 0.16 : 0;
  let frontArm = { x: 14, y: -46 };
  let backArm = { x: -12, y: -44 };
  let frontLeg = { x: 10 + walkCycle * 16, y: -4 };
  let backLeg = { x: -10 - walkCycle * 16, y: -4 };

  if (p.state === 'jump' || z > 6) {
    frontLeg = { x: 14, y: -14 };
    backLeg = { x: -12, y: -20 };
    frontArm = { x: 16, y: -56 };
    backArm = { x: -16, y: -52 };
  }
  if (p.state === 'jumpKick') {
    bodyLean = -0.22;
    frontLeg = { x: 38, y: -24 };
    backLeg = { x: -14, y: -14 };
    frontArm = { x: -12, y: -50 };
    backArm = { x: 14, y: -58 };
  } else if (p.state === 'dashKick') {
    bodyLean = -0.28;
    frontLeg = { x: 44, y: -32 };
    backLeg = { x: -18, y: -18 };
    frontArm = { x: -18, y: -46 };
    backArm = { x: 10, y: -56 };
  } else if (p.state === 'attack') {
    if (p.comboStep === 1) {
      bodyLean = 0.14;
      frontArm = { x: 40, y: -54 };
      backArm = { x: -14, y: -44 };
    } else if (p.comboStep === 2) {
      bodyLean = 0.18;
      frontArm = { x: 34, y: -58 };
      backArm = { x: 38, y: -48 };
    } else {
      // Heavy finisher (uppercut / roundhouse)
      bodyLean = -0.14;
      frontLeg = { x: 36, y: -44 };
      frontArm = { x: 26, y: -74 };
      backArm = { x: -16, y: -42 };
    }
  } else if (p.state === 'special') {
    const spin = Math.sin(time * 42);
    frontLeg = { x: spin * 38, y: -30 };
    backLeg = { x: -spin * 34, y: -24 };
    frontArm = { x: spin * 36, y: -54 };
    backArm = { x: -spin * 36, y: -50 };
  } else if (p.state === 'hurt') {
    bodyLean = -0.25;
    frontArm = { x: 6, y: -54 };
    backArm = { x: -18, y: -52 };
  }

  ctx.save();
  ctx.rotate(bodyLean);

  // Back leg
  drawLimb(ctx, -6, -34 - bob, backLeg.x, backLeg.y, 11 * bulky, flash ? '#fff' : colors.pants);
  // Back boot
  ctx.fillStyle = flash ? '#fff' : colors.shoes;
  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 2.5;
  roundRect(ctx, backLeg.x - 6, backLeg.y - 4, 15, 8, 3);
  ctx.fill();
  ctx.stroke();

  // Back arm
  drawLimb(ctx, -10 * bulky, -58 - bob, backArm.x, backArm.y - bob, 9 * bulky, flash ? '#fff' : colors.skin);

  // Front leg
  drawLimb(ctx, 6, -34 - bob, frontLeg.x, frontLeg.y, 11.5 * bulky, flash ? '#fff' : colors.pants);
  // Front boot
  ctx.fillStyle = flash ? '#fff' : colors.shoes;
  roundRect(ctx, frontLeg.x - 6, frontLeg.y - 4, 16, 8, 3);
  ctx.fill();
  ctx.stroke();

  // Torso (comic-shaded jacket + shirt)
  const tw = 28 * bulky;
  ctx.fillStyle = flash ? '#fff' : colors.shirt;
  roundRect(ctx, -tw / 2, -66 - bob, tw, 34, 6);
  ctx.fill();
  ctx.stroke();

  // Jacket sides
  ctx.fillStyle = flash ? '#fff' : colors.jacket;
  roundRect(ctx, -tw / 2 - 2, -67 - bob, tw * 0.42, 34, 5);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, tw * 0.1, -67 - bob, tw * 0.44, 34, 5);
  ctx.fill();
  ctx.stroke();

  // Jacket rim highlight
  if (!flash) {
    ctx.fillStyle = colors.jacketHi;
    ctx.fillRect(-tw / 2, -64 - bob, 5, 24);
  }

  // Belt
  ctx.fillStyle = '#181412';
  ctx.fillRect(-tw / 2, -37 - bob, tw, 6);
  ctx.fillStyle = colors.accent;
  ctx.fillRect(0, -37 - bob, 7, 6);

  // Head
  const headY = -79 - bob;
  ctx.fillStyle = flash ? '#fff' : colors.skin;
  ctx.beginPath();
  ctx.arc(2, headY, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes / expression
  if (!flash) {
    ctx.fillStyle = '#0c0a0e';
    ctx.fillRect(6, headY - 3, 4, 2.5);
    ctx.fillStyle = '#fff';
    ctx.fillRect(7, headY - 3, 1.5, 1.5);
    // Beard for Knox
    if (p.def.id === 'knox') {
      ctx.fillStyle = colors.hair;
      ctx.beginPath();
      ctx.arc(3, headY + 4, 9, 0.1, Math.PI - 0.1);
      ctx.fill();
    }
  }

  // Hair / Headband
  ctx.fillStyle = flash ? '#fff' : colors.hair;
  ctx.beginPath();
  ctx.arc(0, headY - 5, 12.5, Math.PI * 0.92, Math.PI * 2.08);
  ctx.lineTo(13, headY - 6);
  ctx.lineTo(-12, headY - 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vega's headband tails
  if (p.def.id === 'vega' && !flash) {
    ctx.fillStyle = '#252a33';
    ctx.fillRect(-10, headY - 7, 22, 4);
    ctx.strokeStyle = '#252a33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, headY - 5);
    ctx.lineTo(-20 - Math.sin(time * 12) * 3, headY - 2);
    ctx.stroke();
  }

  // Front arm (leather sleeve or muscular arm)
  const sleeveColor = p.def.id === 'tariq' ? colors.jacket : colors.skin;
  drawLimb(ctx, 8 * bulky, -58 - bob, frontArm.x, frontArm.y - bob, 9.5 * bulky, flash ? '#fff' : sleeveColor);

  // Fist / Glove
  ctx.fillStyle = flash ? '#fff' : colors.accent;
  ctx.beginPath();
  ctx.arc(frontArm.x, frontArm.y - bob, 5.5 * bulky, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Weapon in hand
  if (p.weapon && p.state !== 'knockdown') {
    drawWeaponIcon(ctx, p.weapon.kind, frontArm.x + 2, frontArm.y - bob, 1, 1.05);
  }

  // Speed slash arc on attack / dash kick
  if ((p.state === 'attack' || p.state === 'dashKick' || p.state === 'jumpKick') && p.stateTimer > 0.08) {
    ctx.strokeStyle = 'rgba(255, 232, 110, 0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(16, -44, 34, -0.7, 0.8);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

export function drawEnemy(ctx, e, time) {
  const x = e.x;
  const y = e.y;
  const z = e.z;
  const f = e.facing;
  const sc = e.scale || 1;

  const shadowScale = Math.max(0.55, 1 - z / 240);
  drawShadow(ctx, x, y + 4, (e.isDino ? 38 : 26) * sc * shadowScale, 10 * sc * shadowScale);

  if (e.dead && Math.floor(time * 18) % 2 === 0) return;

  ctx.save();
  ctx.translate(x, y - z);

  // Boss enraged glow
  if (e.enraged) {
    const grad = ctx.createRadialGradient(0, -52 * sc, 10, 0, -52 * sc, 86);
    grad.addColorStop(0, 'rgba(255, 120, 30, 0.55)');
    grad.addColorStop(1, 'rgba(217, 30, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -52 * sc, 86, 0, Math.PI * 2);
    ctx.fill();
  }

  // Telegraph flash before heavy/boss attack
  if (e.telegraph > 0) {
    ctx.strokeStyle = Math.floor(time * 24) % 2 === 0 ? '#ffe169' : '#ff3b2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -48 * sc, 42 * sc, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (e.state === 'knockdown') {
    ctx.rotate(-f * Math.PI * 0.48);
    ctx.translate(0, -16);
  }

  ctx.scale(f * sc, sc);

  const flash = e.hitFlash > 0;
  const walk = (Math.abs(e.vx) > 8 || Math.abs(e.vy) > 8) ? Math.sin(time * 11) : 0;
  const bob = Math.abs(walk) * 2.5;

  if (e.type === 'raptor' || e.type === 'boss3') {
    drawDinosaurSprite(ctx, e, time, walk, bob, flash);
    ctx.restore();
    return;
  }
  if (e.type === 'triceratops') {
    drawTriceratopsSprite(ctx, e, time, walk, bob, flash);
    ctx.restore();
    return;
  }

  // Humanoid enemy / Boss1 / Boss2 palettes
  const palettes = {
    punk: { jacket: '#782222', shirt: '#d6c8a8', pants: '#27313d', skin: '#dca074', hair: '#e85d24', accent: '#f5b82e' },
    knife: { jacket: '#233b52', shirt: '#b82525', pants: '#1f232b', skin: '#e0aa82', hair: '#1d1c21', accent: '#5ef2e3' },
    bruiser: { jacket: '#4d3a2c', shirt: '#d99866', pants: '#364759', skin: '#d99866', hair: '#2a221d', accent: '#d93829' },
    gunner: { jacket: '#455438', shirt: '#2b3026', pants: '#2a2d33', skin: '#d89b6e', hair: '#1f1c18', accent: '#e08e26' },
    boss1: { jacket: '#3b2420', shirt: '#8f291c', pants: '#22262e', skin: '#d18e62', hair: '#1a1514', accent: '#f5a623' },
    boss2: { jacket: '#b81d24', shirt: '#1a1c22', pants: '#252129', skin: '#e6ae84', hair: '#f0d78c', accent: '#5ef2e3' },
  };
  const pal = palettes[e.type] || palettes.punk;
  const bulky = e.type === 'bruiser' || e.type === 'boss1' ? 1.24 : e.type === 'boss2' ? 0.92 : 1.0;

  let frontArm = { x: 14, y: -46 };
  let backArm = { x: -12, y: -44 };
  let frontLeg = { x: 10 + walk * 14, y: -4 };
  let backLeg = { x: -10 - walk * 14, y: -4 };

  if (e.state === 'attack') {
    frontArm = { x: 38, y: -52 };
    backArm = { x: -14, y: -46 };
  } else if (e.state === 'hurt') {
    frontArm = { x: 4, y: -56 };
    backArm = { x: -16, y: -50 };
  }

  // Legs
  drawLimb(ctx, -6, -34 - bob, backLeg.x, backLeg.y, 11 * bulky, flash ? '#fff' : pal.pants);
  drawLimb(ctx, 6, -34 - bob, frontLeg.x, frontLeg.y, 11.5 * bulky, flash ? '#fff' : pal.pants);

  // Back arm
  drawLimb(ctx, -10 * bulky, -56 - bob, backArm.x, backArm.y - bob, 9.5 * bulky, flash ? '#fff' : pal.skin);

  // Torso
  const tw = 28 * bulky;
  ctx.fillStyle = flash ? '#fff' : pal.shirt;
  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 2.5;
  roundRect(ctx, -tw / 2, -66 - bob, tw, 34, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = flash ? '#fff' : pal.jacket;
  roundRect(ctx, -tw / 2 - 2, -67 - bob, tw * 0.44, 32, 5);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, tw * 0.08, -67 - bob, tw * 0.44, 32, 5);
  ctx.fill();
  ctx.stroke();

  // Boss1 spiked shoulder pad
  if (e.type === 'boss1' && !flash) {
    ctx.fillStyle = '#4e5563';
    roundRect(ctx, -tw / 2 - 6, -70 - bob, 16, 12, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  const headY = -79 - bob;
  ctx.fillStyle = flash ? '#fff' : pal.skin;
  ctx.beginPath();
  ctx.arc(2, headY, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Hair / Mohawk / Goggles
    if (e.type === 'punk' || e.type === 'boss1') {
      ctx.fillStyle = pal.hair;
      ctx.beginPath();
      ctx.moveTo(-6, headY - 8);
      ctx.lineTo(0, headY - 22);
      ctx.lineTo(10, headY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'boss2') {
      // Wild blonde hair + chrome goggles
      ctx.fillStyle = pal.hair;
      ctx.beginPath();
      ctx.arc(-2, headY - 6, 14, Math.PI * 0.7, Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#aeb8c4';
      roundRect(ctx, -4, headY - 11, 16, 6, 2);
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'gunner') {
      ctx.fillStyle = '#c92f28';
      ctx.fillRect(-9, headY - 9, 22, 5);
    }

    // Ironjaw's steel jaw + glowing eye
    if (e.type === 'boss1') {
      ctx.fillStyle = '#6c7585';
      roundRect(ctx, -5, headY + 1, 18, 10, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffae24';
      ctx.beginPath();
      ctx.arc(7, headY - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#0c0a0e';
      ctx.fillRect(6, headY - 3, 4, 2.5);
    }
  }

  // Front arm + weapon
  drawLimb(ctx, 8 * bulky, -56 - bob, frontArm.x, frontArm.y - bob, 9.5 * bulky, flash ? '#fff' : pal.skin);
  if (e.type === 'knife') {
    drawWeaponIcon(ctx, 'knife', frontArm.x, frontArm.y - bob, 1, 0.9);
  } else if (e.type === 'gunner') {
    drawWeaponIcon(ctx, 'shotgun', frontArm.x - 4, frontArm.y - bob, 1, 0.95);
  } else if (e.type === 'boss1') {
    drawWeaponIcon(ctx, 'chain', frontArm.x, frontArm.y - bob, 1, 1.0);
  } else if (e.type === 'boss2') {
    drawWeaponIcon(ctx, 'tonfa', frontArm.x, frontArm.y - bob, 1, 1.0);
  }

  ctx.restore();
}

function drawDinosaurSprite(ctx, e, time, walk, bob, flash) {
  const isBoss = e.type === 'boss3';
  const bodyCol = flash ? '#fff' : isBoss ? '#b82522' : '#3a8249';
  const bellyCol = flash ? '#fff' : isBoss ? '#e06c28' : '#b8d47b';
  const stripeCol = isBoss ? '#3b1010' : '#1f4d2b';

  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 2.6;

  // Tail
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.moveTo(-16, -34 - bob);
  ctx.quadraticCurveTo(-48, -40 - Math.sin(time * 8) * 5, -66, -26 - bob);
  ctx.quadraticCurveTo(-42, -20, -14, -22 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Legs
  drawLimb(ctx, -8, -26 - bob, -12 - walk * 14, -4, 11, bodyCol);
  drawLimb(ctx, 6, -26 - bob, 10 + walk * 14, -4, 12, bodyCol);

  // Body torso
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(0, -38 - bob, 24, 18, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly
  ctx.fillStyle = bellyCol;
  ctx.beginPath();
  ctx.ellipse(4, -33 - bob, 16, 10, -0.2, 0, Math.PI);
  ctx.fill();

  // Stripes or Cyber Armor
  if (!flash) {
    if (isBoss) {
      ctx.fillStyle = '#4c5463';
      roundRect(ctx, -16, -50 - bob, 30, 14, 4);
      ctx.fill();
      ctx.stroke();
      // Molten reactor core
      ctx.fillStyle = e.enraged ? '#fff176' : '#ff8c24';
      ctx.beginPath();
      ctx.arc(4, -42 - bob, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = stripeCol;
      ctx.fillRect(-10, -52 - bob, 5, 10);
      ctx.fillRect(0, -54 - bob, 5, 10);
    }
  }

  // Neck + Head
  const jawOpen = e.state === 'attack' ? 8 : Math.sin(time * 6) * 2 + 2;
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.moveTo(10, -48 - bob);
  ctx.lineTo(24, -68 - bob);
  ctx.lineTo(44, -62 - bob);
  ctx.lineTo(40, -50 - bob);
  ctx.lineTo(18, -40 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower jaw
  ctx.beginPath();
  ctx.moveTo(20, -52 - bob);
  ctx.lineTo(40, -48 + jawOpen - bob);
  ctx.lineTo(34, -42 + jawOpen - bob);
  ctx.lineTo(16, -44 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Teeth & Eye
  if (!flash) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(26 + i * 4, -52 - bob, 2.5, 4);
    }
    ctx.fillStyle = isBoss ? '#ffe169' : '#ffcf33';
    ctx.beginPath();
    ctx.arc(26, -61 - bob, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c0a0e';
    ctx.fillRect(26, -62 - bob, 2, 2);

    // Titanium jaw plate for Apex-Rex
    if (isBoss) {
      ctx.fillStyle = '#6c7585';
      ctx.fillRect(18, -68 - bob, 14, 5);
      ctx.strokeRect(18, -68 - bob, 14, 5);
    }
  }

  // Claw arms
  drawLimb(ctx, 14, -36 - bob, 26 + (e.state === 'attack' ? 14 : 0), -28 - bob, 6, bodyCol);
}

function drawTriceratopsSprite(ctx, e, time, walk, bob, flash) {
  const bodyCol = flash ? '#fff' : '#8c5332';
  const frillCol = flash ? '#fff' : '#b86c3b';
  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 2.8;

  // Four stout legs
  drawLimb(ctx, -20, -20 - bob, -22 - walk * 10, -4, 12, bodyCol);
  drawLimb(ctx, 14, -20 - bob, 16 + walk * 10, -4, 12, bodyCol);

  // Heavy body
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(-4, -34 - bob, 32, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Frill
  ctx.fillStyle = frillCol;
  ctx.beginPath();
  ctx.ellipse(22, -44 - bob, 13, 20, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head + Horns
  ctx.fillStyle = bodyCol;
  roundRect(ctx, 22, -46 - bob, 24, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Horns
  ctx.fillStyle = '#f2e8cf';
  ctx.beginPath();
  ctx.moveTo(32, -44 - bob);
  ctx.lineTo(54, -52 - bob);
  ctx.lineTo(36, -38 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    ctx.fillStyle = '#ffae24';
    ctx.beginPath();
    ctx.arc(34, -40 - bob, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawProp(ctx, prop) {
  drawShadow(ctx, prop.x, prop.y + 4, 24, 8);
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 2.5;

  if (prop.kind === 'crate') {
    ctx.fillStyle = prop.hitFlash > 0 ? '#fff' : '#a86b32';
    roundRect(ctx, -22, -44, 44, 44, 3);
    ctx.fill();
    ctx.stroke();
    if (prop.hitFlash <= 0) {
      ctx.fillStyle = '#c98847';
      ctx.fillRect(-18, -40, 36, 7);
      ctx.strokeStyle = '#5e3614';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, -40);
      ctx.lineTo(18, -4);
      ctx.moveTo(18, -40);
      ctx.lineTo(-18, -4);
      ctx.stroke();
    }
  } else {
    // Explosive red oil barrel
    ctx.fillStyle = prop.hitFlash > 0 ? '#fff' : '#c92c24';
    roundRect(ctx, -18, -46, 36, 46, 6);
    ctx.fill();
    ctx.stroke();
    if (prop.hitFlash <= 0) {
      ctx.fillStyle = '#f5b82e';
      ctx.fillRect(-16, -30, 32, 10);
      ctx.fillStyle = '#0c0a0e';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TNT', 0, -22);
      ctx.fillStyle = '#ff6b57';
      ctx.fillRect(-14, -43, 6, 38);
    }
  }
  ctx.restore();
}

export function drawPickup(ctx, item, time) {
  const bob = Math.sin(time * 6 + item.x) * 3;
  drawShadow(ctx, item.x, item.y + 3, 16, 5);
  ctx.save();
  ctx.translate(item.x, item.y - 10 + bob);

  // Subtle arcade glint ring
  ctx.strokeStyle = `rgba(255, 232, 120, ${0.4 + 0.4 * Math.sin(time * 8)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.stroke();

  if (['pipe', 'knife', 'shotgun', 'smg', 'dynamite'].includes(item.kind)) {
    drawWeaponIcon(ctx, item.kind, -10, 0, 1, 0.95);
  } else if (item.kind === 'turkey') {
    ctx.fillStyle = '#c46a24';
    ctx.strokeStyle = '#0c0a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7f3e8';
    ctx.fillRect(10, -4, 8, 4);
    ctx.strokeRect(10, -4, 8, 4);
  } else if (item.kind === 'burger') {
    ctx.strokeStyle = '#0c0a0e';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#e69b3a';
    roundRect(ctx, -12, -8, 24, 7, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#47a83e';
    ctx.fillRect(-12, -1, 24, 3);
    ctx.fillStyle = '#6e2c14';
    ctx.fillRect(-12, 2, 24, 4);
    ctx.fillStyle = '#e69b3a';
    roundRect(ctx, -12, 6, 24, 4, 2);
    ctx.fill();
    ctx.stroke();
  } else if (item.kind === 'espresso') {
    ctx.fillStyle = '#f2ede4';
    ctx.strokeStyle = '#0c0a0e';
    ctx.lineWidth = 2;
    roundRect(ctx, -8, -8, 16, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5c3114';
    ctx.fillRect(-6, -6, 12, 4);
  } else if (item.kind === 'gold') {
    ctx.fillStyle = '#ffd94a';
    ctx.strokeStyle = '#0c0a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(12, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.kind === 'ruby') {
    ctx.fillStyle = '#ff2a55';
    ctx.strokeStyle = '#0c0a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(10, -2);
    ctx.lineTo(0, 11);
    ctx.lineTo(-10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawChromeCoupe(ctx, car, time) {
  drawShadow(ctx, car.x, car.y + 8, 92, 22);
  ctx.save();
  ctx.translate(car.x, car.y - 10);

  // Exhaust flames
  const flameLen = 28 + Math.sin(time * 60) * 12;
  ctx.fillStyle = '#ff6a1a';
  ctx.beginPath();
  ctx.moveTo(-90, -10);
  ctx.lineTo(-90 - flameLen, -14);
  ctx.lineTo(-90 - flameLen * 0.7, -4);
  ctx.closePath();
  ctx.fill();

  // Headlight beam
  const beam = ctx.createLinearGradient(88, -18, 220, -18);
  beam.addColorStop(0, 'rgba(255, 245, 160, 0.55)');
  beam.addColorStop(1, 'rgba(255, 245, 160, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(88, -24);
  ctx.lineTo(220, -54);
  ctx.lineTo(220, 12);
  ctx.lineTo(88, -8);
  ctx.closePath();
  ctx.fill();

  // 1950s Finned Turquoise Chrome Body
  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 3;
  ctx.fillStyle = '#1fa89b';
  ctx.beginPath();
  ctx.moveTo(-92, -8);
  ctx.lineTo(-96, -34); // iconic tailfin!
  ctx.lineTo(-42, -32);
  ctx.lineTo(-22, -56);
  ctx.lineTo(26, -56);
  ctx.lineTo(44, -34);
  ctx.lineTo(90, -30);
  ctx.lineTo(94, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#9be8ff';
  ctx.beginPath();
  ctx.moveTo(-18, -51);
  ctx.lineTo(22, -51);
  ctx.lineTo(36, -34);
  ctx.lineTo(-30, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chrome side trim & bumpers
  ctx.fillStyle = '#e8f1f5';
  ctx.fillRect(-88, -22, 176, 6);
  ctx.strokeRect(-88, -22, 176, 6);
  roundRect(ctx, 84, -16, 14, 10, 3);
  ctx.fill();
  ctx.stroke();

  // Whitewall wheels
  for (const wx of [-54, 52]) {
    ctx.fillStyle = '#14171f';
    ctx.beginPath();
    ctx.arc(wx, -2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2f0e6';
    ctx.beginPath();
    ctx.arc(wx, -2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#aeb8c4';
    ctx.beginPath();
    ctx.arc(wx, -2, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawHitSpark(ctx, fx) {
  const t = 1 - fx.life / fx.maxLife;
  ctx.save();
  ctx.translate(fx.x, fx.y);
  ctx.globalAlpha = Math.max(0, 1 - t * 0.9);

  if (fx.kind === 'explosion') {
    const r = 18 + t * 68;
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
    grad.addColorStop(0, '#fff7c2');
    grad.addColorStop(0.45, '#ff8c24');
    grad.addColorStop(0.8, '#d9261c');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic Capcom comic-book starburst!
    const spikes = 8;
    const outer = (fx.heavy ? 36 : 24) * (0.7 + t * 0.65);
    const inner = outer * 0.42;
    ctx.fillStyle = fx.heavy ? '#ff6a1a' : '#ffe169';
    ctx.strokeStyle = '#0c0a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / spikes + fx.rot;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, inner * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
