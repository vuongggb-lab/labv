// src/services/biologyEngine.ts
// Mathematical & biological models for KHTN 6-12 Biology Labs

export const biologyEngine = {
  /**
   * 1. Độ phóng đại kính hiển vi quang học
   */
  calculateMicroscopeMagnification(eyepieceMagnification: number, objectiveMagnification: number): {
    totalMagnification: number;
    resolvedFieldOfViewMm: number;
    guidance: string;
  } {
    const totalMagnification = eyepieceMagnification * objectiveMagnification;
    // Approximate field of view in mm (field number ~ 20mm / mag)
    const resolvedFieldOfViewMm = 20 / totalMagnification;
    return {
      totalMagnification,
      resolvedFieldOfViewMm,
      guidance: `Độ phóng đại tổng = Thị kính (${eyepieceMagnification}x) × Vật kính (${objectiveMagnification}x) = ${totalMagnification} lần. Đường kính vi trường quan sát khoảng ${resolvedFieldOfViewMm.toFixed(3)} mm (${(resolvedFieldOfViewMm * 1000).toFixed(0)} μm).`,
    };
  },

  /**
   * 2. Quang hợp & Yếu tố giới hạn (Định luật Liebig)
   * Biến: cường độ sáng I (lux), nồng độ CO2 (ppm), nhiệt độ T (°C)
   */
  calculatePhotosyntheticRate(params: {
    lightIntensityLux: number; // 0 to 50,000 lux
    co2ConcentrationPpm: number; // 0 to 2000 ppm
    temperatureCelsius: number; // 0 to 50 °C
  }): {
    relativeRate: number; // 0 to 100%
    limitingFactor: 'light' | 'co2' | 'temperature' | 'none';
    oxygenBubblesPerMinute: number;
    explanation: string;
  } {
    // Light saturation curve: Michaelis-Menten type (half-saturation ~ 10,000 lux)
    const lightFactor = params.lightIntensityLux / (params.lightIntensityLux + 8000);

    // CO2 saturation curve (half-saturation ~ 400 ppm)
    const co2Factor = params.co2ConcentrationPpm / (params.co2ConcentrationPpm + 350);

    // Temperature optimum bell curve (peak ~ 30°C, drops to 0 at <= 5°C or >= 45°C)
    let tempFactor = 0;
    if (params.temperatureCelsius >= 5 && params.temperatureCelsius <= 45) {
      const delta = Math.abs(params.temperatureCelsius - 30);
      tempFactor = Math.max(0, 1 - Math.pow(delta / 16, 2));
    }

    // Liebig's Law of the Minimum: the overall rate is limited by the smallest factor
    const factors = [
      { name: 'light' as const, val: lightFactor, label: 'Cường độ ánh sáng' },
      { name: 'co2' as const, val: co2Factor, label: 'Nồng độ CO₂' },
      { name: 'temperature' as const, val: tempFactor, label: 'Nhiệt độ' },
    ];
    factors.sort((a, b) => a.val - b.val);

    const minFactor = factors[0];
    const combinedRate = Math.min(lightFactor, co2Factor) * tempFactor;
    const relativeRate = Math.round(combinedRate * 100);
    const oxygenBubblesPerMinute = Math.round(combinedRate * 60);

    return {
      relativeRate,
      limitingFactor: combinedRate > 0.85 ? 'none' : minFactor.name,
      oxygenBubblesPerMinute,
      explanation:
        tempFactor <= 0.05
          ? 'Quang hợp ngưng trệ do nhiệt độ quá lạnh hoặc quá nóng làm enzyme quang hợp (Rubisco) bị biến tính mất hoạt tính!'
          : `Yếu tố giới hạn hiện tại là: ${minFactor.label}. Để tăng tốc độ quang hợp, cần ưu tiên nâng cao yếu tố này trước.`,
    };
  },

  /**
   * 3. Hoạt tính Enzyme theo Nhiệt độ và pH
   */
  calculateEnzymeActivity(params: {
    enzymeType: 'pepsin' | 'trypsin' | 'salivary_amylase';
    temperature: number; // °C
    ph: number;
  }): {
    relativeActivityPercent: number; // 0 to 100%
    isDenatured: boolean;
    description: string;
  } {
    const configs = {
      pepsin: { optPh: 1.8, phTolerance: 1.2, optTemp: 37, maxTemp: 55, name: 'Pepsin dạ dày' },
      trypsin: { optPh: 8.0, phTolerance: 1.5, optTemp: 37, maxTemp: 60, name: 'Trypsin ruột non' },
      salivary_amylase: { optPh: 6.8, phTolerance: 1.3, optTemp: 37, maxTemp: 55, name: 'Amylase nước bọt' },
    };

    const cfg = configs[params.enzymeType];

    // Check permanent heat denaturation
    if (params.temperature > cfg.maxTemp) {
      return {
        relativeActivityPercent: 0,
        isDenatured: true,
        description: `${cfg.name} đã bị biến tính nhiệt vĩnh viễn (các liên kết hydro và cấu trúc bậc 3, bậc 4 của protein bị phá vỡ hoàn toàn).`,
      };
    }

    // Temperature factor (bell curve up to optTemp, drops fast past optTemp)
    let tempFactor = 0;
    if (params.temperature >= 0 && params.temperature <= cfg.maxTemp) {
      if (params.temperature <= cfg.optTemp) {
        tempFactor = Math.pow(params.temperature / cfg.optTemp, 2);
      } else {
        tempFactor = 1 - Math.pow((params.temperature - cfg.optTemp) / (cfg.maxTemp - cfg.optTemp), 2);
      }
    }

    // pH factor (symmetric bell curve around optimal pH)
    const phDiff = Math.abs(params.ph - cfg.optPh);
    const phFactor = Math.max(0, 1 - Math.pow(phDiff / cfg.phTolerance, 2));

    const totalActivity = Math.round(Math.max(0, tempFactor * phFactor * 100));

    return {
      relativeActivityPercent: totalActivity,
      isDenatured: false,
      description: `Hoạt tính ${cfg.name}: ${totalActivity}%. pH tối ưu = ${cfg.optPh}, Nhiệt độ tối ưu = ${cfg.optTemp}°C.`,
    };
  },

  /**
   * 4. Thẩm thấu và Hiện tượng Co nguyên sinh (Tế bào thực vật)
   */
  calculateOsmosisEffect(externalSoluteConcentrationM: number, cellInternalConcentrationM: number = 0.3): {
    tonicity: 'hypotonic' | 'isotonic' | 'hypertonic';
    tonicityVi: string;
    waterNetFlow: 'into_cell' | 'equilibrium' | 'out_of_cell';
    phenomenon: string;
    vacuoleShrinkRatio: number; // 1.0 = normal, 0.4 = plasmolysis, 1.2 = turgid
  } {
    const diff = externalSoluteConcentrationM - cellInternalConcentrationM;

    if (Math.abs(diff) < 0.05) {
      return {
        tonicity: 'isotonic',
        tonicityVi: 'Dung dịch đẳng trương',
        waterNetFlow: 'equilibrium',
        phenomenon: 'Trạng thái cân bằng động: lượng nước đi vào bằng lượng nước đi ra. Tế bào giữ nguyên hình dạng bình thường.',
        vacuoleShrinkRatio: 1.0,
      };
    }

    if (diff > 0) {
      // Hypertonic: Water flows out, Plasmolysis occurs
      const shrinkRatio = Math.max(0.35, 1.0 - diff * 0.7);
      return {
        tonicity: 'hypertonic',
        tonicityVi: 'Dung dịch ưu trương (nồng độ chất tan bên ngoài cao hơn)',
        waterNetFlow: 'out_of_cell',
        phenomenon: 'Hiện tượng CO NGUYÊN SINH: Nước thẩm thấu từ tế bào ra ngoài, không bào co nhỏ lại, màng sinh chất tách rời khỏi thành tế bào cellulose.',
        vacuoleShrinkRatio: shrinkRatio,
      };
    }

    // Hypotonic: Water flows in, Turgor pressure increases
    return {
      tonicity: 'hypotonic',
      tonicityVi: 'Dung dịch nhược trương (nước cất / nồng độ chất tan loãng)',
      waterNetFlow: 'into_cell',
      phenomenon: 'Tế bào TRƯƠNG NƯỚC (tăng áp suất trương nước): Nước thẩm thấu ồ ạt vào tế bào, không bào căng phồng ép sát màng vào thành tế bào nhưng KHÔNG vỡ nhờ có thành cellulose bảo vệ.',
      vacuoleShrinkRatio: 1.2,
    };
  },

  /**
   * 5. Lai di truyền Mendel với sai số thống kê mẫu nhỏ và hội tụ mẫu lớn
   */
  simulateMendelMonohybridCross(sampleSize: number): {
    sampleSize: number;
    dominantCount: number; // Phenotype A- (3/4)
    recessiveCount: number; // Phenotype aa (1/4)
    empiricalRatio: string;
    theoreticalRatio: string;
    convergenceNote: string;
  } {
    let dominantCount = 0;
    let recessiveCount = 0;

    for (let i = 0; i < sampleSize; i++) {
      // Parents: Aa x Aa => 25% AA, 50% Aa, 25% aa => 75% dominant, 25% recessive
      const isDominant = Math.random() < 0.75;
      if (isDominant) dominantCount++;
      else recessiveCount++;
    }

    const calculatedRatio = recessiveCount > 0 ? (dominantCount / recessiveCount).toFixed(2) : '∞';

    let convergenceNote = '';
    if (sampleSize <= 20) {
      convergenceNote = `Với kích thước mẫu rất nhỏ (N = ${sampleSize}), sai lệch ngẫu nhiên biểu hiện rất rõ (tỉ lệ thực tế ${calculatedRatio}:1 lệch so với 3:1). Đây là bản chất xác suất thống kê!`;
    } else if (sampleSize < 200) {
      convergenceNote = `Với mẫu trung bình (N = ${sampleSize}), tỉ lệ ${calculatedRatio}:1 bắt đầu tiến gần về mốc 3:1 lý thuyết.`;
    } else {
      convergenceNote = `Định luật số lớn: Khi kích thước mẫu tăng lên N = ${sampleSize}, tỉ lệ thực nghiệm (${calculatedRatio}:1) hội tụ xấp xỉ gần như tuyệt đối về tỉ lệ 3:1 của Mendel!`;
    }

    return {
      sampleSize,
      dominantCount,
      recessiveCount,
      empiricalRatio: `${calculatedRatio} : 1`,
      theoreticalRatio: '3 : 1',
      convergenceNote,
    };
  },
};

