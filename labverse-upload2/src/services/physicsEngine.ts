// src/services/physicsEngine.ts
// Mathematical physics engine with unit-tested verified formulas for KHTN 6-12 GDPT 2018

export const physicsEngine = {
  /**
   * 1. Mặt phẳng nghiêng có ma sát
   * Điều kiện đứng yên: nếu tan(theta) <= mu_s -> a = 0 (vật không trượt)
   * Khi trượt: a = g * (sin(theta) - mu_k * cos(theta))
   * Lưu ý khoa học: gia tốc a hoàn toàn độc lập với khối lượng m của vật!
   */
  calculateInclinedPlaneMotion(params: {
    angleDegrees: number;
    muStatic: number;
    muKinetic: number;
    massKg: number;
    g?: number; // default 9.8 m/s^2, or 10
  }): {
    isStationary: boolean;
    acceleration: number; // m/s^2
    normalForce: number; // N
    frictionForce: number; // N
    gravityParallel: number; // N
    proofNote: string;
  } {
    const g = params.g ?? 9.8;
    const rad = (params.angleDegrees * Math.PI) / 180;
    const sinTheta = Math.sin(rad);
    const cosTheta = Math.cos(rad);

    const normalForce = params.massKg * g * cosTheta;
    const gravityParallel = params.massKg * g * sinTheta;

    // Check static friction condition: tan(theta) <= mu_s
    const tanTheta = Math.tan(rad);
    if (tanTheta <= params.muStatic) {
      return {
        isStationary: true,
        acceleration: 0,
        normalForce,
        frictionForce: gravityParallel, // Static friction matches parallel force
        gravityParallel,
        proofNote: `Vật đứng yên vì tan(${params.angleDegrees}°) = ${tanTheta.toFixed(3)} ≤ μs (${params.muStatic}). Lực ma sát nghỉ tự điều chỉnh cân bằng với P₁ = ${gravityParallel.toFixed(2)} N.`,
      };
    }

    // Dynamic sliding: a = g * (sin(theta) - mu_k * cos(theta))
    const frictionForce = params.muKinetic * normalForce;
    const acceleration = Math.max(0, g * (sinTheta - params.muKinetic * cosTheta));

    return {
      isStationary: false,
      acceleration,
      normalForce,
      frictionForce,
      gravityParallel,
      proofNote: `Gia tốc a = g·(sinθ - μk·cosθ) = ${acceleration.toFixed(2)} m/s². Lưu ý: a KHÔNG phụ thuộc vào khối lượng m = ${params.massKg} kg.`,
    };
  },

  /**
   * 2. Động học chuyển động thẳng biến đổi đều & Rơi tự do & Ném ngang
   */
  calculateKinematics(v0: number, a: number, t: number): { velocity: number; displacement: number } {
    const velocity = v0 + a * t;
    const displacement = v0 * t + 0.5 * a * t * t;
    return { velocity, displacement };
  },

  calculateFreeFall(h: number, g: number = 9.8): { timeToGround: number; impactVelocity: number } {
    const timeToGround = Math.sqrt((2 * h) / g);
    const impactVelocity = g * timeToGround; // or Math.sqrt(2 * g * h)
    return { timeToGround, impactVelocity };
  },

  calculateHorizontalProjectile(v0: number, h: number, g: number = 9.8): {
    timeOfFlight: number;
    range: number;
    impactVelocity: number;
    impactAngleDeg: number;
  } {
    const timeOfFlight = Math.sqrt((2 * h) / g);
    const range = v0 * timeOfFlight;
    const vy = g * timeOfFlight;
    const impactVelocity = Math.sqrt(v0 * v0 + vy * vy);
    const impactAngleDeg = (Math.atan(vy / v0) * 180) / Math.PI;
    return { timeOfFlight, range, impactVelocity, impactAngleDeg };
  },

  /**
   * 3. Mạch điện Ohm (Nối tiếp & Song song)
   */
  calculateSeriesCircuit(resistors: number[], voltage: number): {
    totalResistance: number;
    current: number;
    voltages: number[];
    powers: number[];
    totalPower: number;
  } {
    const totalResistance = resistors.reduce((sum, r) => sum + r, 0);
    const current = totalResistance > 0 ? voltage / totalResistance : 0;
    const voltages = resistors.map(r => current * r);
    const powers = voltages.map((u, idx) => u * current);
    const totalPower = voltage * current;
    return { totalResistance, current, voltages, powers, totalPower };
  },

  calculateParallelCircuit(resistors: number[], voltage: number): {
    totalResistance: number;
    totalCurrent: number;
    currents: number[];
    powers: number[];
    totalPower: number;
  } {
    let invSum = 0;
    resistors.forEach(r => {
      if (r > 0) invSum += 1 / r;
    });
    const totalResistance = invSum > 0 ? 1 / invSum : 0;
    const currents = resistors.map(r => (r > 0 ? voltage / r : 0));
    const totalCurrent = currents.reduce((sum, i) => sum + i, 0);
    const powers = currents.map(i => voltage * i);
    const totalPower = voltage * totalCurrent;
    return { totalResistance, totalCurrent, currents, powers, totalPower };
  },

  /**
   * 4. Quang hình học: Khúc xạ Snell & Thấu kính mỏng
   */
  calculateRefraction(n1: number, n2: number, incidentAngleDeg: number): {
    canRefract: boolean;
    refractedAngleDeg?: number;
    criticalAngleDeg?: number;
    isTotalInternalReflection: boolean;
  } {
    const iRad = (incidentAngleDeg * Math.PI) / 180;
    const sinI = Math.sin(iRad);

    // Critical angle check if n1 > n2
    let criticalAngleDeg: number | undefined;
    if (n1 > n2) {
      criticalAngleDeg = (Math.asin(n2 / n1) * 180) / Math.PI;
      if (incidentAngleDeg > criticalAngleDeg) {
        return {
          canRefract: false,
          criticalAngleDeg,
          isTotalInternalReflection: true,
        };
      }
    }

    const sinR = (n1 * sinI) / n2;
    if (sinR > 1.0) {
      return {
        canRefract: false,
        criticalAngleDeg,
        isTotalInternalReflection: true,
      };
    }

    const rRad = Math.asin(sinR);
    const refractedAngleDeg = (rRad * 180) / Math.PI;
    return {
      canRefract: true,
      refractedAngleDeg,
      criticalAngleDeg,
      isTotalInternalReflection: false,
    };
  },

  calculateThinLens(focalLength: number, objectDistance: number): {
    imageDistance: number;
    magnification: number;
    isRealImage: boolean;
    isUpright: boolean;
  } {
    // 1/f = 1/d + 1/d' => d' = (d * f) / (d - f)
    if (objectDistance === focalLength) {
      return {
        imageDistance: Infinity,
        magnification: Infinity,
        isRealImage: false,
        isUpright: false,
      };
    }

    const imageDistance = (objectDistance * focalLength) / (objectDistance - focalLength);
    const magnification = -imageDistance / objectDistance;
    const isRealImage = imageDistance > 0;
    const isUpright = magnification > 0;

    return {
      imageDistance,
      magnification,
      isRealImage,
      isUpright,
    };
  },

  /**
   * 5. Dao động điều hòa & Sóng
   */
  calculateSimplePendulumPeriod(lengthMeters: number, g: number = 9.8): number {
    return 2 * Math.PI * Math.sqrt(lengthMeters / g);
  },

  calculateSpringPendulumPeriod(massKg: number, springConstantK: number): number {
    return 2 * Math.PI * Math.sqrt(massKg / springConstantK);
  },

  /**
   * 6. Phóng xạ hạt nhân: Lý thuyết & Monte-Carlo ngẫu nhiên
   */
  calculateRadioactiveDecay(N0: number, halfLifeT: number, elapsedTime: number): {
    theoreticalRemaining: number;
    decayFraction: number;
  } {
    const theoreticalRemaining = N0 * Math.pow(2, -elapsedTime / halfLifeT);
    const decayFraction = 1 - theoreticalRemaining / N0;
    return { theoreticalRemaining, decayFraction };
  },

  simulateStochasticDecay(totalAtoms: number, halfLifeT: number, dt: number): number {
    // Probability of decay in dt: p = 1 - exp(-lambda * dt) ~= lambda * dt = (ln(2) / T) * dt
    const lambda = Math.LN2 / halfLifeT;
    const probPerAtom = 1 - Math.exp(-lambda * dt);
    let remaining = totalAtoms;
    for (let i = 0; i < totalAtoms; i++) {
      if (Math.random() < probPerAtom) {
        remaining--;
      }
    }
    return remaining;
  },
};

