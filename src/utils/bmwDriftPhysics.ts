export interface DriftState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  angVel: number;
  steer: number;
  slipAngle: number;
  rpm: number;
  t: number;
}

export interface DriftTarget {
  x: number;
  y: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function wrapAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

export function createInitialDriftState(): DriftState {
  return {
    x: 0.34,
    y: 0.54,
    vx: 0.18,
    vy: -0.22,
    heading: -0.58,
    angVel: 0.85,
    steer: 0.38,
    slipAngle: -0.52,
    rpm: 5600,
    t: 0.4,
  };
}

export function stepDriftState(
  prev: DriftState,
  rawDt: number,
  target: DriftTarget | null = null,
  boost = false,
): DriftState {
  const dt = clamp(rawDt, 0.001, 0.05);
  const t = prev.t + dt * (boost ? 1.25 : 0.92);

  // Smooth figure-8 sanctuary orbit when pointer isn't steering
  const aimX = target
    ? clamp(target.x, 0.2, 0.8)
    : 0.5 + 0.23 * Math.sin(t * 0.95);
  const aimY = target
    ? clamp(target.y, 0.24, 0.78)
    : 0.54 + 0.16 * Math.sin(t * 1.9);

  const dx = aimX - prev.x;
  const dy = aimY - prev.y;
  const dist = Math.hypot(dx, dy);
  const desiredHeading = Math.atan2(dy, dx);
  const headingErr = wrapAngle(desiredHeading - prev.heading);

  // Strong yaw initiation + damped tail swing gives sustained high slip angles
  const yawDrive = headingErr * (boost ? 11.5 : 8.5) - prev.angVel * (boost ? 3.2 : 3.8);
  const angVel = clamp(prev.angVel + yawDrive * dt, -4.2, 4.2);
  const heading = wrapAngle(prev.heading + angVel * dt);

  const cosH = Math.cos(heading);
  const sinH = Math.sin(heading);

  // Project world velocity into car local frame (forward & lateral slide)
  let fwd = prev.vx * cosH + prev.vy * sinH;
  let lat = -prev.vx * sinH + prev.vy * cosH;

  // Engine thrust & cornering speed modulation
  const targetSpeed = boost ? 0.52 : 0.36;
  const cornerThrottle = clamp(dist * 2.4, 0.45, 1.0);
  fwd += (targetSpeed * cornerThrottle - fwd) * Math.min(1, dt * (boost ? 4.8 : 3.4));

  // Rear traction loss allows authentic sideways slide during yaw
  const lateralGrip = boost ? 1.65 : 2.35;
  lat -= angVel * fwd * dt * 0.55;
  lat *= Math.exp(-lateralGrip * dt);

  let vx = fwd * cosH - lat * sinH;
  let vy = fwd * sinH + lat * cosH;

  let x = prev.x + vx * dt;
  let y = prev.y + vy * dt;

  // Soft sanctuary stone-wall boundary cushion
  if (x < 0.15) {
    x = 0.15;
    vx = Math.abs(vx) * 0.65;
  } else if (x > 0.85) {
    x = 0.85;
    vx = -Math.abs(vx) * 0.65;
  }
  if (y < 0.2) {
    y = 0.2;
    vy = Math.abs(vy) * 0.65;
  } else if (y > 0.82) {
    y = 0.82;
    vy = -Math.abs(vy) * 0.65;
  }

  const speed = Math.hypot(vx, vy);
  const velHeading = speed > 0.02 ? Math.atan2(vy, vx) : heading;
  const slipAngle = speed > 0.02 ? wrapAngle(heading - velHeading) : 0;

  // Authentic counter-steer: front wheels point opposite the tail slide
  const targetSteer = clamp(-slipAngle * 0.85, -0.56, 0.56);
  const steer = prev.steer + (targetSteer - prev.steer) * Math.min(1, dt * 12);

  const slipBoost = Math.min(1, Math.abs(slipAngle) / 0.75);
  const targetRpm = 3100 + slipBoost * 3400 + (boost ? 1700 : 400);
  const rpm = Math.round(prev.rpm + (targetRpm - prev.rpm) * Math.min(1, dt * 9));

  return { x, y, vx, vy, heading, angVel, steer, slipAngle, rpm, t };
}
