// src/components/common/ChemFormula.tsx
// Render công thức hóa học chuẩn với chỉ số dưới (H₂SO₄) và chỉ số trên (Fe³⁺)
import React from 'react';

interface ChemFormulaProps {
  formula: string;
  className?: string;
}

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
  '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-',
};

export const ChemFormula: React.FC<ChemFormulaProps> = ({ formula, className = '' }) => {
  // Normalize unicode subscripts/superscripts or parse plain H2SO4 -> H₂SO₄
  const tokens: Array<{ text: string; type: 'normal' | 'sub' | 'sup' }> = [];

  for (let i = 0; i < formula.length; i++) {
    const ch = formula[i];
    if (SUBSCRIPT_MAP[ch]) {
      tokens.push({ text: SUBSCRIPT_MAP[ch], type: 'sub' });
    } else if (SUPERSCRIPT_MAP[ch]) {
      tokens.push({ text: SUPERSCRIPT_MAP[ch], type: 'sup' });
    } else if (/\d/.test(ch) && i > 0 && /[A-Za-z)\]]/.test(formula[i - 1])) {
      tokens.push({ text: ch, type: 'sub' });
    } else {
      tokens.push({ text: ch, type: 'normal' });
    }
  }

  return (
    <span className={`font-mono ${className}`}>
      {tokens.map((t, idx) =>
        t.type === 'sub' ? (
          <sub key={idx} className="text-[0.72em] leading-none">{t.text}</sub>
        ) : t.type === 'sup' ? (
          <sup key={idx} className="text-[0.72em] leading-none">{t.text}</sup>
        ) : (
          <React.Fragment key={idx}>{t.text}</React.Fragment>
        )
      )}
    </span>
  );
};
