// src/services/validationService.ts
// Automated validation tool for scientific accuracy, atom balance, charge balance, and schema compliance

import { ChemicalReactionData, VerificationStatus } from '../types/curriculum';

export interface EquationValidationResult {
  isValid: boolean;
  isAtomBalanced: boolean;
  isChargeBalanced: boolean;
  lhsAtoms: Record<string, number>;
  rhsAtoms: Record<string, number>;
  lhsCharge: number;
  rhsCharge: number;
  atomMismatches: { element: string; left: number; right: number }[];
  chargeMismatch: boolean;
  errors: string[];
}

export interface SchemaValidationResult {
  isValid: boolean;
  missingFields: string[];
  warnings: string[];
  recommendedStatus: VerificationStatus;
}

/**
 * Parses an individual species formula including charge and coefficient
 * e.g., "2Fe^3+", "3SO4^2-", "Cu(OH)2", "OH^-", "2H2O"
 */
export function parseSpeciesWithCharge(rawSpecies: string): {
  coefficient: number;
  atoms: Record<string, number>;
  charge: number;
} {
  let cleaned = rawSpecies.trim();
  // Strip state annotations like (aq), (s), (g), (l), ↓, ↑
  cleaned = cleaned.replace(/\((aq|s|l|g)\)/gi, '').replace(/[↓↑]/g, '').trim();

  if (!cleaned) {
    return { coefficient: 0, atoms: {}, charge: 0 };
  }

  // Parse leading coefficient
  const coeffMatch = cleaned.match(/^(\d+)(.*)$/);
  let coefficient = 1;
  let formulaWithoutCoeff = cleaned;

  if (coeffMatch) {
    coefficient = parseInt(coeffMatch[1], 10);
    formulaWithoutCoeff = coeffMatch[2].trim();
  }

  // Parse charge notation (e.g. ^2+, ^2-, 2+, 2-, ^+, ^-, +, -)
  let unitCharge = 0;
  const chargeMatch = formulaWithoutCoeff.match(/(?:\^|\b)?(\d*)([+-])$/);

  let pureFormula = formulaWithoutCoeff;
  if (chargeMatch) {
    const chargeMagStr = chargeMatch[1];
    const sign = chargeMatch[2] === '+' ? 1 : -1;
    const magnitude = chargeMagStr ? parseInt(chargeMagStr, 10) : 1;
    unitCharge = sign * magnitude;
    pureFormula = formulaWithoutCoeff.substring(0, chargeMatch.index).replace(/\^$/, '').trim();
  }

  // Parse atoms in pure formula using stack for parentheses
  const stack: Record<string, number>[] = [{}];
  let i = 0;
  const n = pureFormula.length;

  while (i < n) {
    const ch = pureFormula[i];

    if (ch === '(' || ch === '[') {
      stack.push({});
      i++;
    } else if (ch === ')' || ch === ']') {
      i++;
      let multStr = '';
      while (i < n && /\d/.test(pureFormula[i])) {
        multStr += pureFormula[i];
        i++;
      }
      const mult = multStr ? parseInt(multStr, 10) : 1;
      const top = stack.pop() || {};
      const current = stack[stack.length - 1];

      for (const [elem, count] of Object.entries(top)) {
        current[elem] = (current[elem] || 0) + count * mult;
      }
    } else if (/[A-Z]/.test(ch)) {
      let elem = ch;
      i++;
      if (i < n && /[a-z]/.test(pureFormula[i])) {
        elem += pureFormula[i];
        i++;
      }
      let countStr = '';
      while (i < n && /\d/.test(pureFormula[i])) {
        countStr += pureFormula[i];
        i++;
      }
      const count = countStr ? parseInt(countStr, 10) : 1;
      const current = stack[stack.length - 1];
      current[elem] = (current[elem] || 0) + count;
    } else {
      i++;
    }
  }

  const baseAtoms = stack[0] || {};
  const totalAtoms: Record<string, number> = {};
  for (const [elem, count] of Object.entries(baseAtoms)) {
    totalAtoms[elem] = count * coefficient;
  }

  return {
    coefficient,
    atoms: totalAtoms,
    charge: unitCharge * coefficient,
  };
}

/**
 * Validates whether an entire reaction equation is balanced in both atoms and charges
 */
