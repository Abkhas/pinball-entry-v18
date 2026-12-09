// Steam jets, sparks and ball trails: the foundry breathing. Particles are
// pure decoration — they never touch the physics.
export function createParticles() {
  return [];
}

export function burst(parts, x, y, n, color, speed = 260) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.6);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.5 + Math.random() * 0.5, max: 1, color, r: 2 + Math.random() * 3 });
  }
}

export function steamJet(parts, x, y) {
  for (let i = 0; i < 3; i++) {
    parts.push({ x: x + (Math.random() - 0.5) * 20, y, vx: (Math.random() - 0.5) * 40, vy: -120 - Math.random() * 120, life: 0.8 + Math.random() * 0.6, max: 1.4, color: '#cfd8dc', r: 4 + Math.random() * 5 });
  }
}

export function stepParticles(parts, dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) {
      parts.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy -= 40 * dt;
  }
}

export function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
