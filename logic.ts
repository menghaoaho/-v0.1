
import { WarehouseType, ComboType, BookInput, QuotationResult } from './types';

const MARKUP_TABLE: Record<ComboType, Record<number, number | null>> = {
  [ComboType.PURE_EXTERNAL]: { 1: 0.5, 2: 0.5, 3: 0.8 },
  [ComboType.PURE_LOCAL]: { 1: 2.5, 2: 3, 3: 4 },
  [ComboType.EXTERNAL_LOCAL_CUSTOM]: { 1: null, 2: 1.5, 3: 1.5 },
  [ComboType.LOCAL_CUSTOM]: { 1: null, 2: 3.5, 3: 4 },
};

const QTY_TEXT: Record<number, string> = {
  1: '包邮',
  2: '包邮两本',
  3: '包邮三本',
};

export const parseInputLine = (line: string): BookInput | null => {
  if (!line.trim()) return null;
  
  // Split by Tab or multiple spaces
  const parts = line.split(/\s+/).filter(p => p.trim().length > 0);
  
  if (parts.length < 5) return null;

  return {
    styleCode: parts[0],
    productCode: parts[1],
    costPrice: parts[parts.length - 1],
    msrp: parts[parts.length - 2],
    name: parts.slice(2, parts.length - 2).join(' '),
    raw: line
  };
};

export const calculateQuotation = (input: BookInput): QuotationResult => {
  const id = Math.random().toString(36).substr(2, 9);
  
  // Step 1: Custom check
  const isCustom = input.styleCode.includes('DZ');
  
  // Step 2: Warehouse check
  const isLocal = /^[A-Za-z]-[0-9]{1,4}$/.test(input.productCode);
  const warehouse = isLocal ? WarehouseType.LOCAL : WarehouseType.EXTERNAL;
  
  // Step 3: Combo Type
  let combo: ComboType;
  if (!isCustom) {
    combo = warehouse === WarehouseType.EXTERNAL ? ComboType.PURE_EXTERNAL : ComboType.PURE_LOCAL;
  } else {
    combo = warehouse === WarehouseType.EXTERNAL ? ComboType.EXTERNAL_LOCAL_CUSTOM : ComboType.LOCAL_CUSTOM;
  }
  
  // Step 4: Quantity Recognition
  const bookTitles = input.name.split('+').map(n => n.trim()).filter(n => n.length > 0);
  const quantity = bookTitles.length;
  
  // Step 5: Pricing
  const markupTier = quantity > 3 ? 3 : (quantity < 1 ? 1 : quantity);
  const markup = MARKUP_TABLE[combo][markupTier];
  
  if (markup === null) {
    return {
      id,
      input,
      isCustom,
      warehouse,
      combo,
      quantity,
      bookTitles,
      markup: null,
      finalPrice: '0',
      outputString: '此组合不支持该款数报价',
      isValid: false,
      error: `组合 [${combo}] 不支持 ${quantity} 款报价`
    };
  }
  
  const baseCost = parseFloat(input.costPrice);
  if (isNaN(baseCost)) {
    return {
      id,
      input,
      isCustom,
      warehouse,
      combo,
      quantity,
      bookTitles,
      markup,
      finalPrice: '0',
      outputString: '成本价无效',
      isValid: false,
      error: '无法解析成本价'
    };
  }

  const finalCost = (baseCost + markup).toFixed(1);
  const qtySuffix = QTY_TEXT[quantity] || `包邮${quantity}本`;
  
  const outputString = `${input.productCode} ${input.name} ${input.msrp}元 成本${finalCost}元${qtySuffix}`;

  return {
    id,
    input,
    isCustom,
    warehouse,
    combo,
    quantity,
    bookTitles,
    markup,
    finalPrice: finalCost,
    outputString,
    isValid: true
  };
};
