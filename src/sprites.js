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

function drawJointedLimb(ctx, x1, y1, xm, ym, x2, y2, w1, w2, col1, col2, hiCol = null) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Upper segment outline
  ctx.strokeStyle = '#0a090d';
  ctx.lineWidth = w1 + 4;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(xm, ym);
  ctx.stroke();

  // Lower segment outline
  ctx.lineWidth = w2 + 4;
  ctx.beginPath();
  ctx.moveTo(xm, ym);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Upper segment fill
  ctx.strokeStyle = col1;
  ctx.lineWidth = w1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(xm, ym);
  ctx.stroke();

  // Lower segment fill
  ctx.strokeStyle = col2;
  ctx.lineWidth = w2;
  ctx.beginPath();
  ctx.moveTo(xm, ym);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  if (hiCol) {
    ctx.strokeStyle = hiCol;
    ctx.lineWidth = Math.max(2, w1 * 0.28);
    ctx.beginPath();
    ctx.moveTo(x1 - 1, y1 - 1);
    ctx.lineTo(xm - 1, ym - 1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBoot(ctx, x, y, color, flash) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = flash ? '#fff' : color;
  ctx.strokeStyle = '#0a090d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-8, -7);
  ctx.lineTo(6, -7);
  ctx.lineTo(13, -1);
  ctx.lineTo(13, 3);
  ctx.lineTo(-8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!flash) {
    ctx.fillStyle = '#e8e4d8';
    ctx.fillRect(-7, 0, 19, 2.5);
  }
  ctx.restore();
}

function drawBrawlerBody(ctx, cfg, pose, bob, flash, time) {
  const { bulky, jacket, jacketHi, shirt, pants, skin, hair, accent, shoes, sleeve, style } = cfg;
  const tw = 34 * bulky;

  // Back leg (knee-bent martial arts stance)
  drawJointedLimb(
    ctx,
    -8 * bulky, -40 - bob,
    pose.bk.x, pose.bk.y - bob,
    pose.bf.x, pose.bf.y,
    13 * bulky, 11 * bulky,
    flash ? '#fff' : pants,
    flash ? '#fff' : pants
  );
  drawBoot(ctx, pose.bf.x, pose.bf.y, shoes, flash);

  // Back arm
  drawJointedLimb(
    ctx,
    -13 * bulky, -68 - bob,
    pose.be.x, pose.be.y - bob,
    pose.bh.x, pose.bh.y - bob,
    10.5 * bulky, 9 * bulky,
    flash ? '#fff' : sleeve,
    flash ? '#fff' : skin
  );
  ctx.fillStyle = flash ? '#fff' : accent;
  ctx.strokeStyle = '#0a090d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pose.bh.x, pose.bh.y - bob, 5.8 * bulky, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front leg
  drawJointedLimb(
    ctx,
    8 * bulky, -40 - bob,
    pose.fk.x, pose.fk.y - bob,
    pose.ff.x, pose.ff.y,
    13.5 * bulky, 11.5 * bulky,
    flash ? '#fff' : pants,
    flash ? '#fff' : pants,
    flash ? null : 'rgba(255,255,255,0.18)'
  );
  drawBoot(ctx, pose.ff.x, pose.ff.y, shoes, flash);

  // Pelvis / Waist
  ctx.fillStyle = flash ? '#fff' : pants;
  ctx.strokeStyle = '#0a090d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-13 * bulky, -44 - bob);
  ctx.lineTo(13 * bulky, -44 - bob);
  ctx.lineTo(11 * bulky, -35 - bob);
  ctx.lineTo(-11 * bulky, -35 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // V-Tapered Heroic Torso
  ctx.fillStyle = flash ? '#fff' : shirt;
  ctx.beginPath();
  ctx.moveTo(-tw * 0.52, -74 - bob);
  ctx.lineTo(tw * 0.52, -74 - bob);
  ctx.lineTo(tw * 0.36, -42 - bob);
  ctx.lineTo(-tw * 0.36, -42 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Comic pec/ab shading lines on shirt/chest
  if (!flash) {
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -62 - bob);
    ctx.lineTo(5, -62 - bob);
    ctx.moveTo(0, -62 - bob);
    ctx.lineTo(0, -48 - bob);
    ctx.stroke();
  }

  // Open Jacket / Tactical Vest Panels with Collars
  ctx.strokeStyle = '#0a090d';
  ctx.lineWidth = 2.4;
  ctx.fillStyle = flash ? '#fff' : jacket;
  // Left panel
  ctx.beginPath();
  ctx.moveTo(-tw * 0.56, -75 - bob);
  ctx.lineTo(-tw * 0.08, -75 - bob);
  ctx.lineTo(-tw * 0.14, -41 - bob);
  ctx.lineTo(-tw * 0.42, -41 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right panel
  ctx.beginPath();
  ctx.moveTo(tw * 0.12, -75 - bob);
  ctx.lineTo(tw * 0.56, -75 - bob);
  ctx.lineTo(tw * 0.42, -41 - bob);
  ctx.lineTo(tw * 0.16, -41 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rim-lit jacket highlight & popped collar
  if (!flash) {
    ctx.fillStyle = jacketHi;
    ctx.beginPath();
    ctx.moveTo(-tw * 0.52, -73 - bob);
    ctx.lineTo(-tw * 0.34, -73 - bob);
    ctx.lineTo(-tw * 0.36, -45 - bob);
    ctx.lineTo(-tw * 0.44, -45 - bob);
    ctx.closePath();
    ctx.fill();

    // Popped collar
    ctx.fillStyle = jacket;
    ctx.beginPath();
    ctx.moveTo(-12 * bulky, -74 - bob);
    ctx.lineTo(-8 * bulky, -82 - bob);
    ctx.lineTo(9 * bulky, -82 - bob);
    ctx.lineTo(12 * bulky, -74 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Heavy Belt + Buckle
  ctx.fillStyle = '#181412';
  ctx.fillRect(-tw * 0.38, -44 - bob, tw * 0.76, 6);
  ctx.strokeRect(-tw * 0.38, -44 - bob, tw * 0.76, 6);
  ctx.fillStyle = accent;
  ctx.fillRect(0, -44 - bob, 8, 6);

  // Boss1 spiked shoulder pauldron
  if (style === 'boss1' && !flash) {
    ctx.fillStyle = '#535c6b';
    roundRect(ctx, -tw * 0.64, -79 - bob, 19, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d7e0eb';
    ctx.beginPath();
    ctx.moveTo(-tw * 0.6, -79 - bob);
    ctx.lineTo(-tw * 0.56, -89 - bob);
    ctx.lineTo(-tw * 0.5, -79 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Neck
  ctx.fillStyle = flash ? '#fff' : skin;
  ctx.fillRect(-5, -83 - bob, 10, 9);

  // Sculpted Comic-Book Head (angular jaw)
  const hy = -91 - bob;
  ctx.fillStyle = flash ? '#fff' : skin;
  ctx.beginPath();
  ctx.moveTo(-9, hy - 8);
  ctx.lineTo(9, hy - 8);
  ctx.lineTo(11, hy + 2);
  ctx.lineTo(6, hy + 11);
  ctx.lineTo(-5, hy + 11);
  ctx.lineTo(-10, hy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!flash) {
    // Fierce brow & eye
    ctx.fillStyle = '#0a090d';
    ctx.fillRect(2, hy - 2, 7, 2.5);
    ctx.fillStyle = style === 'boss1' ? '#ffae24' : '#ffffff';
    ctx.fillRect(4, hy, 4, 2.2);
    // Nose & grim mouth
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(6, hy + 3, 2, 2);
    ctx.fillRect(2, hy + 7, 5, 1.8);

    // Character-specific hair / headgear / jaw
    if (style === 'knox') {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(-6, hy + 4);
      ctx.lineTo(9, hy + 4);
      ctx.lineTo(7, hy + 12);
      ctx.lineTo(-5, hy + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-10, hy - 11, 20, 6);
    } else if (style === 'punk' || style === 'boss1') {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(-9, hy - 7);
      ctx.lineTo(-2, hy - 23);
      ctx.lineTo(4, hy - 16);
      ctx.lineTo(10, hy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (style === 'boss1') {
        // Riveted steel jaw plate
        ctx.fillStyle = '#6c7585';
        roundRect(ctx, -6, hy + 2, 18, 10, 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (style === 'boss2') {
      // Wild blonde hair + chrome goggles
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(-14, hy + 4);
      ctx.lineTo(-17, hy - 12);
      ctx.lineTo(0, hy - 20);
      ctx.lineTo(14, hy - 10);
      ctx.lineTo(8, hy - 6);
      ctx.lineTo(-8, hy - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c4cfd9';
      roundRect(ctx, -3, hy - 11, 15, 6, 2);
      ctx.fill();
      ctx.stroke();
    } else if (style === 'vega') {
      // Spiky dark hair + fluttering bandana
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(-12, hy - 4);
      ctx.lineTo(-14, hy - 15);
      ctx.lineTo(-3, hy - 19);
      ctx.lineTo(6, hy - 16);
      ctx.lineTo(13, hy - 9);
      ctx.lineTo(-10, hy - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#252a33';
      ctx.fillRect(-10, hy - 8, 21, 4);
      ctx.strokeStyle = '#252a33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, hy - 6);
      ctx.lineTo(-22 - Math.sin(time * 12) * 3, hy - 2);
      ctx.stroke();
    } else if (style === 'gunner') {
      ctx.fillStyle = '#c92f28';
      ctx.fillRect(-10, hy - 10, 22, 6);
      ctx.strokeRect(-10, hy - 10, 22, 6);
    } else {
      // Tariq / tousled action hero hair
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.moveTo(-12, hy - 1);
      ctx.lineTo(-13, hy - 12);
      ctx.lineTo(-3, hy - 17);
      ctx.lineTo(8, hy - 15);
      ctx.lineTo(13, hy - 8);
      ctx.lineTo(6, hy - 6);
      ctx.lineTo(-8, hy - 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Front arm (articulated bicep + forearm + glove)
  drawJointedLimb(
    ctx,
    12 * bulky, -68 - bob,
    pose.fe.x, pose.fe.y - bob,
    pose.fh.x, pose.fh.y - bob,
    11 * bulky, 9.5 * bulky,
    flash ? '#fff' : sleeve,
    flash ? '#fff' : skin,
    flash ? null : 'rgba(255,255,255,0.2)'
  );
  ctx.fillStyle = flash ? '#fff' : accent;
  ctx.strokeStyle = '#0a090d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pose.fh.x, pose.fh.y - bob, 6 * bulky, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// Exact normalized forward-fist grip offsets measured from the 16-bit sprites
const HAND_ANCHORS = {
  tariq: { nx: 0.42, ny: -0.77 },
  knox: { nx: 0.42, ny: -0.77 },
  vega: { nx: 0.41, ny: -0.71 },
  punk: { nx: 0.41, ny: -0.71 },
  knife: { nx: 0.42, ny: -0.77 },
  bruiser: { nx: 0.42, ny: -0.77 },
  gunner: { nx: 0.42, ny: -0.77 },
  boss1: { nx: 0.41, ny: -0.71 },
  boss2: { nx: 0.41, ny: -0.71 },
};

function drawMuzzleFlash(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(18, -11);
  ctx.lineTo(12, -3);
  ctx.lineTo(28, 0);
  ctx.lineTo(12, 3);
  ctx.lineTo(18, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff9c4';
  ctx.beginPath();
  ctx.arc(7, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStrikeImpactCone(ctx, x, y, heavy, isKick) {
  ctx.save();
  ctx.translate(x, y);
  // Kinetic Capcom speed-lines & shockwave burst
  ctx.strokeStyle = heavy ? 'rgba(255, 130, 32, 0.95)' : 'rgba(255, 236, 120, 0.92)';
  ctx.lineWidth = heavy ? 4.5 : 3;
  for (let i = -2; i <= 2; i++) {
    const sy = i * (heavy ? 8 : 6);
    const len = (heavy ? 36 : 26) - Math.abs(i) * 5;
    ctx.beginPath();
    ctx.moveTo(-6, sy * 0.4);
    ctx.lineTo(len, sy);
    ctx.stroke();
  }
  // Bright punch/kick shockwave crescent
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = heavy ? 5 : 3.5;
  ctx.beginPath();
  ctx.arc(8, 0, heavy ? 28 : 20, -0.95, 0.95);
  ctx.stroke();

  if (heavy || isKick) {
    ctx.strokeStyle = 'rgba(255, 215, 70, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(16, 0, heavy ? 38 : 28, -0.75, 0.75);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeldWeapon(ctx, kind, hx, hy, swingAngle, muzzleFlash, scale = 1.0) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(swingAngle);

  // Offset weapon so the handle/grip sits right inside (0, 0) where the fist is!
  const gripOffsets = {
    pipe: { ox: 4, oy: 0 },
    knife: { ox: 4, oy: 0 },
    shotgun: { ox: 4, oy: 1 },
    smg: { ox: 2, oy: 2 },
    dynamite: { ox: 0, oy: 0 },
    chain: { ox: 2, oy: 0 },
    tonfa: { ox: 4, oy: 0 },
  };
  const go = gripOffsets[kind] || { ox: 2, oy: 0 };
  drawWeaponIcon(ctx, kind, go.ox, go.oy, 1, scale);

  // Draw clenched fingers/knuckles OVER the weapon handle so it is visibly held in hand!
  ctx.fillStyle = '#dca074';
  ctx.strokeStyle = '#0c0a0e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-4, -3.5, 8, 7, 2.5);
  ctx.fill();
  ctx.stroke();

  // Gun muzzle flash at barrel tip
  if (muzzleFlash > 0 && (kind === 'shotgun' || kind === 'smg')) {
    drawMuzzleFlash(ctx, kind === 'shotgun' ? 38 * scale : 31 * scale, -2);
  }
  ctx.restore();
}

function computeAttackAnim(state, stateTimer, stateDur, comboStep) {
  const dur = Math.max(0.08, stateDur || 0.24);
  const prog = Math.max(0, Math.min(1, 1 - stateTimer / dur));
  let lungeX = 0;
  let tilt = 0;
  let scaleX = 1;
  let scaleY = 1;
  let weaponAngle = -0.15;
  let showStrike = false;
  let showGhost = false;

  if (state === 'attack') {
    if (prog < 0.22) {
      // Wind-up crouch & pullback
      const t = prog / 0.22;
      lungeX = -8 * t;
      tilt = -0.12 * t;
      scaleX = 0.94;
      scaleY = 1.04;
      weaponAngle = -1.15 * t;
    } else if (prog < 0.68) {
      // Explosive snap impact!
      const t = (prog - 0.22) / 0.46;
      const snap = Math.sin(t * Math.PI);
      const power = comboStep === 3 ? 28 : comboStep === 2 ? 22 : 18;
      lungeX = power * (0.45 + 0.55 * snap);
      tilt = comboStep === 3 ? -0.14 * snap : 0.16 * snap;
      scaleX = 1 + 0.12 * snap;
      scaleY = 1 - 0.06 * snap;
      weaponAngle = -1.1 + t * 2.05; // crisp 115-degree downward slash!
      showStrike = true;
      showGhost = true;
    } else {
      // Smooth follow-through recovery
      const t = (prog - 0.68) / 0.32;
      lungeX = 10 * (1 - t);
      tilt = 0.08 * (1 - t);
      weaponAngle = 0.95 * (1 - t) - 0.15 * t;
    }
  } else if (state === 'dashKick' || state === 'jumpKick') {
    lungeX = 22;
    tilt = -0.28;
    scaleX = 1.14;
    scaleY = 0.92;
    showStrike = true;
    showGhost = true;
  }

  return { lungeX, tilt, scaleX, scaleY, weaponAngle, showStrike, showGhost };
}

function drawPixelSpriteWithGear(ctx, img, targetH, opts = {}) {
  const {
    bob = 0,
    tilt = 0,
    lungeX = 0,
    scaleX = 1,
    scaleY = 1,
    flash = false,
    showGhost = false,
    anchor = null,
    weaponKind = null,
    weaponAngle = -0.15,
    weaponScale = 1.0,
    muzzleFlash = 0,
    showStrike = false,
    heavyStrike = false,
    isKick = false,
  } = opts;

  const aspect = img.width / img.height;
  const dh = targetH;
  const dw = dh * aspect;

  // Capcom-style translucent motion ghost behind fast lunges / dash-kicks
  if (showGhost) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.32;
    ctx.translate(lungeX - 18, -bob);
    ctx.rotate(tilt * 0.7);
    ctx.drawImage(img, -dw / 2, -dh + 4, dw, dh);
    ctx.restore();
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(lungeX, -bob);
  ctx.rotate(tilt);
  ctx.scale(scaleX, scaleY);

  if (flash) {
    ctx.filter = 'brightness(3.2) contrast(1.25)';
  }
  ctx.drawImage(img, -dw / 2, -dh + 4, dw, dh);
  ctx.filter = 'none';

  // Exact fist coordinates INSIDE the sprite's own transformed coordinate space!
  const hx = anchor ? anchor.nx * dw : dw * 0.41;
  const hy = anchor ? anchor.ny * dh + 4 : -dh * 0.74 + 4;

  // Render held weapon locked directly to the fighter's fist
  if (weaponKind) {
    drawHeldWeapon(ctx, weaponKind, hx, hy, weaponAngle, muzzleFlash, weaponScale);
  }

  // Render crisp kinetic strike burst right at the fist or extended foot
  if (showStrike) {
    const sx = isKick ? dw * 0.48 : hx + (weaponKind ? 24 : 10);
    const sy = isKick ? -dh * 0.34 : hy;
    drawStrikeImpactCone(ctx, sx, sy, heavyStrike, isKick);
  }

  ctx.restore();
}

export function drawHero(ctx, p, time, images = {}) {
  const x = p.x;
  const y = p.y;
  const z = p.z;
  const f = p.facing;

  const shadowScale = Math.max(0.55, 1 - z / 240);
  drawShadow(ctx, x, y + 4, 34 * shadowScale, 11 * shadowScale);

  if (p.invuln > 0 && Math.floor(time * 24) % 2 === 0 && p.state !== 'special') {
    return;
  }

  const spriteImg = images[`assets/sprite_${p.def.id}.png`];

  ctx.save();
  ctx.translate(x, y - z);

  // Special aura
  if (p.state === 'special') {
    const pulse = 0.5 + 0.5 * Math.sin(time * 36);
    const grad = ctx.createRadialGradient(0, -56, 12, 0, -56, 92 + pulse * 14);
    grad.addColorStop(0, 'rgba(255, 240, 140, 0.85)');
    grad.addColorStop(0.5, 'rgba(240, 125, 36, 0.48)');
    grad.addColorStop(1, 'rgba(217, 56, 41, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -56, 96 + pulse * 14, 0, Math.PI * 2);
    ctx.fill();
  }

  if (p.state === 'knockdown') {
    ctx.rotate(-f * Math.PI * 0.48);
    ctx.translate(0, -24);
  }

  const spinFlip = p.state === 'special' ? (Math.floor(time * 22) % 2 === 0 ? 1 : -1) : 1;
  ctx.scale(f * spinFlip, 1);

  const isMoving = Math.abs(p.vx) > 10 || Math.abs(p.vy) > 10;
  const walk = isMoving ? Math.sin(time * (p.dashing ? 22 : 14)) : 0;
  const bob = p.state === 'idle' ? Math.sin(time * 5.5) * 2 : Math.abs(walk) * 6;
  const flash = p.hitFlash > 0;

  let tilt = p.dashing ? 0.14 : isMoving ? walk * 0.06 : 0;
  let lungeX = 0;
  let scaleX = isMoving ? 1 + Math.abs(walk) * 0.04 : 1;
  let scaleY = p.state === 'idle' ? 1 + Math.sin(time * 5.5) * 0.015 : isMoving ? 1 - Math.abs(walk) * 0.03 : 1;
  let weaponAngle = -0.15;
  let showStrike = false;
  let showGhost = p.dashing || p.state === 'special';

  if (p.state === 'attack' || p.state === 'dashKick' || p.state === 'jumpKick') {
    const anim = computeAttackAnim(p.state, p.stateTimer, p.stateDur, p.comboStep);
    lungeX = anim.lungeX;
    tilt = anim.tilt;
    scaleX = anim.scaleX;
    scaleY = anim.scaleY;
    weaponAngle = anim.weaponAngle;
    showStrike = anim.showStrike;
    showGhost = anim.showGhost;
  } else if (p.state === 'hurt') {
    lungeX = -12;
    tilt = -0.22;
    scaleX = 0.90;
    scaleY = 1.07;
  }

  const heroH = p.def.id === 'knox' ? 124 : p.def.id === 'vega' ? 114 : 118;
  const isRanged = p.weapon && (p.weapon.kind === 'shotgun' || p.weapon.kind === 'smg');

  if (spriteImg) {
    drawPixelSpriteWithGear(ctx, spriteImg, heroH, {
      bob,
      tilt,
      lungeX: isRanged && p.muzzleFlash > 0 ? -6 : lungeX,
      scaleX,
      scaleY,
      flash,
      showGhost,
      anchor: HAND_ANCHORS[p.def.id],
      weaponKind: p.weapon && p.state !== 'knockdown' ? p.weapon.kind : null,
      weaponAngle: isRanged ? (p.muzzleFlash > 0 ? -0.18 : 0) : weaponAngle,
      weaponScale: 1.05,
      muzzleFlash: p.muzzleFlash || 0,
      showStrike: showStrike && !isRanged,
      heavyStrike: p.comboStep === 3 || p.state === 'dashKick' || p.state === 'jumpKick',
      isKick: p.state === 'dashKick' || p.state === 'jumpKick' || p.comboStep === 3,
    });
  }

  ctx.restore();
}

export function drawEnemy(ctx, e, time, images = {}) {
  const x = e.x;
  const y = e.y;
  const z = e.z;
  const f = e.facing;
  const sc = e.scale || 1;

  const shadowScale = Math.max(0.55, 1 - z / 240);
  drawShadow(ctx, x, y + 4, (e.isDino ? 46 : 32) * sc * shadowScale, 11 * sc * shadowScale);

  if (e.dead && Math.floor(time * 18) % 2 === 0) return;

  const spriteImg = images[`assets/sprite_${e.type}.png`];

  ctx.save();
  ctx.translate(x, y - z);

  // Boss enraged aura
  if (e.enraged) {
    const grad = ctx.createRadialGradient(0, -64 * sc, 12, 0, -64 * sc, 96);
    grad.addColorStop(0, 'rgba(255, 120, 30, 0.6)');
    grad.addColorStop(1, 'rgba(217, 30, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -64 * sc, 96, 0, Math.PI * 2);
    ctx.fill();
  }

  // Telegraph ring before heavy / boss strike
  if (e.telegraph > 0) {
    ctx.strokeStyle = Math.floor(time * 24) % 2 === 0 ? '#ffe169' : '#ff3b2f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -60 * sc, 52 * sc, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (e.state === 'knockdown') {
    ctx.rotate(-f * Math.PI * 0.48);
    ctx.translate(0, -22);
  }

  ctx.scale(f, 1);

  const flash = e.hitFlash > 0;
  const isMoving = Math.abs(e.vx) > 8 || Math.abs(e.vy) > 8;
  const walk = isMoving ? Math.sin(time * 12) : 0;
  const bob = isMoving ? Math.abs(walk) * 5.5 : Math.sin(time * 5) * 1.5;

  let tilt = isMoving ? walk * 0.055 : 0;
  let lungeX = 0;
  let scaleX = 1;
  let scaleY = 1;
  let weaponAngle = -0.1;
  let showStrike = false;
  let showGhost = false;

  if (e.state === 'attack') {
    const anim = computeAttackAnim('attack', e.stateTimer, e.stateDur || 0.36, e.isBoss ? 3 : 1);
    lungeX = anim.lungeX;
    tilt = anim.tilt;
    scaleX = anim.scaleX;
    scaleY = anim.scaleY;
    weaponAngle = anim.weaponAngle;
    showStrike = anim.showStrike;
    showGhost = e.isBoss && anim.showGhost;
  } else if (e.state === 'hurt') {
    lungeX = -12;
    tilt = -0.2;
    scaleX = 0.89;
    scaleY = 1.08;
  }

  const baseHeights = {
    punk: 120,
    knife: 114,
    bruiser: 128,
    gunner: 116,
    raptor: 108,
    triceratops: 110,
    boss1: 146,
    boss2: 124,
    boss3: 162,
  };
  const targetH = baseHeights[e.type] || 116;

  const enemyWeapon =
    e.state === 'knockdown'
      ? null
      : e.type === 'knife'
      ? 'knife'
      : e.type === 'gunner'
      ? 'shotgun'
      : e.type === 'boss1'
      ? 'chain'
      : e.type === 'boss2'
      ? 'tonfa'
      : null;

  if (spriteImg) {
    drawPixelSpriteWithGear(ctx, spriteImg, targetH, {
      bob,
      tilt,
      lungeX: e.type === 'gunner' && e.state === 'attack' ? -5 : lungeX,
      scaleX,
      scaleY,
      flash,
      showGhost,
      anchor: HAND_ANCHORS[e.type],
      weaponKind: enemyWeapon,
      weaponAngle: e.type === 'gunner' ? 0 : weaponAngle,
      weaponScale: e.type === 'boss1' ? 1.15 : 1.0,
      muzzleFlash: e.type === 'gunner' && e.state === 'attack' && e.stateTimer > 0.2 ? 0.1 : 0,
      showStrike: showStrike && e.type !== 'gunner',
      heavyStrike: e.isBoss || e.isDino || e.type === 'bruiser',
      isKick: false,
    });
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
