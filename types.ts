
export enum WarehouseType {
  LOCAL = '本仓',
  EXTERNAL = '外仓'
}

export enum ComboType {
  PURE_EXTERNAL = '纯外仓',
  PURE_LOCAL = '纯本仓',
  EXTERNAL_LOCAL_CUSTOM = '外仓+本仓定制',
  LOCAL_CUSTOM = '本仓+定制'
}

export interface BookInput {
  styleCode: string;
  productCode: string;
  name: string;
  msrp: string;
  costPrice: string;
  raw: string;
}

export interface QuotationResult {
  id: string;
  input: BookInput;
  isCustom: boolean;
  warehouse: WarehouseType;
  combo: ComboType;
  quantity: number;
  bookTitles: string[];
  markup: number | null;
  finalPrice: string;
  outputString: string;
  isValid: boolean;
  error?: string;
}
