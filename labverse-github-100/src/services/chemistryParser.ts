// src/services/chemistryParser.ts
// Local rule-based chemical formula and equation balancer analyzer (zero backend dependencies)

import { BalanceCheckResult } from '../types';

/**
 * Parses a single chemical compound (e.g. "2Fe2(SO4)3", "Ca(OH)2", "KMnO4", "16HCl")
 * Returns a map of element -> total atom count.
 */
export function parseCompound(rawCompound: string): { coefficient: number; atoms: Record<string, number> } {
  const trimmed = rawCompound.trim();
  if (!trimmed) return { coefficient: 0, atoms: {} };

  // Match optional leading coefficient (e.g. "2" in "2NaOH", "16" in "16HCl")
  const coeffMatch = trimmed.match(/^(\d+)(.*)$/);
  let coefficient = 1;
  let formula = trimmed;

  if (coeffMatch) {
    coefficient = parseInt(coeffMatch[1], 10);
    formula = coeffMatch[2].trim();
  }

  // Parse formula with parentheses support using stack
  const atoms = parseFormula(formula);

  // Multiply all counts by the leading coefficient
  const totalAtoms: Record<string, number> = {};
  for (const [elem, count] of Object.entries(atoms)) {
    totalAtoms[elem] = count * coefficient;
  }

  return { coefficient, atoms: totalAtoms };
}

/**
 * Parses a formula string like "Fe2(SO4)3" or "Ba(OH)2" into a map of element -> count
 */
function parseFormula(formula: string): Record<string, number> {
  const stack: Record<string, number>[] = [{}];
  let i = 0;
  const n = formula.length;

  while (i < n) {
    const char = formula[i];

    if (char === '(' || char === '[') {
      stack.push({});
      i++;
    } else if (char === ')' || char === ']') {
      i++;
      // Parse multiplier right after parenthesis (e.g. ")3" -> 3)
      let multStr = '';
      while (i < n && /\d/.test(formula[i])) {
        multStr += formula[i];
        i++;
      }
      const multiplier = multStr ? parseInt(multStr, 10) : 1;
      const top = stack.pop() || {};
      const current = stack[stack.length - 1];

      for (const [elem, count] of Object.entries(top)) {
        current[elem] = (current[elem] || 0) + count * multiplier;
      }
    } else if (/[A-Z]/.test(char)) {
      // Element symbol starts with an uppercase letter
      let elem = char;
      i++;
      if (i < n && /[a-z]/.test(formula[i])) {
        elem += formula[i];
        i++;
      }

      // Element subscript (e.g. "2" in "Fe2")
      let countStr = '';
      while (i < n && /\d/.test(formula[i])) {
        countStr += formula[i];
        i++;
      }
      const count = countStr ? parseInt(countStr, 10) : 1;
      const current = stack[stack.length - 1];
      current[elem] = (current[elem] || 0) + count;
    } else {
      // Skip unrecognized spaces or invalid characters
      i++;
    }
  }

  return stack[0] || {};
}

/**
 * Parses an entire reaction side (e.g. "2KMnO4 + 16HCl")
 */
export function parseReactionSide(sideStr: string): {
  elements: Record<string, number>;
  compounds: { raw: string; coefficient: number; atoms: Record<string, number> }[];
} {
  const parts = sideStr.split('+').map(p => p.trim()).filter(Boolean);
  const totalElements: Record<string, number> = {};
  const parsedCompounds = [];

  for (const part of parts) {
    const parsed = parseCompound(part);
    parsedCompounds.push({ raw: part, ...parsed });
    for (const [elem, count] of Object.entries(parsed.atoms)) {
      totalElements[elem] = (totalElements[elem] || 0) + count;
    }
  }

  return { elements: totalElements, compounds: parsedCompounds };
}

/**
 * Checks if a chemical equation is stoichiometrically balanced.
 * Returns detailed element-by-element diagnostic feedback.
 */