export function validateReactionEquation(equationStr: string): EquationValidationResult {
  const arrowRegex = /->|-->|=>|→|⇌|=/;
  if (!arrowRegex.test(equationStr)) {
    return {
      isValid: false,
      isAtomBalanced: false,
      isChargeBalanced: false,
      lhsAtoms: {},
      rhsAtoms: {},
      lhsCharge: 0,
      rhsCharge: 0,
      atomMismatches: [],
      chargeMismatch: false,
      errors: ['Phương trình thiếu dấu mũi tên chuyển hóa (→ hoặc -> hoặc ⇌).'],
    };
  }

  const [lhsRaw, rhsRaw] = equationStr.split(arrowRegex);
  const lhsParts = lhsRaw.split('+').map(s => s.trim()).filter(Boolean);
  const rhsParts = rhsRaw.split('+').map(s => s.trim()).filter(Boolean);

  const lhsAtoms: Record<string, number> = {};
  let lhsCharge = 0;
  for (const part of lhsParts) {
    const parsed = parseSpeciesWithCharge(part);
    lhsCharge += parsed.charge;
    for (const [el, count] of Object.entries(parsed.atoms)) {
      lhsAtoms[el] = (lhsAtoms[el] || 0) + count;
    }
  }

  const rhsAtoms: Record<string, number> = {};
  let rhsCharge = 0;
  for (const part of rhsParts) {
    const parsed = parseSpeciesWithCharge(part);
    rhsCharge += parsed.charge;
    for (const [el, count] of Object.entries(parsed.atoms)) {
      rhsAtoms[el] = (rhsAtoms[el] || 0) + count;
    }
  }

  const allElements = new Set([...Object.keys(lhsAtoms), ...Object.keys(rhsAtoms)]);
  const atomMismatches: { element: string; left: number; right: number }[] = [];

  allElements.forEach(el => {
    const left = lhsAtoms[el] || 0;
    const right = rhsAtoms[el] || 0;
    if (left !== right) {
      atomMismatches.push({ element: el, left, right });
    }
  });

  const chargeMismatch = lhsCharge !== rhsCharge;
  const isAtomBalanced = atomMismatches.length === 0;
  const isChargeBalanced = !chargeMismatch;
  const isValid = isAtomBalanced && isChargeBalanced;

  const errors: string[] = [];
  if (!isAtomBalanced) {
    atomMismatches.forEach(m => {
      errors.push(`Lệch nguyên tố ${m.element}: Vế trái có ${m.left}, Vế phải có ${m.right}`);
    });
  }
  if (chargeMismatch) {
    errors.push(`Lệch điện tích ion: Vế trái tổng điện tích là ${lhsCharge > 0 ? '+' : ''}${lhsCharge}, Vế phải là ${rhsCharge > 0 ? '+' : ''}${rhsCharge}`);
  }

  return {
    isValid,
    isAtomBalanced,
    isChargeBalanced,
    lhsAtoms,
    rhsAtoms,
    lhsCharge,
    rhsCharge,
    atomMismatches,
    chargeMismatch,
    errors,
  };
}

/**
 * Validates a ChemicalReactionData object against all schema constraints
 */
export function validateReactionDataSchema(data: ChemicalReactionData): SchemaValidationResult {
  const missingFields: string[] = [];
  const warnings: string[] = [];

  const requiredFields: (keyof ChemicalReactionData)[] = [
    'id', 'grade', 'level', 'curriculum_ref', 'reactants', 'products',
    'conditions', 'equation', 'reaction_type', 'observation',
    'particle_view', 'animation_steps', 'explanation', 'safety_note',
    'safety_level', 'misconceptions', 'quiz', 'verification_status'
  ];

  requiredFields.forEach(field => {
    if (data[field] === undefined || data[field] === null || (typeof data[field] === 'string' && !(data[field] as string).trim())) {
      missingFields.push(field);
    }
  });

  // Check observation subfields
  if (data.observation) {
    const obsKeys = ['color_change', 'precipitate', 'gas', 'temperature'];
    obsKeys.forEach(k => {
      if ((data.observation as any)[k] === undefined) {
        warnings.push(`observation thiếu trường: ${k}`);
      }
    });
  }

  // Check equation balance
  if (data.equation) {
    const eqCheck = validateReactionEquation(data.equation);
    if (!eqCheck.isValid) {
      warnings.push(`Phương trình phân tử chưa cân bằng: ${eqCheck.errors.join('; ')}`);
    }
  }

  if (data.ionic_equation) {
    const ionCheck = validateReactionEquation(data.ionic_equation);
    if (!ionCheck.isValid) {
      warnings.push(`Phương trình ion chưa cân bằng: ${ionCheck.errors.join('; ')}`);
    }
  }

  // Check quiz questions have "why" and "hint"
  if (data.quiz && Array.isArray(data.quiz)) {
    data.quiz.forEach((q, idx) => {
      if (!q.why || !q.why.trim()) {
        warnings.push(`Câu hỏi quiz #${idx + 1} thiếu trường 'why' giải thích vì sao sai`);
      }
      if (!q.hint || !q.hint.trim()) {
        warnings.push(`Câu hỏi quiz #${idx + 1} thiếu trường 'hint' gợi ý từng tầng`);
      }
    });
  }

  const isValid = missingFields.length === 0 && warnings.length === 0;
  const recommendedStatus: VerificationStatus = isValid
    ? (data.verification_status || 'draft_ai')
    : 'needs_teacher';

  return {
    isValid,
    missingFields,
    warnings,
    recommendedStatus,
  };
}