export function checkEquationBalance(equationStr: string): BalanceCheckResult {
  // Normalize arrows
  const arrowRegex = /->|-->|=>|⇌|=/;
  if (!arrowRegex.test(equationStr)) {
    return {
      isBalanced: false,
      lhsElements: {},
      rhsElements: {},
      mismatches: [],
      generalFeedback: {
        vi: 'Phương trình thiếu dấu mũi tên ngăn cách (-> hoặc =).',
        en: 'Equation missing reaction arrow (-> or =).'
      },
      nextStepPrompt: {
        vi: 'Hãy ngăn cách các chất tham gia và sản phẩm bằng dấu "->". Ví dụ: Fe + O2 -> Fe2O3',
        en: 'Separate reactants and products with "->". Example: Fe + O2 -> Fe2O3'
      }
    };
  }

  const parts = equationStr.split(arrowRegex);
  const lhsRaw = parts[0].trim();
  const rhsRaw = parts[1].trim();

  if (!lhsRaw || !rhsRaw) {
    return {
      isBalanced: false,
      lhsElements: {},
      rhsElements: {},
      mismatches: [],
      generalFeedback: {
        vi: 'Phương trình phải có cả chất tham gia (vế trái) và sản phẩm (vế phải).',
        en: 'Equation must have both reactants (left) and products (right).'
      },
      nextStepPrompt: {
        vi: 'Nhập đầy đủ cả 2 vế trước khi kiểm tra.',
        en: 'Enter both sides before checking.'
      }
    };
  }

  const lhs = parseReactionSide(lhsRaw);
  const rhs = parseReactionSide(rhsRaw);

  const allElements = new Set([...Object.keys(lhs.elements), ...Object.keys(rhs.elements)]);
  const mismatches: BalanceCheckResult['mismatches'] = [];

  for (const el of allElements) {
    const leftCount = lhs.elements[el] || 0;
    const rightCount = rhs.elements[el] || 0;
    const diff = leftCount - rightCount;

    if (diff !== 0) {
      let hintVi = '';
      let hintEn = '';

      if (leftCount === 0) {
        hintVi = `Nguyên tố ${el} có ở vế phải (${rightCount} nguyên tử) nhưng chưa có ở vế trái!`;
        hintEn = `Element ${el} exists on the right (${rightCount}) but not on the left!`;
      } else if (rightCount === 0) {
        hintVi = `Nguyên tố ${el} có ở vế trái (${leftCount} nguyên tử) nhưng chưa có ở vế phải!`;
        hintEn = `Element ${el} exists on the left (${leftCount}) but not on the right!`;
      } else if (diff > 0) {
        hintVi = `Vế trái đang thừa ${diff} nguyên tử ${el} (Trái: ${leftCount}, Phải: ${rightCount}). Hãy tăng hệ số hợp chất chứa ${el} ở vế phải.`;
        hintEn = `Left has ${diff} excess ${el} atom(s) (Left: ${leftCount}, Right: ${rightCount}). Increase coefficient of ${el}-containing compound on the right.`;
      } else {
        hintVi = `Vế phải đang nhiều hơn ${Math.abs(diff)} nguyên tử ${el} (Trái: ${leftCount}, Phải: ${rightCount}). Hãy tăng hệ số hợp chất chứa ${el} ở vế trái.`;
        hintEn = `Right has ${Math.abs(diff)} more ${el} atom(s) (Left: ${leftCount}, Right: ${rightCount}). Increase coefficient of ${el}-containing compound on the left.`;
      }

      mismatches.push({
        element: el,
        lhsCount: leftCount,
        rhsCount: rightCount,
        difference: diff,
        hint: { vi: hintVi, en: hintEn }
      });
    }
  }

  const isBalanced = mismatches.length === 0;

  let generalFeedback = {
    vi: 'Tuyệt vời! Phương trình đã bảo toàn số nguyên tử của tất cả các nguyên tố.',
    en: 'Excellent! The equation preserves atom counts for all elements.'
  };

  let nextStepPrompt = {
    vi: 'Bạn có thể chuyển sang làm bài tập vận dụng nâng cao về phản ứng này!',
    en: 'You can now proceed to advanced practice questions for this reaction!'
  };

  if (!isBalanced) {
    generalFeedback = {
      vi: `Chưa cân bằng! Còn ${mismatches.length} nguyên tố chưa bảo toàn giữa 2 vế.`,
      en: `Not balanced! There are ${mismatches.length} element(s) with mismatched atom counts.`
    };

    // Strategic Socratic hint: guide student which element to balance first
    const nonOH = mismatches.filter(m => m.element !== 'H' && m.element !== 'O');
    if (nonOH.length > 0) {
      const target = nonOH[0].element;
      nextStepPrompt = {
        vi: `Mẹo: Hãy ưu tiên cân bằng kim loại hoặc phi kim (${target}) trước, để lại Hydro (H) và Oxy (O) cân bằng sau cùng nhé!`,
        en: `Hint: Balance metals/non-metals (${target}) first, leaving Hydrogen (H) and Oxygen (O) for last!`
      };
    } else {
      nextStepPrompt = {
        vi: 'Mẹo: Các nguyên tố chính đã cân bằng, bây giờ bạn chỉ cần đếm lại số nguyên tử H và O để chọn hệ số nước (H2O) phù hợp!',
        en: 'Hint: Main elements are balanced. Now count H and O atoms to adjust the coefficient of H2O!'
      };
    }
  }

  return {
    isBalanced,
    lhsElements: lhs.elements,
    rhsElements: rhs.elements,
    mismatches,
    generalFeedback,
    nextStepPrompt
  };
}
