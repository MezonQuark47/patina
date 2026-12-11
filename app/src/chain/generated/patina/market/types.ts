/* Auto-generated TypeScript code */
/* WARNING: Do not modify this file directly. It is generated from ABI definitions. */

type __TnIrNode =
  | { readonly op: "zero" }
  | { readonly op: "const"; readonly value: bigint }
  | { readonly op: "field"; readonly param: string }
  | {
      readonly op: "add";
      readonly left: __TnIrNode;
      readonly right: __TnIrNode;
    }
  | {
      readonly op: "sub";
      readonly left: __TnIrNode;
      readonly right: __TnIrNode;
    }
  | {
      readonly op: "mul";
      readonly left: __TnIrNode;
      readonly right: __TnIrNode;
    }
  | {
      readonly op:
        | "div"
        | "mod"
        | "bitAnd"
        | "bitOr"
        | "bitXor"
        | "leftShift"
        | "rightShift";
      readonly left: __TnIrNode;
      readonly right: __TnIrNode;
    }
  | {
      readonly op: "align";
      readonly alignment: number;
      readonly node: __TnIrNode;
    }
  | {
      readonly op: "switch";
      readonly tag: string;
      readonly cases: readonly { readonly value: number | bigint; readonly node: __TnIrNode }[];
      readonly default?: __TnIrNode;
    }
  | {
      readonly op: "call";
      readonly typeName: string;
      readonly args: readonly { readonly name: string; readonly source: string }[];
    }
  | {
      readonly op: "sumOverArray";
      readonly count: __TnIrNode;
      readonly elementTypeName: string;
      readonly fieldName: string;
      readonly payloadParam?: string;
    };

type __TnIrContext = {
  params: Record<string, bigint>;
  buffer?: Uint8Array;
  typeName?: string;
};

type __TnValidateResult = {
  ok: boolean;
  code?: string;
  consumed?: bigint;
  params?: Record<string, bigint>;
};
type __TnEvalResult =
  | { ok: true; value: bigint }
  | { ok: false; code: string };
type __TnBuilderLike = { build(): Uint8Array };
type __TnStructFieldInput =
  | Uint8Array
  | __TnBuilderLike
  | { buffer?: Uint8Array }
  | { asUint8Array?: () => Uint8Array }
  | { bytes?: () => Uint8Array };
type __TnVariantDescriptor = {
  readonly name: string;
  /* A bigint for tags past 2^53 - 1, which a number cannot hold exactly. */
  readonly tag: number | bigint;
  readonly payloadSize: number | null;
  readonly payloadType?: string;
  readonly createPayloadBuilder?: () => unknown | null;
};
type __TnVariantSelectorResult<Parent> = {
  select(
    name: string
  ): { writePayload(payload: Uint8Array | __TnBuilderLike): { finish(): Parent } };
  finish(): Parent;
};
type __TnFamWriterResult<Parent> = {
  write(payload: Uint8Array | __TnBuilderLike): { finish(): Parent };
  finish(): Parent;
};
type __TnConsole = { warn?: (...args: unknown[]) => void };

const __tnWarnings = new Set<string>();
const __tnHasNativeBigInt = typeof BigInt === "function";
const __tnHasBigIntDataView =
  typeof DataView !== "undefined" &&
  typeof DataView.prototype.getBigInt64 === "function" &&
  typeof DataView.prototype.getBigUint64 === "function" &&
  typeof DataView.prototype.setBigInt64 === "function" &&
  typeof DataView.prototype.setBigUint64 === "function";
const __tnConsole: __TnConsole | undefined =
  typeof globalThis !== "undefined"
    ? (globalThis as { console?: __TnConsole }).console
    : undefined;

function __tnLogWarn(message: string): void {
  if (__tnConsole && typeof __tnConsole.warn === "function") {
    __tnConsole.warn(message);
  }
}

function __tnWarnOnce(message: string): void {
  if (!__tnWarnings.has(message)) {
    __tnWarnings.add(message);
    __tnLogWarn(message);
  }
}

/* Builders never return bytes their type's `validate` rejects. */
function __tnBuilderValidateOrThrow(typeName: string, result: { ok: boolean; code?: string }): void {
  if (!result.ok) throw new Error(`${typeName}Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
}

/* Packed params as a measuring walk's context: `T.kind` becomes `kind`. */
function __tnParamsContext(record: Record<string, bigint>, prefix: string): Record<string, bigint> {
  const ctx: Record<string, bigint> = Object.create(null);
  for (const key of Object.keys(record)) {
    ctx[key.startsWith(prefix) ? key.slice(prefix.length) : key] = record[key];
  }
  return ctx;
}

function __tnResolveBuilderInput(
  input: Uint8Array | __TnBuilderLike,
  context: string
): Uint8Array {
  if (input instanceof Uint8Array) {
    return new Uint8Array(input);
  }
  if (input && typeof (input as __TnBuilderLike).build === "function") {
    const built = (input as __TnBuilderLike).build();
    if (!(built instanceof Uint8Array)) {
      throw new Error(`${context}: builder did not return Uint8Array`);
    }
    return new Uint8Array(built);
  }
  throw new Error(`${context}: expected Uint8Array or builder`);
}

function __tnResolveStructFieldInput(
  input: __TnStructFieldInput,
  context: string
): Uint8Array {
  if (
    input instanceof Uint8Array ||
    (input && typeof (input as __TnBuilderLike).build === "function")
  ) {
    return __tnResolveBuilderInput(input as Uint8Array | __TnBuilderLike, context);
  }
  if (input && typeof (input as { asUint8Array?: () => Uint8Array }).asUint8Array === "function") {
    const bytes = (input as { asUint8Array: () => Uint8Array }).asUint8Array();
    return new Uint8Array(bytes);
  }
  if (input && typeof (input as { bytes?: () => Uint8Array }).bytes === "function") {
    const bytes = (input as { bytes: () => Uint8Array }).bytes();
    return new Uint8Array(bytes);
  }
  if (input && (input as { buffer?: unknown }).buffer instanceof Uint8Array) {
    return new Uint8Array((input as { buffer: Uint8Array }).buffer);
  }
  throw new Error(`${context}: expected Uint8Array, builder, or view-like value`);
}

function __tnMaybeCallBuilder(ctor: unknown): unknown | null {
  if (!ctor) {
    return null;
  }
  const builderFn = (ctor as { builder?: () => unknown }).builder;
  return typeof builderFn === "function" ? builderFn() : null;
}

function __tnCreateVariantSelector<Parent, Descriptor extends __TnVariantDescriptor>(
  parent: Parent,
  descriptors: readonly Descriptor[],
  assign: (descriptor: Descriptor, payload: Uint8Array) => void
): __TnVariantSelectorResult<Parent> {
  return {
    select(name: string) {
      const descriptor = descriptors.find((variant) => variant.name === name);
      if (!descriptor) {
        throw new Error(`Unknown variant '${name}'`);
      }
      return {
        writePayload(payload: Uint8Array | __TnBuilderLike) {
          const bytes = __tnResolveBuilderInput(
            payload,
            `variant ${descriptor.name}`
          );
          if (
            descriptor.payloadSize !== null &&
            bytes.length !== descriptor.payloadSize
          ) {
            throw new Error(
              `Payload for ${descriptor.name} must be ${descriptor.payloadSize} bytes`
            );
          }
          assign(descriptor, bytes);
          return {
            finish(): Parent {
              return parent;
            },
          };
        },
      };
    },
    finish(): Parent {
      return parent;
    },
  };
}

function __tnCreateFamWriter<Parent>(
  parent: Parent,
  fieldName: string,
  assign: (bytes: Uint8Array) => void
): __TnFamWriterResult<Parent> {
  let hasWritten = false;
  return {
    write(payload: Uint8Array | __TnBuilderLike) {
      const bytes = __tnResolveBuilderInput(
        payload,
        `flexible array '${fieldName}'`
      );
      const copy = new Uint8Array(bytes);
      assign(copy);
      hasWritten = true;
      return {
        finish(): Parent {
          return parent;
        },
      };
    },
    finish(): Parent {
      if (!hasWritten) {
        throw new Error(
          `flexible array '${fieldName}' requires write() before finish()`
        );
      }
      return parent;
    },
  };
}

const __tnMask32 = __tnHasNativeBigInt
  ? (BigInt(1) << BigInt(32)) - BigInt(1)
  : 0xffffffff;
const __tnSignBit32 = __tnHasNativeBigInt
  ? BigInt(1) << BigInt(31)
  : 0x80000000;

function __tnToBigInt(value: number | bigint): bigint {
  if (__tnHasNativeBigInt) {
    return typeof value === "bigint" ? value : BigInt(value);
  }
  if (typeof value === "bigint") return value;
  if (!Number.isFinite(value)) {
    throw new Error("IR runtime received non-finite numeric input");
  }
  if (!Number.isSafeInteger(value)) {
    __tnWarnOnce(
      `[thru-net] Precision loss while polyfilling BigInt (value=${value})`
    );
  }
  return (value as unknown) as bigint;
}

function __tnBigIntToNumber(value: bigint, context: string): number {
  if (__tnHasNativeBigInt) {
    const converted = Number(value);
    if (!Number.isFinite(converted)) {
      throw new Error(`${context} overflowed Number range`);
    }
    return converted;
  }
  return value as unknown as number;
}

function __tnBigIntEquals(lhs: bigint, rhs: bigint): boolean {
  if (__tnHasNativeBigInt) return lhs === rhs;
  return (lhs as unknown as number) === (rhs as unknown as number);
}

function __tnBigIntGreaterThan(lhs: bigint, rhs: bigint): boolean {
  if (__tnHasNativeBigInt) return lhs > rhs;
  return (lhs as unknown as number) > (rhs as unknown as number);
}

/* Set bits of a u64 (a bigint is read as its low 64 bits; a number as
   its low 32, as before). */
function __tnPopcount(value: number | bigint): number {
  if (typeof value === "bigint") {
    let v = BigInt.asUintN(64, value);
    let count = 0;
    while (v !== BigInt(0)) {
      v &= v - BigInt(1);
      count++;
    }
    return count;
  }
  let v = Number(value) >>> 0;
  v = v - ((v >>> 1) & 0x55555555);
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function __tnRaiseIrError(code: string, message: string): never {
  const err = new Error(message);
  (err as { code?: string }).code = code;
  throw err;
}

function __tnCheckedAdd(lhs: bigint, rhs: bigint): bigint {
  if (__tnHasNativeBigInt) {
    const result = (lhs as bigint) + (rhs as bigint);
    if (result < BigInt(0) || result > __tnU64(-BigInt(1))) {
      __tnRaiseIrError(
        "tn.ir.overflow",
        "IR runtime detected an addition outside u64"
      );
    }
    return result;
  }
  const left = lhs as unknown as number;
  const right = rhs as unknown as number;
  const sum = left + right;
  if (sum < 0 || !Number.isFinite(sum)) {
    __tnRaiseIrError(
      "tn.ir.overflow",
      "IR runtime detected invalid addition result"
    );
  }
  if (!Number.isSafeInteger(sum)) {
    __tnWarnOnce("[thru-net] Precision loss while polyfilling BigInt addition");
  }
  return (sum as unknown) as bigint;
}

function __tnCheckedSub(lhs: bigint, rhs: bigint): bigint {
  if (__tnHasNativeBigInt) {
    const result = (lhs as bigint) - (rhs as bigint);
    if (result < BigInt(0)) {
      __tnRaiseIrError(
        "tn.ir.overflow",
        "IR runtime detected negative size via subtraction"
      );
    }
    return result;
  }
  const left = lhs as unknown as number;
  const right = rhs as unknown as number;
  const diff = left - right;
  if (diff < 0 || !Number.isFinite(diff)) {
    __tnRaiseIrError(
      "tn.ir.overflow",
      "IR runtime detected invalid subtraction result"
    );
  }
  if (!Number.isSafeInteger(diff)) {
    __tnWarnOnce("[thru-net] Precision loss while polyfilling BigInt subtraction");
  }
  return (diff as unknown) as bigint;
}

function __tnCheckedMul(lhs: bigint, rhs: bigint): bigint {
  if (__tnHasNativeBigInt) {
    const result = (lhs as bigint) * (rhs as bigint);
    if (result < BigInt(0) || result > __tnU64(-BigInt(1))) {
      __tnRaiseIrError(
        "tn.ir.overflow",
        "IR runtime detected a multiplication outside u64"
      );
    }
    return result;
  }
  const left = lhs as unknown as number;
  const right = rhs as unknown as number;
  const product = left * right;
  if (product < 0 || !Number.isFinite(product)) {
    __tnRaiseIrError(
      "tn.ir.overflow",
      "IR runtime detected invalid multiplication result"
    );
  }
  if (!Number.isSafeInteger(product)) {
    __tnWarnOnce(
      "[thru-net] Precision loss while polyfilling BigInt multiplication"
    );
  }
  return (product as unknown) as bigint;
}

function __tnCheckedDiv(lhs: bigint, rhs: bigint): bigint {
  if (__tnBigIntEquals(rhs, __tnToBigInt(0))) {
    __tnRaiseIrError("tn.ir.overflow", "IR runtime division by zero");
  }
  if (__tnHasNativeBigInt) return (lhs as bigint) / (rhs as bigint);
  const quotient = Math.floor((lhs as unknown as number) / (rhs as unknown as number));
  return (quotient as unknown) as bigint;
}

function __tnCheckedMod(lhs: bigint, rhs: bigint): bigint {
  if (__tnBigIntEquals(rhs, __tnToBigInt(0))) {
    __tnRaiseIrError("tn.ir.overflow", "IR runtime modulo by zero");
  }
  if (__tnHasNativeBigInt) return (lhs as bigint) % (rhs as bigint);
  return (((lhs as unknown as number) % (rhs as unknown as number)) as unknown) as bigint;
}

function __tnBitwise(
  lhs: bigint,
  rhs: bigint,
  op: "and" | "or" | "xor"
): bigint {
  if (__tnHasNativeBigInt) {
    if (op === "and") return (lhs as bigint) & (rhs as bigint);
    if (op === "or") return (lhs as bigint) | (rhs as bigint);
    return (lhs as bigint) ^ (rhs as bigint);
  }
  const left = lhs as unknown as number;
  const right = rhs as unknown as number;
  const maxU32 = 0xffffffff;
  if (
    !Number.isInteger(left) ||
    !Number.isInteger(right) ||
    left < 0 ||
    right < 0 ||
    left > maxU32 ||
    right > maxU32
  ) {
    __tnRaiseIrError(
      "tn.ir.overflow",
      "IR runtime bitwise operation requires BigInt for values outside u32 range"
    );
  }
  const result = op === "and" ? left & right : op === "or" ? left | right : left ^ right;
  return ((result >>> 0) as unknown) as bigint;
}

function __tnCheckedShift(
  lhs: bigint,
  rhs: bigint,
  direction: "left" | "right"
): bigint {
  /* As C and Rust: shifting 0, or shifting right by 64 or more, is 0;
     shifting a non-zero value left by 64 or more overflows. */
  if (__tnBigIntEquals(lhs, __tnToBigInt(0))) return lhs;
  if (direction === "right" && __tnBigIntGreaterThan(rhs, __tnToBigInt(63))) {
    return __tnToBigInt(0);
  }
  const amount = __tnBigIntToNumber(rhs, "IR shift amount");
  if (amount < 0 || amount >= 64 || !Number.isInteger(amount)) {
    __tnRaiseIrError("tn.ir.overflow", "IR runtime invalid shift amount");
  }
  if (__tnHasNativeBigInt) {
    const shift = BigInt(amount);
    const shifted = direction === "left" ? (lhs as bigint) << shift : (lhs as bigint) >> shift;
    if (shifted > __tnU64(-BigInt(1))) {
      __tnRaiseIrError("tn.ir.overflow", "IR runtime shift overflows u64");
    }
    return shifted;
  }
  const value = lhs as unknown as number;
  const result = direction === "left" ? value * 2 ** amount : Math.floor(value / 2 ** amount);
  if (!Number.isSafeInteger(result)) {
    __tnWarnOnce("[thru-net] Precision loss while polyfilling BigInt shift");
  }
  return (result as unknown) as bigint;
}

/* 2^64: no u64 value, so no enum tag and no buffer size. */
const __tnMeasureLimit = __tnHasNativeBigInt
  ? BigInt(1) << BigInt(64)
  : ((2 ** 64) as unknown as bigint);

/* Checked u64 arithmetic for size, enum tag and derived-parameter expressions over
   buffer values, as C and Rust evaluate them: operands are read as u64, and a
   result outside u64 (an overflowing add/mul/pow/shift, a negative sub, a
   shift of 64 or more of a non-zero value, a division by zero) is `null`,
   which propagates. No operation builds a value wider than 128 bits. */
function __tnU64(value: bigint): bigint {
  return BigInt.asUintN(64, value);
}

function __tnU64Op(op: string, lhs: bigint | null, rhs: bigint | null): bigint | null {
  if (lhs === null || rhs === null) return null;
  const a = __tnU64(lhs);
  const b = __tnU64(rhs);
  const zero = BigInt(0);
  const one = BigInt(1);
  const max = __tnU64(-one);
  let result: bigint;
  switch (op) {
    case "add": result = a + b; break;
    case "sub": result = a - b; break;
    case "mul": result = a * b; break;
    case "div": if (b === zero) return null; result = a / b; break;
    case "mod": if (b === zero) return null; result = a % b; break;
    case "and": result = a & b; break;
    case "or": result = a | b; break;
    case "xor": result = a ^ b; break;
    case "shl":
      if (a === zero) return zero;
      if (b > BigInt(63)) return null;
      result = a << b;
      break;
    case "shr": result = b > BigInt(63) ? zero : a >> b; break;
    case "pow": {
      if (b === zero) return one;
      if (a === zero || a === one) return a;
      if (b > BigInt(64)) return null;
      result = one;
      for (let i = zero; i < b; i++) {
        result *= a;
        if (result > max) return null;
      }
      break;
    }
    case "eq": return a === b ? one : zero;
    case "ne": return a !== b ? one : zero;
    case "lt": return a < b ? one : zero;
    case "gt": return a > b ? one : zero;
    case "le": return a <= b ? one : zero;
    case "ge": return a >= b ? one : zero;
    case "land": return a !== zero && b !== zero ? one : zero;
    case "lor": return a !== zero || b !== zero ? one : zero;
    case "lxor": return (a !== zero) !== (b !== zero) ? one : zero;
    default: return null;
  }
  return result < zero || result > max ? null : result;
}

function __tnU64Unary(op: string, operand: bigint | null): bigint | null {
  if (operand === null) return null;
  const a = __tnU64(operand);
  const zero = BigInt(0);
  switch (op) {
    case "bitnot": return __tnU64(~a);
    case "neg": return a === zero ? zero : null;
    case "not": return a === zero ? BigInt(1) : zero;
    case "popcount": return BigInt(__tnPopcount(a));
    default: return null;
  }
}

/* A checked count as a number (views read validated bytes: an overflow
   means they changed since). */
function __tnCountNumber(count: bigint | null): number {
  if (count === null) throw new Error("array count overflows u64");
  return __tnBigIntToNumber(count, "array count");
}

/* Whether two enum tags are the same u64 (numbers and bigints compared
   exactly; a null tag equals nothing). */
function __tnTagEquals(lhs: number | bigint | null, rhs: number | bigint): boolean {
  if (lhs === null) return false;
  return __tnToBigInt(lhs) === __tnToBigInt(rhs);
}

/* A checked tag as a number; an overflow (`null`) selects no variant. */
function __tnTagNumber(tag: bigint | null): number {
  return tag === null || tag > BigInt(Number.MAX_SAFE_INTEGER) ? -1 : Number(tag);
}

function __tnAlign(value: bigint, alignment: number): bigint {
  if (alignment <= 1) return value;
  const alignBig = __tnToBigInt(alignment);
  if (__tnHasNativeBigInt) {
    const remainder = value % alignBig;
    if (__tnBigIntEquals(remainder, __tnToBigInt(0))) {
      return value;
    }
    const delta = alignBig - remainder;
    return __tnCheckedAdd(value, delta);
  }
  const current = __tnBigIntToNumber(value, "IR align");
  const alignNum = alignment >>> 0;
  const remainder = current % alignNum;
  const next = remainder === 0 ? current : current + (alignNum - remainder);
  return __tnToBigInt(next);
}

function __tnSplitUint64(value: bigint): { high: number; low: number } {
  if (__tnHasNativeBigInt) {
    const low = Number(value & (__tnMask32 as bigint));
    const high = Number((value >> BigInt(32)) & (__tnMask32 as bigint));
    return { high, low };
  }
  const num = __tnBigIntToNumber(value, "DataView.setBigUint64");
  const low = num >>> 0;
  const high = Math.floor(num / 4294967296) >>> 0;
  return { high, low };
}

function __tnSplitInt64(value: bigint): { high: number; low: number } {
  if (__tnHasNativeBigInt) {
    const low = Number(value & (__tnMask32 as bigint));
    let high = Number((value >> BigInt(32)) & (__tnMask32 as bigint));
    if ((BigInt(high) & (__tnSignBit32 as bigint)) !== BigInt(0)) {
      high -= 0x100000000;
    }
    return { high, low };
  }
  const num = __tnBigIntToNumber(value, "DataView.setBigInt64");
  const low = num >>> 0;
  const high = Math.floor(num / 4294967296);
  return { high, low };
}

function __tnPolyfillReadUint64(
  view: DataView,
  offset: number,
  littleEndian: boolean
): bigint {
  const low = littleEndian
    ? view.getUint32(offset, true)
    : view.getUint32(offset + 4, false);
  const high = littleEndian
    ? view.getUint32(offset + 4, true)
    : view.getUint32(offset, false);
  if (__tnHasNativeBigInt) {
    return (BigInt(high) << BigInt(32)) | BigInt(low);
  }
  const value = high * 4294967296 + low;
  if (!Number.isSafeInteger(value)) {
    __tnWarnOnce(
      "[thru-net] Precision loss while polyfilling DataView.getBigUint64"
    );
  }
  return (value as unknown) as bigint;
}

function __tnPolyfillReadInt64(
  view: DataView,
  offset: number,
  littleEndian: boolean
): bigint {
  const low = littleEndian
    ? view.getUint32(offset, true)
    : view.getUint32(offset + 4, false);
  const high = littleEndian
    ? view.getInt32(offset + 4, true)
    : view.getInt32(offset, false);
  if (__tnHasNativeBigInt) {
    return (BigInt(high) << BigInt(32)) | BigInt(low);
  }
  const value = high * 4294967296 + low;
  if (!Number.isSafeInteger(value)) {
    __tnWarnOnce(
      "[thru-net] Precision loss while polyfilling DataView.getBigInt64"
    );
  }
  return (value as unknown) as bigint;
}

function __tnPolyfillWriteUint64(
  view: DataView,
  offset: number,
  value: bigint,
  littleEndian: boolean
): void {
  const parts = __tnSplitUint64(value);
  if (littleEndian) {
    view.setUint32(offset, parts.low, true);
    view.setUint32(offset + 4, parts.high, true);
  } else {
    view.setUint32(offset, parts.high, false);
    view.setUint32(offset + 4, parts.low, false);
  }
}

function __tnPolyfillWriteInt64(
  view: DataView,
  offset: number,
  value: bigint,
  littleEndian: boolean
): void {
  const parts = __tnSplitInt64(value);
  if (littleEndian) {
    view.setUint32(offset, parts.low >>> 0, true);
    view.setInt32(offset + 4, parts.high | 0, true);
  } else {
    view.setInt32(offset, parts.high | 0, false);
    view.setUint32(offset + 4, parts.low >>> 0, false);
  }
}

if (typeof DataView !== "undefined" && !__tnHasBigIntDataView) {
  const proto = DataView.prototype as unknown as Record<string, unknown>;
  if (typeof proto.getBigUint64 !== "function") {
    (proto as any).getBigUint64 = function (
      offset: number,
      littleEndian?: boolean
    ): bigint {
      __tnWarnOnce(
        "[thru-net] Polyfilling DataView.getBigUint64; precision may be lost"
      );
      return __tnPolyfillReadUint64(this, offset, !!littleEndian);
    };
  }
  if (typeof proto.getBigInt64 !== "function") {
    (proto as any).getBigInt64 = function (
      offset: number,
      littleEndian?: boolean
    ): bigint {
      __tnWarnOnce(
        "[thru-net] Polyfilling DataView.getBigInt64; precision may be lost"
      );
      return __tnPolyfillReadInt64(this, offset, !!littleEndian);
    };
  }
  if (typeof proto.setBigUint64 !== "function") {
    (proto as any).setBigUint64 = function (
      offset: number,
      value: bigint,
      littleEndian?: boolean
    ): void {
      __tnWarnOnce(
        "[thru-net] Polyfilling DataView.setBigUint64; precision may be lost"
      );
      __tnPolyfillWriteUint64(this, offset, value, !!littleEndian);
    };
  }
  if (typeof proto.setBigInt64 !== "function") {
    (proto as any).setBigInt64 = function (
      offset: number,
      value: bigint,
      littleEndian?: boolean
    ): void {
      __tnWarnOnce(
        "[thru-net] Polyfilling DataView.setBigInt64; precision may be lost"
      );
      __tnPolyfillWriteInt64(this, offset, value, !!littleEndian);
    };
  }
  if (!__tnHasNativeBigInt) {
    __tnWarnOnce(
      "[thru-net] BigInt is unavailable; falling back to lossy 64-bit polyfill"
    );
  }
}

const __tnFootprintRegistry: Record<
  string,
  (params: Record<string, bigint>) => bigint
> = {};
const __tnValidateRegistry: Record<
  string,
  (buffer: Uint8Array, params: Record<string, bigint>) => __TnValidateResult
> = {};
const __tnDynamicValidateRegistry: Record<
  string,
  (buffer: Uint8Array) => __TnValidateResult
> = {};

function __tnRegisterFootprint(
  typeName: string,
  fn: (params: Record<string, bigint>) => bigint
): void {
  __tnFootprintRegistry[typeName] = fn;
}

function __tnRegisterValidate(
  typeName: string,
  fn: (buffer: Uint8Array, params: Record<string, bigint>) => __TnValidateResult
): void {
  __tnValidateRegistry[typeName] = fn;
}

function __tnRegisterDynamicValidate(
  typeName: string,
  fn: (buffer: Uint8Array) => __TnValidateResult
): void {
  __tnDynamicValidateRegistry[typeName] = fn;
}

function __tnInvokeFootprint(
  typeName: string,
  params: Record<string, bigint>
): bigint {
  const fn = __tnFootprintRegistry[typeName];
  if (!fn) throw new Error(`IR runtime missing footprint for ${typeName}`);
  return fn(params);
}

function __tnInvokeValidate(
  typeName: string,
  buffer: Uint8Array,
  params: Record<string, bigint>
): __TnValidateResult {
  const fn = __tnValidateRegistry[typeName];
  if (!fn) throw new Error(`IR runtime missing validate helper for ${typeName}`);
  return fn(buffer, params);
}

function __tnInvokeDynamicValidate(
  typeName: string,
  buffer: Uint8Array
): __TnValidateResult {
  const fn = __tnDynamicValidateRegistry[typeName];
  if (!fn) throw new Error(`IR runtime missing dynamic validate helper for ${typeName}`);
  return fn(buffer);
}

function __tnEvalFootprint(node: __TnIrNode, ctx: __TnIrContext): bigint {
  return __tnEvalIrNode(node, ctx, __tnToBigInt(0));
}

function __tnTryEvalFootprint(
  node: __TnIrNode,
  ctx: __TnIrContext
): __TnEvalResult {
  return __tnTryEvalIr(node, ctx);
}

function __tnTryEvalIr(
  node: __TnIrNode,
  ctx: __TnIrContext
): __TnEvalResult {
  try {
    return { ok: true, value: __tnEvalIrNode(node, ctx, __tnToBigInt(0)) };
  } catch (err) {
    return { ok: false, code: __tnNormalizeIrError(err) };
  }
}

function __tnIsEvalError(result: __TnEvalResult): result is { ok: false; code: string } {
  return result.ok === false;
}

function __tnValidateIrTree(
  ir: { readonly typeName: string; readonly root: __TnIrNode },
  buffer: Uint8Array,
  params: Record<string, bigint>
): __TnValidateResult {
  const evalResult = __tnTryEvalIr(ir.root, {
    params,
    buffer,
    typeName: ir.typeName,
  });
  if (__tnIsEvalError(evalResult)) {
    return { ok: false, code: evalResult.code };
  }
  const required = evalResult.value;
  const available = __tnToBigInt(buffer.length);
  if (__tnBigIntGreaterThan(required, available)) {
    return { ok: false, code: "tn.buffer_too_small", consumed: required };
  }
  return { ok: true, consumed: required };
}

/* A parameter as the u64 C and Rust evaluate: a value read from a signed
   field is its two's complement (i8 -1 is 2^64-1); a derived value past
   u64 (an overflowed computed count or tag) is an overflow. */
function __tnIrU64(value: bigint, name: string): bigint {
  if (!__tnHasNativeBigInt) return value;
  if (value > __tnU64(-BigInt(1))) {
    __tnRaiseIrError("tn.ir.overflow", `IR parameter '${name}' overflows u64`);
  }
  return __tnU64(value);
}

function __tnEvalIrNode(
  node: __TnIrNode,
  ctx: __TnIrContext,
  baseOffset: bigint
): bigint {
  switch (node.op) {
    case "zero":
      return __tnToBigInt(0);
    case "const":
      return node.value;
    case "field": {
      if (node.param === "__buffer_size" && ctx.buffer) {
        return __tnToBigInt(ctx.buffer.length);
      }
      const val = ctx.params[node.param];
      if (val === undefined) {
        const prefix = ctx.typeName ? `${ctx.typeName}: ` : "";
        __tnRaiseIrError(
          "tn.ir.missing_param",
          `${prefix}Missing IR parameter '${node.param}'`
        );
      }
      return __tnIrU64(val, node.param);
    }
    case "add":
      {
        const left = __tnEvalIrNode(node.left, ctx, baseOffset);
        const right = __tnEvalIrNode(
          node.right,
          ctx,
          __tnCheckedAdd(baseOffset, left)
        );
        return __tnCheckedAdd(left, right);
      }
    case "sub":
      return __tnCheckedSub(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset)
      );
    case "mul": {
      /* `count * element`: no elements select no variant (an unknown tag
         with a zero count is valid), so a zero left side ends here. */
      const left = __tnEvalIrNode(node.left, ctx, baseOffset);
      if (__tnBigIntEquals(left, __tnToBigInt(0))) return left;
      return __tnCheckedMul(left, __tnEvalIrNode(node.right, ctx, baseOffset));
    }
    case "div":
      return __tnCheckedDiv(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset)
      );
    case "mod":
      return __tnCheckedMod(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset)
      );
    case "bitAnd":
      return __tnBitwise(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset),
        "and"
      );
    case "bitOr":
      return __tnBitwise(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset),
        "or"
      );
    case "bitXor":
      return __tnBitwise(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset),
        "xor"
      );
    case "leftShift":
      return __tnCheckedShift(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset),
        "left"
      );
    case "rightShift":
      return __tnCheckedShift(
        __tnEvalIrNode(node.left, ctx, baseOffset),
        __tnEvalIrNode(node.right, ctx, baseOffset),
        "right"
      );
    case "align":
      return __tnAlign(__tnEvalIrNode(node.node, ctx, baseOffset), node.alignment);
    case "switch": {
      const rawTag = ctx.params[node.tag];
      const tagVal = rawTag === undefined ? rawTag : __tnIrU64(rawTag, node.tag);
      if (tagVal === undefined) {
        const prefix = ctx.typeName ? `${ctx.typeName}: ` : "";
        __tnRaiseIrError(
          "tn.ir.missing_param",
          `${prefix}Missing IR switch tag '${node.tag}'`
        );
      }
      /* Case values past 2^53 - 1 are bigints: compare exact u64s. */
      for (const caseNode of node.cases) {
        if (__tnTagEquals(tagVal, caseNode.value)) {
          return __tnEvalIrNode(caseNode.node, ctx, baseOffset);
        }
      }
      if (node.default) return __tnEvalIrNode(node.default, ctx, baseOffset);
      __tnRaiseIrError(
        "tn.ir.invalid_tag",
        `Unhandled IR switch value ${tagVal} for '${node.tag}'`
      );
    }
    case "call": {
      const nestedParams: Record<string, bigint> = Object.create(null);
      for (const arg of node.args) {
        const val = ctx.params[arg.source];
        if (val === undefined) {
          const prefix = ctx.typeName ? `${ctx.typeName}: ` : "";
          __tnRaiseIrError(
            "tn.ir.missing_param",
            `${prefix}Missing IR parameter '${arg.source}' for nested call`
          );
        }
        nestedParams[arg.name] = val;
      }
      if (ctx.buffer) {
        const nestedOffset = __tnBigIntToNumber(baseOffset, "IR nested offset");
        const nestedResult = __tnInvokeValidate(
          node.typeName,
          ctx.buffer.subarray(nestedOffset),
          nestedParams
        );
        if (!nestedResult.ok) {
          const nestedCode =
            nestedResult.code ?? `tn.ir.runtime_error: ${node.typeName}`;
          const prefixed = nestedCode.startsWith("tn.")
            ? nestedCode
            : `tn.ir.runtime_error: ${node.typeName} -> ${nestedCode}`;
          __tnRaiseIrError(
            prefixed,
            `Nested validator ${node.typeName} failed`
          );
        }
        if (nestedResult.consumed !== undefined) {
          return nestedResult.consumed;
        }
      }
      return __tnInvokeFootprint(node.typeName, nestedParams);
    }
    case "sumOverArray": {
      if (!ctx.buffer && node.payloadParam !== undefined) {
        /* Sizing from params: the array's byte total is a parameter. */
        const total = ctx.params[node.payloadParam];
        if (total !== undefined) return total;
      }
      if (!ctx.buffer) {
        __tnRaiseIrError(
          "tn.ir.missing_buffer",
          `Jagged array '${node.fieldName}' requires buffer-backed validation`
        );
      }
      const count = __tnBigIntToNumber(
        __tnEvalIrNode(node.count, ctx, baseOffset),
        `Jagged array '${node.fieldName}' count`
      );
      let cursor = __tnBigIntToNumber(baseOffset, "IR jagged array offset");
      let total = __tnToBigInt(0);
      for (let i = 0; i < count; i++) {
        const result = __tnInvokeDynamicValidate(
          node.elementTypeName,
          ctx.buffer.subarray(cursor)
        );
        if (!result.ok || result.consumed === undefined) {
          const code = result.code ?? "tn.ir.runtime_error";
          __tnRaiseIrError(
            code,
            `Jagged array '${node.fieldName}' element ${i} failed validation`
          );
        }
        cursor += __tnBigIntToNumber(result.consumed, "IR jagged element size");
        total = __tnCheckedAdd(total, result.consumed);
      }
      return total;
    }
    default:
      __tnRaiseIrError(
        "tn.ir.runtime_error",
        `Unsupported IR node ${(node as { op: string }).op}`
      );
  }
}

function __tnNormalizeIrError(err: unknown): string {
  if (err && typeof err === "object" && "code" in err) {
    const maybeCode = (err as { code?: string }).code;
    if (typeof maybeCode === "string" && maybeCode.length > 0) {
      return maybeCode;
    }
  }
  const message =
    err && typeof err === "object" && "message" in err
      ? String((err as { message?: unknown }).message ?? "")
      : typeof err === "string"
      ? err
      : "";
  if (message.includes("Missing IR parameter")) return "tn.ir.missing_param";
  if (message.includes("Unhandled IR switch value")) return "tn.ir.invalid_tag";
  if (
    message.includes("invalid") ||
    message.includes("overflow") ||
    message.includes("negative size")
  ) {
    return "tn.ir.overflow";
  }
  if (message.length > 0) return `tn.ir.runtime_error: ${message}`;
  return "tn.ir.runtime_error";
}

/* ----- TYPE DEFINITION FOR AcceptCollectionOfferArgs ----- */

const __tn_ir_AcceptCollectionOfferArgs = {
  typeName: "AcceptCollectionOfferArgs",
  root: { op: "const", value: 38n }
} as const;

export class AcceptCollectionOfferArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): AcceptCollectionOfferArgs {
    if (!buffer || buffer.length === undefined) throw new Error("AcceptCollectionOfferArgs.__tnCreateView requires a Uint8Array");
    return new AcceptCollectionOfferArgs(new Uint8Array(buffer));
  }

  static builder(): AcceptCollectionOfferArgsBuilder {
    return new AcceptCollectionOfferArgsBuilder();
  }

  static fromBuilder(builder: AcceptCollectionOfferArgsBuilder): AcceptCollectionOfferArgs | null {
    const buffer = builder.build();
    return AcceptCollectionOfferArgs.from_array(buffer);
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_offer_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_offer_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get offer_idx(): number {
    return this.get_offer_idx();
  }

  set offer_idx(value: number) {
    this.set_offer_idx(value);
  }

  get_nft_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_seller_idx(): number {
    const offset = 10;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_seller_idx(value: number): void {
    const offset = 10;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get seller_idx(): number {
    return this.get_seller_idx();
  }

  set seller_idx(value: number) {
    this.set_seller_idx(value);
  }

  get_listing_idx(): number {
    const offset = 12;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_listing_idx(value: number): void {
    const offset = 12;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get listing_idx(): number {
    return this.get_listing_idx();
  }

  set listing_idx(value: number) {
    this.set_listing_idx(value);
  }

  get_buyer_idx(): number {
    const offset = 14;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_buyer_idx(value: number): void {
    const offset = 14;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get buyer_idx(): number {
    return this.get_buyer_idx();
  }

  set buyer_idx(value: number) {
    this.set_buyer_idx(value);
  }

  get_vault_idx(): number {
    const offset = 16;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 16;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 18;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 18;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_payout_idx(): number {
    const offset = 20;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 20;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_treasury_idx(): number {
    const offset = 22;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_treasury_idx(value: number): void {
    const offset = 22;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get treasury_idx(): number {
    return this.get_treasury_idx();
  }

  set treasury_idx(value: number) {
    this.set_treasury_idx(value);
  }

  get_collection_idx(): number {
    const offset = 24;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_collection_idx(value: number): void {
    const offset = 24;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get collection_idx(): number {
    return this.get_collection_idx();
  }

  set collection_idx(value: number) {
    this.set_collection_idx(value);
  }

  get_royalty_idx(): number {
    const offset = 26;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_royalty_idx(value: number): void {
    const offset = 26;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get royalty_idx(): number {
    return this.get_royalty_idx();
  }

  set royalty_idx(value: number) {
    this.set_royalty_idx(value);
  }

  get_token_program_idx(): number {
    const offset = 28;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_token_program_idx(value: number): void {
    const offset = 28;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get token_program_idx(): number {
    return this.get_token_program_idx();
  }

  set token_program_idx(value: number) {
    this.set_token_program_idx(value);
  }

  get_price(): bigint {
    const offset = 30;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 30;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_AcceptCollectionOfferArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_AcceptCollectionOfferArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for AcceptCollectionOfferArgs');
    }
    return __tnBigIntToNumber(irResult, 'AcceptCollectionOfferArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 38) return { ok: false, code: "tn.buffer_too_small", consumed: 38 };
    return { ok: true, consumed: 38 };
  }

  static new(config_idx: number, offer_idx: number, nft_idx: number, mint_idx: number, nft_program_idx: number, seller_idx: number, listing_idx: number, buyer_idx: number, vault_idx: number, escrow_idx: number, payout_idx: number, treasury_idx: number, collection_idx: number, royalty_idx: number, token_program_idx: number, price: bigint): AcceptCollectionOfferArgs {
    const buffer = new Uint8Array(38);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, config_idx, true); /* config_idx (little-endian) */
    view.setUint16(2, offer_idx, true); /* offer_idx (little-endian) */
    view.setUint16(4, nft_idx, true); /* nft_idx (little-endian) */
    view.setUint16(6, mint_idx, true); /* mint_idx (little-endian) */
    view.setUint16(8, nft_program_idx, true); /* nft_program_idx (little-endian) */
    view.setUint16(10, seller_idx, true); /* seller_idx (little-endian) */
    view.setUint16(12, listing_idx, true); /* listing_idx (little-endian) */
    view.setUint16(14, buyer_idx, true); /* buyer_idx (little-endian) */
    view.setUint16(16, vault_idx, true); /* vault_idx (little-endian) */
    view.setUint16(18, escrow_idx, true); /* escrow_idx (little-endian) */
    view.setUint16(20, payout_idx, true); /* payout_idx (little-endian) */
    view.setUint16(22, treasury_idx, true); /* treasury_idx (little-endian) */
    view.setUint16(24, collection_idx, true); /* collection_idx (little-endian) */
    view.setUint16(26, royalty_idx, true); /* royalty_idx (little-endian) */
    view.setUint16(28, token_program_idx, true); /* token_program_idx (little-endian) */
    view.setBigUint64(30, price, true); /* price (little-endian) */

    return new AcceptCollectionOfferArgs(buffer);
  }

  static from_array(buffer: Uint8Array): AcceptCollectionOfferArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new AcceptCollectionOfferArgs(buffer);
  }

}

export class AcceptCollectionOfferArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(38);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_offer_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(6, value, true);
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(8, value, true);
    return this;
  }

  set_seller_idx(value: number): this {
    this.view.setUint16(10, value, true);
    return this;
  }

  set_listing_idx(value: number): this {
    this.view.setUint16(12, value, true);
    return this;
  }

  set_buyer_idx(value: number): this {
    this.view.setUint16(14, value, true);
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(16, value, true);
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(18, value, true);
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(20, value, true);
    return this;
  }

  set_treasury_idx(value: number): this {
    this.view.setUint16(22, value, true);
    return this;
  }

  set_collection_idx(value: number): this {
    this.view.setUint16(24, value, true);
    return this;
  }

  set_royalty_idx(value: number): this {
    this.view.setUint16(26, value, true);
    return this;
  }

  set_token_program_idx(value: number): this {
    this.view.setUint16(28, value, true);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(30, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("AcceptCollectionOfferArgs", AcceptCollectionOfferArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("AcceptCollectionOfferArgs", AcceptCollectionOfferArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): AcceptCollectionOfferArgs {
    const view = AcceptCollectionOfferArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build AcceptCollectionOfferArgs");
    return view;
  }
}

__tnRegisterFootprint("AcceptCollectionOfferArgs", (params) => AcceptCollectionOfferArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("AcceptCollectionOfferArgs", (buffer, params) => AcceptCollectionOfferArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("AcceptCollectionOfferArgs", (buffer) => { const result = AcceptCollectionOfferArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR AcceptOfferArgs ----- */

const __tn_ir_AcceptOfferArgs = {
  typeName: "AcceptOfferArgs",
  root: { op: "const", value: 38n }
} as const;

export class AcceptOfferArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): AcceptOfferArgs {
    if (!buffer || buffer.length === undefined) throw new Error("AcceptOfferArgs.__tnCreateView requires a Uint8Array");
    return new AcceptOfferArgs(new Uint8Array(buffer));
  }

  static builder(): AcceptOfferArgsBuilder {
    return new AcceptOfferArgsBuilder();
  }

  static fromBuilder(builder: AcceptOfferArgsBuilder): AcceptOfferArgs | null {
    const buffer = builder.build();
    return AcceptOfferArgs.from_array(buffer);
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_offer_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_offer_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get offer_idx(): number {
    return this.get_offer_idx();
  }

  set offer_idx(value: number) {
    this.set_offer_idx(value);
  }

  get_nft_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_seller_idx(): number {
    const offset = 10;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_seller_idx(value: number): void {
    const offset = 10;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get seller_idx(): number {
    return this.get_seller_idx();
  }

  set seller_idx(value: number) {
    this.set_seller_idx(value);
  }

  get_listing_idx(): number {
    const offset = 12;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_listing_idx(value: number): void {
    const offset = 12;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get listing_idx(): number {
    return this.get_listing_idx();
  }

  set listing_idx(value: number) {
    this.set_listing_idx(value);
  }

  get_buyer_idx(): number {
    const offset = 14;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_buyer_idx(value: number): void {
    const offset = 14;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get buyer_idx(): number {
    return this.get_buyer_idx();
  }

  set buyer_idx(value: number) {
    this.set_buyer_idx(value);
  }

  get_vault_idx(): number {
    const offset = 16;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 16;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 18;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 18;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_payout_idx(): number {
    const offset = 20;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 20;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_treasury_idx(): number {
    const offset = 22;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_treasury_idx(value: number): void {
    const offset = 22;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get treasury_idx(): number {
    return this.get_treasury_idx();
  }

  set treasury_idx(value: number) {
    this.set_treasury_idx(value);
  }

  get_collection_idx(): number {
    const offset = 24;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_collection_idx(value: number): void {
    const offset = 24;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get collection_idx(): number {
    return this.get_collection_idx();
  }

  set collection_idx(value: number) {
    this.set_collection_idx(value);
  }

  get_royalty_idx(): number {
    const offset = 26;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_royalty_idx(value: number): void {
    const offset = 26;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get royalty_idx(): number {
    return this.get_royalty_idx();
  }

  set royalty_idx(value: number) {
    this.set_royalty_idx(value);
  }

  get_token_program_idx(): number {
    const offset = 28;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_token_program_idx(value: number): void {
    const offset = 28;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get token_program_idx(): number {
    return this.get_token_program_idx();
  }

  set token_program_idx(value: number) {
    this.set_token_program_idx(value);
  }

  get_price(): bigint {
    const offset = 30;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 30;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_AcceptOfferArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_AcceptOfferArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for AcceptOfferArgs');
    }
    return __tnBigIntToNumber(irResult, 'AcceptOfferArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 38) return { ok: false, code: "tn.buffer_too_small", consumed: 38 };
    return { ok: true, consumed: 38 };
  }

  static new(config_idx: number, offer_idx: number, nft_idx: number, mint_idx: number, nft_program_idx: number, seller_idx: number, listing_idx: number, buyer_idx: number, vault_idx: number, escrow_idx: number, payout_idx: number, treasury_idx: number, collection_idx: number, royalty_idx: number, token_program_idx: number, price: bigint): AcceptOfferArgs {
    const buffer = new Uint8Array(38);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, config_idx, true); /* config_idx (little-endian) */
    view.setUint16(2, offer_idx, true); /* offer_idx (little-endian) */
    view.setUint16(4, nft_idx, true); /* nft_idx (little-endian) */
    view.setUint16(6, mint_idx, true); /* mint_idx (little-endian) */
    view.setUint16(8, nft_program_idx, true); /* nft_program_idx (little-endian) */
    view.setUint16(10, seller_idx, true); /* seller_idx (little-endian) */
    view.setUint16(12, listing_idx, true); /* listing_idx (little-endian) */
    view.setUint16(14, buyer_idx, true); /* buyer_idx (little-endian) */
    view.setUint16(16, vault_idx, true); /* vault_idx (little-endian) */
    view.setUint16(18, escrow_idx, true); /* escrow_idx (little-endian) */
    view.setUint16(20, payout_idx, true); /* payout_idx (little-endian) */
    view.setUint16(22, treasury_idx, true); /* treasury_idx (little-endian) */
    view.setUint16(24, collection_idx, true); /* collection_idx (little-endian) */
    view.setUint16(26, royalty_idx, true); /* royalty_idx (little-endian) */
    view.setUint16(28, token_program_idx, true); /* token_program_idx (little-endian) */
    view.setBigUint64(30, price, true); /* price (little-endian) */

    return new AcceptOfferArgs(buffer);
  }

  static from_array(buffer: Uint8Array): AcceptOfferArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new AcceptOfferArgs(buffer);
  }

}

export class AcceptOfferArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(38);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_offer_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(6, value, true);
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(8, value, true);
    return this;
  }

  set_seller_idx(value: number): this {
    this.view.setUint16(10, value, true);
    return this;
  }

  set_listing_idx(value: number): this {
    this.view.setUint16(12, value, true);
    return this;
  }

  set_buyer_idx(value: number): this {
    this.view.setUint16(14, value, true);
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(16, value, true);
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(18, value, true);
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(20, value, true);
    return this;
  }

  set_treasury_idx(value: number): this {
    this.view.setUint16(22, value, true);
    return this;
  }

  set_collection_idx(value: number): this {
    this.view.setUint16(24, value, true);
    return this;
  }

  set_royalty_idx(value: number): this {
    this.view.setUint16(26, value, true);
    return this;
  }

  set_token_program_idx(value: number): this {
    this.view.setUint16(28, value, true);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(30, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("AcceptOfferArgs", AcceptOfferArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("AcceptOfferArgs", AcceptOfferArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): AcceptOfferArgs {
    const view = AcceptOfferArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build AcceptOfferArgs");
    return view;
  }
}

__tnRegisterFootprint("AcceptOfferArgs", (params) => AcceptOfferArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("AcceptOfferArgs", (buffer, params) => AcceptOfferArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("AcceptOfferArgs", (buffer) => { const result = AcceptOfferArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR BidArgs ----- */

const __tn_ir_BidArgs = {
  typeName: "BidArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class BidArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: BidArgs.Params;

  private constructor(private buffer: Uint8Array, params?: BidArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = BidArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("BidArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: BidArgs.Params, fieldContext?: Record<string, number | bigint> }): BidArgs {
    if (!buffer || buffer.length === undefined) throw new Error("BidArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = BidArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("BidArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new BidArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): BidArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("BidArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "BidArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("BidArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): BidArgsBuilder {
    return new BidArgsBuilder();
  }

  static fromBuilder(builder: BidArgsBuilder): BidArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return BidArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: BidArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 32) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(28, true));
    const __tnExtractedParams = BidArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_auction_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_auction_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get auction_idx(): number {
    return this.get_auction_idx();
  }

  set auction_idx(value: number) {
    this.set_auction_idx(value);
  }

  get_bidder_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_bidder_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get bidder_idx(): number {
    return this.get_bidder_idx();
  }

  set bidder_idx(value: number) {
    this.set_bidder_idx(value);
  }

  get_pay_from_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_from_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_from_idx(): number {
    return this.get_pay_from_idx();
  }

  set pay_from_idx(value: number) {
    this.set_pay_from_idx(value);
  }

  get_pay_program_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_program_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_program_idx(): number {
    return this.get_pay_program_idx();
  }

  set pay_program_idx(value: number) {
    this.set_pay_program_idx(value);
  }

  get_vault_idx(): number {
    const offset = 10;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 10;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 12;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 12;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_prev_refund_idx(): number {
    const offset = 14;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_prev_refund_idx(value: number): void {
    const offset = 14;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get prev_refund_idx(): number {
    return this.get_prev_refund_idx();
  }

  set prev_refund_idx(value: number) {
    this.set_prev_refund_idx(value);
  }

  get_token_program_idx(): number {
    const offset = 16;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_token_program_idx(value: number): void {
    const offset = 16;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get token_program_idx(): number {
    return this.get_token_program_idx();
  }

  set token_program_idx(value: number) {
    this.set_token_program_idx(value);
  }

  get_claim_idx(): number {
    const offset = 18;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_claim_idx(value: number): void {
    const offset = 18;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get claim_idx(): number {
    return this.get_claim_idx();
  }

  set claim_idx(value: number) {
    this.set_claim_idx(value);
  }

  get_amount(): bigint {
    const offset = 20;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_amount(value: bigint): void {
    const offset = 20;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get amount(): bigint {
    return this.get_amount();
  }

  set amount(value: bigint) {
    this.set_amount(value);
  }

  get_proof_sz(): number {
    const offset = 28;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 28;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 32;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 32;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_BidArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_BidArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = BidArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: BidArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: BidArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: BidArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for BidArgs');
    return __tnBigIntToNumber(irResult, 'BidArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = BidArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: BidArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: BidArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: BidArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'BidArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'BidArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: BidArgs.Params }): BidArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new BidArgs(buffer, cached);
    return state;
  }


}

export namespace BidArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class BidArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: BidArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: BidArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<BidArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(32);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_auction_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_bidder_idx(value: number): this {
    this.view.setUint16(4, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_from_idx(value: number): this {
    this.view.setUint16(6, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_program_idx(value: number): this {
    this.view.setUint16(8, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(10, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(12, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_prev_refund_idx(value: number): this {
    this.view.setUint16(14, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_token_program_idx(value: number): this {
    this.view.setUint16(16, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_claim_idx(value: number): this {
    this.view.setUint16(18, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_amount(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(20, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(28, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<BidArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("BidArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = BidArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = BidArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("BidArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): BidArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = BidArgs.from_array(buffer, { params });
    if (!view) throw new Error("BidArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): BidArgs {
    return this.finish();
  }

  dynamicParams(): BidArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): BidArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = BidArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("BidArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("BidArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: BidArgs.Params): void {
    const result = BidArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ BidArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("BidArgs", (params) => BidArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("BidArgs", (buffer, params) => BidArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("BidArgs", (buffer) => { const result = BidArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR BuyArgs ----- */

const __tn_ir_BuyArgs = {
  typeName: "BuyArgs",
  root: { op: "const", value: 33n }
} as const;

export class BuyArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): BuyArgs {
    if (!buffer || buffer.length === undefined) throw new Error("BuyArgs.__tnCreateView requires a Uint8Array");
    return new BuyArgs(new Uint8Array(buffer));
  }

  static builder(): BuyArgsBuilder {
    return new BuyArgsBuilder();
  }

  static fromBuilder(builder: BuyArgsBuilder): BuyArgs | null {
    const buffer = builder.build();
    return BuyArgs.from_array(buffer);
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_listing_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_listing_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get listing_idx(): number {
    return this.get_listing_idx();
  }

  set listing_idx(value: number) {
    this.set_listing_idx(value);
  }

  get_nft_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 9;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 9;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_buyer_idx(): number {
    const offset = 11;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_buyer_idx(value: number): void {
    const offset = 11;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get buyer_idx(): number {
    return this.get_buyer_idx();
  }

  set buyer_idx(value: number) {
    this.set_buyer_idx(value);
  }

  get_pay_from_idx(): number {
    const offset = 13;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_from_idx(value: number): void {
    const offset = 13;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_from_idx(): number {
    return this.get_pay_from_idx();
  }

  set pay_from_idx(value: number) {
    this.set_pay_from_idx(value);
  }

  get_payout_idx(): number {
    const offset = 15;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 15;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_treasury_idx(): number {
    const offset = 17;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_treasury_idx(value: number): void {
    const offset = 17;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get treasury_idx(): number {
    return this.get_treasury_idx();
  }

  set treasury_idx(value: number) {
    this.set_treasury_idx(value);
  }

  get_pay_program_idx(): number {
    const offset = 19;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_program_idx(value: number): void {
    const offset = 19;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_program_idx(): number {
    return this.get_pay_program_idx();
  }

  set pay_program_idx(value: number) {
    this.set_pay_program_idx(value);
  }

  get_collection_idx(): number {
    const offset = 21;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_collection_idx(value: number): void {
    const offset = 21;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get collection_idx(): number {
    return this.get_collection_idx();
  }

  set collection_idx(value: number) {
    this.set_collection_idx(value);
  }

  get_royalty_idx(): number {
    const offset = 23;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_royalty_idx(value: number): void {
    const offset = 23;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get royalty_idx(): number {
    return this.get_royalty_idx();
  }

  set royalty_idx(value: number) {
    this.set_royalty_idx(value);
  }

  get_price(): bigint {
    const offset = 25;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 25;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_BuyArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_BuyArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for BuyArgs');
    }
    return __tnBigIntToNumber(irResult, 'BuyArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 33) return { ok: false, code: "tn.buffer_too_small", consumed: 33 };
    return { ok: true, consumed: 33 };
  }

  static new(currency: number, config_idx: number, listing_idx: number, nft_idx: number, mint_idx: number, nft_program_idx: number, buyer_idx: number, pay_from_idx: number, payout_idx: number, treasury_idx: number, pay_program_idx: number, collection_idx: number, royalty_idx: number, price: bigint): BuyArgs {
    const buffer = new Uint8Array(33);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint8(0, currency); /* currency */
    view.setUint16(1, config_idx, true); /* config_idx (little-endian) */
    view.setUint16(3, listing_idx, true); /* listing_idx (little-endian) */
    view.setUint16(5, nft_idx, true); /* nft_idx (little-endian) */
    view.setUint16(7, mint_idx, true); /* mint_idx (little-endian) */
    view.setUint16(9, nft_program_idx, true); /* nft_program_idx (little-endian) */
    view.setUint16(11, buyer_idx, true); /* buyer_idx (little-endian) */
    view.setUint16(13, pay_from_idx, true); /* pay_from_idx (little-endian) */
    view.setUint16(15, payout_idx, true); /* payout_idx (little-endian) */
    view.setUint16(17, treasury_idx, true); /* treasury_idx (little-endian) */
    view.setUint16(19, pay_program_idx, true); /* pay_program_idx (little-endian) */
    view.setUint16(21, collection_idx, true); /* collection_idx (little-endian) */
    view.setUint16(23, royalty_idx, true); /* royalty_idx (little-endian) */
    view.setBigUint64(25, price, true); /* price (little-endian) */

    return new BuyArgs(buffer);
  }

  static from_array(buffer: Uint8Array): BuyArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new BuyArgs(buffer);
  }

}

export class BuyArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(33);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    return this;
  }

  set_listing_idx(value: number): this {
    this.view.setUint16(3, value, true);
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(5, value, true);
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(7, value, true);
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(9, value, true);
    return this;
  }

  set_buyer_idx(value: number): this {
    this.view.setUint16(11, value, true);
    return this;
  }

  set_pay_from_idx(value: number): this {
    this.view.setUint16(13, value, true);
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(15, value, true);
    return this;
  }

  set_treasury_idx(value: number): this {
    this.view.setUint16(17, value, true);
    return this;
  }

  set_pay_program_idx(value: number): this {
    this.view.setUint16(19, value, true);
    return this;
  }

  set_collection_idx(value: number): this {
    this.view.setUint16(21, value, true);
    return this;
  }

  set_royalty_idx(value: number): this {
    this.view.setUint16(23, value, true);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(25, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("BuyArgs", BuyArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("BuyArgs", BuyArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): BuyArgs {
    const view = BuyArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build BuyArgs");
    return view;
  }
}

__tnRegisterFootprint("BuyArgs", (params) => BuyArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("BuyArgs", (buffer, params) => BuyArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("BuyArgs", (buffer) => { const result = BuyArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CancelArgs ----- */

const __tn_ir_CancelArgs = {
  typeName: "CancelArgs",
  root: { op: "const", value: 10n }
} as const;

export class CancelArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CancelArgs {
    if (!buffer || buffer.length === undefined) throw new Error("CancelArgs.__tnCreateView requires a Uint8Array");
    return new CancelArgs(new Uint8Array(buffer));
  }

  static builder(): CancelArgsBuilder {
    return new CancelArgsBuilder();
  }

  static fromBuilder(builder: CancelArgsBuilder): CancelArgs | null {
    const buffer = builder.build();
    return CancelArgs.from_array(buffer);
  }

  get_listing_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_listing_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get listing_idx(): number {
    return this.get_listing_idx();
  }

  set listing_idx(value: number) {
    this.set_listing_idx(value);
  }

  get_nft_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_seller_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_seller_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get seller_idx(): number {
    return this.get_seller_idx();
  }

  set seller_idx(value: number) {
    this.set_seller_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CancelArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CancelArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CancelArgs');
    }
    return __tnBigIntToNumber(irResult, 'CancelArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 10) return { ok: false, code: "tn.buffer_too_small", consumed: 10 };
    return { ok: true, consumed: 10 };
  }

  static new(listing_idx: number, nft_idx: number, mint_idx: number, nft_program_idx: number, seller_idx: number): CancelArgs {
    const buffer = new Uint8Array(10);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, listing_idx, true); /* listing_idx (little-endian) */
    view.setUint16(2, nft_idx, true); /* nft_idx (little-endian) */
    view.setUint16(4, mint_idx, true); /* mint_idx (little-endian) */
    view.setUint16(6, nft_program_idx, true); /* nft_program_idx (little-endian) */
    view.setUint16(8, seller_idx, true); /* seller_idx (little-endian) */

    return new CancelArgs(buffer);
  }

  static from_array(buffer: Uint8Array): CancelArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CancelArgs(buffer);
  }

}

export class CancelArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(10);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_listing_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(6, value, true);
    return this;
  }

  set_seller_idx(value: number): this {
    this.view.setUint16(8, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CancelArgs", CancelArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CancelArgs", CancelArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CancelArgs {
    const view = CancelArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CancelArgs");
    return view;
  }
}

__tnRegisterFootprint("CancelArgs", (params) => CancelArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("CancelArgs", (buffer, params) => CancelArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CancelArgs", (buffer) => { const result = CancelArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CancelAuctionArgs ----- */

const __tn_ir_CancelAuctionArgs = {
  typeName: "CancelAuctionArgs",
  root: { op: "const", value: 10n }
} as const;

export class CancelAuctionArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CancelAuctionArgs {
    if (!buffer || buffer.length === undefined) throw new Error("CancelAuctionArgs.__tnCreateView requires a Uint8Array");
    return new CancelAuctionArgs(new Uint8Array(buffer));
  }

  static builder(): CancelAuctionArgsBuilder {
    return new CancelAuctionArgsBuilder();
  }

  static fromBuilder(builder: CancelAuctionArgsBuilder): CancelAuctionArgs | null {
    const buffer = builder.build();
    return CancelAuctionArgs.from_array(buffer);
  }

  get_auction_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_auction_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get auction_idx(): number {
    return this.get_auction_idx();
  }

  set auction_idx(value: number) {
    this.set_auction_idx(value);
  }

  get_nft_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_seller_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_seller_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get seller_idx(): number {
    return this.get_seller_idx();
  }

  set seller_idx(value: number) {
    this.set_seller_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CancelAuctionArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CancelAuctionArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CancelAuctionArgs');
    }
    return __tnBigIntToNumber(irResult, 'CancelAuctionArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 10) return { ok: false, code: "tn.buffer_too_small", consumed: 10 };
    return { ok: true, consumed: 10 };
  }

  static new(auction_idx: number, nft_idx: number, mint_idx: number, nft_program_idx: number, seller_idx: number): CancelAuctionArgs {
    const buffer = new Uint8Array(10);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, auction_idx, true); /* auction_idx (little-endian) */
    view.setUint16(2, nft_idx, true); /* nft_idx (little-endian) */
    view.setUint16(4, mint_idx, true); /* mint_idx (little-endian) */
    view.setUint16(6, nft_program_idx, true); /* nft_program_idx (little-endian) */
    view.setUint16(8, seller_idx, true); /* seller_idx (little-endian) */

    return new CancelAuctionArgs(buffer);
  }

  static from_array(buffer: Uint8Array): CancelAuctionArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CancelAuctionArgs(buffer);
  }

}

export class CancelAuctionArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(10);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_auction_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(6, value, true);
    return this;
  }

  set_seller_idx(value: number): this {
    this.view.setUint16(8, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CancelAuctionArgs", CancelAuctionArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CancelAuctionArgs", CancelAuctionArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CancelAuctionArgs {
    const view = CancelAuctionArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CancelAuctionArgs");
    return view;
  }
}

__tnRegisterFootprint("CancelAuctionArgs", (params) => CancelAuctionArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("CancelAuctionArgs", (buffer, params) => CancelAuctionArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CancelAuctionArgs", (buffer) => { const result = CancelAuctionArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CancelCollectionOfferArgs ----- */

const __tn_ir_CancelCollectionOfferArgs = {
  typeName: "CancelCollectionOfferArgs",
  root: { op: "const", value: 12n }
} as const;

export class CancelCollectionOfferArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CancelCollectionOfferArgs {
    if (!buffer || buffer.length === undefined) throw new Error("CancelCollectionOfferArgs.__tnCreateView requires a Uint8Array");
    return new CancelCollectionOfferArgs(new Uint8Array(buffer));
  }

  static builder(): CancelCollectionOfferArgsBuilder {
    return new CancelCollectionOfferArgsBuilder();
  }

  static fromBuilder(builder: CancelCollectionOfferArgsBuilder): CancelCollectionOfferArgs | null {
    const buffer = builder.build();
    return CancelCollectionOfferArgs.from_array(buffer);
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_offer_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_offer_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get offer_idx(): number {
    return this.get_offer_idx();
  }

  set offer_idx(value: number) {
    this.set_offer_idx(value);
  }

  get_vault_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_refund_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_refund_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get refund_idx(): number {
    return this.get_refund_idx();
  }

  set refund_idx(value: number) {
    this.set_refund_idx(value);
  }

  get_token_program_idx(): number {
    const offset = 10;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_token_program_idx(value: number): void {
    const offset = 10;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get token_program_idx(): number {
    return this.get_token_program_idx();
  }

  set token_program_idx(value: number) {
    this.set_token_program_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CancelCollectionOfferArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CancelCollectionOfferArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CancelCollectionOfferArgs');
    }
    return __tnBigIntToNumber(irResult, 'CancelCollectionOfferArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 12) return { ok: false, code: "tn.buffer_too_small", consumed: 12 };
    return { ok: true, consumed: 12 };
  }

  static new(config_idx: number, offer_idx: number, vault_idx: number, escrow_idx: number, refund_idx: number, token_program_idx: number): CancelCollectionOfferArgs {
    const buffer = new Uint8Array(12);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, config_idx, true); /* config_idx (little-endian) */
    view.setUint16(2, offer_idx, true); /* offer_idx (little-endian) */
    view.setUint16(4, vault_idx, true); /* vault_idx (little-endian) */
    view.setUint16(6, escrow_idx, true); /* escrow_idx (little-endian) */
    view.setUint16(8, refund_idx, true); /* refund_idx (little-endian) */
    view.setUint16(10, token_program_idx, true); /* token_program_idx (little-endian) */

    return new CancelCollectionOfferArgs(buffer);
  }

  static from_array(buffer: Uint8Array): CancelCollectionOfferArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CancelCollectionOfferArgs(buffer);
  }

}

export class CancelCollectionOfferArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(12);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_offer_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(6, value, true);
    return this;
  }

  set_refund_idx(value: number): this {
    this.view.setUint16(8, value, true);
    return this;
  }

  set_token_program_idx(value: number): this {
    this.view.setUint16(10, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CancelCollectionOfferArgs", CancelCollectionOfferArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CancelCollectionOfferArgs", CancelCollectionOfferArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CancelCollectionOfferArgs {
    const view = CancelCollectionOfferArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CancelCollectionOfferArgs");
    return view;
  }
}

__tnRegisterFootprint("CancelCollectionOfferArgs", (params) => CancelCollectionOfferArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("CancelCollectionOfferArgs", (buffer, params) => CancelCollectionOfferArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CancelCollectionOfferArgs", (buffer) => { const result = CancelCollectionOfferArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CancelOfferArgs ----- */

const __tn_ir_CancelOfferArgs = {
  typeName: "CancelOfferArgs",
  root: { op: "const", value: 12n }
} as const;

export class CancelOfferArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CancelOfferArgs {
    if (!buffer || buffer.length === undefined) throw new Error("CancelOfferArgs.__tnCreateView requires a Uint8Array");
    return new CancelOfferArgs(new Uint8Array(buffer));
  }

  static builder(): CancelOfferArgsBuilder {
    return new CancelOfferArgsBuilder();
  }

  static fromBuilder(builder: CancelOfferArgsBuilder): CancelOfferArgs | null {
    const buffer = builder.build();
    return CancelOfferArgs.from_array(buffer);
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_offer_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_offer_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get offer_idx(): number {
    return this.get_offer_idx();
  }

  set offer_idx(value: number) {
    this.set_offer_idx(value);
  }

  get_vault_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_refund_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_refund_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get refund_idx(): number {
    return this.get_refund_idx();
  }

  set refund_idx(value: number) {
    this.set_refund_idx(value);
  }

  get_token_program_idx(): number {
    const offset = 10;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_token_program_idx(value: number): void {
    const offset = 10;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get token_program_idx(): number {
    return this.get_token_program_idx();
  }

  set token_program_idx(value: number) {
    this.set_token_program_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CancelOfferArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CancelOfferArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CancelOfferArgs');
    }
    return __tnBigIntToNumber(irResult, 'CancelOfferArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 12) return { ok: false, code: "tn.buffer_too_small", consumed: 12 };
    return { ok: true, consumed: 12 };
  }

  static new(config_idx: number, offer_idx: number, vault_idx: number, escrow_idx: number, refund_idx: number, token_program_idx: number): CancelOfferArgs {
    const buffer = new Uint8Array(12);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, config_idx, true); /* config_idx (little-endian) */
    view.setUint16(2, offer_idx, true); /* offer_idx (little-endian) */
    view.setUint16(4, vault_idx, true); /* vault_idx (little-endian) */
    view.setUint16(6, escrow_idx, true); /* escrow_idx (little-endian) */
    view.setUint16(8, refund_idx, true); /* refund_idx (little-endian) */
    view.setUint16(10, token_program_idx, true); /* token_program_idx (little-endian) */

    return new CancelOfferArgs(buffer);
  }

  static from_array(buffer: Uint8Array): CancelOfferArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CancelOfferArgs(buffer);
  }

}

export class CancelOfferArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(12);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_offer_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(6, value, true);
    return this;
  }

  set_refund_idx(value: number): this {
    this.view.setUint16(8, value, true);
    return this;
  }

  set_token_program_idx(value: number): this {
    this.view.setUint16(10, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CancelOfferArgs", CancelOfferArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CancelOfferArgs", CancelOfferArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CancelOfferArgs {
    const view = CancelOfferArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CancelOfferArgs");
    return view;
  }
}

__tnRegisterFootprint("CancelOfferArgs", (params) => CancelOfferArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("CancelOfferArgs", (buffer, params) => CancelOfferArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CancelOfferArgs", (buffer) => { const result = CancelOfferArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CloseDropArgs ----- */

const __tn_ir_CloseDropArgs = {
  typeName: "CloseDropArgs",
  root: { op: "const", value: 6n }
} as const;

export class CloseDropArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CloseDropArgs {
    if (!buffer || buffer.length === undefined) throw new Error("CloseDropArgs.__tnCreateView requires a Uint8Array");
    return new CloseDropArgs(new Uint8Array(buffer));
  }

  static builder(): CloseDropArgsBuilder {
    return new CloseDropArgsBuilder();
  }

  static fromBuilder(builder: CloseDropArgsBuilder): CloseDropArgs | null {
    const buffer = builder.build();
    return CloseDropArgs.from_array(buffer);
  }

  get_drop_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_drop_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get drop_idx(): number {
    return this.get_drop_idx();
  }

  set drop_idx(value: number) {
    this.set_drop_idx(value);
  }

  get_mint_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CloseDropArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CloseDropArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CloseDropArgs');
    }
    return __tnBigIntToNumber(irResult, 'CloseDropArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 6) return { ok: false, code: "tn.buffer_too_small", consumed: 6 };
    return { ok: true, consumed: 6 };
  }

  static new(drop_idx: number, mint_idx: number, nft_program_idx: number): CloseDropArgs {
    const buffer = new Uint8Array(6);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, drop_idx, true); /* drop_idx (little-endian) */
    view.setUint16(2, mint_idx, true); /* mint_idx (little-endian) */
    view.setUint16(4, nft_program_idx, true); /* nft_program_idx (little-endian) */

    return new CloseDropArgs(buffer);
  }

  static from_array(buffer: Uint8Array): CloseDropArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CloseDropArgs(buffer);
  }

}

export class CloseDropArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(6);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_drop_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CloseDropArgs", CloseDropArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CloseDropArgs", CloseDropArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CloseDropArgs {
    const view = CloseDropArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CloseDropArgs");
    return view;
  }
}

__tnRegisterFootprint("CloseDropArgs", (params) => CloseDropArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("CloseDropArgs", (buffer, params) => CloseDropArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CloseDropArgs", (buffer) => { const result = CloseDropArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CreateAuctionArgs ----- */

const __tn_ir_CreateAuctionArgs = {
  typeName: "CreateAuctionArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class CreateAuctionArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: CreateAuctionArgs.Params;

  private constructor(private buffer: Uint8Array, params?: CreateAuctionArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = CreateAuctionArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("CreateAuctionArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: CreateAuctionArgs.Params, fieldContext?: Record<string, number | bigint> }): CreateAuctionArgs {
    if (!buffer || buffer.length === undefined) throw new Error("CreateAuctionArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = CreateAuctionArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("CreateAuctionArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new CreateAuctionArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): CreateAuctionArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("CreateAuctionArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "CreateAuctionArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("CreateAuctionArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): CreateAuctionArgsBuilder {
    return new CreateAuctionArgsBuilder();
  }

  static fromBuilder(builder: CreateAuctionArgsBuilder): CreateAuctionArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return CreateAuctionArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: CreateAuctionArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 35) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(31, true));
    const __tnExtractedParams = CreateAuctionArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_auction_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_auction_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get auction_idx(): number {
    return this.get_auction_idx();
  }

  set auction_idx(value: number) {
    this.set_auction_idx(value);
  }

  get_nft_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 9;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 9;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_payout_idx(): number {
    const offset = 11;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 11;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_step_bps(): number {
    const offset = 13;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_step_bps(value: number): void {
    const offset = 13;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get step_bps(): number {
    return this.get_step_bps();
  }

  set step_bps(value: number) {
    this.set_step_bps(value);
  }

  get_reserve(): bigint {
    const offset = 15;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_reserve(value: bigint): void {
    const offset = 15;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get reserve(): bigint {
    return this.get_reserve();
  }

  set reserve(value: bigint) {
    this.set_reserve(value);
  }

  get_duration_slots(): bigint {
    const offset = 23;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_duration_slots(value: bigint): void {
    const offset = 23;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get duration_slots(): bigint {
    return this.get_duration_slots();
  }

  set duration_slots(value: bigint) {
    this.set_duration_slots(value);
  }

  get_proof_sz(): number {
    const offset = 31;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 31;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 35;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 35;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CreateAuctionArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CreateAuctionArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = CreateAuctionArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: CreateAuctionArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: CreateAuctionArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: CreateAuctionArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CreateAuctionArgs');
    return __tnBigIntToNumber(irResult, 'CreateAuctionArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = CreateAuctionArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: CreateAuctionArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: CreateAuctionArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: CreateAuctionArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'CreateAuctionArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'CreateAuctionArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: CreateAuctionArgs.Params }): CreateAuctionArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new CreateAuctionArgs(buffer, cached);
    return state;
  }


}

export namespace CreateAuctionArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class CreateAuctionArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: CreateAuctionArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: CreateAuctionArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<CreateAuctionArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(35);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    this.__tnInvalidate();
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_auction_idx(value: number): this {
    this.view.setUint16(3, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(5, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(7, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(9, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(11, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_step_bps(value: number): this {
    this.view.setUint16(13, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_reserve(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(15, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_duration_slots(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(23, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(31, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<CreateAuctionArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("CreateAuctionArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = CreateAuctionArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = CreateAuctionArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("CreateAuctionArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): CreateAuctionArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = CreateAuctionArgs.from_array(buffer, { params });
    if (!view) throw new Error("CreateAuctionArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): CreateAuctionArgs {
    return this.finish();
  }

  dynamicParams(): CreateAuctionArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): CreateAuctionArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = CreateAuctionArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("CreateAuctionArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("CreateAuctionArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: CreateAuctionArgs.Params): void {
    const result = CreateAuctionArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ CreateAuctionArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("CreateAuctionArgs", (params) => CreateAuctionArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("CreateAuctionArgs", (buffer, params) => CreateAuctionArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CreateAuctionArgs", (buffer) => { const result = CreateAuctionArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR InitVaultArgs ----- */

const __tn_ir_InitVaultArgs = {
  typeName: "InitVaultArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class InitVaultArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: InitVaultArgs.Params;

  private constructor(private buffer: Uint8Array, params?: InitVaultArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = InitVaultArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("InitVaultArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: InitVaultArgs.Params, fieldContext?: Record<string, number | bigint> }): InitVaultArgs {
    if (!buffer || buffer.length === undefined) throw new Error("InitVaultArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = InitVaultArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("InitVaultArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new InitVaultArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): InitVaultArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("InitVaultArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "InitVaultArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("InitVaultArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): InitVaultArgsBuilder {
    return new InitVaultArgsBuilder();
  }

  static fromBuilder(builder: InitVaultArgsBuilder): InitVaultArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return InitVaultArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: InitVaultArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 10) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(6, true));
    const __tnExtractedParams = InitVaultArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_vault_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_vault_usd_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_usd_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_usd_idx(): number {
    return this.get_vault_usd_idx();
  }

  set vault_usd_idx(value: number) {
    this.set_vault_usd_idx(value);
  }

  get_proof_sz(): number {
    const offset = 6;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 6;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 10;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 10;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_InitVaultArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_InitVaultArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = InitVaultArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: InitVaultArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: InitVaultArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: InitVaultArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for InitVaultArgs');
    return __tnBigIntToNumber(irResult, 'InitVaultArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = InitVaultArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: InitVaultArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: InitVaultArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: InitVaultArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'InitVaultArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'InitVaultArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: InitVaultArgs.Params }): InitVaultArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new InitVaultArgs(buffer, cached);
    return state;
  }


}

export namespace InitVaultArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class InitVaultArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: InitVaultArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: InitVaultArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<InitVaultArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(10);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_vault_usd_idx(value: number): this {
    this.view.setUint16(4, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(6, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<InitVaultArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("InitVaultArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = InitVaultArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = InitVaultArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("InitVaultArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): InitVaultArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = InitVaultArgs.from_array(buffer, { params });
    if (!view) throw new Error("InitVaultArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): InitVaultArgs {
    return this.finish();
  }

  dynamicParams(): InitVaultArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): InitVaultArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = InitVaultArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("InitVaultArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("InitVaultArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: InitVaultArgs.Params): void {
    const result = InitVaultArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ InitVaultArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("InitVaultArgs", (params) => InitVaultArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("InitVaultArgs", (buffer, params) => InitVaultArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("InitVaultArgs", (buffer) => { const result = InitVaultArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR ListArgs ----- */

const __tn_ir_ListArgs = {
  typeName: "ListArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class ListArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: ListArgs.Params;

  private constructor(private buffer: Uint8Array, params?: ListArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = ListArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("ListArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: ListArgs.Params, fieldContext?: Record<string, number | bigint> }): ListArgs {
    if (!buffer || buffer.length === undefined) throw new Error("ListArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = ListArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("ListArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new ListArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): ListArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("ListArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "ListArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("ListArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): ListArgsBuilder {
    return new ListArgsBuilder();
  }

  static fromBuilder(builder: ListArgsBuilder): ListArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return ListArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: ListArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 33) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(29, true));
    const __tnExtractedParams = ListArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_listing_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_listing_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get listing_idx(): number {
    return this.get_listing_idx();
  }

  set listing_idx(value: number) {
    this.set_listing_idx(value);
  }

  get_nft_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 9;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 9;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_payout_idx(): number {
    const offset = 11;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 11;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_price(): bigint {
    const offset = 13;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 13;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_expiry_slot(): bigint {
    const offset = 21;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_expiry_slot(value: bigint): void {
    const offset = 21;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get expiry_slot(): bigint {
    return this.get_expiry_slot();
  }

  set expiry_slot(value: bigint) {
    this.set_expiry_slot(value);
  }

  get_proof_sz(): number {
    const offset = 29;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 29;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 33;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 33;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_ListArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_ListArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = ListArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: ListArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: ListArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: ListArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for ListArgs');
    return __tnBigIntToNumber(irResult, 'ListArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = ListArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: ListArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: ListArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: ListArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'ListArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'ListArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: ListArgs.Params }): ListArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new ListArgs(buffer, cached);
    return state;
  }


}

export namespace ListArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class ListArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: ListArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: ListArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<ListArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(33);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    this.__tnInvalidate();
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_listing_idx(value: number): this {
    this.view.setUint16(3, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(5, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(7, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(9, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(11, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(13, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_expiry_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(21, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(29, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<ListArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("ListArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = ListArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = ListArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("ListArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): ListArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = ListArgs.from_array(buffer, { params });
    if (!view) throw new Error("ListArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): ListArgs {
    return this.finish();
  }

  dynamicParams(): ListArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): ListArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = ListArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("ListArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("ListArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: ListArgs.Params): void {
    const result = ListArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ ListArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("ListArgs", (params) => ListArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("ListArgs", (buffer, params) => ListArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("ListArgs", (buffer) => { const result = ListArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MakeCollectionOfferArgs ----- */

const __tn_ir_MakeCollectionOfferArgs = {
  typeName: "MakeCollectionOfferArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class MakeCollectionOfferArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: MakeCollectionOfferArgs.Params;

  private constructor(private buffer: Uint8Array, params?: MakeCollectionOfferArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = MakeCollectionOfferArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("MakeCollectionOfferArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: MakeCollectionOfferArgs.Params, fieldContext?: Record<string, number | bigint> }): MakeCollectionOfferArgs {
    if (!buffer || buffer.length === undefined) throw new Error("MakeCollectionOfferArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = MakeCollectionOfferArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("MakeCollectionOfferArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new MakeCollectionOfferArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): MakeCollectionOfferArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("MakeCollectionOfferArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "MakeCollectionOfferArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("MakeCollectionOfferArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): MakeCollectionOfferArgsBuilder {
    return new MakeCollectionOfferArgsBuilder();
  }

  static fromBuilder(builder: MakeCollectionOfferArgsBuilder): MakeCollectionOfferArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return MakeCollectionOfferArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: MakeCollectionOfferArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 45) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(41, true));
    const __tnExtractedParams = MakeCollectionOfferArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_offer_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_offer_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get offer_idx(): number {
    return this.get_offer_idx();
  }

  set offer_idx(value: number) {
    this.set_offer_idx(value);
  }

  get_mint_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_buyer_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_buyer_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get buyer_idx(): number {
    return this.get_buyer_idx();
  }

  set buyer_idx(value: number) {
    this.set_buyer_idx(value);
  }

  get_pay_from_idx(): number {
    const offset = 9;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_from_idx(value: number): void {
    const offset = 9;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_from_idx(): number {
    return this.get_pay_from_idx();
  }

  set pay_from_idx(value: number) {
    this.set_pay_from_idx(value);
  }

  get_pay_program_idx(): number {
    const offset = 11;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_program_idx(value: number): void {
    const offset = 11;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_program_idx(): number {
    return this.get_pay_program_idx();
  }

  set pay_program_idx(value: number) {
    this.set_pay_program_idx(value);
  }

  get_vault_idx(): number {
    const offset = 13;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 13;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 15;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 15;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_price(): bigint {
    const offset = 17;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 17;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_quantity(): bigint {
    const offset = 25;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_quantity(value: bigint): void {
    const offset = 25;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get quantity(): bigint {
    return this.get_quantity();
  }

  set quantity(value: bigint) {
    this.set_quantity(value);
  }

  get_expiry_slot(): bigint {
    const offset = 33;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_expiry_slot(value: bigint): void {
    const offset = 33;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get expiry_slot(): bigint {
    return this.get_expiry_slot();
  }

  set expiry_slot(value: bigint) {
    this.set_expiry_slot(value);
  }

  get_proof_sz(): number {
    const offset = 41;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 41;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 45;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 45;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MakeCollectionOfferArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MakeCollectionOfferArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = MakeCollectionOfferArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: MakeCollectionOfferArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: MakeCollectionOfferArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: MakeCollectionOfferArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MakeCollectionOfferArgs');
    return __tnBigIntToNumber(irResult, 'MakeCollectionOfferArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = MakeCollectionOfferArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: MakeCollectionOfferArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: MakeCollectionOfferArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: MakeCollectionOfferArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MakeCollectionOfferArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MakeCollectionOfferArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: MakeCollectionOfferArgs.Params }): MakeCollectionOfferArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new MakeCollectionOfferArgs(buffer, cached);
    return state;
  }


}

export namespace MakeCollectionOfferArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class MakeCollectionOfferArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: MakeCollectionOfferArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: MakeCollectionOfferArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<MakeCollectionOfferArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(45);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    this.__tnInvalidate();
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_offer_idx(value: number): this {
    this.view.setUint16(3, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(5, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_buyer_idx(value: number): this {
    this.view.setUint16(7, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_from_idx(value: number): this {
    this.view.setUint16(9, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_program_idx(value: number): this {
    this.view.setUint16(11, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(13, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(15, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(17, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_quantity(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(25, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_expiry_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(33, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(41, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<MakeCollectionOfferArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("MakeCollectionOfferArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = MakeCollectionOfferArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = MakeCollectionOfferArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("MakeCollectionOfferArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): MakeCollectionOfferArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = MakeCollectionOfferArgs.from_array(buffer, { params });
    if (!view) throw new Error("MakeCollectionOfferArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): MakeCollectionOfferArgs {
    return this.finish();
  }

  dynamicParams(): MakeCollectionOfferArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): MakeCollectionOfferArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = MakeCollectionOfferArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("MakeCollectionOfferArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("MakeCollectionOfferArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: MakeCollectionOfferArgs.Params): void {
    const result = MakeCollectionOfferArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ MakeCollectionOfferArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("MakeCollectionOfferArgs", (params) => MakeCollectionOfferArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("MakeCollectionOfferArgs", (buffer, params) => MakeCollectionOfferArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MakeCollectionOfferArgs", (buffer) => { const result = MakeCollectionOfferArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MakeOfferArgs ----- */

const __tn_ir_MakeOfferArgs = {
  typeName: "MakeOfferArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class MakeOfferArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: MakeOfferArgs.Params;

  private constructor(private buffer: Uint8Array, params?: MakeOfferArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = MakeOfferArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("MakeOfferArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: MakeOfferArgs.Params, fieldContext?: Record<string, number | bigint> }): MakeOfferArgs {
    if (!buffer || buffer.length === undefined) throw new Error("MakeOfferArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = MakeOfferArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("MakeOfferArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new MakeOfferArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): MakeOfferArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("MakeOfferArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "MakeOfferArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("MakeOfferArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): MakeOfferArgsBuilder {
    return new MakeOfferArgsBuilder();
  }

  static fromBuilder(builder: MakeOfferArgsBuilder): MakeOfferArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return MakeOfferArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: MakeOfferArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 39) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(35, true));
    const __tnExtractedParams = MakeOfferArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_offer_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_offer_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get offer_idx(): number {
    return this.get_offer_idx();
  }

  set offer_idx(value: number) {
    this.set_offer_idx(value);
  }

  get_nft_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_buyer_idx(): number {
    const offset = 9;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_buyer_idx(value: number): void {
    const offset = 9;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get buyer_idx(): number {
    return this.get_buyer_idx();
  }

  set buyer_idx(value: number) {
    this.set_buyer_idx(value);
  }

  get_pay_from_idx(): number {
    const offset = 11;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_from_idx(value: number): void {
    const offset = 11;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_from_idx(): number {
    return this.get_pay_from_idx();
  }

  set pay_from_idx(value: number) {
    this.set_pay_from_idx(value);
  }

  get_pay_program_idx(): number {
    const offset = 13;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_program_idx(value: number): void {
    const offset = 13;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_program_idx(): number {
    return this.get_pay_program_idx();
  }

  set pay_program_idx(value: number) {
    this.set_pay_program_idx(value);
  }

  get_vault_idx(): number {
    const offset = 15;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 15;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 17;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 17;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_price(): bigint {
    const offset = 19;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 19;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_expiry_slot(): bigint {
    const offset = 27;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_expiry_slot(value: bigint): void {
    const offset = 27;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get expiry_slot(): bigint {
    return this.get_expiry_slot();
  }

  set expiry_slot(value: bigint) {
    this.set_expiry_slot(value);
  }

  get_proof_sz(): number {
    const offset = 35;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 35;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 39;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 39;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MakeOfferArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MakeOfferArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = MakeOfferArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: MakeOfferArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: MakeOfferArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: MakeOfferArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MakeOfferArgs');
    return __tnBigIntToNumber(irResult, 'MakeOfferArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = MakeOfferArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: MakeOfferArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: MakeOfferArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: MakeOfferArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MakeOfferArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MakeOfferArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: MakeOfferArgs.Params }): MakeOfferArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new MakeOfferArgs(buffer, cached);
    return state;
  }


}

export namespace MakeOfferArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class MakeOfferArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: MakeOfferArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: MakeOfferArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<MakeOfferArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(39);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    this.__tnInvalidate();
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_offer_idx(value: number): this {
    this.view.setUint16(3, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(5, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(7, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_buyer_idx(value: number): this {
    this.view.setUint16(9, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_from_idx(value: number): this {
    this.view.setUint16(11, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_program_idx(value: number): this {
    this.view.setUint16(13, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(15, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(17, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(19, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_expiry_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(27, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(35, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<MakeOfferArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("MakeOfferArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = MakeOfferArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = MakeOfferArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("MakeOfferArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): MakeOfferArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = MakeOfferArgs.from_array(buffer, { params });
    if (!view) throw new Error("MakeOfferArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): MakeOfferArgs {
    return this.finish();
  }

  dynamicParams(): MakeOfferArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): MakeOfferArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = MakeOfferArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("MakeOfferArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("MakeOfferArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: MakeOfferArgs.Params): void {
    const result = MakeOfferArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ MakeOfferArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("MakeOfferArgs", (params) => MakeOfferArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("MakeOfferArgs", (buffer, params) => MakeOfferArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MakeOfferArgs", (buffer) => { const result = MakeOfferArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MarketError ----- */

const __tn_ir_MarketError = {
  typeName: "MarketError",
  root: { op: "const", value: 8n }
} as const;

export class MarketError_error_bad_instruction_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_instruction_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_instruction_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_instruction_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_account_index_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_account_index_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_account_index_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_account_index_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_config_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_config_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_config_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_config_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_listing_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_listing_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_listing_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_listing_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_nft_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_nft_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_nft_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_nft_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_program_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_program_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_program_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_program_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_unauthorized_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_unauthorized_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_unauthorized_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_unauthorized_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_currency_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_currency_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_currency_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_currency_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_payout_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_payout_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_payout_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_payout_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_price_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_price_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_price_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_price_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_listing_closed_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_listing_closed_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_listing_closed_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_listing_closed_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_listing_open_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_listing_open_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_listing_open_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_listing_open_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_price_changed_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_price_changed_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_price_changed_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_price_changed_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_self_trade_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_self_trade_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_self_trade_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_self_trade_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_fee_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_fee_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_fee_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_fee_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_account_create_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_account_create_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_account_create_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_account_create_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_account_write_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_account_write_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_account_write_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_account_write_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_collection_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_collection_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_collection_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_collection_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_royalty_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_royalty_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_royalty_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_royalty_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_vault_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_vault_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_vault_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_vault_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_offer_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_offer_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_offer_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_offer_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_offer_closed_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_offer_closed_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_offer_closed_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_offer_closed_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_offer_expired_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_offer_expired_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_offer_expired_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_offer_expired_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_offer_open_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_offer_open_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_offer_open_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_offer_open_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_auction_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_auction_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_auction_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_auction_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_auction_closed_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_auction_closed_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_auction_closed_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_auction_closed_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_auction_ended_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_auction_ended_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_auction_ended_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_auction_ended_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_auction_live_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_auction_live_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_auction_live_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_auction_live_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bid_too_low_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bid_too_low_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bid_too_low_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bid_too_low_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_duration_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_duration_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_duration_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_duration_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_claim_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_claim_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_claim_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_claim_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_listing_expired_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_listing_expired_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_listing_expired_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_listing_expired_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_info_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_info_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_info_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_info_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_profile_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_profile_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_profile_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_profile_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_quantity_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_quantity_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_quantity_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_quantity_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_drop_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_drop_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_drop_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_drop_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_drop_not_started_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_drop_not_started_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_drop_not_started_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_drop_not_started_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_drop_ended_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_drop_ended_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_drop_ended_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_drop_ended_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_sold_out_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_sold_out_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_sold_out_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_sold_out_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_not_allowed_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_not_allowed_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_not_allowed_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_not_allowed_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_wallet_limit_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_wallet_limit_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_wallet_limit_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_wallet_limit_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_drop_locked_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_drop_locked_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_drop_locked_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_drop_locked_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_bad_allowlist_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_bad_allowlist_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_bad_allowlist_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_bad_allowlist_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_terms_changed_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_terms_changed_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError_error_terms_changed_Inner.__tnCreateView requires a Uint8Array");
    return new MarketError_error_terms_changed_Inner(new Uint8Array(buffer));
  }

}

export class MarketError_error_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): MarketError_error_Inner {
    return new MarketError_error_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError_error_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    const tag = opts?.fieldContext?.["code"];
    if (tag !== undefined) {
      if (__tnTagEquals(tag, 28673)) descriptor = { name: "bad_instruction", tag: 28673, payloadSize: 0 };
      if (__tnTagEquals(tag, 28674)) descriptor = { name: "bad_account_index", tag: 28674, payloadSize: 0 };
      if (__tnTagEquals(tag, 28675)) descriptor = { name: "bad_config", tag: 28675, payloadSize: 0 };
      if (__tnTagEquals(tag, 28676)) descriptor = { name: "bad_listing", tag: 28676, payloadSize: 0 };
      if (__tnTagEquals(tag, 28677)) descriptor = { name: "bad_nft", tag: 28677, payloadSize: 0 };
      if (__tnTagEquals(tag, 28678)) descriptor = { name: "bad_program", tag: 28678, payloadSize: 0 };
      if (__tnTagEquals(tag, 28679)) descriptor = { name: "unauthorized", tag: 28679, payloadSize: 0 };
      if (__tnTagEquals(tag, 28680)) descriptor = { name: "bad_currency", tag: 28680, payloadSize: 0 };
      if (__tnTagEquals(tag, 28681)) descriptor = { name: "bad_payout", tag: 28681, payloadSize: 0 };
      if (__tnTagEquals(tag, 28682)) descriptor = { name: "bad_price", tag: 28682, payloadSize: 0 };
      if (__tnTagEquals(tag, 28683)) descriptor = { name: "listing_closed", tag: 28683, payloadSize: 0 };
      if (__tnTagEquals(tag, 28684)) descriptor = { name: "listing_open", tag: 28684, payloadSize: 0 };
      if (__tnTagEquals(tag, 28685)) descriptor = { name: "price_changed", tag: 28685, payloadSize: 0 };
      if (__tnTagEquals(tag, 28686)) descriptor = { name: "self_trade", tag: 28686, payloadSize: 0 };
      if (__tnTagEquals(tag, 28687)) descriptor = { name: "bad_fee", tag: 28687, payloadSize: 0 };
      if (__tnTagEquals(tag, 28688)) descriptor = { name: "account_create", tag: 28688, payloadSize: 0 };
      if (__tnTagEquals(tag, 28689)) descriptor = { name: "account_write", tag: 28689, payloadSize: 0 };
      if (__tnTagEquals(tag, 28690)) descriptor = { name: "bad_collection", tag: 28690, payloadSize: 0 };
      if (__tnTagEquals(tag, 28691)) descriptor = { name: "bad_royalty", tag: 28691, payloadSize: 0 };
      if (__tnTagEquals(tag, 28692)) descriptor = { name: "bad_vault", tag: 28692, payloadSize: 0 };
      if (__tnTagEquals(tag, 28693)) descriptor = { name: "bad_offer", tag: 28693, payloadSize: 0 };
      if (__tnTagEquals(tag, 28694)) descriptor = { name: "offer_closed", tag: 28694, payloadSize: 0 };
      if (__tnTagEquals(tag, 28695)) descriptor = { name: "offer_expired", tag: 28695, payloadSize: 0 };
      if (__tnTagEquals(tag, 28696)) descriptor = { name: "offer_open", tag: 28696, payloadSize: 0 };
      if (__tnTagEquals(tag, 28697)) descriptor = { name: "bad_auction", tag: 28697, payloadSize: 0 };
      if (__tnTagEquals(tag, 28698)) descriptor = { name: "auction_closed", tag: 28698, payloadSize: 0 };
      if (__tnTagEquals(tag, 28699)) descriptor = { name: "auction_ended", tag: 28699, payloadSize: 0 };
      if (__tnTagEquals(tag, 28700)) descriptor = { name: "auction_live", tag: 28700, payloadSize: 0 };
      if (__tnTagEquals(tag, 28701)) descriptor = { name: "bid_too_low", tag: 28701, payloadSize: 0 };
      if (__tnTagEquals(tag, 28702)) descriptor = { name: "bad_duration", tag: 28702, payloadSize: 0 };
      if (__tnTagEquals(tag, 28703)) descriptor = { name: "bad_claim", tag: 28703, payloadSize: 0 };
      if (__tnTagEquals(tag, 28704)) descriptor = { name: "listing_expired", tag: 28704, payloadSize: 0 };
      if (__tnTagEquals(tag, 28705)) descriptor = { name: "bad_info", tag: 28705, payloadSize: 0 };
      if (__tnTagEquals(tag, 28706)) descriptor = { name: "bad_profile", tag: 28706, payloadSize: 0 };
      if (__tnTagEquals(tag, 28707)) descriptor = { name: "bad_quantity", tag: 28707, payloadSize: 0 };
      if (__tnTagEquals(tag, 28708)) descriptor = { name: "bad_drop", tag: 28708, payloadSize: 0 };
      if (__tnTagEquals(tag, 28709)) descriptor = { name: "drop_not_started", tag: 28709, payloadSize: 0 };
      if (__tnTagEquals(tag, 28710)) descriptor = { name: "drop_ended", tag: 28710, payloadSize: 0 };
      if (__tnTagEquals(tag, 28711)) descriptor = { name: "sold_out", tag: 28711, payloadSize: 0 };
      if (__tnTagEquals(tag, 28712)) descriptor = { name: "not_allowed", tag: 28712, payloadSize: 0 };
      if (__tnTagEquals(tag, 28713)) descriptor = { name: "wallet_limit", tag: 28713, payloadSize: 0 };
      if (__tnTagEquals(tag, 28714)) descriptor = { name: "drop_locked", tag: 28714, payloadSize: 0 };
      if (__tnTagEquals(tag, 28715)) descriptor = { name: "bad_allowlist", tag: 28715, payloadSize: 0 };
      if (__tnTagEquals(tag, 28716)) descriptor = { name: "terms_changed", tag: 28716, payloadSize: 0 };
    }
    return new MarketError_error_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asBadInstruction(): MarketError_error_bad_instruction_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28673)) return null;
    return MarketError_error_bad_instruction_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadAccountIndex(): MarketError_error_bad_account_index_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28674)) return null;
    return MarketError_error_bad_account_index_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadConfig(): MarketError_error_bad_config_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28675)) return null;
    return MarketError_error_bad_config_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadListing(): MarketError_error_bad_listing_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28676)) return null;
    return MarketError_error_bad_listing_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadNft(): MarketError_error_bad_nft_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28677)) return null;
    return MarketError_error_bad_nft_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadProgram(): MarketError_error_bad_program_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28678)) return null;
    return MarketError_error_bad_program_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asUnauthorized(): MarketError_error_unauthorized_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28679)) return null;
    return MarketError_error_unauthorized_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadCurrency(): MarketError_error_bad_currency_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28680)) return null;
    return MarketError_error_bad_currency_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadPayout(): MarketError_error_bad_payout_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28681)) return null;
    return MarketError_error_bad_payout_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadPrice(): MarketError_error_bad_price_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28682)) return null;
    return MarketError_error_bad_price_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asListingClosed(): MarketError_error_listing_closed_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28683)) return null;
    return MarketError_error_listing_closed_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asListingOpen(): MarketError_error_listing_open_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28684)) return null;
    return MarketError_error_listing_open_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asPriceChanged(): MarketError_error_price_changed_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28685)) return null;
    return MarketError_error_price_changed_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSelfTrade(): MarketError_error_self_trade_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28686)) return null;
    return MarketError_error_self_trade_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadFee(): MarketError_error_bad_fee_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28687)) return null;
    return MarketError_error_bad_fee_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAccountCreate(): MarketError_error_account_create_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28688)) return null;
    return MarketError_error_account_create_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAccountWrite(): MarketError_error_account_write_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28689)) return null;
    return MarketError_error_account_write_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadCollection(): MarketError_error_bad_collection_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28690)) return null;
    return MarketError_error_bad_collection_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadRoyalty(): MarketError_error_bad_royalty_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28691)) return null;
    return MarketError_error_bad_royalty_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadVault(): MarketError_error_bad_vault_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28692)) return null;
    return MarketError_error_bad_vault_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadOffer(): MarketError_error_bad_offer_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28693)) return null;
    return MarketError_error_bad_offer_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asOfferClosed(): MarketError_error_offer_closed_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28694)) return null;
    return MarketError_error_offer_closed_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asOfferExpired(): MarketError_error_offer_expired_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28695)) return null;
    return MarketError_error_offer_expired_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asOfferOpen(): MarketError_error_offer_open_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28696)) return null;
    return MarketError_error_offer_open_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadAuction(): MarketError_error_bad_auction_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28697)) return null;
    return MarketError_error_bad_auction_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAuctionClosed(): MarketError_error_auction_closed_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28698)) return null;
    return MarketError_error_auction_closed_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAuctionEnded(): MarketError_error_auction_ended_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28699)) return null;
    return MarketError_error_auction_ended_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAuctionLive(): MarketError_error_auction_live_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28700)) return null;
    return MarketError_error_auction_live_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBidTooLow(): MarketError_error_bid_too_low_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28701)) return null;
    return MarketError_error_bid_too_low_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadDuration(): MarketError_error_bad_duration_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28702)) return null;
    return MarketError_error_bad_duration_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadClaim(): MarketError_error_bad_claim_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28703)) return null;
    return MarketError_error_bad_claim_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asListingExpired(): MarketError_error_listing_expired_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28704)) return null;
    return MarketError_error_listing_expired_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadInfo(): MarketError_error_bad_info_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28705)) return null;
    return MarketError_error_bad_info_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadProfile(): MarketError_error_bad_profile_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28706)) return null;
    return MarketError_error_bad_profile_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadQuantity(): MarketError_error_bad_quantity_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28707)) return null;
    return MarketError_error_bad_quantity_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadDrop(): MarketError_error_bad_drop_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28708)) return null;
    return MarketError_error_bad_drop_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asDropNotStarted(): MarketError_error_drop_not_started_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28709)) return null;
    return MarketError_error_drop_not_started_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asDropEnded(): MarketError_error_drop_ended_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28710)) return null;
    return MarketError_error_drop_ended_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSoldOut(): MarketError_error_sold_out_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28711)) return null;
    return MarketError_error_sold_out_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asNotAllowed(): MarketError_error_not_allowed_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28712)) return null;
    return MarketError_error_not_allowed_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asWalletLimit(): MarketError_error_wallet_limit_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28713)) return null;
    return MarketError_error_wallet_limit_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asDropLocked(): MarketError_error_drop_locked_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28714)) return null;
    return MarketError_error_drop_locked_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBadAllowlist(): MarketError_error_bad_allowlist_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28715)) return null;
    return MarketError_error_bad_allowlist_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asTermsChanged(): MarketError_error_terms_changed_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 28716)) return null;
    return MarketError_error_terms_changed_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class MarketError {
  private view: DataView;
  private static readonly __tnFieldOffset_error = 8;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketError {
    if (!buffer || buffer.length === undefined) throw new Error("MarketError.__tnCreateView requires a Uint8Array");
    return new MarketError(new Uint8Array(buffer));
  }

  static builder(): MarketErrorBuilder {
    return new MarketErrorBuilder();
  }

  static fromBuilder(builder: MarketErrorBuilder): MarketError | null {
    const buffer = builder.build();
    return MarketError.from_array(buffer);
  }

  static readonly errorVariantDescriptors = Object.freeze([
    {
      name: "bad_instruction",
      tag: 28673,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_instruction",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_account_index",
      tag: 28674,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_account_index",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_config",
      tag: 28675,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_config",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_listing",
      tag: 28676,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_listing",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_nft",
      tag: 28677,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_nft",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_program",
      tag: 28678,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_program",
      createPayloadBuilder: () => null,
    },
    {
      name: "unauthorized",
      tag: 28679,
      payloadSize: 0,
      payloadType: "MarketError::error::unauthorized",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_currency",
      tag: 28680,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_currency",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_payout",
      tag: 28681,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_payout",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_price",
      tag: 28682,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_price",
      createPayloadBuilder: () => null,
    },
    {
      name: "listing_closed",
      tag: 28683,
      payloadSize: 0,
      payloadType: "MarketError::error::listing_closed",
      createPayloadBuilder: () => null,
    },
    {
      name: "listing_open",
      tag: 28684,
      payloadSize: 0,
      payloadType: "MarketError::error::listing_open",
      createPayloadBuilder: () => null,
    },
    {
      name: "price_changed",
      tag: 28685,
      payloadSize: 0,
      payloadType: "MarketError::error::price_changed",
      createPayloadBuilder: () => null,
    },
    {
      name: "self_trade",
      tag: 28686,
      payloadSize: 0,
      payloadType: "MarketError::error::self_trade",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_fee",
      tag: 28687,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_fee",
      createPayloadBuilder: () => null,
    },
    {
      name: "account_create",
      tag: 28688,
      payloadSize: 0,
      payloadType: "MarketError::error::account_create",
      createPayloadBuilder: () => null,
    },
    {
      name: "account_write",
      tag: 28689,
      payloadSize: 0,
      payloadType: "MarketError::error::account_write",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_collection",
      tag: 28690,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_collection",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_royalty",
      tag: 28691,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_royalty",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_vault",
      tag: 28692,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_vault",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_offer",
      tag: 28693,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_offer",
      createPayloadBuilder: () => null,
    },
    {
      name: "offer_closed",
      tag: 28694,
      payloadSize: 0,
      payloadType: "MarketError::error::offer_closed",
      createPayloadBuilder: () => null,
    },
    {
      name: "offer_expired",
      tag: 28695,
      payloadSize: 0,
      payloadType: "MarketError::error::offer_expired",
      createPayloadBuilder: () => null,
    },
    {
      name: "offer_open",
      tag: 28696,
      payloadSize: 0,
      payloadType: "MarketError::error::offer_open",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_auction",
      tag: 28697,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_auction",
      createPayloadBuilder: () => null,
    },
    {
      name: "auction_closed",
      tag: 28698,
      payloadSize: 0,
      payloadType: "MarketError::error::auction_closed",
      createPayloadBuilder: () => null,
    },
    {
      name: "auction_ended",
      tag: 28699,
      payloadSize: 0,
      payloadType: "MarketError::error::auction_ended",
      createPayloadBuilder: () => null,
    },
    {
      name: "auction_live",
      tag: 28700,
      payloadSize: 0,
      payloadType: "MarketError::error::auction_live",
      createPayloadBuilder: () => null,
    },
    {
      name: "bid_too_low",
      tag: 28701,
      payloadSize: 0,
      payloadType: "MarketError::error::bid_too_low",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_duration",
      tag: 28702,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_duration",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_claim",
      tag: 28703,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_claim",
      createPayloadBuilder: () => null,
    },
    {
      name: "listing_expired",
      tag: 28704,
      payloadSize: 0,
      payloadType: "MarketError::error::listing_expired",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_info",
      tag: 28705,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_info",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_profile",
      tag: 28706,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_profile",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_quantity",
      tag: 28707,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_quantity",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_drop",
      tag: 28708,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_drop",
      createPayloadBuilder: () => null,
    },
    {
      name: "drop_not_started",
      tag: 28709,
      payloadSize: 0,
      payloadType: "MarketError::error::drop_not_started",
      createPayloadBuilder: () => null,
    },
    {
      name: "drop_ended",
      tag: 28710,
      payloadSize: 0,
      payloadType: "MarketError::error::drop_ended",
      createPayloadBuilder: () => null,
    },
    {
      name: "sold_out",
      tag: 28711,
      payloadSize: 0,
      payloadType: "MarketError::error::sold_out",
      createPayloadBuilder: () => null,
    },
    {
      name: "not_allowed",
      tag: 28712,
      payloadSize: 0,
      payloadType: "MarketError::error::not_allowed",
      createPayloadBuilder: () => null,
    },
    {
      name: "wallet_limit",
      tag: 28713,
      payloadSize: 0,
      payloadType: "MarketError::error::wallet_limit",
      createPayloadBuilder: () => null,
    },
    {
      name: "drop_locked",
      tag: 28714,
      payloadSize: 0,
      payloadType: "MarketError::error::drop_locked",
      createPayloadBuilder: () => null,
    },
    {
      name: "bad_allowlist",
      tag: 28715,
      payloadSize: 0,
      payloadType: "MarketError::error::bad_allowlist",
      createPayloadBuilder: () => null,
    },
    {
      name: "terms_changed",
      tag: 28716,
      payloadSize: 0,
      payloadType: "MarketError::error::terms_changed",
      createPayloadBuilder: () => null,
    },
  ] as const);

  get_code(): bigint {
    const offset = 0;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_code(value: bigint): void {
    const offset = 0;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get code(): bigint {
    return this.get_code();
  }

  set code(value: bigint) {
    this.set_code(value);
  }

  errorVariant(): typeof MarketError.errorVariantDescriptors[number] | null {
    const tag: number | bigint | null = this.get_code();
    return MarketError.errorVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  error(): MarketError_error_Inner {
    const descriptor = this.errorVariant();
    if (!descriptor) throw new Error("MarketError: unknown error variant");
    const offset = MarketError.__tnFieldOffset_error;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("MarketError: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    return MarketError_error_Inner.__tnCreate(slice, descriptor, undefined);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MarketError.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MarketError, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MarketError');
    }
    return __tnBigIntToNumber(irResult, 'MarketError::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 8) return { ok: false, code: "tn.buffer_too_small", consumed: 8 };
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed: 8 };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
if (c + 8 > b.length) return null; const x2 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
let t3: number | null = null;
switch ((x2) as bigint | null) {
  case 28673n: t3 = 0; break;
  case 28674n: t3 = 0; break;
  case 28675n: t3 = 0; break;
  case 28676n: t3 = 0; break;
  case 28677n: t3 = 0; break;
  case 28678n: t3 = 0; break;
  case 28679n: t3 = 0; break;
  case 28680n: t3 = 0; break;
  case 28681n: t3 = 0; break;
  case 28682n: t3 = 0; break;
  case 28683n: t3 = 0; break;
  case 28684n: t3 = 0; break;
  case 28685n: t3 = 0; break;
  case 28686n: t3 = 0; break;
  case 28687n: t3 = 0; break;
  case 28688n: t3 = 0; break;
  case 28689n: t3 = 0; break;
  case 28690n: t3 = 0; break;
  case 28691n: t3 = 0; break;
  case 28692n: t3 = 0; break;
  case 28693n: t3 = 0; break;
  case 28694n: t3 = 0; break;
  case 28695n: t3 = 0; break;
  case 28696n: t3 = 0; break;
  case 28697n: t3 = 0; break;
  case 28698n: t3 = 0; break;
  case 28699n: t3 = 0; break;
  case 28700n: t3 = 0; break;
  case 28701n: t3 = 0; break;
  case 28702n: t3 = 0; break;
  case 28703n: t3 = 0; break;
  case 28704n: t3 = 0; break;
  case 28705n: t3 = 0; break;
  case 28706n: t3 = 0; break;
  case 28707n: t3 = 0; break;
  case 28708n: t3 = 0; break;
  case 28709n: t3 = 0; break;
  case 28710n: t3 = 0; break;
  case 28711n: t3 = 0; break;
  case 28712n: t3 = 0; break;
  case 28713n: t3 = 0; break;
  case 28714n: t3 = 0; break;
  case 28715n: t3 = 0; break;
  case 28716n: t3 = 0; break;
  default: return null;
}
if (t3 === null || c + t3 > b.length) return null; c += t3;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array): MarketError | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new MarketError(buffer);
  }

}

export class MarketErrorBuilder {
  private tag: bigint | null = null;
  private payload: Uint8Array | null = null;

  constructor() {}

  select_bad_instruction(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_instruction expects 0 bytes");
    this.tag = 28673n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_account_index(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_account_index expects 0 bytes");
    this.tag = 28674n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_config(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_config expects 0 bytes");
    this.tag = 28675n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_listing(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_listing expects 0 bytes");
    this.tag = 28676n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_nft(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_nft expects 0 bytes");
    this.tag = 28677n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_program(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_program expects 0 bytes");
    this.tag = 28678n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_unauthorized(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_unauthorized expects 0 bytes");
    this.tag = 28679n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_currency(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_currency expects 0 bytes");
    this.tag = 28680n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_payout(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_payout expects 0 bytes");
    this.tag = 28681n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_price(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_price expects 0 bytes");
    this.tag = 28682n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_listing_closed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_listing_closed expects 0 bytes");
    this.tag = 28683n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_listing_open(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_listing_open expects 0 bytes");
    this.tag = 28684n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_price_changed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_price_changed expects 0 bytes");
    this.tag = 28685n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_self_trade(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_self_trade expects 0 bytes");
    this.tag = 28686n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_fee(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_fee expects 0 bytes");
    this.tag = 28687n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_account_create(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_account_create expects 0 bytes");
    this.tag = 28688n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_account_write(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_account_write expects 0 bytes");
    this.tag = 28689n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_collection(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_collection expects 0 bytes");
    this.tag = 28690n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_royalty(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_royalty expects 0 bytes");
    this.tag = 28691n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_vault(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_vault expects 0 bytes");
    this.tag = 28692n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_offer(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_offer expects 0 bytes");
    this.tag = 28693n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_offer_closed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_offer_closed expects 0 bytes");
    this.tag = 28694n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_offer_expired(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_offer_expired expects 0 bytes");
    this.tag = 28695n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_offer_open(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_offer_open expects 0 bytes");
    this.tag = 28696n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_auction(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_auction expects 0 bytes");
    this.tag = 28697n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_auction_closed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_auction_closed expects 0 bytes");
    this.tag = 28698n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_auction_ended(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_auction_ended expects 0 bytes");
    this.tag = 28699n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_auction_live(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_auction_live expects 0 bytes");
    this.tag = 28700n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bid_too_low(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bid_too_low expects 0 bytes");
    this.tag = 28701n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_duration(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_duration expects 0 bytes");
    this.tag = 28702n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_claim(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_claim expects 0 bytes");
    this.tag = 28703n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_listing_expired(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_listing_expired expects 0 bytes");
    this.tag = 28704n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_info(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_info expects 0 bytes");
    this.tag = 28705n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_profile(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_profile expects 0 bytes");
    this.tag = 28706n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_quantity(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_quantity expects 0 bytes");
    this.tag = 28707n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_drop(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_drop expects 0 bytes");
    this.tag = 28708n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_drop_not_started(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_drop_not_started expects 0 bytes");
    this.tag = 28709n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_drop_ended(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_drop_ended expects 0 bytes");
    this.tag = 28710n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_sold_out(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_sold_out expects 0 bytes");
    this.tag = 28711n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_not_allowed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_not_allowed expects 0 bytes");
    this.tag = 28712n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_wallet_limit(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_wallet_limit expects 0 bytes");
    this.tag = 28713n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_drop_locked(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_drop_locked expects 0 bytes");
    this.tag = 28714n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bad_allowlist(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_bad_allowlist expects 0 bytes");
    this.tag = 28715n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_terms_changed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_terms_changed expects 0 bytes");
    this.tag = 28716n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  build(): Uint8Array {
    if (this.tag === null || !this.payload) throw new Error("MarketError builder missing variant");
    const buffer = new Uint8Array(8 + this.payload.length);
    new DataView(buffer.buffer).setBigUint64(0, this.tag, true);
    buffer.set(this.payload, 8);
    __tnBuilderValidateOrThrow("MarketError", MarketError.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const bytes = this.build();
    if (target.length - offset < bytes.length) throw new Error("target buffer too small");
    target.set(bytes, offset);
    return target;
  }

  finish(): MarketError {
    const view = MarketError.from_array(this.build());
    if (!view) throw new Error("failed to build MarketError");
    return view;
  }
}

__tnRegisterFootprint("MarketError", (params) => MarketError.__tnInvokeFootprint(params));
__tnRegisterValidate("MarketError", (buffer, params) => MarketError.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MarketError", (buffer) => { const result = MarketError.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MintDropArgs ----- */

const __tn_ir_MintDropArgs = {
  typeName: "MintDropArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class MintDropArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: MintDropArgs.Params;

  private constructor(private buffer: Uint8Array, params?: MintDropArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = MintDropArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("MintDropArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: MintDropArgs.Params, fieldContext?: Record<string, number | bigint> }): MintDropArgs {
    if (!buffer || buffer.length === undefined) throw new Error("MintDropArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = MintDropArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("MintDropArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new MintDropArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): MintDropArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("MintDropArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "MintDropArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("MintDropArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): MintDropArgsBuilder {
    return new MintDropArgsBuilder();
  }

  static fromBuilder(builder: MintDropArgsBuilder): MintDropArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return MintDropArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: MintDropArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 53) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(49, true));
    const __tnExtractedParams = MintDropArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_drop_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_drop_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get drop_idx(): number {
    return this.get_drop_idx();
  }

  set drop_idx(value: number) {
    this.set_drop_idx(value);
  }

  get_mint_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 9;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 9;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_buyer_idx(): number {
    const offset = 11;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_buyer_idx(value: number): void {
    const offset = 11;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get buyer_idx(): number {
    return this.get_buyer_idx();
  }

  set buyer_idx(value: number) {
    this.set_buyer_idx(value);
  }

  get_pay_from_idx(): number {
    const offset = 13;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_from_idx(value: number): void {
    const offset = 13;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_from_idx(): number {
    return this.get_pay_from_idx();
  }

  set pay_from_idx(value: number) {
    this.set_pay_from_idx(value);
  }

  get_pay_program_idx(): number {
    const offset = 15;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_pay_program_idx(value: number): void {
    const offset = 15;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get pay_program_idx(): number {
    return this.get_pay_program_idx();
  }

  set pay_program_idx(value: number) {
    this.set_pay_program_idx(value);
  }

  get_payout_idx(): number {
    const offset = 17;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 17;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_treasury_idx(): number {
    const offset = 19;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_treasury_idx(value: number): void {
    const offset = 19;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get treasury_idx(): number {
    return this.get_treasury_idx();
  }

  set treasury_idx(value: number) {
    this.set_treasury_idx(value);
  }

  get_allowlist_idx(): number {
    const offset = 21;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_allowlist_idx(value: number): void {
    const offset = 21;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get allowlist_idx(): number {
    return this.get_allowlist_idx();
  }

  set allowlist_idx(value: number) {
    this.set_allowlist_idx(value);
  }

  get_receipt_idx(): number {
    const offset = 23;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_receipt_idx(value: number): void {
    const offset = 23;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get receipt_idx(): number {
    return this.get_receipt_idx();
  }

  set receipt_idx(value: number) {
    this.set_receipt_idx(value);
  }

  get_allow_pos(): number {
    const offset = 25;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_allow_pos(value: number): void {
    const offset = 25;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get allow_pos(): number {
    return this.get_allow_pos();
  }

  set allow_pos(value: number) {
    this.set_allow_pos(value);
  }

  get_price(): bigint {
    const offset = 29;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 29;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_opened_slot(): bigint {
    const offset = 37;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_opened_slot(value: bigint): void {
    const offset = 37;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get opened_slot(): bigint {
    return this.get_opened_slot();
  }

  set opened_slot(value: bigint) {
    this.set_opened_slot(value);
  }

  get_nft_proof_sz(): number {
    const offset = 45;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_nft_proof_sz(value: number): void {
    const offset = 45;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get nft_proof_sz(): number {
    return this.get_nft_proof_sz();
  }

  set nft_proof_sz(value: number) {
    this.set_nft_proof_sz(value);
  }

  get_proof_sz(): number {
    const offset = 49;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 49;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 53;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 53;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MintDropArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MintDropArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = MintDropArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: MintDropArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: MintDropArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: MintDropArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MintDropArgs');
    return __tnBigIntToNumber(irResult, 'MintDropArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = MintDropArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: MintDropArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: MintDropArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: MintDropArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MintDropArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MintDropArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: MintDropArgs.Params }): MintDropArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new MintDropArgs(buffer, cached);
    return state;
  }


}

export namespace MintDropArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class MintDropArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: MintDropArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: MintDropArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<MintDropArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(53);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    this.__tnInvalidate();
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_drop_idx(value: number): this {
    this.view.setUint16(3, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(5, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(7, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(9, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_buyer_idx(value: number): this {
    this.view.setUint16(11, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_from_idx(value: number): this {
    this.view.setUint16(13, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_pay_program_idx(value: number): this {
    this.view.setUint16(15, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(17, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_treasury_idx(value: number): this {
    this.view.setUint16(19, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_allowlist_idx(value: number): this {
    this.view.setUint16(21, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_receipt_idx(value: number): this {
    this.view.setUint16(23, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_allow_pos(value: number): this {
    this.view.setUint32(25, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(29, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_opened_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(37, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_proof_sz(value: number): this {
    this.view.setUint32(45, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(49, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<MintDropArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("MintDropArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = MintDropArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = MintDropArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("MintDropArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): MintDropArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = MintDropArgs.from_array(buffer, { params });
    if (!view) throw new Error("MintDropArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): MintDropArgs {
    return this.finish();
  }

  dynamicParams(): MintDropArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): MintDropArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = MintDropArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("MintDropArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("MintDropArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: MintDropArgs.Params): void {
    const result = MintDropArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ MintDropArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("MintDropArgs", (params) => MintDropArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("MintDropArgs", (buffer, params) => MintDropArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MintDropArgs", (buffer) => { const result = MintDropArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Pubkey ----- */

const __tn_ir_Pubkey = {
  typeName: "Pubkey",
  root: { op: "const", value: 32n }
} as const;

export class Pubkey {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Pubkey {
    if (!buffer || buffer.length === undefined) throw new Error("Pubkey.__tnCreateView requires a Uint8Array");
    return new Pubkey(new Uint8Array(buffer));
  }

  static builder(): PubkeyBuilder {
    return new PubkeyBuilder();
  }

  static fromBuilder(builder: PubkeyBuilder): Pubkey | null {
    const buffer = builder.build();
    return Pubkey.from_array(buffer);
  }

  get_bytes(): number[] {
    const offset = 0;
    const result: number[] = [];
    for (let i = 0; i < 32; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_bytes(value: number[]): void {
    const offset = 0;
    if (value.length !== 32) {
      throw new Error('Array length must be 32');
    }
    for (let i = 0; i < 32; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get bytes(): number[] {
    return this.get_bytes();
  }

  set bytes(value: number[]) {
    this.set_bytes(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Pubkey.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Pubkey, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Pubkey');
    }
    return __tnBigIntToNumber(irResult, 'Pubkey::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 32) return { ok: false, code: "tn.buffer_too_small", consumed: 32 };
    return { ok: true, consumed: 32 };
  }

  static from_array(buffer: Uint8Array): Pubkey | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Pubkey(buffer);
  }

}

export class PubkeyBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(32);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_bytes(values: number[]): this {
    if (values.length !== 32) throw new Error("bytes expects 32 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 0 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Pubkey", Pubkey.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Pubkey", Pubkey.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Pubkey {
    const view = Pubkey.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Pubkey");
    return view;
  }
}

__tnRegisterFootprint("Pubkey", (params) => Pubkey.__tnInvokeFootprint(params));
__tnRegisterValidate("Pubkey", (buffer, params) => Pubkey.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Pubkey", (buffer) => { const result = Pubkey.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR RepriceArgs ----- */

const __tn_ir_RepriceArgs = {
  typeName: "RepriceArgs",
  root: { op: "const", value: 23n }
} as const;

export class RepriceArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): RepriceArgs {
    if (!buffer || buffer.length === undefined) throw new Error("RepriceArgs.__tnCreateView requires a Uint8Array");
    return new RepriceArgs(new Uint8Array(buffer));
  }

  static builder(): RepriceArgsBuilder {
    return new RepriceArgsBuilder();
  }

  static fromBuilder(builder: RepriceArgsBuilder): RepriceArgs | null {
    const buffer = builder.build();
    return RepriceArgs.from_array(buffer);
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_listing_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_listing_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get listing_idx(): number {
    return this.get_listing_idx();
  }

  set listing_idx(value: number) {
    this.set_listing_idx(value);
  }

  get_payout_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_price(): bigint {
    const offset = 7;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 7;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_expiry_slot(): bigint {
    const offset = 15;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_expiry_slot(value: bigint): void {
    const offset = 15;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get expiry_slot(): bigint {
    return this.get_expiry_slot();
  }

  set expiry_slot(value: bigint) {
    this.set_expiry_slot(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_RepriceArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_RepriceArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for RepriceArgs');
    }
    return __tnBigIntToNumber(irResult, 'RepriceArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 23) return { ok: false, code: "tn.buffer_too_small", consumed: 23 };
    return { ok: true, consumed: 23 };
  }

  static new(currency: number, config_idx: number, listing_idx: number, payout_idx: number, price: bigint, expiry_slot: bigint): RepriceArgs {
    const buffer = new Uint8Array(23);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint8(0, currency); /* currency */
    view.setUint16(1, config_idx, true); /* config_idx (little-endian) */
    view.setUint16(3, listing_idx, true); /* listing_idx (little-endian) */
    view.setUint16(5, payout_idx, true); /* payout_idx (little-endian) */
    view.setBigUint64(7, price, true); /* price (little-endian) */
    view.setBigUint64(15, expiry_slot, true); /* expiry_slot (little-endian) */

    return new RepriceArgs(buffer);
  }

  static from_array(buffer: Uint8Array): RepriceArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new RepriceArgs(buffer);
  }

}

export class RepriceArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(23);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    return this;
  }

  set_listing_idx(value: number): this {
    this.view.setUint16(3, value, true);
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(5, value, true);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(7, cast, true);
    return this;
  }

  set_expiry_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(15, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("RepriceArgs", RepriceArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("RepriceArgs", RepriceArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): RepriceArgs {
    const view = RepriceArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build RepriceArgs");
    return view;
  }
}

__tnRegisterFootprint("RepriceArgs", (params) => RepriceArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("RepriceArgs", (buffer, params) => RepriceArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("RepriceArgs", (buffer) => { const result = RepriceArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR SetAllowlistArgs ----- */

const __tn_ir_SetAllowlistArgs = {
  typeName: "SetAllowlistArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "data.data_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class SetAllowlistArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: SetAllowlistArgs.Params;

  private constructor(private buffer: Uint8Array, params?: SetAllowlistArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = SetAllowlistArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("SetAllowlistArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: SetAllowlistArgs.Params, fieldContext?: Record<string, number | bigint> }): SetAllowlistArgs {
    if (!buffer || buffer.length === undefined) throw new Error("SetAllowlistArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = SetAllowlistArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("SetAllowlistArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new SetAllowlistArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): SetAllowlistArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("SetAllowlistArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "SetAllowlistArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("SetAllowlistArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): SetAllowlistArgsBuilder {
    return new SetAllowlistArgsBuilder();
  }

  static fromBuilder(builder: SetAllowlistArgsBuilder): SetAllowlistArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return SetAllowlistArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "data", method: "data", sizeField: "data_sz", paramKey: "data_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: SetAllowlistArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 20) {
      return null;
    }
    const __tnParam_data_data_sz = __tnToBigInt(view.getUint32(16, true));
    const __tnExtractedParams = SetAllowlistArgs.Params.fromValues({
      data_data_sz: __tnParam_data_data_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_drop_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_drop_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get drop_idx(): number {
    return this.get_drop_idx();
  }

  set drop_idx(value: number) {
    this.set_drop_idx(value);
  }

  get_allowlist_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_allowlist_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get allowlist_idx(): number {
    return this.get_allowlist_idx();
  }

  set allowlist_idx(value: number) {
    this.set_allowlist_idx(value);
  }

  get_total(): number {
    const offset = 4;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_total(value: number): void {
    const offset = 4;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get total(): number {
    return this.get_total();
  }

  set total(value: number) {
    this.set_total(value);
  }

  get_offset(): number {
    const offset = 8;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_offset(value: number): void {
    const offset = 8;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get offset(): number {
    return this.get_offset();
  }

  set offset(value: number) {
    this.set_offset(value);
  }

  get_proof_sz(): number {
    const offset = 12;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 12;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_data_sz(): number {
    const offset = 16;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_data_sz(value: number): void {
    const offset = 16;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get data_sz(): number {
    return this.get_data_sz();
  }

  set data_sz(value: number) {
    this.set_data_sz(value);
  }

  get_data_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("data_sz"));
  }

  get_data_at(index: number): number {
    const offset = 20;
    return this.view.getUint8(offset + index * 1);
  }

  get_data(): number[] {
    const len = this.get_data_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_data_at(i));
    }
    return result;
  }

  set_data_at(index: number, value: number): void {
    const offset = 20;
    this.view.setUint8((offset + index * 1), value);
  }

  set_data(value: number[]): void {
    const len = Math.min(this.get_data_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_data_at(i, value[i]);
    }
  }

  get data(): number[] {
    return this.get_data();
  }

  set data(value: number[]) {
    this.set_data(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_SetAllowlistArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_SetAllowlistArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(data_data_sz: number | bigint): bigint {
    const params = SetAllowlistArgs.Params.fromValues({
      data_data_sz: data_data_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: SetAllowlistArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["data.data_sz"] = params.data_data_sz;
    return record;
  }

  static footprintIrFromParams(params: SetAllowlistArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: SetAllowlistArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for SetAllowlistArgs');
    return __tnBigIntToNumber(irResult, 'SetAllowlistArgs::footprintFromParams');
  }

  static footprintFromValues(input: { data_data_sz: number | bigint }): number {
    const params = SetAllowlistArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: SetAllowlistArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: SetAllowlistArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: SetAllowlistArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetAllowlistArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetAllowlistArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: SetAllowlistArgs.Params }): SetAllowlistArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new SetAllowlistArgs(buffer, cached);
    return state;
  }


}

export namespace SetAllowlistArgs {
  export type Params = {
    /** ABI path: data.data_sz */
    readonly data_data_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    data_data_sz: "data.data_sz",
  } as const);

  export const Params = {
    fromValues(input: { data_data_sz: number | bigint }): Params {
      return {
        data_data_sz: __tnToBigInt(input.data_data_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { data_data_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class SetAllowlistArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: SetAllowlistArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: SetAllowlistArgs.Params | null = null;
  private __tnFam_data: Uint8Array | null = null;
  private __tnFam_dataCount: number | null = null;
  private __tnFamWriter_data?: __TnFamWriterResult<SetAllowlistArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(20);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_drop_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_allowlist_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_total(value: number): this {
    this.view.setUint32(4, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_offset(value: number): this {
    this.view.setUint32(8, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(12, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_data_sz(value: number): this {
    this.view.setUint32(16, value, true);
    this.__tnInvalidate();
    return this;
  }

  data(): __TnFamWriterResult<SetAllowlistArgsBuilder> {
    if (!this.__tnFamWriter_data) {
      this.__tnFamWriter_data = __tnCreateFamWriter(this, "data", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("SetAllowlistArgsBuilder: data has more than 4294967295 elements");
        this.__tnFam_data = bytes;
        this.__tnFam_dataCount = elementCount;
        this.set_data_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_data!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_dataCount !== null) this.set_data_sz(this.__tnFam_dataCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetAllowlistArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetAllowlistArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("SetAllowlistArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): SetAllowlistArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = SetAllowlistArgs.from_array(buffer, { params });
    if (!view) throw new Error("SetAllowlistArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): SetAllowlistArgs {
    return this.finish();
  }

  dynamicParams(): SetAllowlistArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): SetAllowlistArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = SetAllowlistArgs.Params.fromValues({
      data_data_sz: (() => { if (this.__tnFam_dataCount === null) throw new Error("SetAllowlistArgsBuilder: field 'data' must be written before computing params"); return __tnToBigInt(this.__tnFam_dataCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_data_bytes = this.__tnFam_data;
    if (!__tnLocal_data_bytes) throw new Error("SetAllowlistArgsBuilder: field 'data' must be written before build");
    target.set(__tnLocal_data_bytes, cursor);
    cursor += __tnLocal_data_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: SetAllowlistArgs.Params): void {
    const result = SetAllowlistArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ SetAllowlistArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("SetAllowlistArgs", (params) => SetAllowlistArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("SetAllowlistArgs", (buffer, params) => SetAllowlistArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("SetAllowlistArgs", (buffer) => { const result = SetAllowlistArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR SetCollectionArgs ----- */

const __tn_ir_SetCollectionArgs = {
  typeName: "SetCollectionArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 48n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class SetCollectionArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: SetCollectionArgs.Params;

  private constructor(private buffer: Uint8Array, params?: SetCollectionArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = SetCollectionArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("SetCollectionArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: SetCollectionArgs.Params, fieldContext?: Record<string, number | bigint> }): SetCollectionArgs {
    if (!buffer || buffer.length === undefined) throw new Error("SetCollectionArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = SetCollectionArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("SetCollectionArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new SetCollectionArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): SetCollectionArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("SetCollectionArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "SetCollectionArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("SetCollectionArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): SetCollectionArgsBuilder {
    return new SetCollectionArgsBuilder();
  }

  static fromBuilder(builder: SetCollectionArgsBuilder): SetCollectionArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return SetCollectionArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: SetCollectionArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 94) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(90, true));
    const __tnExtractedParams = SetCollectionArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_collection_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_collection_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get collection_idx(): number {
    return this.get_collection_idx();
  }

  set collection_idx(value: number) {
    this.set_collection_idx(value);
  }

  get_mint_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_creator_usd_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_creator_usd_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get creator_usd_idx(): number {
    return this.get_creator_usd_idx();
  }

  set creator_usd_idx(value: number) {
    this.set_creator_usd_idx(value);
  }

  get_royalty_bps(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_royalty_bps(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get royalty_bps(): number {
    return this.get_royalty_bps();
  }

  set royalty_bps(value: number) {
    this.set_royalty_bps(value);
  }

  get_creator(): Pubkey {
    const offset = 10;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_creator(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 10;
    this.buffer.set(sourceBytes, offset);
  }

  get creator(): Pubkey {
    return this.get_creator();
  }

  set creator(value: Pubkey) {
    this.set_creator(value);
  }

  get_name(): number[] {
    const offset = 42;
    const result: number[] = [];
    for (let i = 0; i < 48; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_name(value: number[]): void {
    const offset = 42;
    if (value.length !== 48) {
      throw new Error('Array length must be 48');
    }
    for (let i = 0; i < 48; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get name(): number[] {
    return this.get_name();
  }

  set name(value: number[]) {
    this.set_name(value);
  }

  get_proof_sz(): number {
    const offset = 90;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 90;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 94;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 94;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_SetCollectionArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_SetCollectionArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = SetCollectionArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: SetCollectionArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: SetCollectionArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: SetCollectionArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for SetCollectionArgs');
    return __tnBigIntToNumber(irResult, 'SetCollectionArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = SetCollectionArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: SetCollectionArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: SetCollectionArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: SetCollectionArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetCollectionArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetCollectionArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: SetCollectionArgs.Params }): SetCollectionArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new SetCollectionArgs(buffer, cached);
    return state;
  }


}

export namespace SetCollectionArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class SetCollectionArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: SetCollectionArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: SetCollectionArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<SetCollectionArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(94);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_collection_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(4, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_creator_usd_idx(value: number): this {
    this.view.setUint16(6, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_royalty_bps(value: number): this {
    this.view.setUint16(8, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_creator(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("creator expects 32 bytes");
    this.buffer.set(value, 10);
    this.__tnInvalidate();
    return this;
  }

  set_name(values: number[]): this {
    if (values.length !== 48) throw new Error("name expects 48 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 42 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(90, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<SetCollectionArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("SetCollectionArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetCollectionArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetCollectionArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("SetCollectionArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): SetCollectionArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = SetCollectionArgs.from_array(buffer, { params });
    if (!view) throw new Error("SetCollectionArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): SetCollectionArgs {
    return this.finish();
  }

  dynamicParams(): SetCollectionArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): SetCollectionArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = SetCollectionArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("SetCollectionArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("SetCollectionArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: SetCollectionArgs.Params): void {
    const result = SetCollectionArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ SetCollectionArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("SetCollectionArgs", (params) => SetCollectionArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("SetCollectionArgs", (buffer, params) => SetCollectionArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("SetCollectionArgs", (buffer) => { const result = SetCollectionArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR SetDropArgs ----- */

const __tn_ir_SetDropArgs = {
  typeName: "SetDropArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 256n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class SetDropArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: SetDropArgs.Params;

  private constructor(private buffer: Uint8Array, params?: SetDropArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = SetDropArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("SetDropArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: SetDropArgs.Params, fieldContext?: Record<string, number | bigint> }): SetDropArgs {
    if (!buffer || buffer.length === undefined) throw new Error("SetDropArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = SetDropArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("SetDropArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new SetDropArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): SetDropArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("SetDropArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "SetDropArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("SetDropArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): SetDropArgsBuilder {
    return new SetDropArgsBuilder();
  }

  static fromBuilder(builder: SetDropArgsBuilder): SetDropArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return SetDropArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: SetDropArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 323) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(319, true));
    const __tnExtractedParams = SetDropArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_drop_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_drop_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get drop_idx(): number {
    return this.get_drop_idx();
  }

  set drop_idx(value: number) {
    this.set_drop_idx(value);
  }

  get_mint_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_collection_idx(): number {
    const offset = 9;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_collection_idx(value: number): void {
    const offset = 9;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get collection_idx(): number {
    return this.get_collection_idx();
  }

  set collection_idx(value: number) {
    this.set_collection_idx(value);
  }

  get_payout_idx(): number {
    const offset = 11;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 11;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_wallet_limit(): number {
    const offset = 13;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_wallet_limit(value: number): void {
    const offset = 13;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get wallet_limit(): number {
    return this.get_wallet_limit();
  }

  set wallet_limit(value: number) {
    this.set_wallet_limit(value);
  }

  get_price(): bigint {
    const offset = 15;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 15;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_allow_price(): bigint {
    const offset = 23;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_allow_price(value: bigint): void {
    const offset = 23;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get allow_price(): bigint {
    return this.get_allow_price();
  }

  set allow_price(value: bigint) {
    this.set_allow_price(value);
  }

  get_start_slot(): bigint {
    const offset = 31;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_start_slot(value: bigint): void {
    const offset = 31;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get start_slot(): bigint {
    return this.get_start_slot();
  }

  set start_slot(value: bigint) {
    this.set_start_slot(value);
  }

  get_public_slot(): bigint {
    const offset = 39;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_public_slot(value: bigint): void {
    const offset = 39;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get public_slot(): bigint {
    return this.get_public_slot();
  }

  set public_slot(value: bigint) {
    this.set_public_slot(value);
  }

  get_end_slot(): bigint {
    const offset = 47;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_end_slot(value: bigint): void {
    const offset = 47;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get end_slot(): bigint {
    return this.get_end_slot();
  }

  set end_slot(value: bigint) {
    this.set_end_slot(value);
  }

  get_supply(): bigint {
    const offset = 55;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_supply(value: bigint): void {
    const offset = 55;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get supply(): bigint {
    return this.get_supply();
  }

  set supply(value: bigint) {
    this.set_supply(value);
  }

  get_uri(): number[] {
    const offset = 63;
    const result: number[] = [];
    for (let i = 0; i < 256; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_uri(value: number[]): void {
    const offset = 63;
    if (value.length !== 256) {
      throw new Error('Array length must be 256');
    }
    for (let i = 0; i < 256; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get uri(): number[] {
    return this.get_uri();
  }

  set uri(value: number[]) {
    this.set_uri(value);
  }

  get_proof_sz(): number {
    const offset = 319;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 319;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 323;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 323;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_SetDropArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_SetDropArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = SetDropArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: SetDropArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: SetDropArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: SetDropArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for SetDropArgs');
    return __tnBigIntToNumber(irResult, 'SetDropArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = SetDropArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: SetDropArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: SetDropArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: SetDropArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetDropArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetDropArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: SetDropArgs.Params }): SetDropArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new SetDropArgs(buffer, cached);
    return state;
  }


}

export namespace SetDropArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class SetDropArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: SetDropArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: SetDropArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<SetDropArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(323);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    this.__tnInvalidate();
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_drop_idx(value: number): this {
    this.view.setUint16(3, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(5, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(7, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_collection_idx(value: number): this {
    this.view.setUint16(9, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(11, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_wallet_limit(value: number): this {
    this.view.setUint16(13, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(15, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_allow_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(23, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_start_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(31, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_public_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(39, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_end_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(47, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_supply(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(55, cast, true);
    this.__tnInvalidate();
    return this;
  }

  set_uri(values: number[]): this {
    if (values.length !== 256) throw new Error("uri expects 256 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 63 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(319, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<SetDropArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("SetDropArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetDropArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetDropArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("SetDropArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): SetDropArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = SetDropArgs.from_array(buffer, { params });
    if (!view) throw new Error("SetDropArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): SetDropArgs {
    return this.finish();
  }

  dynamicParams(): SetDropArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): SetDropArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = SetDropArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("SetDropArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("SetDropArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: SetDropArgs.Params): void {
    const result = SetDropArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ SetDropArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("SetDropArgs", (params) => SetDropArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("SetDropArgs", (buffer, params) => SetDropArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("SetDropArgs", (buffer) => { const result = SetDropArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR SetInfoArgs ----- */

const __tn_ir_SetInfoArgs = {
  typeName: "SetInfoArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 200n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 96n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 16n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 48n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class SetInfoArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: SetInfoArgs.Params;

  private constructor(private buffer: Uint8Array, params?: SetInfoArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = SetInfoArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("SetInfoArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: SetInfoArgs.Params, fieldContext?: Record<string, number | bigint> }): SetInfoArgs {
    if (!buffer || buffer.length === undefined) throw new Error("SetInfoArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = SetInfoArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("SetInfoArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new SetInfoArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): SetInfoArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("SetInfoArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "SetInfoArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("SetInfoArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): SetInfoArgsBuilder {
    return new SetInfoArgsBuilder();
  }

  static fromBuilder(builder: SetInfoArgsBuilder): SetInfoArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return SetInfoArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: SetInfoArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 368) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(364, true));
    const __tnExtractedParams = SetInfoArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_info_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_info_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get info_idx(): number {
    return this.get_info_idx();
  }

  set info_idx(value: number) {
    this.set_info_idx(value);
  }

  get_mint_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_about(): number[] {
    const offset = 4;
    const result: number[] = [];
    for (let i = 0; i < 200; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_about(value: number[]): void {
    const offset = 4;
    if (value.length !== 200) {
      throw new Error('Array length must be 200');
    }
    for (let i = 0; i < 200; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get about(): number[] {
    return this.get_about();
  }

  set about(value: number[]) {
    this.set_about(value);
  }

  get_website(): number[] {
    const offset = 204;
    const result: number[] = [];
    for (let i = 0; i < 96; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_website(value: number[]): void {
    const offset = 204;
    if (value.length !== 96) {
      throw new Error('Array length must be 96');
    }
    for (let i = 0; i < 96; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get website(): number[] {
    return this.get_website();
  }

  set website(value: number[]) {
    this.set_website(value);
  }

  get_x(): number[] {
    const offset = 300;
    const result: number[] = [];
    for (let i = 0; i < 16; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_x(value: number[]): void {
    const offset = 300;
    if (value.length !== 16) {
      throw new Error('Array length must be 16');
    }
    for (let i = 0; i < 16; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get x(): number[] {
    return this.get_x();
  }

  set x(value: number[]) {
    this.set_x(value);
  }

  get_discord(): number[] {
    const offset = 316;
    const result: number[] = [];
    for (let i = 0; i < 48; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_discord(value: number[]): void {
    const offset = 316;
    if (value.length !== 48) {
      throw new Error('Array length must be 48');
    }
    for (let i = 0; i < 48; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get discord(): number[] {
    return this.get_discord();
  }

  set discord(value: number[]) {
    this.set_discord(value);
  }

  get_proof_sz(): number {
    const offset = 364;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 364;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 368;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 368;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_SetInfoArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_SetInfoArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = SetInfoArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: SetInfoArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: SetInfoArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: SetInfoArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for SetInfoArgs');
    return __tnBigIntToNumber(irResult, 'SetInfoArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = SetInfoArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: SetInfoArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: SetInfoArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: SetInfoArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetInfoArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetInfoArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: SetInfoArgs.Params }): SetInfoArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new SetInfoArgs(buffer, cached);
    return state;
  }


}

export namespace SetInfoArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class SetInfoArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: SetInfoArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: SetInfoArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<SetInfoArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(368);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_info_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_about(values: number[]): this {
    if (values.length !== 200) throw new Error("about expects 200 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 4 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_website(values: number[]): this {
    if (values.length !== 96) throw new Error("website expects 96 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 204 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_x(values: number[]): this {
    if (values.length !== 16) throw new Error("x expects 16 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 300 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_discord(values: number[]): this {
    if (values.length !== 48) throw new Error("discord expects 48 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 316 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(364, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<SetInfoArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("SetInfoArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetInfoArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetInfoArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("SetInfoArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): SetInfoArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = SetInfoArgs.from_array(buffer, { params });
    if (!view) throw new Error("SetInfoArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): SetInfoArgs {
    return this.finish();
  }

  dynamicParams(): SetInfoArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): SetInfoArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = SetInfoArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("SetInfoArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("SetInfoArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: SetInfoArgs.Params): void {
    const result = SetInfoArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ SetInfoArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("SetInfoArgs", (params) => SetInfoArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("SetInfoArgs", (buffer, params) => SetInfoArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("SetInfoArgs", (buffer) => { const result = SetInfoArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR SetProfileArgs ----- */

const __tn_ir_SetProfileArgs = {
  typeName: "SetProfileArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 160n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 96n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 16n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class SetProfileArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: SetProfileArgs.Params;

  private constructor(private buffer: Uint8Array, params?: SetProfileArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = SetProfileArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("SetProfileArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: SetProfileArgs.Params, fieldContext?: Record<string, number | bigint> }): SetProfileArgs {
    if (!buffer || buffer.length === undefined) throw new Error("SetProfileArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = SetProfileArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("SetProfileArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new SetProfileArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): SetProfileArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("SetProfileArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "SetProfileArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("SetProfileArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): SetProfileArgsBuilder {
    return new SetProfileArgsBuilder();
  }

  static fromBuilder(builder: SetProfileArgsBuilder): SetProfileArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return SetProfileArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: SetProfileArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 344) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(340, true));
    const __tnExtractedParams = SetProfileArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_profile_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_profile_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get profile_idx(): number {
    return this.get_profile_idx();
  }

  set profile_idx(value: number) {
    this.set_profile_idx(value);
  }

  get_owner_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_owner_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get owner_idx(): number {
    return this.get_owner_idx();
  }

  set owner_idx(value: number) {
    this.set_owner_idx(value);
  }

  get_avatar(): Pubkey {
    const offset = 4;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_avatar(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 4;
    this.buffer.set(sourceBytes, offset);
  }

  get avatar(): Pubkey {
    return this.get_avatar();
  }

  set avatar(value: Pubkey) {
    this.set_avatar(value);
  }

  get_name(): number[] {
    const offset = 36;
    const result: number[] = [];
    for (let i = 0; i < 32; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_name(value: number[]): void {
    const offset = 36;
    if (value.length !== 32) {
      throw new Error('Array length must be 32');
    }
    for (let i = 0; i < 32; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get name(): number[] {
    return this.get_name();
  }

  set name(value: number[]) {
    this.set_name(value);
  }

  get_bio(): number[] {
    const offset = 68;
    const result: number[] = [];
    for (let i = 0; i < 160; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_bio(value: number[]): void {
    const offset = 68;
    if (value.length !== 160) {
      throw new Error('Array length must be 160');
    }
    for (let i = 0; i < 160; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get bio(): number[] {
    return this.get_bio();
  }

  set bio(value: number[]) {
    this.set_bio(value);
  }

  get_website(): number[] {
    const offset = 228;
    const result: number[] = [];
    for (let i = 0; i < 96; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_website(value: number[]): void {
    const offset = 228;
    if (value.length !== 96) {
      throw new Error('Array length must be 96');
    }
    for (let i = 0; i < 96; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get website(): number[] {
    return this.get_website();
  }

  set website(value: number[]) {
    this.set_website(value);
  }

  get_x(): number[] {
    const offset = 324;
    const result: number[] = [];
    for (let i = 0; i < 16; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_x(value: number[]): void {
    const offset = 324;
    if (value.length !== 16) {
      throw new Error('Array length must be 16');
    }
    for (let i = 0; i < 16; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get x(): number[] {
    return this.get_x();
  }

  set x(value: number[]) {
    this.set_x(value);
  }

  get_proof_sz(): number {
    const offset = 340;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 340;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 344;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 344;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_SetProfileArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_SetProfileArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = SetProfileArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: SetProfileArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: SetProfileArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: SetProfileArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for SetProfileArgs');
    return __tnBigIntToNumber(irResult, 'SetProfileArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = SetProfileArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: SetProfileArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: SetProfileArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: SetProfileArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetProfileArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetProfileArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: SetProfileArgs.Params }): SetProfileArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new SetProfileArgs(buffer, cached);
    return state;
  }


}

export namespace SetProfileArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class SetProfileArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: SetProfileArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: SetProfileArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<SetProfileArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(344);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_profile_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_owner_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_avatar(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("avatar expects 32 bytes");
    this.buffer.set(value, 4);
    this.__tnInvalidate();
    return this;
  }

  set_name(values: number[]): this {
    if (values.length !== 32) throw new Error("name expects 32 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 36 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_bio(values: number[]): this {
    if (values.length !== 160) throw new Error("bio expects 160 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 68 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_website(values: number[]): this {
    if (values.length !== 96) throw new Error("website expects 96 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 228 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_x(values: number[]): this {
    if (values.length !== 16) throw new Error("x expects 16 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 324 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(340, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<SetProfileArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("SetProfileArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetProfileArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetProfileArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("SetProfileArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): SetProfileArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = SetProfileArgs.from_array(buffer, { params });
    if (!view) throw new Error("SetProfileArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): SetProfileArgs {
    return this.finish();
  }

  dynamicParams(): SetProfileArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): SetProfileArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = SetProfileArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("SetProfileArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("SetProfileArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: SetProfileArgs.Params): void {
    const result = SetProfileArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ SetProfileArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("SetProfileArgs", (params) => SetProfileArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("SetProfileArgs", (buffer, params) => SetProfileArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("SetProfileArgs", (buffer) => { const result = SetProfileArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR SetVerifiedArgs ----- */

const __tn_ir_SetVerifiedArgs = {
  typeName: "SetVerifiedArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class SetVerifiedArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: SetVerifiedArgs.Params;

  private constructor(private buffer: Uint8Array, params?: SetVerifiedArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = SetVerifiedArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("SetVerifiedArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: SetVerifiedArgs.Params, fieldContext?: Record<string, number | bigint> }): SetVerifiedArgs {
    if (!buffer || buffer.length === undefined) throw new Error("SetVerifiedArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = SetVerifiedArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("SetVerifiedArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new SetVerifiedArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): SetVerifiedArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("SetVerifiedArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "SetVerifiedArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("SetVerifiedArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): SetVerifiedArgsBuilder {
    return new SetVerifiedArgsBuilder();
  }

  static fromBuilder(builder: SetVerifiedArgsBuilder): SetVerifiedArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return SetVerifiedArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: SetVerifiedArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 13) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(9, true));
    const __tnExtractedParams = SetVerifiedArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_verified(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_verified(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get verified(): number {
    return this.get_verified();
  }

  set verified(value: number) {
    this.set_verified(value);
  }

  get_config_idx(): number {
    const offset = 1;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 1;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_info_idx(): number {
    const offset = 3;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_info_idx(value: number): void {
    const offset = 3;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get info_idx(): number {
    return this.get_info_idx();
  }

  set info_idx(value: number) {
    this.set_info_idx(value);
  }

  get_mint_idx(): number {
    const offset = 5;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 5;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_collection_idx(): number {
    const offset = 7;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_collection_idx(value: number): void {
    const offset = 7;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get collection_idx(): number {
    return this.get_collection_idx();
  }

  set collection_idx(value: number) {
    this.set_collection_idx(value);
  }

  get_proof_sz(): number {
    const offset = 9;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 9;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 13;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 13;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_SetVerifiedArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_SetVerifiedArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = SetVerifiedArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: SetVerifiedArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: SetVerifiedArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: SetVerifiedArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for SetVerifiedArgs');
    return __tnBigIntToNumber(irResult, 'SetVerifiedArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = SetVerifiedArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: SetVerifiedArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: SetVerifiedArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: SetVerifiedArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetVerifiedArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SetVerifiedArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: SetVerifiedArgs.Params }): SetVerifiedArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new SetVerifiedArgs(buffer, cached);
    return state;
  }


}

export namespace SetVerifiedArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class SetVerifiedArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: SetVerifiedArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: SetVerifiedArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<SetVerifiedArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(13);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_verified(value: number): this {
    this.view.setUint8(0, value);
    this.__tnInvalidate();
    return this;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(1, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_info_idx(value: number): this {
    this.view.setUint16(3, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(5, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_collection_idx(value: number): this {
    this.view.setUint16(7, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(9, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<SetVerifiedArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("SetVerifiedArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetVerifiedArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SetVerifiedArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("SetVerifiedArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): SetVerifiedArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = SetVerifiedArgs.from_array(buffer, { params });
    if (!view) throw new Error("SetVerifiedArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): SetVerifiedArgs {
    return this.finish();
  }

  dynamicParams(): SetVerifiedArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): SetVerifiedArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = SetVerifiedArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("SetVerifiedArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("SetVerifiedArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: SetVerifiedArgs.Params): void {
    const result = SetVerifiedArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ SetVerifiedArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("SetVerifiedArgs", (params) => SetVerifiedArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("SetVerifiedArgs", (buffer, params) => SetVerifiedArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("SetVerifiedArgs", (buffer) => { const result = SetVerifiedArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR SettleAuctionArgs ----- */

const __tn_ir_SettleAuctionArgs = {
  typeName: "SettleAuctionArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class SettleAuctionArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: SettleAuctionArgs.Params;

  private constructor(private buffer: Uint8Array, params?: SettleAuctionArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = SettleAuctionArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("SettleAuctionArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: SettleAuctionArgs.Params, fieldContext?: Record<string, number | bigint> }): SettleAuctionArgs {
    if (!buffer || buffer.length === undefined) throw new Error("SettleAuctionArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = SettleAuctionArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("SettleAuctionArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new SettleAuctionArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): SettleAuctionArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("SettleAuctionArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "SettleAuctionArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("SettleAuctionArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): SettleAuctionArgsBuilder {
    return new SettleAuctionArgsBuilder();
  }

  static fromBuilder(builder: SettleAuctionArgsBuilder): SettleAuctionArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return SettleAuctionArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: SettleAuctionArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 32) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(28, true));
    const __tnExtractedParams = SettleAuctionArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_auction_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_auction_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get auction_idx(): number {
    return this.get_auction_idx();
  }

  set auction_idx(value: number) {
    this.set_auction_idx(value);
  }

  get_nft_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_idx(): number {
    return this.get_nft_idx();
  }

  set nft_idx(value: number) {
    this.set_nft_idx(value);
  }

  get_mint_idx(): number {
    const offset = 6;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_idx(value: number): void {
    const offset = 6;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_idx(): number {
    return this.get_mint_idx();
  }

  set mint_idx(value: number) {
    this.set_mint_idx(value);
  }

  get_nft_program_idx(): number {
    const offset = 8;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_program_idx(value: number): void {
    const offset = 8;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_program_idx(): number {
    return this.get_nft_program_idx();
  }

  set nft_program_idx(value: number) {
    this.set_nft_program_idx(value);
  }

  get_recipient_idx(): number {
    const offset = 10;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_recipient_idx(value: number): void {
    const offset = 10;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get recipient_idx(): number {
    return this.get_recipient_idx();
  }

  set recipient_idx(value: number) {
    this.set_recipient_idx(value);
  }

  get_vault_idx(): number {
    const offset = 12;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 12;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_escrow_idx(): number {
    const offset = 14;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_escrow_idx(value: number): void {
    const offset = 14;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get escrow_idx(): number {
    return this.get_escrow_idx();
  }

  set escrow_idx(value: number) {
    this.set_escrow_idx(value);
  }

  get_payout_idx(): number {
    const offset = 16;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_payout_idx(value: number): void {
    const offset = 16;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get payout_idx(): number {
    return this.get_payout_idx();
  }

  set payout_idx(value: number) {
    this.set_payout_idx(value);
  }

  get_treasury_idx(): number {
    const offset = 18;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_treasury_idx(value: number): void {
    const offset = 18;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get treasury_idx(): number {
    return this.get_treasury_idx();
  }

  set treasury_idx(value: number) {
    this.set_treasury_idx(value);
  }

  get_collection_idx(): number {
    const offset = 20;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_collection_idx(value: number): void {
    const offset = 20;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get collection_idx(): number {
    return this.get_collection_idx();
  }

  set collection_idx(value: number) {
    this.set_collection_idx(value);
  }

  get_royalty_idx(): number {
    const offset = 22;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_royalty_idx(value: number): void {
    const offset = 22;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get royalty_idx(): number {
    return this.get_royalty_idx();
  }

  set royalty_idx(value: number) {
    this.set_royalty_idx(value);
  }

  get_token_program_idx(): number {
    const offset = 24;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_token_program_idx(value: number): void {
    const offset = 24;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get token_program_idx(): number {
    return this.get_token_program_idx();
  }

  set token_program_idx(value: number) {
    this.set_token_program_idx(value);
  }

  get_claim_idx(): number {
    const offset = 26;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_claim_idx(value: number): void {
    const offset = 26;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get claim_idx(): number {
    return this.get_claim_idx();
  }

  set claim_idx(value: number) {
    this.set_claim_idx(value);
  }

  get_proof_sz(): number {
    const offset = 28;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 28;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 32;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 32;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_SettleAuctionArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_SettleAuctionArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = SettleAuctionArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: SettleAuctionArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: SettleAuctionArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: SettleAuctionArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for SettleAuctionArgs');
    return __tnBigIntToNumber(irResult, 'SettleAuctionArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = SettleAuctionArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: SettleAuctionArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: SettleAuctionArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: SettleAuctionArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SettleAuctionArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'SettleAuctionArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: SettleAuctionArgs.Params }): SettleAuctionArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new SettleAuctionArgs(buffer, cached);
    return state;
  }


}

export namespace SettleAuctionArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class SettleAuctionArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: SettleAuctionArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: SettleAuctionArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<SettleAuctionArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(32);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_auction_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_idx(value: number): this {
    this.view.setUint16(4, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_idx(value: number): this {
    this.view.setUint16(6, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_program_idx(value: number): this {
    this.view.setUint16(8, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_recipient_idx(value: number): this {
    this.view.setUint16(10, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(12, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_escrow_idx(value: number): this {
    this.view.setUint16(14, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_payout_idx(value: number): this {
    this.view.setUint16(16, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_treasury_idx(value: number): this {
    this.view.setUint16(18, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_collection_idx(value: number): this {
    this.view.setUint16(20, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_royalty_idx(value: number): this {
    this.view.setUint16(22, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_token_program_idx(value: number): this {
    this.view.setUint16(24, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_claim_idx(value: number): this {
    this.view.setUint16(26, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(28, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<SettleAuctionArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("SettleAuctionArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SettleAuctionArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = SettleAuctionArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("SettleAuctionArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): SettleAuctionArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = SettleAuctionArgs.from_array(buffer, { params });
    if (!view) throw new Error("SettleAuctionArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): SettleAuctionArgs {
    return this.finish();
  }

  dynamicParams(): SettleAuctionArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): SettleAuctionArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = SettleAuctionArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("SettleAuctionArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("SettleAuctionArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: SettleAuctionArgs.Params): void {
    const result = SettleAuctionArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ SettleAuctionArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("SettleAuctionArgs", (params) => SettleAuctionArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("SettleAuctionArgs", (buffer, params) => SettleAuctionArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("SettleAuctionArgs", (buffer) => { const result = SettleAuctionArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Vault ----- */

const __tn_ir_Vault = {
  typeName: "Vault",
  root: { op: "const", value: 32n }
} as const;

export class Vault {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Vault {
    if (!buffer || buffer.length === undefined) throw new Error("Vault.__tnCreateView requires a Uint8Array");
    return new Vault(new Uint8Array(buffer));
  }

  static builder(): VaultBuilder {
    return new VaultBuilder();
  }

  static fromBuilder(builder: VaultBuilder): Vault | null {
    const buffer = builder.build();
    return Vault.from_array(buffer);
  }

  get_usd_account(): Pubkey {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_usd_account(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get usd_account(): Pubkey {
    return this.get_usd_account();
  }

  set usd_account(value: Pubkey) {
    this.set_usd_account(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Vault.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Vault, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Vault');
    }
    return __tnBigIntToNumber(irResult, 'Vault::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 32) return { ok: false, code: "tn.buffer_too_small", consumed: 32 };
    return { ok: true, consumed: 32 };
  }

  static from_array(buffer: Uint8Array): Vault | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Vault(buffer);
  }

}

export class VaultBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(32);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_usd_account(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("usd_account expects 32 bytes");
    this.buffer.set(value, 0);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Vault", Vault.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Vault", Vault.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Vault {
    const view = Vault.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Vault");
    return view;
  }
}

__tnRegisterFootprint("Vault", (params) => Vault.__tnInvokeFootprint(params));
__tnRegisterValidate("Vault", (buffer, params) => Vault.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Vault", (buffer) => { const result = Vault.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR WithdrawClaimArgs ----- */

const __tn_ir_WithdrawClaimArgs = {
  typeName: "WithdrawClaimArgs",
  root: { op: "const", value: 6n }
} as const;

export class WithdrawClaimArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): WithdrawClaimArgs {
    if (!buffer || buffer.length === undefined) throw new Error("WithdrawClaimArgs.__tnCreateView requires a Uint8Array");
    return new WithdrawClaimArgs(new Uint8Array(buffer));
  }

  static builder(): WithdrawClaimArgsBuilder {
    return new WithdrawClaimArgsBuilder();
  }

  static fromBuilder(builder: WithdrawClaimArgsBuilder): WithdrawClaimArgs | null {
    const buffer = builder.build();
    return WithdrawClaimArgs.from_array(buffer);
  }

  get_claim_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_claim_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get claim_idx(): number {
    return this.get_claim_idx();
  }

  set claim_idx(value: number) {
    this.set_claim_idx(value);
  }

  get_vault_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_vault_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get vault_idx(): number {
    return this.get_vault_idx();
  }

  set vault_idx(value: number) {
    this.set_vault_idx(value);
  }

  get_to_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_to_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get to_idx(): number {
    return this.get_to_idx();
  }

  set to_idx(value: number) {
    this.set_to_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_WithdrawClaimArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_WithdrawClaimArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for WithdrawClaimArgs');
    }
    return __tnBigIntToNumber(irResult, 'WithdrawClaimArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 6) return { ok: false, code: "tn.buffer_too_small", consumed: 6 };
    return { ok: true, consumed: 6 };
  }

  static new(claim_idx: number, vault_idx: number, to_idx: number): WithdrawClaimArgs {
    const buffer = new Uint8Array(6);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, claim_idx, true); /* claim_idx (little-endian) */
    view.setUint16(2, vault_idx, true); /* vault_idx (little-endian) */
    view.setUint16(4, to_idx, true); /* to_idx (little-endian) */

    return new WithdrawClaimArgs(buffer);
  }

  static from_array(buffer: Uint8Array): WithdrawClaimArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new WithdrawClaimArgs(buffer);
  }

}

export class WithdrawClaimArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(6);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_claim_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_vault_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_to_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("WithdrawClaimArgs", WithdrawClaimArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("WithdrawClaimArgs", WithdrawClaimArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): WithdrawClaimArgs {
    const view = WithdrawClaimArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build WithdrawClaimArgs");
    return view;
  }
}

__tnRegisterFootprint("WithdrawClaimArgs", (params) => WithdrawClaimArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("WithdrawClaimArgs", (buffer, params) => WithdrawClaimArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("WithdrawClaimArgs", (buffer) => { const result = WithdrawClaimArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Allowlist ----- */

const __tn_ir_Allowlist = {
  typeName: "Allowlist",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 32n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "addresses.count" }, right: { op: "const", value: 32n } } } } }
} as const;

export class Allowlist {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: Allowlist.Params;

  private constructor(private buffer: Uint8Array, params?: Allowlist.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = Allowlist.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("Allowlist: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: Allowlist.Params, fieldContext?: Record<string, number | bigint> }): Allowlist {
    if (!buffer || buffer.length === undefined) throw new Error("Allowlist.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = Allowlist.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("Allowlist.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new Allowlist(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): Allowlist.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("Allowlist: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "Allowlist::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("Allowlist: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: Allowlist.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 36) {
      return null;
    }
    const __tnParam_addresses_count = __tnToBigInt(view.getUint32(32, true));
    const __tnExtractedParams = Allowlist.Params.fromValues({
      addresses_count: __tnParam_addresses_count,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_mint(): Pubkey {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_count(): number {
    const offset = 32;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_count(value: number): void {
    const offset = 32;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get count(): number {
    return this.get_count();
  }

  set count(value: number) {
    this.set_count(value);
  }

  get_addresses_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("count"));
  }

  get_addresses_at(index: number): Pubkey {
    const offset = 36;
    const slice = this.buffer.subarray((offset + index * 32), (offset + (index + 1) * 32));
    return Pubkey.from_array(slice)!;
  }

  get_addresses(): Pubkey[] {
    const len = this.get_addresses_length();
    const result: Pubkey[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_addresses_at(i));
    }
    return result;
  }

  set_addresses_at(index: number, value: Pubkey): void {
    const offset = 36;
    const slice = this.buffer.subarray(offset + index * 32, offset + (index + 1) * 32);
    slice.set(value['buffer']);
  }

  set_addresses(value: Pubkey[]): void {
    const len = Math.min(this.get_addresses_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_addresses_at(i, value[i]);
    }
  }

  get addresses(): Pubkey[] {
    return this.get_addresses();
  }

  set addresses(value: Pubkey[]) {
    this.set_addresses(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Allowlist.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Allowlist, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(addresses_count: number | bigint): bigint {
    const params = Allowlist.Params.fromValues({
      addresses_count: addresses_count,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: Allowlist.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["addresses.count"] = params.addresses_count;
    return record;
  }

  static footprintIrFromParams(params: Allowlist.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: Allowlist.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Allowlist');
    return __tnBigIntToNumber(irResult, 'Allowlist::footprintFromParams');
  }

  static footprintFromValues(input: { addresses_count: number | bigint }): number {
    const params = Allowlist.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: Allowlist.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: Allowlist.Params }): { ok: boolean; code?: string; consumed?: number; params?: Allowlist.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'Allowlist::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'Allowlist::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: Allowlist.Params }): Allowlist | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new Allowlist(buffer, cached);
    return state;
  }


}

export namespace Allowlist {
  export type Params = {
    /** ABI path: addresses.count */
    readonly addresses_count: bigint;
  };

  export const ParamKeys = Object.freeze({
    addresses_count: "addresses.count",
  } as const);

  export const Params = {
    fromValues(input: { addresses_count: number | bigint }): Params {
      return {
        addresses_count: __tnToBigInt(input.addresses_count),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { addresses_count: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

__tnRegisterFootprint("Allowlist", (params) => Allowlist.__tnInvokeFootprint(params));
__tnRegisterValidate("Allowlist", (buffer, params) => Allowlist.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Allowlist", (buffer) => { const result = Allowlist.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Auction ----- */

const __tn_ir_Auction = {
  typeName: "Auction",
  root: { op: "const", value: 236n }
} as const;

export class Auction {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Auction {
    if (!buffer || buffer.length === undefined) throw new Error("Auction.__tnCreateView requires a Uint8Array");
    return new Auction(new Uint8Array(buffer));
  }

  static builder(): AuctionBuilder {
    return new AuctionBuilder();
  }

  static fromBuilder(builder: AuctionBuilder): Auction | null {
    const buffer = builder.build();
    return Auction.from_array(buffer);
  }

  get_state(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_state(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get state(): number {
    return this.get_state();
  }

  set state(value: number) {
    this.set_state(value);
  }

  get_currency(): number {
    const offset = 1;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 1;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_step_bps(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_step_bps(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get step_bps(): number {
    return this.get_step_bps();
  }

  set step_bps(value: number) {
    this.set_step_bps(value);
  }

  get_nft(): Pubkey {
    const offset = 4;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_nft(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 4;
    this.buffer.set(sourceBytes, offset);
  }

  get nft(): Pubkey {
    return this.get_nft();
  }

  set nft(value: Pubkey) {
    this.set_nft(value);
  }

  get_mint(): Pubkey {
    const offset = 36;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 36;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_seller(): Pubkey {
    const offset = 68;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_seller(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 68;
    this.buffer.set(sourceBytes, offset);
  }

  get seller(): Pubkey {
    return this.get_seller();
  }

  set seller(value: Pubkey) {
    this.set_seller(value);
  }

  get_payout(): Pubkey {
    const offset = 100;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_payout(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 100;
    this.buffer.set(sourceBytes, offset);
  }

  get payout(): Pubkey {
    return this.get_payout();
  }

  set payout(value: Pubkey) {
    this.set_payout(value);
  }

  get_reserve(): bigint {
    const offset = 132;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_reserve(value: bigint): void {
    const offset = 132;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get reserve(): bigint {
    return this.get_reserve();
  }

  set reserve(value: bigint) {
    this.set_reserve(value);
  }

  get_start_slot(): bigint {
    const offset = 140;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_start_slot(value: bigint): void {
    const offset = 140;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get start_slot(): bigint {
    return this.get_start_slot();
  }

  set start_slot(value: bigint) {
    this.set_start_slot(value);
  }

  get_end_slot(): bigint {
    const offset = 148;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_end_slot(value: bigint): void {
    const offset = 148;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get end_slot(): bigint {
    return this.get_end_slot();
  }

  set end_slot(value: bigint) {
    this.set_end_slot(value);
  }

  get_bidder(): Pubkey {
    const offset = 156;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_bidder(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 156;
    this.buffer.set(sourceBytes, offset);
  }

  get bidder(): Pubkey {
    return this.get_bidder();
  }

  set bidder(value: Pubkey) {
    this.set_bidder(value);
  }

  get_refund(): Pubkey {
    const offset = 188;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_refund(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 188;
    this.buffer.set(sourceBytes, offset);
  }

  get refund(): Pubkey {
    return this.get_refund();
  }

  set refund(value: Pubkey) {
    this.set_refund(value);
  }

  get_bid(): bigint {
    const offset = 220;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_bid(value: bigint): void {
    const offset = 220;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get bid(): bigint {
    return this.get_bid();
  }

  set bid(value: bigint) {
    this.set_bid(value);
  }

  get_bid_count(): bigint {
    const offset = 228;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_bid_count(value: bigint): void {
    const offset = 228;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get bid_count(): bigint {
    return this.get_bid_count();
  }

  set bid_count(value: bigint) {
    this.set_bid_count(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Auction.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Auction, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Auction');
    }
    return __tnBigIntToNumber(irResult, 'Auction::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 236) return { ok: false, code: "tn.buffer_too_small", consumed: 236 };
    return { ok: true, consumed: 236 };
  }

  static from_array(buffer: Uint8Array): Auction | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Auction(buffer);
  }

}

export class AuctionBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(236);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_state(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_currency(value: number): this {
    this.view.setUint8(1, value);
    return this;
  }

  set_step_bps(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_nft(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("nft expects 32 bytes");
    this.buffer.set(value, 4);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 36);
    return this;
  }

  set_seller(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("seller expects 32 bytes");
    this.buffer.set(value, 68);
    return this;
  }

  set_payout(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("payout expects 32 bytes");
    this.buffer.set(value, 100);
    return this;
  }

  set_reserve(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(132, cast, true);
    return this;
  }

  set_start_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(140, cast, true);
    return this;
  }

  set_end_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(148, cast, true);
    return this;
  }

  set_bidder(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("bidder expects 32 bytes");
    this.buffer.set(value, 156);
    return this;
  }

  set_refund(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("refund expects 32 bytes");
    this.buffer.set(value, 188);
    return this;
  }

  set_bid(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(220, cast, true);
    return this;
  }

  set_bid_count(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(228, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Auction", Auction.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Auction", Auction.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Auction {
    const view = Auction.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Auction");
    return view;
  }
}

__tnRegisterFootprint("Auction", (params) => Auction.__tnInvokeFootprint(params));
__tnRegisterValidate("Auction", (buffer, params) => Auction.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Auction", (buffer) => { const result = Auction.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Claim ----- */

const __tn_ir_Claim = {
  typeName: "Claim",
  root: { op: "const", value: 40n }
} as const;

export class Claim {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Claim {
    if (!buffer || buffer.length === undefined) throw new Error("Claim.__tnCreateView requires a Uint8Array");
    return new Claim(new Uint8Array(buffer));
  }

  static builder(): ClaimBuilder {
    return new ClaimBuilder();
  }

  static fromBuilder(builder: ClaimBuilder): Claim | null {
    const buffer = builder.build();
    return Claim.from_array(buffer);
  }

  get_owner(): Pubkey {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_owner(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get owner(): Pubkey {
    return this.get_owner();
  }

  set owner(value: Pubkey) {
    this.set_owner(value);
  }

  get_amount(): bigint {
    const offset = 32;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_amount(value: bigint): void {
    const offset = 32;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get amount(): bigint {
    return this.get_amount();
  }

  set amount(value: bigint) {
    this.set_amount(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Claim.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Claim, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Claim');
    }
    return __tnBigIntToNumber(irResult, 'Claim::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 40) return { ok: false, code: "tn.buffer_too_small", consumed: 40 };
    return { ok: true, consumed: 40 };
  }

  static from_array(buffer: Uint8Array): Claim | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Claim(buffer);
  }

}

export class ClaimBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(40);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_owner(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("owner expects 32 bytes");
    this.buffer.set(value, 0);
    return this;
  }

  set_amount(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(32, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Claim", Claim.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Claim", Claim.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Claim {
    const view = Claim.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Claim");
    return view;
  }
}

__tnRegisterFootprint("Claim", (params) => Claim.__tnInvokeFootprint(params));
__tnRegisterValidate("Claim", (buffer, params) => Claim.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Claim", (buffer) => { const result = Claim.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CollectionInfo ----- */

const __tn_ir_CollectionInfo = {
  typeName: "CollectionInfo",
  root: { op: "const", value: 449n }
} as const;

export class CollectionInfo {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CollectionInfo {
    if (!buffer || buffer.length === undefined) throw new Error("CollectionInfo.__tnCreateView requires a Uint8Array");
    return new CollectionInfo(new Uint8Array(buffer));
  }

  static builder(): CollectionInfoBuilder {
    return new CollectionInfoBuilder();
  }

  static fromBuilder(builder: CollectionInfoBuilder): CollectionInfo | null {
    const buffer = builder.build();
    return CollectionInfo.from_array(buffer);
  }

  get_verified(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_verified(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get verified(): number {
    return this.get_verified();
  }

  set verified(value: number) {
    this.set_verified(value);
  }

  get_mint(): Pubkey {
    const offset = 1;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 1;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_verified_slot(): bigint {
    const offset = 33;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_verified_slot(value: bigint): void {
    const offset = 33;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get verified_slot(): bigint {
    return this.get_verified_slot();
  }

  set verified_slot(value: bigint) {
    this.set_verified_slot(value);
  }

  get_verified_name(): number[] {
    const offset = 41;
    const result: number[] = [];
    for (let i = 0; i < 48; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_verified_name(value: number[]): void {
    const offset = 41;
    if (value.length !== 48) {
      throw new Error('Array length must be 48');
    }
    for (let i = 0; i < 48; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get verified_name(): number[] {
    return this.get_verified_name();
  }

  set verified_name(value: number[]) {
    this.set_verified_name(value);
  }

  get_about(): number[] {
    const offset = 89;
    const result: number[] = [];
    for (let i = 0; i < 200; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_about(value: number[]): void {
    const offset = 89;
    if (value.length !== 200) {
      throw new Error('Array length must be 200');
    }
    for (let i = 0; i < 200; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get about(): number[] {
    return this.get_about();
  }

  set about(value: number[]) {
    this.set_about(value);
  }

  get_website(): number[] {
    const offset = 289;
    const result: number[] = [];
    for (let i = 0; i < 96; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_website(value: number[]): void {
    const offset = 289;
    if (value.length !== 96) {
      throw new Error('Array length must be 96');
    }
    for (let i = 0; i < 96; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get website(): number[] {
    return this.get_website();
  }

  set website(value: number[]) {
    this.set_website(value);
  }

  get_x(): number[] {
    const offset = 385;
    const result: number[] = [];
    for (let i = 0; i < 16; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_x(value: number[]): void {
    const offset = 385;
    if (value.length !== 16) {
      throw new Error('Array length must be 16');
    }
    for (let i = 0; i < 16; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get x(): number[] {
    return this.get_x();
  }

  set x(value: number[]) {
    this.set_x(value);
  }

  get_discord(): number[] {
    const offset = 401;
    const result: number[] = [];
    for (let i = 0; i < 48; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_discord(value: number[]): void {
    const offset = 401;
    if (value.length !== 48) {
      throw new Error('Array length must be 48');
    }
    for (let i = 0; i < 48; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get discord(): number[] {
    return this.get_discord();
  }

  set discord(value: number[]) {
    this.set_discord(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CollectionInfo.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CollectionInfo, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CollectionInfo');
    }
    return __tnBigIntToNumber(irResult, 'CollectionInfo::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 449) return { ok: false, code: "tn.buffer_too_small", consumed: 449 };
    return { ok: true, consumed: 449 };
  }

  static from_array(buffer: Uint8Array): CollectionInfo | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CollectionInfo(buffer);
  }

}

export class CollectionInfoBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(449);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_verified(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 1);
    return this;
  }

  set_verified_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(33, cast, true);
    return this;
  }

  set_verified_name(values: number[]): this {
    if (values.length !== 48) throw new Error("verified_name expects 48 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 41 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  set_about(values: number[]): this {
    if (values.length !== 200) throw new Error("about expects 200 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 89 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  set_website(values: number[]): this {
    if (values.length !== 96) throw new Error("website expects 96 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 289 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  set_x(values: number[]): this {
    if (values.length !== 16) throw new Error("x expects 16 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 385 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  set_discord(values: number[]): this {
    if (values.length !== 48) throw new Error("discord expects 48 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 401 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CollectionInfo", CollectionInfo.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CollectionInfo", CollectionInfo.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CollectionInfo {
    const view = CollectionInfo.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CollectionInfo");
    return view;
  }
}

__tnRegisterFootprint("CollectionInfo", (params) => CollectionInfo.__tnInvokeFootprint(params));
__tnRegisterValidate("CollectionInfo", (buffer, params) => CollectionInfo.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CollectionInfo", (buffer) => { const result = CollectionInfo.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CollectionOffer ----- */

const __tn_ir_CollectionOffer = {
  typeName: "CollectionOffer",
  root: { op: "const", value: 106n }
} as const;

export class CollectionOffer {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CollectionOffer {
    if (!buffer || buffer.length === undefined) throw new Error("CollectionOffer.__tnCreateView requires a Uint8Array");
    return new CollectionOffer(new Uint8Array(buffer));
  }

  static builder(): CollectionOfferBuilder {
    return new CollectionOfferBuilder();
  }

  static fromBuilder(builder: CollectionOfferBuilder): CollectionOffer | null {
    const buffer = builder.build();
    return CollectionOffer.from_array(buffer);
  }

  get_state(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_state(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get state(): number {
    return this.get_state();
  }

  set state(value: number) {
    this.set_state(value);
  }

  get_currency(): number {
    const offset = 1;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 1;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_mint(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_buyer(): Pubkey {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_buyer(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get buyer(): Pubkey {
    return this.get_buyer();
  }

  set buyer(value: Pubkey) {
    this.set_buyer(value);
  }

  get_price(): bigint {
    const offset = 66;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 66;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_quantity(): bigint {
    const offset = 74;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_quantity(value: bigint): void {
    const offset = 74;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get quantity(): bigint {
    return this.get_quantity();
  }

  set quantity(value: bigint) {
    this.set_quantity(value);
  }

  get_filled(): bigint {
    const offset = 82;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_filled(value: bigint): void {
    const offset = 82;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get filled(): bigint {
    return this.get_filled();
  }

  set filled(value: bigint) {
    this.set_filled(value);
  }

  get_created_slot(): bigint {
    const offset = 90;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_created_slot(value: bigint): void {
    const offset = 90;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get created_slot(): bigint {
    return this.get_created_slot();
  }

  set created_slot(value: bigint) {
    this.set_created_slot(value);
  }

  get_expiry_slot(): bigint {
    const offset = 98;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_expiry_slot(value: bigint): void {
    const offset = 98;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get expiry_slot(): bigint {
    return this.get_expiry_slot();
  }

  set expiry_slot(value: bigint) {
    this.set_expiry_slot(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CollectionOffer.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CollectionOffer, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CollectionOffer');
    }
    return __tnBigIntToNumber(irResult, 'CollectionOffer::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 106) return { ok: false, code: "tn.buffer_too_small", consumed: 106 };
    return { ok: true, consumed: 106 };
  }

  static from_array(buffer: Uint8Array): CollectionOffer | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CollectionOffer(buffer);
  }

}

export class CollectionOfferBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(106);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_state(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_currency(value: number): this {
    this.view.setUint8(1, value);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  set_buyer(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("buyer expects 32 bytes");
    this.buffer.set(value, 34);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(66, cast, true);
    return this;
  }

  set_quantity(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(74, cast, true);
    return this;
  }

  set_filled(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(82, cast, true);
    return this;
  }

  set_created_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(90, cast, true);
    return this;
  }

  set_expiry_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(98, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CollectionOffer", CollectionOffer.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CollectionOffer", CollectionOffer.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CollectionOffer {
    const view = CollectionOffer.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CollectionOffer");
    return view;
  }
}

__tnRegisterFootprint("CollectionOffer", (params) => CollectionOffer.__tnInvokeFootprint(params));
__tnRegisterValidate("CollectionOffer", (buffer, params) => CollectionOffer.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CollectionOffer", (buffer) => { const result = CollectionOffer.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR CollectionProfile ----- */

const __tn_ir_CollectionProfile = {
  typeName: "CollectionProfile",
  root: { op: "const", value: 146n }
} as const;

export class CollectionProfile {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): CollectionProfile {
    if (!buffer || buffer.length === undefined) throw new Error("CollectionProfile.__tnCreateView requires a Uint8Array");
    return new CollectionProfile(new Uint8Array(buffer));
  }

  static builder(): CollectionProfileBuilder {
    return new CollectionProfileBuilder();
  }

  static fromBuilder(builder: CollectionProfileBuilder): CollectionProfile | null {
    const buffer = builder.build();
    return CollectionProfile.from_array(buffer);
  }

  get_royalty_bps(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_royalty_bps(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get royalty_bps(): number {
    return this.get_royalty_bps();
  }

  set royalty_bps(value: number) {
    this.set_royalty_bps(value);
  }

  get_mint(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_creator(): Pubkey {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_creator(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get creator(): Pubkey {
    return this.get_creator();
  }

  set creator(value: Pubkey) {
    this.set_creator(value);
  }

  get_creator_usd(): Pubkey {
    const offset = 66;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_creator_usd(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 66;
    this.buffer.set(sourceBytes, offset);
  }

  get creator_usd(): Pubkey {
    return this.get_creator_usd();
  }

  set creator_usd(value: Pubkey) {
    this.set_creator_usd(value);
  }

  get_name(): number[] {
    const offset = 98;
    const result: number[] = [];
    for (let i = 0; i < 48; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_name(value: number[]): void {
    const offset = 98;
    if (value.length !== 48) {
      throw new Error('Array length must be 48');
    }
    for (let i = 0; i < 48; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get name(): number[] {
    return this.get_name();
  }

  set name(value: number[]) {
    this.set_name(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_CollectionProfile.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_CollectionProfile, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for CollectionProfile');
    }
    return __tnBigIntToNumber(irResult, 'CollectionProfile::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 146) return { ok: false, code: "tn.buffer_too_small", consumed: 146 };
    return { ok: true, consumed: 146 };
  }

  static from_array(buffer: Uint8Array): CollectionProfile | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new CollectionProfile(buffer);
  }

}

export class CollectionProfileBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(146);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_royalty_bps(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  set_creator(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("creator expects 32 bytes");
    this.buffer.set(value, 34);
    return this;
  }

  set_creator_usd(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("creator_usd expects 32 bytes");
    this.buffer.set(value, 66);
    return this;
  }

  set_name(values: number[]): this {
    if (values.length !== 48) throw new Error("name expects 48 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 98 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("CollectionProfile", CollectionProfile.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("CollectionProfile", CollectionProfile.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): CollectionProfile {
    const view = CollectionProfile.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build CollectionProfile");
    return view;
  }
}

__tnRegisterFootprint("CollectionProfile", (params) => CollectionProfile.__tnInvokeFootprint(params));
__tnRegisterValidate("CollectionProfile", (buffer, params) => CollectionProfile.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("CollectionProfile", (buffer) => { const result = CollectionProfile.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR ConfigureArgs ----- */

const __tn_ir_ConfigureArgs = {
  typeName: "ConfigureArgs",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 4n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "proof.proof_sz" }, right: { op: "const", value: 1n } } } } }
} as const;

export class ConfigureArgs {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: ConfigureArgs.Params;

  private constructor(private buffer: Uint8Array, params?: ConfigureArgs.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = ConfigureArgs.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("ConfigureArgs: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: ConfigureArgs.Params, fieldContext?: Record<string, number | bigint> }): ConfigureArgs {
    if (!buffer || buffer.length === undefined) throw new Error("ConfigureArgs.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = ConfigureArgs.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("ConfigureArgs.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new ConfigureArgs(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): ConfigureArgs.Params {
    return this.__tnParams;
  }

  withFieldContext(context: Record<string, number | bigint>): this {
    this.__tnFieldContext = context;
    return this;
  }

  private __tnResolveFieldRefRaw(path: string): number | bigint {
    const getterName = `get_${path.replace(/[.]/g, '_')}`;
    const getter = (this as any)[getterName];
    if (typeof getter === "function") {
      const value = getter.call(this);
      return value;
    }
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) {
      const contextValue = this.__tnFieldContext[path];
      return contextValue;
    }
    throw new Error("ConfigureArgs: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "ConfigureArgs::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("ConfigureArgs: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): ConfigureArgsBuilder {
    return new ConfigureArgsBuilder();
  }

  static fromBuilder(builder: ConfigureArgsBuilder): ConfigureArgs | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return ConfigureArgs.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "proof", method: "proof", sizeField: "proof_sz", paramKey: "proof_sz", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: ConfigureArgs.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 104) {
      return null;
    }
    const __tnParam_proof_proof_sz = __tnToBigInt(view.getUint32(100, true));
    const __tnExtractedParams = ConfigureArgs.Params.fromValues({
      proof_proof_sz: __tnParam_proof_proof_sz,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_config_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_config_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get config_idx(): number {
    return this.get_config_idx();
  }

  set config_idx(value: number) {
    this.set_config_idx(value);
  }

  get_fee_bps(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_fee_bps(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get fee_bps(): number {
    return this.get_fee_bps();
  }

  set fee_bps(value: number) {
    this.set_fee_bps(value);
  }

  get_treasury(): Pubkey {
    const offset = 4;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_treasury(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 4;
    this.buffer.set(sourceBytes, offset);
  }

  get treasury(): Pubkey {
    return this.get_treasury();
  }

  set treasury(value: Pubkey) {
    this.set_treasury(value);
  }

  get_treasury_usd(): Pubkey {
    const offset = 36;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_treasury_usd(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 36;
    this.buffer.set(sourceBytes, offset);
  }

  get treasury_usd(): Pubkey {
    return this.get_treasury_usd();
  }

  set treasury_usd(value: Pubkey) {
    this.set_treasury_usd(value);
  }

  get_usd_mint(): Pubkey {
    const offset = 68;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_usd_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 68;
    this.buffer.set(sourceBytes, offset);
  }

  get usd_mint(): Pubkey {
    return this.get_usd_mint();
  }

  set usd_mint(value: Pubkey) {
    this.set_usd_mint(value);
  }

  get_proof_sz(): number {
    const offset = 100;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_proof_sz(value: number): void {
    const offset = 100;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get proof_sz(): number {
    return this.get_proof_sz();
  }

  set proof_sz(value: number) {
    this.set_proof_sz(value);
  }

  get_proof_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("proof_sz"));
  }

  get_proof_at(index: number): number {
    const offset = 104;
    return this.view.getUint8(offset + index * 1);
  }

  get_proof(): number[] {
    const len = this.get_proof_length();
    const result: number[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_proof_at(i));
    }
    return result;
  }

  set_proof_at(index: number, value: number): void {
    const offset = 104;
    this.view.setUint8((offset + index * 1), value);
  }

  set_proof(value: number[]): void {
    const len = Math.min(this.get_proof_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_proof_at(i, value[i]);
    }
  }

  get proof(): number[] {
    return this.get_proof();
  }

  set proof(value: number[]) {
    this.set_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_ConfigureArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_ConfigureArgs, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_proof_sz: number | bigint): bigint {
    const params = ConfigureArgs.Params.fromValues({
      proof_proof_sz: proof_proof_sz,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: ConfigureArgs.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof.proof_sz"] = params.proof_proof_sz;
    return record;
  }

  static footprintIrFromParams(params: ConfigureArgs.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: ConfigureArgs.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for ConfigureArgs');
    return __tnBigIntToNumber(irResult, 'ConfigureArgs::footprintFromParams');
  }

  static footprintFromValues(input: { proof_proof_sz: number | bigint }): number {
    const params = ConfigureArgs.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: ConfigureArgs.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: ConfigureArgs.Params }): { ok: boolean; code?: string; consumed?: number; params?: ConfigureArgs.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'ConfigureArgs::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'ConfigureArgs::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: ConfigureArgs.Params }): ConfigureArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new ConfigureArgs(buffer, cached);
    return state;
  }


}

export namespace ConfigureArgs {
  export type Params = {
    /** ABI path: proof.proof_sz */
    readonly proof_proof_sz: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_proof_sz: "proof.proof_sz",
  } as const);

  export const Params = {
    fromValues(input: { proof_proof_sz: number | bigint }): Params {
      return {
        proof_proof_sz: __tnToBigInt(input.proof_proof_sz),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { proof_proof_sz: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class ConfigureArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: ConfigureArgs.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: ConfigureArgs.Params | null = null;
  private __tnFam_proof: Uint8Array | null = null;
  private __tnFam_proofCount: number | null = null;
  private __tnFamWriter_proof?: __TnFamWriterResult<ConfigureArgsBuilder>;

  constructor() {
    this.buffer = new Uint8Array(104);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_config_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_fee_bps(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_treasury(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("treasury expects 32 bytes");
    this.buffer.set(value, 4);
    this.__tnInvalidate();
    return this;
  }

  set_treasury_usd(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("treasury_usd expects 32 bytes");
    this.buffer.set(value, 36);
    this.__tnInvalidate();
    return this;
  }

  set_usd_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("usd_mint expects 32 bytes");
    this.buffer.set(value, 68);
    this.__tnInvalidate();
    return this;
  }

  set_proof_sz(value: number): this {
    this.view.setUint32(100, value, true);
    this.__tnInvalidate();
    return this;
  }

  proof(): __TnFamWriterResult<ConfigureArgsBuilder> {
    if (!this.__tnFamWriter_proof) {
      this.__tnFamWriter_proof = __tnCreateFamWriter(this, "proof", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        if (elementCount > 4294967295) throw new Error("ConfigureArgsBuilder: proof has more than 4294967295 elements");
        this.__tnFam_proof = bytes;
        this.__tnFam_proofCount = elementCount;
        this.set_proof_sz(elementCount);
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_proof!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_proofCount !== null) this.set_proof_sz(this.__tnFam_proofCount);
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = ConfigureArgs.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = ConfigureArgs.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("ConfigureArgsBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): ConfigureArgs {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = ConfigureArgs.from_array(buffer, { params });
    if (!view) throw new Error("ConfigureArgsBuilder: failed to finalize view");
    return view;
  }

  finishView(): ConfigureArgs {
    return this.finish();
  }

  dynamicParams(): ConfigureArgs.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): ConfigureArgs.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = ConfigureArgs.Params.fromValues({
      proof_proof_sz: (() => { if (this.__tnFam_proofCount === null) throw new Error("ConfigureArgsBuilder: field 'proof' must be written before computing params"); return __tnToBigInt(this.__tnFam_proofCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_proof_bytes = this.__tnFam_proof;
    if (!__tnLocal_proof_bytes) throw new Error("ConfigureArgsBuilder: field 'proof' must be written before build");
    target.set(__tnLocal_proof_bytes, cursor);
    cursor += __tnLocal_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: ConfigureArgs.Params): void {
    const result = ConfigureArgs.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ ConfigureArgs }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("ConfigureArgs", (params) => ConfigureArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("ConfigureArgs", (buffer, params) => ConfigureArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("ConfigureArgs", (buffer) => { const result = ConfigureArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Drop ----- */

const __tn_ir_Drop = {
  typeName: "Drop",
  root: { op: "const", value: 428n }
} as const;

export class Drop {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Drop {
    if (!buffer || buffer.length === undefined) throw new Error("Drop.__tnCreateView requires a Uint8Array");
    return new Drop(new Uint8Array(buffer));
  }

  static builder(): DropBuilder {
    return new DropBuilder();
  }

  static fromBuilder(builder: DropBuilder): Drop | null {
    const buffer = builder.build();
    return Drop.from_array(buffer);
  }

  get_state(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_state(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get state(): number {
    return this.get_state();
  }

  set state(value: number) {
    this.set_state(value);
  }

  get_currency(): number {
    const offset = 1;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 1;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_wallet_limit(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_wallet_limit(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get wallet_limit(): number {
    return this.get_wallet_limit();
  }

  set wallet_limit(value: number) {
    this.set_wallet_limit(value);
  }

  get_mint(): Pubkey {
    const offset = 4;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 4;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_creator(): Pubkey {
    const offset = 36;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_creator(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 36;
    this.buffer.set(sourceBytes, offset);
  }

  get creator(): Pubkey {
    return this.get_creator();
  }

  set creator(value: Pubkey) {
    this.set_creator(value);
  }

  get_payout(): Pubkey {
    const offset = 68;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_payout(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 68;
    this.buffer.set(sourceBytes, offset);
  }

  get payout(): Pubkey {
    return this.get_payout();
  }

  set payout(value: Pubkey) {
    this.set_payout(value);
  }

  get_price(): bigint {
    const offset = 100;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 100;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_allow_price(): bigint {
    const offset = 108;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_allow_price(value: bigint): void {
    const offset = 108;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get allow_price(): bigint {
    return this.get_allow_price();
  }

  set allow_price(value: bigint) {
    this.set_allow_price(value);
  }

  get_start_slot(): bigint {
    const offset = 116;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_start_slot(value: bigint): void {
    const offset = 116;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get start_slot(): bigint {
    return this.get_start_slot();
  }

  set start_slot(value: bigint) {
    this.set_start_slot(value);
  }

  get_public_slot(): bigint {
    const offset = 124;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_public_slot(value: bigint): void {
    const offset = 124;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get public_slot(): bigint {
    return this.get_public_slot();
  }

  set public_slot(value: bigint) {
    this.set_public_slot(value);
  }

  get_end_slot(): bigint {
    const offset = 132;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_end_slot(value: bigint): void {
    const offset = 132;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get end_slot(): bigint {
    return this.get_end_slot();
  }

  set end_slot(value: bigint) {
    this.set_end_slot(value);
  }

  get_supply(): bigint {
    const offset = 140;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_supply(value: bigint): void {
    const offset = 140;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get supply(): bigint {
    return this.get_supply();
  }

  set supply(value: bigint) {
    this.set_supply(value);
  }

  get_minted(): bigint {
    const offset = 148;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_minted(value: bigint): void {
    const offset = 148;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get minted(): bigint {
    return this.get_minted();
  }

  set minted(value: bigint) {
    this.set_minted(value);
  }

  get_opened_slot(): bigint {
    const offset = 156;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_opened_slot(value: bigint): void {
    const offset = 156;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get opened_slot(): bigint {
    return this.get_opened_slot();
  }

  set opened_slot(value: bigint) {
    this.set_opened_slot(value);
  }

  get_first_id(): bigint {
    const offset = 164;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_first_id(value: bigint): void {
    const offset = 164;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get first_id(): bigint {
    return this.get_first_id();
  }

  set first_id(value: bigint) {
    this.set_first_id(value);
  }

  get_uri(): number[] {
    const offset = 172;
    const result: number[] = [];
    for (let i = 0; i < 256; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_uri(value: number[]): void {
    const offset = 172;
    if (value.length !== 256) {
      throw new Error('Array length must be 256');
    }
    for (let i = 0; i < 256; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get uri(): number[] {
    return this.get_uri();
  }

  set uri(value: number[]) {
    this.set_uri(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Drop.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Drop, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Drop');
    }
    return __tnBigIntToNumber(irResult, 'Drop::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 428) return { ok: false, code: "tn.buffer_too_small", consumed: 428 };
    return { ok: true, consumed: 428 };
  }

  static from_array(buffer: Uint8Array): Drop | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Drop(buffer);
  }

}

export class DropBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(428);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_state(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_currency(value: number): this {
    this.view.setUint8(1, value);
    return this;
  }

  set_wallet_limit(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 4);
    return this;
  }

  set_creator(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("creator expects 32 bytes");
    this.buffer.set(value, 36);
    return this;
  }

  set_payout(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("payout expects 32 bytes");
    this.buffer.set(value, 68);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(100, cast, true);
    return this;
  }

  set_allow_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(108, cast, true);
    return this;
  }

  set_start_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(116, cast, true);
    return this;
  }

  set_public_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(124, cast, true);
    return this;
  }

  set_end_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(132, cast, true);
    return this;
  }

  set_supply(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(140, cast, true);
    return this;
  }

  set_minted(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(148, cast, true);
    return this;
  }

  set_opened_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(156, cast, true);
    return this;
  }

  set_first_id(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(164, cast, true);
    return this;
  }

  set_uri(values: number[]): this {
    if (values.length !== 256) throw new Error("uri expects 256 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 172 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Drop", Drop.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Drop", Drop.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Drop {
    const view = Drop.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Drop");
    return view;
  }
}

__tnRegisterFootprint("Drop", (params) => Drop.__tnInvokeFootprint(params));
__tnRegisterValidate("Drop", (buffer, params) => Drop.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Drop", (buffer) => { const result = Drop.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Listing ----- */

const __tn_ir_Listing = {
  typeName: "Listing",
  root: { op: "const", value: 195n }
} as const;

export class Listing {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Listing {
    if (!buffer || buffer.length === undefined) throw new Error("Listing.__tnCreateView requires a Uint8Array");
    return new Listing(new Uint8Array(buffer));
  }

  static builder(): ListingBuilder {
    return new ListingBuilder();
  }

  static fromBuilder(builder: ListingBuilder): Listing | null {
    const buffer = builder.build();
    return Listing.from_array(buffer);
  }

  get_state(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_state(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get state(): number {
    return this.get_state();
  }

  set state(value: number) {
    this.set_state(value);
  }

  get_currency(): number {
    const offset = 1;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 1;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_nft(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_nft(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get nft(): Pubkey {
    return this.get_nft();
  }

  set nft(value: Pubkey) {
    this.set_nft(value);
  }

  get_mint(): Pubkey {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_seller(): Pubkey {
    const offset = 66;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_seller(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 66;
    this.buffer.set(sourceBytes, offset);
  }

  get seller(): Pubkey {
    return this.get_seller();
  }

  set seller(value: Pubkey) {
    this.set_seller(value);
  }

  get_payout(): Pubkey {
    const offset = 98;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_payout(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 98;
    this.buffer.set(sourceBytes, offset);
  }

  get payout(): Pubkey {
    return this.get_payout();
  }

  set payout(value: Pubkey) {
    this.set_payout(value);
  }

  get_price(): bigint {
    const offset = 130;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 130;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_listed_slot(): bigint {
    const offset = 138;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_listed_slot(value: bigint): void {
    const offset = 138;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get listed_slot(): bigint {
    return this.get_listed_slot();
  }

  set listed_slot(value: bigint) {
    this.set_listed_slot(value);
  }

  get_last_buyer(): Pubkey {
    const offset = 146;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_last_buyer(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 146;
    this.buffer.set(sourceBytes, offset);
  }

  get last_buyer(): Pubkey {
    return this.get_last_buyer();
  }

  set last_buyer(value: Pubkey) {
    this.set_last_buyer(value);
  }

  get_last_price(): bigint {
    const offset = 178;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_last_price(value: bigint): void {
    const offset = 178;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get last_price(): bigint {
    return this.get_last_price();
  }

  set last_price(value: bigint) {
    this.set_last_price(value);
  }

  get_last_currency(): number {
    const offset = 186;
    return this.view.getUint8(offset);
  }

  set_last_currency(value: number): void {
    const offset = 186;
    this.view.setUint8(offset, value);
  }

  get last_currency(): number {
    return this.get_last_currency();
  }

  set last_currency(value: number) {
    this.set_last_currency(value);
  }

  get_sale_count(): bigint {
    const offset = 187;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_sale_count(value: bigint): void {
    const offset = 187;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get sale_count(): bigint {
    return this.get_sale_count();
  }

  set sale_count(value: bigint) {
    this.set_sale_count(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Listing.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Listing, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Listing');
    }
    return __tnBigIntToNumber(irResult, 'Listing::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 195) return { ok: false, code: "tn.buffer_too_small", consumed: 195 };
    return { ok: true, consumed: 195 };
  }

  static from_array(buffer: Uint8Array): Listing | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Listing(buffer);
  }

}

export class ListingBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(195);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_state(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_currency(value: number): this {
    this.view.setUint8(1, value);
    return this;
  }

  set_nft(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("nft expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 34);
    return this;
  }

  set_seller(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("seller expects 32 bytes");
    this.buffer.set(value, 66);
    return this;
  }

  set_payout(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("payout expects 32 bytes");
    this.buffer.set(value, 98);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(130, cast, true);
    return this;
  }

  set_listed_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(138, cast, true);
    return this;
  }

  set_last_buyer(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("last_buyer expects 32 bytes");
    this.buffer.set(value, 146);
    return this;
  }

  set_last_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(178, cast, true);
    return this;
  }

  set_last_currency(value: number): this {
    this.view.setUint8(186, value);
    return this;
  }

  set_sale_count(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(187, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Listing", Listing.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Listing", Listing.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Listing {
    const view = Listing.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Listing");
    return view;
  }
}

__tnRegisterFootprint("Listing", (params) => Listing.__tnInvokeFootprint(params));
__tnRegisterValidate("Listing", (buffer, params) => Listing.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Listing", (buffer) => { const result = Listing.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR ListingV2 ----- */

const __tn_ir_ListingV2 = {
  typeName: "ListingV2",
  root: { op: "const", value: 203n }
} as const;

export class ListingV2 {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): ListingV2 {
    if (!buffer || buffer.length === undefined) throw new Error("ListingV2.__tnCreateView requires a Uint8Array");
    return new ListingV2(new Uint8Array(buffer));
  }

  static builder(): ListingV2Builder {
    return new ListingV2Builder();
  }

  static fromBuilder(builder: ListingV2Builder): ListingV2 | null {
    const buffer = builder.build();
    return ListingV2.from_array(buffer);
  }

  get_state(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_state(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get state(): number {
    return this.get_state();
  }

  set state(value: number) {
    this.set_state(value);
  }

  get_currency(): number {
    const offset = 1;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 1;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_nft(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_nft(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get nft(): Pubkey {
    return this.get_nft();
  }

  set nft(value: Pubkey) {
    this.set_nft(value);
  }

  get_mint(): Pubkey {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_seller(): Pubkey {
    const offset = 66;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_seller(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 66;
    this.buffer.set(sourceBytes, offset);
  }

  get seller(): Pubkey {
    return this.get_seller();
  }

  set seller(value: Pubkey) {
    this.set_seller(value);
  }

  get_payout(): Pubkey {
    const offset = 98;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_payout(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 98;
    this.buffer.set(sourceBytes, offset);
  }

  get payout(): Pubkey {
    return this.get_payout();
  }

  set payout(value: Pubkey) {
    this.set_payout(value);
  }

  get_price(): bigint {
    const offset = 130;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 130;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_listed_slot(): bigint {
    const offset = 138;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_listed_slot(value: bigint): void {
    const offset = 138;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get listed_slot(): bigint {
    return this.get_listed_slot();
  }

  set listed_slot(value: bigint) {
    this.set_listed_slot(value);
  }

  get_last_buyer(): Pubkey {
    const offset = 146;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_last_buyer(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 146;
    this.buffer.set(sourceBytes, offset);
  }

  get last_buyer(): Pubkey {
    return this.get_last_buyer();
  }

  set last_buyer(value: Pubkey) {
    this.set_last_buyer(value);
  }

  get_last_price(): bigint {
    const offset = 178;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_last_price(value: bigint): void {
    const offset = 178;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get last_price(): bigint {
    return this.get_last_price();
  }

  set last_price(value: bigint) {
    this.set_last_price(value);
  }

  get_last_currency(): number {
    const offset = 186;
    return this.view.getUint8(offset);
  }

  set_last_currency(value: number): void {
    const offset = 186;
    this.view.setUint8(offset, value);
  }

  get last_currency(): number {
    return this.get_last_currency();
  }

  set last_currency(value: number) {
    this.set_last_currency(value);
  }

  get_sale_count(): bigint {
    const offset = 187;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_sale_count(value: bigint): void {
    const offset = 187;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get sale_count(): bigint {
    return this.get_sale_count();
  }

  set sale_count(value: bigint) {
    this.set_sale_count(value);
  }

  get_expiry_slot(): bigint {
    const offset = 195;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_expiry_slot(value: bigint): void {
    const offset = 195;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get expiry_slot(): bigint {
    return this.get_expiry_slot();
  }

  set expiry_slot(value: bigint) {
    this.set_expiry_slot(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_ListingV2.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_ListingV2, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for ListingV2');
    }
    return __tnBigIntToNumber(irResult, 'ListingV2::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 203) return { ok: false, code: "tn.buffer_too_small", consumed: 203 };
    return { ok: true, consumed: 203 };
  }

  static from_array(buffer: Uint8Array): ListingV2 | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new ListingV2(buffer);
  }

}

export class ListingV2Builder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(203);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_state(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_currency(value: number): this {
    this.view.setUint8(1, value);
    return this;
  }

  set_nft(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("nft expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 34);
    return this;
  }

  set_seller(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("seller expects 32 bytes");
    this.buffer.set(value, 66);
    return this;
  }

  set_payout(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("payout expects 32 bytes");
    this.buffer.set(value, 98);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(130, cast, true);
    return this;
  }

  set_listed_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(138, cast, true);
    return this;
  }

  set_last_buyer(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("last_buyer expects 32 bytes");
    this.buffer.set(value, 146);
    return this;
  }

  set_last_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(178, cast, true);
    return this;
  }

  set_last_currency(value: number): this {
    this.view.setUint8(186, value);
    return this;
  }

  set_sale_count(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(187, cast, true);
    return this;
  }

  set_expiry_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(195, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("ListingV2", ListingV2.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("ListingV2", ListingV2.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): ListingV2 {
    const view = ListingV2.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build ListingV2");
    return view;
  }
}

__tnRegisterFootprint("ListingV2", (params) => ListingV2.__tnInvokeFootprint(params));
__tnRegisterValidate("ListingV2", (buffer, params) => ListingV2.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("ListingV2", (buffer) => { const result = ListingV2.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MarketConfig ----- */

const __tn_ir_MarketConfig = {
  typeName: "MarketConfig",
  root: { op: "const", value: 130n }
} as const;

export class MarketConfig {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketConfig {
    if (!buffer || buffer.length === undefined) throw new Error("MarketConfig.__tnCreateView requires a Uint8Array");
    return new MarketConfig(new Uint8Array(buffer));
  }

  static builder(): MarketConfigBuilder {
    return new MarketConfigBuilder();
  }

  static fromBuilder(builder: MarketConfigBuilder): MarketConfig | null {
    const buffer = builder.build();
    return MarketConfig.from_array(buffer);
  }

  get_fee_bps(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_fee_bps(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get fee_bps(): number {
    return this.get_fee_bps();
  }

  set fee_bps(value: number) {
    this.set_fee_bps(value);
  }

  get_admin(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_admin(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get admin(): Pubkey {
    return this.get_admin();
  }

  set admin(value: Pubkey) {
    this.set_admin(value);
  }

  get_treasury(): Pubkey {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_treasury(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get treasury(): Pubkey {
    return this.get_treasury();
  }

  set treasury(value: Pubkey) {
    this.set_treasury(value);
  }

  get_treasury_usd(): Pubkey {
    const offset = 66;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_treasury_usd(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 66;
    this.buffer.set(sourceBytes, offset);
  }

  get treasury_usd(): Pubkey {
    return this.get_treasury_usd();
  }

  set treasury_usd(value: Pubkey) {
    this.set_treasury_usd(value);
  }

  get_usd_mint(): Pubkey {
    const offset = 98;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_usd_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 98;
    this.buffer.set(sourceBytes, offset);
  }

  get usd_mint(): Pubkey {
    return this.get_usd_mint();
  }

  set usd_mint(value: Pubkey) {
    this.set_usd_mint(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MarketConfig.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MarketConfig, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MarketConfig');
    }
    return __tnBigIntToNumber(irResult, 'MarketConfig::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 130) return { ok: false, code: "tn.buffer_too_small", consumed: 130 };
    return { ok: true, consumed: 130 };
  }

  static from_array(buffer: Uint8Array): MarketConfig | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new MarketConfig(buffer);
  }

}

export class MarketConfigBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(130);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_fee_bps(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_admin(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("admin expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  set_treasury(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("treasury expects 32 bytes");
    this.buffer.set(value, 34);
    return this;
  }

  set_treasury_usd(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("treasury_usd expects 32 bytes");
    this.buffer.set(value, 66);
    return this;
  }

  set_usd_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("usd_mint expects 32 bytes");
    this.buffer.set(value, 98);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("MarketConfig", MarketConfig.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("MarketConfig", MarketConfig.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): MarketConfig {
    const view = MarketConfig.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build MarketConfig");
    return view;
  }
}

__tnRegisterFootprint("MarketConfig", (params) => MarketConfig.__tnInvokeFootprint(params));
__tnRegisterValidate("MarketConfig", (buffer, params) => MarketConfig.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MarketConfig", (buffer) => { const result = MarketConfig.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MarketEventData ----- */

const __tn_ir_MarketEventData = {
  typeName: "MarketEventData",
  root: { op: "const", value: 73n }
} as const;

export class MarketEventData {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketEventData {
    if (!buffer || buffer.length === undefined) throw new Error("MarketEventData.__tnCreateView requires a Uint8Array");
    return new MarketEventData(new Uint8Array(buffer));
  }

  static builder(): MarketEventDataBuilder {
    return new MarketEventDataBuilder();
  }

  static fromBuilder(builder: MarketEventDataBuilder): MarketEventData | null {
    const buffer = builder.build();
    return MarketEventData.from_array(buffer);
  }

  get_currency(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_nft(): Pubkey {
    const offset = 1;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_nft(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 1;
    this.buffer.set(sourceBytes, offset);
  }

  get nft(): Pubkey {
    return this.get_nft();
  }

  set nft(value: Pubkey) {
    this.set_nft(value);
  }

  get_actor(): Pubkey {
    const offset = 33;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_actor(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 33;
    this.buffer.set(sourceBytes, offset);
  }

  get actor(): Pubkey {
    return this.get_actor();
  }

  set actor(value: Pubkey) {
    this.set_actor(value);
  }

  get_price(): bigint {
    const offset = 65;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 65;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MarketEventData.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MarketEventData, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MarketEventData');
    }
    return __tnBigIntToNumber(irResult, 'MarketEventData::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 73) return { ok: false, code: "tn.buffer_too_small", consumed: 73 };
    return { ok: true, consumed: 73 };
  }

  static from_array(buffer: Uint8Array): MarketEventData | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new MarketEventData(buffer);
  }

}

export class MarketEventDataBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(73);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_currency(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_nft(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("nft expects 32 bytes");
    this.buffer.set(value, 1);
    return this;
  }

  set_actor(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("actor expects 32 bytes");
    this.buffer.set(value, 33);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(65, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("MarketEventData", MarketEventData.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("MarketEventData", MarketEventData.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): MarketEventData {
    const view = MarketEventData.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build MarketEventData");
    return view;
  }
}

__tnRegisterFootprint("MarketEventData", (params) => MarketEventData.__tnInvokeFootprint(params));
__tnRegisterValidate("MarketEventData", (buffer, params) => MarketEventData.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MarketEventData", (buffer) => { const result = MarketEventData.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MarketInstruction ----- */

const __tn_ir_MarketInstruction = {
  typeName: "MarketInstruction",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "field", param: "payload.payload_size" } } } }
} as const;

export class MarketInstruction_payload_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): MarketInstruction_payload_Inner {
    return new MarketInstruction_payload_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketInstruction_payload_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    const tag = opts?.fieldContext?.["tag"];
    if (tag !== undefined) {
      if (__tnTagEquals(tag, 0)) descriptor = { name: "configure", tag: 0, payloadSize: null };
      if (__tnTagEquals(tag, 1)) descriptor = { name: "list", tag: 1, payloadSize: null };
      if (__tnTagEquals(tag, 2)) descriptor = { name: "cancel", tag: 2, payloadSize: 10 };
      if (__tnTagEquals(tag, 3)) descriptor = { name: "buy", tag: 3, payloadSize: 33 };
      if (__tnTagEquals(tag, 4)) descriptor = { name: "reprice", tag: 4, payloadSize: 23 };
      if (__tnTagEquals(tag, 5)) descriptor = { name: "set_collection", tag: 5, payloadSize: null };
      if (__tnTagEquals(tag, 6)) descriptor = { name: "init_vault", tag: 6, payloadSize: null };
      if (__tnTagEquals(tag, 7)) descriptor = { name: "make_offer", tag: 7, payloadSize: null };
      if (__tnTagEquals(tag, 8)) descriptor = { name: "cancel_offer", tag: 8, payloadSize: 12 };
      if (__tnTagEquals(tag, 9)) descriptor = { name: "accept_offer", tag: 9, payloadSize: 38 };
      if (__tnTagEquals(tag, 10)) descriptor = { name: "create_auction", tag: 10, payloadSize: null };
      if (__tnTagEquals(tag, 11)) descriptor = { name: "bid", tag: 11, payloadSize: null };
      if (__tnTagEquals(tag, 12)) descriptor = { name: "settle_auction", tag: 12, payloadSize: null };
      if (__tnTagEquals(tag, 13)) descriptor = { name: "cancel_auction", tag: 13, payloadSize: 10 };
      if (__tnTagEquals(tag, 14)) descriptor = { name: "withdraw_claim", tag: 14, payloadSize: 6 };
      if (__tnTagEquals(tag, 15)) descriptor = { name: "set_info", tag: 15, payloadSize: null };
      if (__tnTagEquals(tag, 16)) descriptor = { name: "set_verified", tag: 16, payloadSize: null };
      if (__tnTagEquals(tag, 17)) descriptor = { name: "set_profile", tag: 17, payloadSize: null };
      if (__tnTagEquals(tag, 18)) descriptor = { name: "make_collection_offer", tag: 18, payloadSize: null };
      if (__tnTagEquals(tag, 19)) descriptor = { name: "cancel_collection_offer", tag: 19, payloadSize: 12 };
      if (__tnTagEquals(tag, 20)) descriptor = { name: "accept_collection_offer", tag: 20, payloadSize: 38 };
      if (__tnTagEquals(tag, 21)) descriptor = { name: "set_drop", tag: 21, payloadSize: null };
      if (__tnTagEquals(tag, 22)) descriptor = { name: "close_drop", tag: 22, payloadSize: 6 };
      if (__tnTagEquals(tag, 23)) descriptor = { name: "mint_drop", tag: 23, payloadSize: null };
      if (__tnTagEquals(tag, 24)) descriptor = { name: "set_allowlist", tag: 24, payloadSize: null };
    }
    return new MarketInstruction_payload_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asConfigure(): ConfigureArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 0)) return null;
    return ConfigureArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asList(): ListArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 1)) return null;
    return ListArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCancel(): CancelArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 2)) return null;
    return CancelArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBuy(): BuyArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 3)) return null;
    return BuyArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asReprice(): RepriceArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 4)) return null;
    return RepriceArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSetCollection(): SetCollectionArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 5)) return null;
    return SetCollectionArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asInitVault(): InitVaultArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 6)) return null;
    return InitVaultArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMakeOffer(): MakeOfferArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 7)) return null;
    return MakeOfferArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCancelOffer(): CancelOfferArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 8)) return null;
    return CancelOfferArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAcceptOffer(): AcceptOfferArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 9)) return null;
    return AcceptOfferArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCreateAuction(): CreateAuctionArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 10)) return null;
    return CreateAuctionArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBid(): BidArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 11)) return null;
    return BidArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSettleAuction(): SettleAuctionArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 12)) return null;
    return SettleAuctionArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCancelAuction(): CancelAuctionArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 13)) return null;
    return CancelAuctionArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asWithdrawClaim(): WithdrawClaimArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 14)) return null;
    return WithdrawClaimArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSetInfo(): SetInfoArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 15)) return null;
    return SetInfoArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSetVerified(): SetVerifiedArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 16)) return null;
    return SetVerifiedArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSetProfile(): SetProfileArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 17)) return null;
    return SetProfileArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMakeCollectionOffer(): MakeCollectionOfferArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 18)) return null;
    return MakeCollectionOfferArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCancelCollectionOffer(): CancelCollectionOfferArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 19)) return null;
    return CancelCollectionOfferArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAcceptCollectionOffer(): AcceptCollectionOfferArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 20)) return null;
    return AcceptCollectionOfferArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSetDrop(): SetDropArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 21)) return null;
    return SetDropArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCloseDrop(): CloseDropArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 22)) return null;
    return CloseDropArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMintDrop(): MintDropArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 23)) return null;
    return MintDropArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSetAllowlist(): SetAllowlistArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 24)) return null;
    return SetAllowlistArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class MarketInstruction {
  private view: DataView;
  private static readonly __tnFieldOffset_payload = 1;
  private __tnParams: MarketInstruction.Params;

  private constructor(private buffer: Uint8Array, params?: MarketInstruction.Params) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = MarketInstruction.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("MarketInstruction: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: MarketInstruction.Params, fieldContext?: Record<string, number | bigint> }): MarketInstruction {
    if (!buffer || buffer.length === undefined) throw new Error("MarketInstruction.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = MarketInstruction.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("MarketInstruction.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new MarketInstruction(new Uint8Array(buffer), params);
    return instance;
  }

  dynamicParams(): MarketInstruction.Params {
    return this.__tnParams;
  }

  static builder(): MarketInstructionBuilder {
    return new MarketInstructionBuilder();
  }

  static fromBuilder(builder: MarketInstructionBuilder): MarketInstruction | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return MarketInstruction.from_array(buffer, { params });
  }

  static readonly payloadVariantDescriptors = Object.freeze([
    {
      name: "configure",
      tag: 0,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::configure",
      createPayloadBuilder: () => __tnMaybeCallBuilder(ConfigureArgs),
    },
    {
      name: "list",
      tag: 1,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::list",
      createPayloadBuilder: () => __tnMaybeCallBuilder(ListArgs),
    },
    {
      name: "cancel",
      tag: 2,
      payloadSize: 10,
      payloadType: "MarketInstruction::payload::cancel",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CancelArgs),
    },
    {
      name: "buy",
      tag: 3,
      payloadSize: 33,
      payloadType: "MarketInstruction::payload::buy",
      createPayloadBuilder: () => __tnMaybeCallBuilder(BuyArgs),
    },
    {
      name: "reprice",
      tag: 4,
      payloadSize: 23,
      payloadType: "MarketInstruction::payload::reprice",
      createPayloadBuilder: () => __tnMaybeCallBuilder(RepriceArgs),
    },
    {
      name: "set_collection",
      tag: 5,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::set_collection",
      createPayloadBuilder: () => __tnMaybeCallBuilder(SetCollectionArgs),
    },
    {
      name: "init_vault",
      tag: 6,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::init_vault",
      createPayloadBuilder: () => __tnMaybeCallBuilder(InitVaultArgs),
    },
    {
      name: "make_offer",
      tag: 7,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::make_offer",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MakeOfferArgs),
    },
    {
      name: "cancel_offer",
      tag: 8,
      payloadSize: 12,
      payloadType: "MarketInstruction::payload::cancel_offer",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CancelOfferArgs),
    },
    {
      name: "accept_offer",
      tag: 9,
      payloadSize: 38,
      payloadType: "MarketInstruction::payload::accept_offer",
      createPayloadBuilder: () => __tnMaybeCallBuilder(AcceptOfferArgs),
    },
    {
      name: "create_auction",
      tag: 10,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::create_auction",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CreateAuctionArgs),
    },
    {
      name: "bid",
      tag: 11,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::bid",
      createPayloadBuilder: () => __tnMaybeCallBuilder(BidArgs),
    },
    {
      name: "settle_auction",
      tag: 12,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::settle_auction",
      createPayloadBuilder: () => __tnMaybeCallBuilder(SettleAuctionArgs),
    },
    {
      name: "cancel_auction",
      tag: 13,
      payloadSize: 10,
      payloadType: "MarketInstruction::payload::cancel_auction",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CancelAuctionArgs),
    },
    {
      name: "withdraw_claim",
      tag: 14,
      payloadSize: 6,
      payloadType: "MarketInstruction::payload::withdraw_claim",
      createPayloadBuilder: () => __tnMaybeCallBuilder(WithdrawClaimArgs),
    },
    {
      name: "set_info",
      tag: 15,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::set_info",
      createPayloadBuilder: () => __tnMaybeCallBuilder(SetInfoArgs),
    },
    {
      name: "set_verified",
      tag: 16,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::set_verified",
      createPayloadBuilder: () => __tnMaybeCallBuilder(SetVerifiedArgs),
    },
    {
      name: "set_profile",
      tag: 17,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::set_profile",
      createPayloadBuilder: () => __tnMaybeCallBuilder(SetProfileArgs),
    },
    {
      name: "make_collection_offer",
      tag: 18,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::make_collection_offer",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MakeCollectionOfferArgs),
    },
    {
      name: "cancel_collection_offer",
      tag: 19,
      payloadSize: 12,
      payloadType: "MarketInstruction::payload::cancel_collection_offer",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CancelCollectionOfferArgs),
    },
    {
      name: "accept_collection_offer",
      tag: 20,
      payloadSize: 38,
      payloadType: "MarketInstruction::payload::accept_collection_offer",
      createPayloadBuilder: () => __tnMaybeCallBuilder(AcceptCollectionOfferArgs),
    },
    {
      name: "set_drop",
      tag: 21,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::set_drop",
      createPayloadBuilder: () => __tnMaybeCallBuilder(SetDropArgs),
    },
    {
      name: "close_drop",
      tag: 22,
      payloadSize: 6,
      payloadType: "MarketInstruction::payload::close_drop",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CloseDropArgs),
    },
    {
      name: "mint_drop",
      tag: 23,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::mint_drop",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MintDropArgs),
    },
    {
      name: "set_allowlist",
      tag: 24,
      payloadSize: null,
      payloadType: "MarketInstruction::payload::set_allowlist",
      createPayloadBuilder: () => __tnMaybeCallBuilder(SetAllowlistArgs),
    },
  ] as const);

  static __tnComputeSequentialLayout(view: DataView, buffer: Uint8Array): { params: Record<string, bigint> | null; offsets: Record<string, number> | null; derived: Record<string, bigint> | null } | null {
    const __tnLength = buffer.length;
    let __tnParamSeq_payload_payload_size: bigint | null = null;
    let __tnFieldValue_tag: number | null = null;
    let __tnCursorMutable = 0;
    if (__tnCursorMutable + 1 > __tnLength) return null;
    const __tnRead_tag = view.getUint8(__tnCursorMutable);
    __tnFieldValue_tag = __tnRead_tag;
    __tnCursorMutable += 1;
    const __tnEnumTagValue_payload = __tnFieldValue_tag;
    if (__tnEnumTagValue_payload === null) return null;
    let __tnEnumSize_payload = 0;
    switch (__tnToBigInt(__tnEnumTagValue_payload)) {
      case 0n: break;
      case 1n: break;
      case 2n: break;
      case 3n: break;
      case 4n: break;
      case 5n: break;
      case 6n: break;
      case 7n: break;
      case 8n: break;
      case 9n: break;
      case 10n: break;
      case 11n: break;
      case 12n: break;
      case 13n: break;
      case 14n: break;
      case 15n: break;
      case 16n: break;
      case 17n: break;
      case 18n: break;
      case 19n: break;
      case 20n: break;
      case 21n: break;
      case 22n: break;
      case 23n: break;
      case 24n: break;
      default: return null;
    }
    if (__tnCursorMutable > __tnLength) return null;
    __tnEnumSize_payload = __tnLength - __tnCursorMutable;
    __tnCursorMutable = __tnLength;
    __tnParamSeq_payload_payload_size = __tnToBigInt(__tnEnumSize_payload);
    const params: Record<string, bigint> = Object.create(null);
    if (__tnParamSeq_payload_payload_size === null) return null;
    params["payload_payload_size"] = __tnParamSeq_payload_payload_size as bigint;
    return { params, offsets: null, derived: null };
  }

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: MarketInstruction.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 1) {
      return null;
    }
    const __tnParam_payload_tag = __tnToBigInt(view.getUint8(0));
    const __tnLayout = MarketInstruction.__tnComputeSequentialLayout(view, buffer);
    if (!__tnLayout || !__tnLayout.params) return null;
    const __tnSeqParams = __tnLayout.params;
    const __tnParamSeq_payload_payload_size = __tnSeqParams["payload_payload_size"];
    if (__tnParamSeq_payload_payload_size === undefined) return null;
    const __tnExtractedParams = MarketInstruction.Params.fromValues({
      payload_payload_size: __tnParamSeq_payload_payload_size as bigint,
      payload_tag: __tnParam_payload_tag,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_tag(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_tag(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get tag(): number {
    return this.get_tag();
  }

  set tag(value: number) {
    this.set_tag(value);
  }

  payloadVariant(): typeof MarketInstruction.payloadVariantDescriptors[number] | null {
    const tag: number | bigint | null = this.get_tag();
    return MarketInstruction.payloadVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  payload(): MarketInstruction_payload_Inner {
    const descriptor = this.payloadVariant();
    if (!descriptor) throw new Error("MarketInstruction: unknown payload variant");
    const offset = MarketInstruction.__tnFieldOffset_payload;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("MarketInstruction: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    return MarketInstruction_payload_Inner.__tnCreate(slice, descriptor, undefined);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MarketInstruction.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MarketInstruction, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(payload_payload_size: number | bigint, payload_tag: number | bigint): bigint {
    const params = MarketInstruction.Params.fromValues({
      payload_payload_size: payload_payload_size,
      payload_tag: payload_tag,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: MarketInstruction.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["payload.payload_size"] = params.payload_payload_size;
    record["payload.tag"] = params.payload_tag;
    return record;
  }

  static footprintIrFromParams(params: MarketInstruction.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: MarketInstruction.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MarketInstruction');
    return __tnBigIntToNumber(irResult, 'MarketInstruction::footprintFromParams');
  }

  static footprintFromValues(input: { payload_payload_size: number | bigint, payload_tag: number | bigint }): number {
    const params = MarketInstruction.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: MarketInstruction.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: MarketInstruction.Params }): { ok: boolean; code?: string; consumed?: number; params?: MarketInstruction.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    } else {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      const supplied = params as unknown as Record<string, bigint>;
      for (const [key, value] of Object.entries(extracted.params as unknown as Record<string, bigint>)) {
        if (supplied[key] === undefined || __tnToBigInt(supplied[key]) !== __tnToBigInt(value)) return { ok: false, code: "tn.param_mismatch" };
      }
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MarketInstruction::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MarketInstruction::validate') : undefined;
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed, params };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
if (c + 1 > b.length) return null; const x2 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
let t3: number | null = null;
switch ((x2) as bigint | null) {
  case 0n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s4 = c;
if (c + 2 > b.length) return null; const x5 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x6 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const s7 = c;
const av8 = v; const ao9 = c;
if (c + 32 > b.length) return null; c += 32;
void s7;
const s10 = c;
const av11 = v; const ao12 = c;
if (c + 32 > b.length) return null; c += 32;
void s10;
const s13 = c;
const av14 = v; const ao15 = c;
if (c + 32 > b.length) return null; c += 32;
void s13;
if (c + 4 > b.length) return null; const x16 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n17 = x16; if (n17 === null || n17 < 0n) return null;
if (BigInt(c) + n17 * 1n > BigInt(b.length)) return null; c += Number(n17 * 1n);
void s4;
return c; })(b.subarray(c)); break;
  case 1n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s18 = c;
if (c + 1 > b.length) return null; const x19 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
if (c + 2 > b.length) return null; const x20 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x21 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x22 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x23 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x24 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x25 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 8 > b.length) return null; const x26 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x27 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 4 > b.length) return null; const x28 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n29 = x28; if (n29 === null || n29 < 0n) return null;
if (BigInt(c) + n29 * 1n > BigInt(b.length)) return null; c += Number(n29 * 1n);
void s18;
return c; })(b.subarray(c)); break;
  case 2n: t3 = 10; break;
  case 3n: t3 = 33; break;
  case 4n: t3 = 23; break;
  case 5n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s30 = c;
if (c + 2 > b.length) return null; const x31 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x32 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x33 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x34 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x35 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const s36 = c;
const av37 = v; const ao38 = c;
if (c + 32 > b.length) return null; c += 32;
void s36;
const av39 = v; const ao40 = c;
if (c + 48 > b.length) return null; c += 48;
if (c + 4 > b.length) return null; const x41 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n42 = x41; if (n42 === null || n42 < 0n) return null;
if (BigInt(c) + n42 * 1n > BigInt(b.length)) return null; c += Number(n42 * 1n);
void s30;
return c; })(b.subarray(c)); break;
  case 6n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s43 = c;
if (c + 2 > b.length) return null; const x44 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x45 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x46 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 4 > b.length) return null; const x47 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n48 = x47; if (n48 === null || n48 < 0n) return null;
if (BigInt(c) + n48 * 1n > BigInt(b.length)) return null; c += Number(n48 * 1n);
void s43;
return c; })(b.subarray(c)); break;
  case 7n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s49 = c;
if (c + 1 > b.length) return null; const x50 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
if (c + 2 > b.length) return null; const x51 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x52 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x53 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x54 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x55 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x56 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x57 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x58 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x59 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 8 > b.length) return null; const x60 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x61 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 4 > b.length) return null; const x62 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n63 = x62; if (n63 === null || n63 < 0n) return null;
if (BigInt(c) + n63 * 1n > BigInt(b.length)) return null; c += Number(n63 * 1n);
void s49;
return c; })(b.subarray(c)); break;
  case 8n: t3 = 12; break;
  case 9n: t3 = 38; break;
  case 10n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s64 = c;
if (c + 1 > b.length) return null; const x65 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
if (c + 2 > b.length) return null; const x66 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x67 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x68 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x69 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x70 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x71 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x72 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 8 > b.length) return null; const x73 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x74 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 4 > b.length) return null; const x75 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n76 = x75; if (n76 === null || n76 < 0n) return null;
if (BigInt(c) + n76 * 1n > BigInt(b.length)) return null; c += Number(n76 * 1n);
void s64;
return c; })(b.subarray(c)); break;
  case 11n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s77 = c;
if (c + 2 > b.length) return null; const x78 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x79 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x80 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x81 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x82 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x83 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x84 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x85 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x86 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x87 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 8 > b.length) return null; const x88 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 4 > b.length) return null; const x89 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n90 = x89; if (n90 === null || n90 < 0n) return null;
if (BigInt(c) + n90 * 1n > BigInt(b.length)) return null; c += Number(n90 * 1n);
void s77;
return c; })(b.subarray(c)); break;
  case 12n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s91 = c;
if (c + 2 > b.length) return null; const x92 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x93 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x94 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x95 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x96 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x97 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x98 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x99 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x100 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x101 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x102 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x103 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x104 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x105 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 4 > b.length) return null; const x106 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n107 = x106; if (n107 === null || n107 < 0n) return null;
if (BigInt(c) + n107 * 1n > BigInt(b.length)) return null; c += Number(n107 * 1n);
void s91;
return c; })(b.subarray(c)); break;
  case 13n: t3 = 10; break;
  case 14n: t3 = 6; break;
  case 15n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s108 = c;
if (c + 2 > b.length) return null; const x109 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x110 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const av111 = v; const ao112 = c;
if (c + 200 > b.length) return null; c += 200;
const av113 = v; const ao114 = c;
if (c + 96 > b.length) return null; c += 96;
const av115 = v; const ao116 = c;
if (c + 16 > b.length) return null; c += 16;
const av117 = v; const ao118 = c;
if (c + 48 > b.length) return null; c += 48;
if (c + 4 > b.length) return null; const x119 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n120 = x119; if (n120 === null || n120 < 0n) return null;
if (BigInt(c) + n120 * 1n > BigInt(b.length)) return null; c += Number(n120 * 1n);
void s108;
return c; })(b.subarray(c)); break;
  case 16n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s121 = c;
if (c + 1 > b.length) return null; const x122 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
if (c + 2 > b.length) return null; const x123 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x124 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x125 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x126 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 4 > b.length) return null; const x127 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n128 = x127; if (n128 === null || n128 < 0n) return null;
if (BigInt(c) + n128 * 1n > BigInt(b.length)) return null; c += Number(n128 * 1n);
void s121;
return c; })(b.subarray(c)); break;
  case 17n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s129 = c;
if (c + 2 > b.length) return null; const x130 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x131 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const s132 = c;
const av133 = v; const ao134 = c;
if (c + 32 > b.length) return null; c += 32;
void s132;
const av135 = v; const ao136 = c;
if (c + 32 > b.length) return null; c += 32;
const av137 = v; const ao138 = c;
if (c + 160 > b.length) return null; c += 160;
const av139 = v; const ao140 = c;
if (c + 96 > b.length) return null; c += 96;
const av141 = v; const ao142 = c;
if (c + 16 > b.length) return null; c += 16;
if (c + 4 > b.length) return null; const x143 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n144 = x143; if (n144 === null || n144 < 0n) return null;
if (BigInt(c) + n144 * 1n > BigInt(b.length)) return null; c += Number(n144 * 1n);
void s129;
return c; })(b.subarray(c)); break;
  case 18n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s145 = c;
if (c + 1 > b.length) return null; const x146 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
if (c + 2 > b.length) return null; const x147 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x148 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x149 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x150 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x151 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x152 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x153 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x154 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 8 > b.length) return null; const x155 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x156 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x157 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 4 > b.length) return null; const x158 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n159 = x158; if (n159 === null || n159 < 0n) return null;
if (BigInt(c) + n159 * 1n > BigInt(b.length)) return null; c += Number(n159 * 1n);
void s145;
return c; })(b.subarray(c)); break;
  case 19n: t3 = 12; break;
  case 20n: t3 = 38; break;
  case 21n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s160 = c;
if (c + 1 > b.length) return null; const x161 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
if (c + 2 > b.length) return null; const x162 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x163 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x164 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x165 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x166 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x167 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x168 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 8 > b.length) return null; const x169 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x170 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x171 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x172 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x173 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x174 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const av175 = v; const ao176 = c;
if (c + 256 > b.length) return null; c += 256;
if (c + 4 > b.length) return null; const x177 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n178 = x177; if (n178 === null || n178 < 0n) return null;
if (BigInt(c) + n178 * 1n > BigInt(b.length)) return null; c += Number(n178 * 1n);
void s160;
return c; })(b.subarray(c)); break;
  case 22n: t3 = 6; break;
  case 23n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s179 = c;
if (c + 1 > b.length) return null; const x180 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
if (c + 2 > b.length) return null; const x181 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x182 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x183 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x184 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x185 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x186 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x187 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x188 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x189 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x190 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x191 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x192 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 4 > b.length) return null; const x193 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
if (c + 8 > b.length) return null; const x194 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 8 > b.length) return null; const x195 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
if (c + 4 > b.length) return null; const x196 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
if (c + 4 > b.length) return null; const x197 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n198 = x197; if (n198 === null || n198 < 0n) return null;
if (BigInt(c) + n198 * 1n > BigInt(b.length)) return null; c += Number(n198 * 1n);
void s179;
return c; })(b.subarray(c)); break;
  case 24n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s199 = c;
if (c + 2 > b.length) return null; const x200 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x201 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 4 > b.length) return null; const x202 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
if (c + 4 > b.length) return null; const x203 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
if (c + 4 > b.length) return null; const x204 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
if (c + 4 > b.length) return null; const x205 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n206 = x205; if (n206 === null || n206 < 0n) return null;
if (BigInt(c) + n206 * 1n > BigInt(b.length)) return null; c += Number(n206 * 1n);
void s199;
return c; })(b.subarray(c)); break;
  default: return null;
}
if (t3 === null || c + t3 > b.length) return null; c += t3;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array, opts?: { params?: MarketInstruction.Params }): MarketInstruction | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new MarketInstruction(buffer, cached);
    return state;
  }


}

export namespace MarketInstruction {
  export type Params = {
    /** ABI path: payload.payload_size */
    readonly payload_payload_size: bigint;
    /** ABI path: payload.tag */
    readonly payload_tag: bigint;
  };

  export const ParamKeys = Object.freeze({
    payload_payload_size: "payload.payload_size",
    payload_tag: "payload.tag",
  } as const);

  export const Params = {
    fromValues(input: { payload_payload_size: number | bigint, payload_tag: number | bigint }): Params {
      return {
        payload_payload_size: __tnToBigInt(input.payload_payload_size),
        payload_tag: __tnToBigInt(input.payload_tag),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { payload_payload_size: number | bigint, payload_tag: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class MarketInstructionBuilder {
  private __tnPrefixBuffer: Uint8Array;
  private __tnPrefixView: DataView;
  private __tnField_tag: number | null = null;
  private __tnPayload_payload: { descriptor: typeof MarketInstruction.payloadVariantDescriptors[number]; bytes: Uint8Array } | null = null;
  private __tnCachedParams: MarketInstruction.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: MarketInstruction.Params | null = null;
  private __tnVariantSelector_payload?: __TnVariantSelectorResult<MarketInstructionBuilder>;

  constructor() {
    this.__tnPrefixBuffer = new Uint8Array(1);
    this.__tnPrefixView = new DataView(this.__tnPrefixBuffer.buffer, this.__tnPrefixBuffer.byteOffset, this.__tnPrefixBuffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  private __tnAssign_tag(value: number): void {
    this.__tnField_tag = value;
    this.__tnInvalidate();
  }

  set_tag(value: number): this {
    this.__tnAssign_tag(value);
    return this;
  }

  payload(): __TnVariantSelectorResult<MarketInstructionBuilder> {
    if (!this.__tnVariantSelector_payload) {
      this.__tnVariantSelector_payload = __tnCreateVariantSelector(this, MarketInstruction.payloadVariantDescriptors, (descriptor, payload) => {
        this.__tnPayload_payload = { descriptor, bytes: new Uint8Array(payload) };
        this.__tnAssign_tag(descriptor.tag);
      });
    }
    return this.__tnVariantSelector_payload!;
  }

  build(): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_tag === null) throw new Error("MarketInstructionBuilder: field 'tag' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("MarketInstructionBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 1 + payloadLength;
    const footprintSize = MarketInstruction.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_tag === null) throw new Error("MarketInstructionBuilder: field 'tag' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("MarketInstructionBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 1 + payloadLength;
    const footprintSize = MarketInstruction.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    if (target.length - offset < size) throw new Error("MarketInstructionBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): MarketInstruction {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = MarketInstruction.from_array(buffer, { params });
    if (!view) throw new Error("MarketInstructionBuilder: failed to finalize view");
    return view;
  }

  finishView(): MarketInstruction {
    return this.finish();
  }

  dynamicParams(): MarketInstruction.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): MarketInstruction.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = MarketInstruction.Params.fromValues({
      payload_payload_size: (() => { if (!this.__tnPayload_payload) throw new Error("MarketInstructionBuilder: payload 'payload' must be selected before build"); return __tnToBigInt(this.__tnPayload_payload.bytes.length); })(),
      payload_tag: (() => { if (this.__tnField_tag === null) throw new Error("MarketInstructionBuilder: missing enum tag"); return __tnToBigInt(this.__tnField_tag); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    if (this.__tnField_tag === null) throw new Error("MarketInstructionBuilder: field 'tag' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("MarketInstructionBuilder: payload variant not selected");
    const view = new DataView(target.buffer, target.byteOffset, target.byteLength);
    target.set(this.__tnPrefixBuffer, 0);
    view.setUint8(0, this.__tnField_tag);
    target.set(this.__tnPayload_payload.bytes, 1);
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: MarketInstruction.Params): void {
    const result = MarketInstruction.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ MarketInstruction }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("MarketInstruction", (params) => MarketInstruction.__tnInvokeFootprint(params));
__tnRegisterValidate("MarketInstruction", (buffer, params) => MarketInstruction.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MarketInstruction", (buffer) => { const result = MarketInstruction.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MintReceipt ----- */

const __tn_ir_MintReceipt = {
  typeName: "MintReceipt",
  root: { op: "const", value: 80n }
} as const;

export class MintReceipt {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MintReceipt {
    if (!buffer || buffer.length === undefined) throw new Error("MintReceipt.__tnCreateView requires a Uint8Array");
    return new MintReceipt(new Uint8Array(buffer));
  }

  static builder(): MintReceiptBuilder {
    return new MintReceiptBuilder();
  }

  static fromBuilder(builder: MintReceiptBuilder): MintReceipt | null {
    const buffer = builder.build();
    return MintReceipt.from_array(buffer);
  }

  get_mint(): Pubkey {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_buyer(): Pubkey {
    const offset = 32;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_buyer(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 32;
    this.buffer.set(sourceBytes, offset);
  }

  get buyer(): Pubkey {
    return this.get_buyer();
  }

  set buyer(value: Pubkey) {
    this.set_buyer(value);
  }

  get_opened_slot(): bigint {
    const offset = 64;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_opened_slot(value: bigint): void {
    const offset = 64;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get opened_slot(): bigint {
    return this.get_opened_slot();
  }

  set opened_slot(value: bigint) {
    this.set_opened_slot(value);
  }

  get_count(): bigint {
    const offset = 72;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_count(value: bigint): void {
    const offset = 72;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get count(): bigint {
    return this.get_count();
  }

  set count(value: bigint) {
    this.set_count(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MintReceipt.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MintReceipt, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MintReceipt');
    }
    return __tnBigIntToNumber(irResult, 'MintReceipt::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 80) return { ok: false, code: "tn.buffer_too_small", consumed: 80 };
    return { ok: true, consumed: 80 };
  }

  static from_array(buffer: Uint8Array): MintReceipt | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new MintReceipt(buffer);
  }

}

export class MintReceiptBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(80);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 0);
    return this;
  }

  set_buyer(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("buyer expects 32 bytes");
    this.buffer.set(value, 32);
    return this;
  }

  set_opened_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(64, cast, true);
    return this;
  }

  set_count(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(72, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("MintReceipt", MintReceipt.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("MintReceipt", MintReceipt.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): MintReceipt {
    const view = MintReceipt.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build MintReceipt");
    return view;
  }
}

__tnRegisterFootprint("MintReceipt", (params) => MintReceipt.__tnInvokeFootprint(params));
__tnRegisterValidate("MintReceipt", (buffer, params) => MintReceipt.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MintReceipt", (buffer) => { const result = MintReceipt.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Offer ----- */

const __tn_ir_Offer = {
  typeName: "Offer",
  root: { op: "const", value: 122n }
} as const;

export class Offer {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Offer {
    if (!buffer || buffer.length === undefined) throw new Error("Offer.__tnCreateView requires a Uint8Array");
    return new Offer(new Uint8Array(buffer));
  }

  static builder(): OfferBuilder {
    return new OfferBuilder();
  }

  static fromBuilder(builder: OfferBuilder): Offer | null {
    const buffer = builder.build();
    return Offer.from_array(buffer);
  }

  get_state(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_state(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get state(): number {
    return this.get_state();
  }

  set state(value: number) {
    this.set_state(value);
  }

  get_currency(): number {
    const offset = 1;
    return this.view.getUint8(offset);
  }

  set_currency(value: number): void {
    const offset = 1;
    this.view.setUint8(offset, value);
  }

  get currency(): number {
    return this.get_currency();
  }

  set currency(value: number) {
    this.set_currency(value);
  }

  get_nft(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_nft(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get nft(): Pubkey {
    return this.get_nft();
  }

  set nft(value: Pubkey) {
    this.set_nft(value);
  }

  get_mint(): Pubkey {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get mint(): Pubkey {
    return this.get_mint();
  }

  set mint(value: Pubkey) {
    this.set_mint(value);
  }

  get_buyer(): Pubkey {
    const offset = 66;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_buyer(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 66;
    this.buffer.set(sourceBytes, offset);
  }

  get buyer(): Pubkey {
    return this.get_buyer();
  }

  set buyer(value: Pubkey) {
    this.set_buyer(value);
  }

  get_price(): bigint {
    const offset = 98;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_price(value: bigint): void {
    const offset = 98;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get price(): bigint {
    return this.get_price();
  }

  set price(value: bigint) {
    this.set_price(value);
  }

  get_created_slot(): bigint {
    const offset = 106;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_created_slot(value: bigint): void {
    const offset = 106;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get created_slot(): bigint {
    return this.get_created_slot();
  }

  set created_slot(value: bigint) {
    this.set_created_slot(value);
  }

  get_expiry_slot(): bigint {
    const offset = 114;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_expiry_slot(value: bigint): void {
    const offset = 114;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get expiry_slot(): bigint {
    return this.get_expiry_slot();
  }

  set expiry_slot(value: bigint) {
    this.set_expiry_slot(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Offer.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Offer, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Offer');
    }
    return __tnBigIntToNumber(irResult, 'Offer::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 122) return { ok: false, code: "tn.buffer_too_small", consumed: 122 };
    return { ok: true, consumed: 122 };
  }

  static from_array(buffer: Uint8Array): Offer | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Offer(buffer);
  }

}

export class OfferBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(122);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_state(value: number): this {
    this.view.setUint8(0, value);
    return this;
  }

  set_currency(value: number): this {
    this.view.setUint8(1, value);
    return this;
  }

  set_nft(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("nft expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 34);
    return this;
  }

  set_buyer(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("buyer expects 32 bytes");
    this.buffer.set(value, 66);
    return this;
  }

  set_price(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(98, cast, true);
    return this;
  }

  set_created_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(106, cast, true);
    return this;
  }

  set_expiry_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(114, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Offer", Offer.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Offer", Offer.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Offer {
    const view = Offer.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Offer");
    return view;
  }
}

__tnRegisterFootprint("Offer", (params) => Offer.__tnInvokeFootprint(params));
__tnRegisterValidate("Offer", (buffer, params) => Offer.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Offer", (buffer) => { const result = Offer.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Profile ----- */

const __tn_ir_Profile = {
  typeName: "Profile",
  root: { op: "const", value: 368n }
} as const;

export class Profile {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Profile {
    if (!buffer || buffer.length === undefined) throw new Error("Profile.__tnCreateView requires a Uint8Array");
    return new Profile(new Uint8Array(buffer));
  }

  static builder(): ProfileBuilder {
    return new ProfileBuilder();
  }

  static fromBuilder(builder: ProfileBuilder): Profile | null {
    const buffer = builder.build();
    return Profile.from_array(buffer);
  }

  get_owner(): Pubkey {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_owner(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get owner(): Pubkey {
    return this.get_owner();
  }

  set owner(value: Pubkey) {
    this.set_owner(value);
  }

  get_avatar(): Pubkey {
    const offset = 32;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_avatar(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 32;
    this.buffer.set(sourceBytes, offset);
  }

  get avatar(): Pubkey {
    return this.get_avatar();
  }

  set avatar(value: Pubkey) {
    this.set_avatar(value);
  }

  get_name(): number[] {
    const offset = 64;
    const result: number[] = [];
    for (let i = 0; i < 32; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_name(value: number[]): void {
    const offset = 64;
    if (value.length !== 32) {
      throw new Error('Array length must be 32');
    }
    for (let i = 0; i < 32; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get name(): number[] {
    return this.get_name();
  }

  set name(value: number[]) {
    this.set_name(value);
  }

  get_bio(): number[] {
    const offset = 96;
    const result: number[] = [];
    for (let i = 0; i < 160; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_bio(value: number[]): void {
    const offset = 96;
    if (value.length !== 160) {
      throw new Error('Array length must be 160');
    }
    for (let i = 0; i < 160; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get bio(): number[] {
    return this.get_bio();
  }

  set bio(value: number[]) {
    this.set_bio(value);
  }

  get_website(): number[] {
    const offset = 256;
    const result: number[] = [];
    for (let i = 0; i < 96; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_website(value: number[]): void {
    const offset = 256;
    if (value.length !== 96) {
      throw new Error('Array length must be 96');
    }
    for (let i = 0; i < 96; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get website(): number[] {
    return this.get_website();
  }

  set website(value: number[]) {
    this.set_website(value);
  }

  get_x(): number[] {
    const offset = 352;
    const result: number[] = [];
    for (let i = 0; i < 16; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_x(value: number[]): void {
    const offset = 352;
    if (value.length !== 16) {
      throw new Error('Array length must be 16');
    }
    for (let i = 0; i < 16; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get x(): number[] {
    return this.get_x();
  }

  set x(value: number[]) {
    this.set_x(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Profile.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Profile, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Profile');
    }
    return __tnBigIntToNumber(irResult, 'Profile::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 368) return { ok: false, code: "tn.buffer_too_small", consumed: 368 };
    return { ok: true, consumed: 368 };
  }

  static from_array(buffer: Uint8Array): Profile | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Profile(buffer);
  }

}

export class ProfileBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(368);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_owner(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("owner expects 32 bytes");
    this.buffer.set(value, 0);
    return this;
  }

  set_avatar(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("avatar expects 32 bytes");
    this.buffer.set(value, 32);
    return this;
  }

  set_name(values: number[]): this {
    if (values.length !== 32) throw new Error("name expects 32 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 64 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  set_bio(values: number[]): this {
    if (values.length !== 160) throw new Error("bio expects 160 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 96 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  set_website(values: number[]): this {
    if (values.length !== 96) throw new Error("website expects 96 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 256 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  set_x(values: number[]): this {
    if (values.length !== 16) throw new Error("x expects 16 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 352 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Profile", Profile.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Profile", Profile.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Profile {
    const view = Profile.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Profile");
    return view;
  }
}

__tnRegisterFootprint("Profile", (params) => Profile.__tnInvokeFootprint(params));
__tnRegisterValidate("Profile", (buffer, params) => Profile.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Profile", (buffer) => { const result = Profile.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MarketEvent ----- */

const __tn_ir_MarketEvent = {
  typeName: "MarketEvent",
  root: { op: "const", value: 74n }
} as const;

export class MarketEvent_payload_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): MarketEvent_payload_Inner {
    return new MarketEvent_payload_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketEvent_payload_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    const tag = opts?.fieldContext?.["kind"];
    if (tag !== undefined) {
      if (__tnTagEquals(tag, 1)) descriptor = { name: "listed", tag: 1, payloadSize: 73 };
      if (__tnTagEquals(tag, 2)) descriptor = { name: "repriced", tag: 2, payloadSize: 73 };
      if (__tnTagEquals(tag, 3)) descriptor = { name: "cancelled", tag: 3, payloadSize: 73 };
      if (__tnTagEquals(tag, 4)) descriptor = { name: "sold", tag: 4, payloadSize: 73 };
      if (__tnTagEquals(tag, 5)) descriptor = { name: "offer_made", tag: 5, payloadSize: 73 };
      if (__tnTagEquals(tag, 6)) descriptor = { name: "offer_withdrawn", tag: 6, payloadSize: 73 };
      if (__tnTagEquals(tag, 7)) descriptor = { name: "auction_started", tag: 7, payloadSize: 73 };
      if (__tnTagEquals(tag, 8)) descriptor = { name: "bid", tag: 8, payloadSize: 73 };
      if (__tnTagEquals(tag, 9)) descriptor = { name: "auction_closed", tag: 9, payloadSize: 73 };
      if (__tnTagEquals(tag, 10)) descriptor = { name: "held", tag: 10, payloadSize: 73 };
      if (__tnTagEquals(tag, 11)) descriptor = { name: "claimed", tag: 11, payloadSize: 73 };
      if (__tnTagEquals(tag, 12)) descriptor = { name: "collection_offer_made", tag: 12, payloadSize: 73 };
      if (__tnTagEquals(tag, 13)) descriptor = { name: "collection_offer_withdrawn", tag: 13, payloadSize: 73 };
      if (__tnTagEquals(tag, 14)) descriptor = { name: "verified", tag: 14, payloadSize: 73 };
      if (__tnTagEquals(tag, 15)) descriptor = { name: "drop_opened", tag: 15, payloadSize: 73 };
      if (__tnTagEquals(tag, 16)) descriptor = { name: "minted", tag: 16, payloadSize: 73 };
      if (__tnTagEquals(tag, 17)) descriptor = { name: "drop_closed", tag: 17, payloadSize: 73 };
    }
    return new MarketEvent_payload_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asListed(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 1)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asRepriced(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 2)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCancelled(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 3)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSold(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 4)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asOfferMade(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 5)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asOfferWithdrawn(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 6)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAuctionStarted(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 7)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBid(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 8)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAuctionClosed(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 9)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asHeld(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 10)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asClaimed(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 11)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCollectionOfferMade(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 12)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCollectionOfferWithdrawn(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 13)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asVerified(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 14)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asDropOpened(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 15)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMinted(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 16)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asDropClosed(): MarketEventData | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 17)) return null;
    return MarketEventData.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class MarketEvent {
  private view: DataView;
  private static readonly __tnFieldOffset_payload = 1;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketEvent {
    if (!buffer || buffer.length === undefined) throw new Error("MarketEvent.__tnCreateView requires a Uint8Array");
    return new MarketEvent(new Uint8Array(buffer));
  }

  static builder(): MarketEventBuilder {
    return new MarketEventBuilder();
  }

  static fromBuilder(builder: MarketEventBuilder): MarketEvent | null {
    const buffer = builder.build();
    return MarketEvent.from_array(buffer);
  }

  static readonly payloadVariantDescriptors = Object.freeze([
    {
      name: "listed",
      tag: 1,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::listed",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "repriced",
      tag: 2,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::repriced",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "cancelled",
      tag: 3,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::cancelled",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "sold",
      tag: 4,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::sold",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "offer_made",
      tag: 5,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::offer_made",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "offer_withdrawn",
      tag: 6,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::offer_withdrawn",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "auction_started",
      tag: 7,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::auction_started",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "bid",
      tag: 8,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::bid",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "auction_closed",
      tag: 9,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::auction_closed",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "held",
      tag: 10,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::held",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "claimed",
      tag: 11,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::claimed",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "collection_offer_made",
      tag: 12,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::collection_offer_made",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "collection_offer_withdrawn",
      tag: 13,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::collection_offer_withdrawn",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "verified",
      tag: 14,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::verified",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "drop_opened",
      tag: 15,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::drop_opened",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "minted",
      tag: 16,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::minted",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
    {
      name: "drop_closed",
      tag: 17,
      payloadSize: 73,
      payloadType: "MarketEvent::payload::drop_closed",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketEventData),
    },
  ] as const);

  get_kind(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_kind(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get kind(): number {
    return this.get_kind();
  }

  set kind(value: number) {
    this.set_kind(value);
  }

  payloadVariant(): typeof MarketEvent.payloadVariantDescriptors[number] | null {
    const tag: number | bigint | null = this.get_kind();
    return MarketEvent.payloadVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  payload(): MarketEvent_payload_Inner {
    const descriptor = this.payloadVariant();
    if (!descriptor) throw new Error("MarketEvent: unknown payload variant");
    const offset = MarketEvent.__tnFieldOffset_payload;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("MarketEvent: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    return MarketEvent_payload_Inner.__tnCreate(slice, descriptor, undefined);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MarketEvent.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MarketEvent, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(): bigint {
    return this.__tnFootprintInternal(Object.create(null));
  }

  static footprint(): number {
    const irResult = this.footprintIr();
      const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) {
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MarketEvent');
    }
    return __tnBigIntToNumber(irResult, 'MarketEvent::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 74) return { ok: false, code: "tn.buffer_too_small", consumed: 74 };
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed: 74 };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
if (c + 1 > b.length) return null; const x2 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
let t3: number | null = null;
switch ((x2) as bigint | null) {
  case 1n: t3 = 73; break;
  case 2n: t3 = 73; break;
  case 3n: t3 = 73; break;
  case 4n: t3 = 73; break;
  case 5n: t3 = 73; break;
  case 6n: t3 = 73; break;
  case 7n: t3 = 73; break;
  case 8n: t3 = 73; break;
  case 9n: t3 = 73; break;
  case 10n: t3 = 73; break;
  case 11n: t3 = 73; break;
  case 12n: t3 = 73; break;
  case 13n: t3 = 73; break;
  case 14n: t3 = 73; break;
  case 15n: t3 = 73; break;
  case 16n: t3 = 73; break;
  case 17n: t3 = 73; break;
  default: return null;
}
if (t3 === null || c + t3 > b.length) return null; c += t3;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array): MarketEvent | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new MarketEvent(buffer);
  }

}

export class MarketEventBuilder {
  private tag: number | null = null;
  private payload: Uint8Array | null = null;

  constructor() {}

  select_listed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_listed expects 73 bytes");
    this.tag = 1;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_repriced(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_repriced expects 73 bytes");
    this.tag = 2;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_cancelled(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_cancelled expects 73 bytes");
    this.tag = 3;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_sold(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_sold expects 73 bytes");
    this.tag = 4;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_offer_made(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_offer_made expects 73 bytes");
    this.tag = 5;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_offer_withdrawn(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_offer_withdrawn expects 73 bytes");
    this.tag = 6;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_auction_started(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_auction_started expects 73 bytes");
    this.tag = 7;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_bid(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_bid expects 73 bytes");
    this.tag = 8;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_auction_closed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_auction_closed expects 73 bytes");
    this.tag = 9;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_held(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_held expects 73 bytes");
    this.tag = 10;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_claimed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_claimed expects 73 bytes");
    this.tag = 11;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_collection_offer_made(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_collection_offer_made expects 73 bytes");
    this.tag = 12;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_collection_offer_withdrawn(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_collection_offer_withdrawn expects 73 bytes");
    this.tag = 13;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_verified(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_verified expects 73 bytes");
    this.tag = 14;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_drop_opened(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_drop_opened expects 73 bytes");
    this.tag = 15;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_minted(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_minted expects 73 bytes");
    this.tag = 16;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_drop_closed(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 73) throw new Error("select_drop_closed expects 73 bytes");
    this.tag = 17;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  build(): Uint8Array {
    if (this.tag === null || !this.payload) throw new Error("MarketEvent builder missing variant");
    const buffer = new Uint8Array(1 + this.payload.length);
    new DataView(buffer.buffer).setUint8(0, this.tag);
    buffer.set(this.payload, 1);
    __tnBuilderValidateOrThrow("MarketEvent", MarketEvent.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const bytes = this.build();
    if (target.length - offset < bytes.length) throw new Error("target buffer too small");
    target.set(bytes, offset);
    return target;
  }

  finish(): MarketEvent {
    const view = MarketEvent.from_array(this.build());
    if (!view) throw new Error("failed to build MarketEvent");
    return view;
  }
}

__tnRegisterFootprint("MarketEvent", (params) => MarketEvent.__tnInvokeFootprint(params));
__tnRegisterValidate("MarketEvent", (buffer, params) => MarketEvent.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MarketEvent", (buffer) => { const result = MarketEvent.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR MarketProgramAccount ----- */

const __tn_ir_MarketProgramAccount = {
  typeName: "MarketProgramAccount",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "field", param: "payload.payload_size" } } } }
} as const;

export class MarketProgramAccount_payload_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): MarketProgramAccount_payload_Inner {
    return new MarketProgramAccount_payload_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): MarketProgramAccount_payload_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    const tag = opts?.fieldContext?.["account_type"];
    if (tag !== undefined) {
      if (__tnTagEquals(tag, 1)) descriptor = { name: "config_v1", tag: 1, payloadSize: 130 };
      if (__tnTagEquals(tag, 2)) descriptor = { name: "listing_v1", tag: 2, payloadSize: 195 };
      if (__tnTagEquals(tag, 3)) descriptor = { name: "collection_v1", tag: 3, payloadSize: 146 };
      if (__tnTagEquals(tag, 4)) descriptor = { name: "offer_v1", tag: 4, payloadSize: 122 };
      if (__tnTagEquals(tag, 5)) descriptor = { name: "vault_v1", tag: 5, payloadSize: 32 };
      if (__tnTagEquals(tag, 6)) descriptor = { name: "auction_v1", tag: 6, payloadSize: 236 };
      if (__tnTagEquals(tag, 7)) descriptor = { name: "claim_v1", tag: 7, payloadSize: 40 };
      if (__tnTagEquals(tag, 8)) descriptor = { name: "listing_v2", tag: 8, payloadSize: 203 };
      if (__tnTagEquals(tag, 9)) descriptor = { name: "info_v1", tag: 9, payloadSize: 449 };
      if (__tnTagEquals(tag, 10)) descriptor = { name: "profile_v1", tag: 10, payloadSize: 368 };
      if (__tnTagEquals(tag, 11)) descriptor = { name: "collection_offer_v1", tag: 11, payloadSize: 106 };
      if (__tnTagEquals(tag, 12)) descriptor = { name: "drop_v1", tag: 12, payloadSize: 428 };
      if (__tnTagEquals(tag, 13)) descriptor = { name: "allowlist_v1", tag: 13, payloadSize: null };
      if (__tnTagEquals(tag, 14)) descriptor = { name: "minted_v1", tag: 14, payloadSize: 80 };
    }
    return new MarketProgramAccount_payload_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asConfigV1(): MarketConfig | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 1)) return null;
    return MarketConfig.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asListingV1(): Listing | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 2)) return null;
    return Listing.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCollectionV1(): CollectionProfile | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 3)) return null;
    return CollectionProfile.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asOfferV1(): Offer | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 4)) return null;
    return Offer.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asVaultV1(): Vault | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 5)) return null;
    return Vault.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAuctionV1(): Auction | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 6)) return null;
    return Auction.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asClaimV1(): Claim | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 7)) return null;
    return Claim.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asListingV2(): ListingV2 | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 8)) return null;
    return ListingV2.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asInfoV1(): CollectionInfo | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 9)) return null;
    return CollectionInfo.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asProfileV1(): Profile | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 10)) return null;
    return Profile.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCollectionOfferV1(): CollectionOffer | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 11)) return null;
    return CollectionOffer.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asDropV1(): Drop | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 12)) return null;
    return Drop.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asAllowlistV1(): Allowlist | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 13)) return null;
    return Allowlist.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMintedV1(): MintReceipt | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 14)) return null;
    return MintReceipt.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class MarketProgramAccount {
  private view: DataView;
  private static readonly __tnFieldOffset_payload = 1;
  private __tnParams: MarketProgramAccount.Params;

  private constructor(private buffer: Uint8Array, params?: MarketProgramAccount.Params) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = MarketProgramAccount.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("MarketProgramAccount: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: MarketProgramAccount.Params, fieldContext?: Record<string, number | bigint> }): MarketProgramAccount {
    if (!buffer || buffer.length === undefined) throw new Error("MarketProgramAccount.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = MarketProgramAccount.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("MarketProgramAccount.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new MarketProgramAccount(new Uint8Array(buffer), params);
    return instance;
  }

  dynamicParams(): MarketProgramAccount.Params {
    return this.__tnParams;
  }

  static builder(): MarketProgramAccountBuilder {
    return new MarketProgramAccountBuilder();
  }

  static fromBuilder(builder: MarketProgramAccountBuilder): MarketProgramAccount | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return MarketProgramAccount.from_array(buffer, { params });
  }

  static readonly payloadVariantDescriptors = Object.freeze([
    {
      name: "config_v1",
      tag: 1,
      payloadSize: 130,
      payloadType: "MarketProgramAccount::payload::config_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MarketConfig),
    },
    {
      name: "listing_v1",
      tag: 2,
      payloadSize: 195,
      payloadType: "MarketProgramAccount::payload::listing_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(Listing),
    },
    {
      name: "collection_v1",
      tag: 3,
      payloadSize: 146,
      payloadType: "MarketProgramAccount::payload::collection_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CollectionProfile),
    },
    {
      name: "offer_v1",
      tag: 4,
      payloadSize: 122,
      payloadType: "MarketProgramAccount::payload::offer_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(Offer),
    },
    {
      name: "vault_v1",
      tag: 5,
      payloadSize: 32,
      payloadType: "MarketProgramAccount::payload::vault_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(Vault),
    },
    {
      name: "auction_v1",
      tag: 6,
      payloadSize: 236,
      payloadType: "MarketProgramAccount::payload::auction_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(Auction),
    },
    {
      name: "claim_v1",
      tag: 7,
      payloadSize: 40,
      payloadType: "MarketProgramAccount::payload::claim_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(Claim),
    },
    {
      name: "listing_v2",
      tag: 8,
      payloadSize: 203,
      payloadType: "MarketProgramAccount::payload::listing_v2",
      createPayloadBuilder: () => __tnMaybeCallBuilder(ListingV2),
    },
    {
      name: "info_v1",
      tag: 9,
      payloadSize: 449,
      payloadType: "MarketProgramAccount::payload::info_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CollectionInfo),
    },
    {
      name: "profile_v1",
      tag: 10,
      payloadSize: 368,
      payloadType: "MarketProgramAccount::payload::profile_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(Profile),
    },
    {
      name: "collection_offer_v1",
      tag: 11,
      payloadSize: 106,
      payloadType: "MarketProgramAccount::payload::collection_offer_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(CollectionOffer),
    },
    {
      name: "drop_v1",
      tag: 12,
      payloadSize: 428,
      payloadType: "MarketProgramAccount::payload::drop_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(Drop),
    },
    {
      name: "allowlist_v1",
      tag: 13,
      payloadSize: null,
      payloadType: "MarketProgramAccount::payload::allowlist_v1",
      createPayloadBuilder: () => null,
    },
    {
      name: "minted_v1",
      tag: 14,
      payloadSize: 80,
      payloadType: "MarketProgramAccount::payload::minted_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(MintReceipt),
    },
  ] as const);

  static __tnComputeSequentialLayout(view: DataView, buffer: Uint8Array): { params: Record<string, bigint> | null; offsets: Record<string, number> | null; derived: Record<string, bigint> | null } | null {
    const __tnLength = buffer.length;
    let __tnParamSeq_payload_payload_size: bigint | null = null;
    let __tnFieldValue_account_type: number | null = null;
    let __tnCursorMutable = 0;
    if (__tnCursorMutable + 1 > __tnLength) return null;
    const __tnRead_account_type = view.getUint8(__tnCursorMutable);
    __tnFieldValue_account_type = __tnRead_account_type;
    __tnCursorMutable += 1;
    const __tnEnumTagValue_payload = __tnFieldValue_account_type;
    if (__tnEnumTagValue_payload === null) return null;
    let __tnEnumSize_payload = 0;
    switch (__tnToBigInt(__tnEnumTagValue_payload)) {
      case 1n: break;
      case 2n: break;
      case 3n: break;
      case 4n: break;
      case 5n: break;
      case 6n: break;
      case 7n: break;
      case 8n: break;
      case 9n: break;
      case 10n: break;
      case 11n: break;
      case 12n: break;
      case 13n: break;
      case 14n: break;
      default: return null;
    }
    if (__tnCursorMutable > __tnLength) return null;
    __tnEnumSize_payload = __tnLength - __tnCursorMutable;
    __tnCursorMutable = __tnLength;
    __tnParamSeq_payload_payload_size = __tnToBigInt(__tnEnumSize_payload);
    const params: Record<string, bigint> = Object.create(null);
    if (__tnParamSeq_payload_payload_size === null) return null;
    params["payload_payload_size"] = __tnParamSeq_payload_payload_size as bigint;
    return { params, offsets: null, derived: null };
  }

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: MarketProgramAccount.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 1) {
      return null;
    }
    const __tnParam_payload_account_type = __tnToBigInt(view.getUint8(0));
    const __tnLayout = MarketProgramAccount.__tnComputeSequentialLayout(view, buffer);
    if (!__tnLayout || !__tnLayout.params) return null;
    const __tnSeqParams = __tnLayout.params;
    const __tnParamSeq_payload_payload_size = __tnSeqParams["payload_payload_size"];
    if (__tnParamSeq_payload_payload_size === undefined) return null;
    const __tnExtractedParams = MarketProgramAccount.Params.fromValues({
      payload_account_type: __tnParam_payload_account_type,
      payload_payload_size: __tnParamSeq_payload_payload_size as bigint,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_account_type(): number {
    const offset = 0;
    return this.view.getUint8(offset);
  }

  set_account_type(value: number): void {
    const offset = 0;
    this.view.setUint8(offset, value);
  }

  get account_type(): number {
    return this.get_account_type();
  }

  set account_type(value: number) {
    this.set_account_type(value);
  }

  payloadVariant(): typeof MarketProgramAccount.payloadVariantDescriptors[number] | null {
    const tag: number | bigint | null = this.get_account_type();
    return MarketProgramAccount.payloadVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  payload(): MarketProgramAccount_payload_Inner {
    const descriptor = this.payloadVariant();
    if (!descriptor) throw new Error("MarketProgramAccount: unknown payload variant");
    const offset = MarketProgramAccount.__tnFieldOffset_payload;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("MarketProgramAccount: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    return MarketProgramAccount_payload_Inner.__tnCreate(slice, descriptor, undefined);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_MarketProgramAccount.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_MarketProgramAccount, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(payload_account_type: number | bigint, payload_payload_size: number | bigint): bigint {
    const params = MarketProgramAccount.Params.fromValues({
      payload_account_type: payload_account_type,
      payload_payload_size: payload_payload_size,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: MarketProgramAccount.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["payload.account_type"] = params.payload_account_type;
    record["payload.payload_size"] = params.payload_payload_size;
    return record;
  }

  static footprintIrFromParams(params: MarketProgramAccount.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: MarketProgramAccount.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for MarketProgramAccount');
    return __tnBigIntToNumber(irResult, 'MarketProgramAccount::footprintFromParams');
  }

  static footprintFromValues(input: { payload_account_type: number | bigint, payload_payload_size: number | bigint }): number {
    const params = MarketProgramAccount.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: MarketProgramAccount.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: MarketProgramAccount.Params }): { ok: boolean; code?: string; consumed?: number; params?: MarketProgramAccount.Params } {
    if (!buffer || buffer.length === undefined) {
      return { ok: false, code: "tn.invalid_buffer" };
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      params = extracted.params;
    } else {
      const extracted = this.__tnExtractParams(view, buffer);
      if (!extracted) return { ok: false, code: "tn.param_extraction_failed" };
      const supplied = params as unknown as Record<string, bigint>;
      for (const [key, value] of Object.entries(extracted.params as unknown as Record<string, bigint>)) {
        if (supplied[key] === undefined || __tnToBigInt(supplied[key]) !== __tnToBigInt(value)) return { ok: false, code: "tn.param_mismatch" };
      }
    }
    const __tnParamsRec = this.__tnPackParams(params);
    const irResult = this.__tnValidateInternal(buffer, __tnParamsRec);
    if (!irResult.ok) {
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MarketProgramAccount::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'MarketProgramAccount::validate') : undefined;
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed, params };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
if (c + 1 > b.length) return null; const x2 = __tnU64(__tnToBigInt(v.getUint8(c))); c += 1;
let t3: number | null = null;
switch ((x2) as bigint | null) {
  case 1n: t3 = 130; break;
  case 2n: t3 = 195; break;
  case 3n: t3 = 146; break;
  case 4n: t3 = 122; break;
  case 5n: t3 = 32; break;
  case 6n: t3 = 236; break;
  case 7n: t3 = 40; break;
  case 8n: t3 = 203; break;
  case 9n: t3 = 449; break;
  case 10n: t3 = 368; break;
  case 11n: t3 = 106; break;
  case 12n: t3 = 428; break;
  case 13n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s4 = c;
const s5 = c;
const av6 = v; const ao7 = c;
if (c + 32 > b.length) return null; c += 32;
void s5;
if (c + 4 > b.length) return null; const x8 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
const n9 = x8; if (n9 === null || n9 < 0n) return null;
if (BigInt(c) + n9 * 32n > BigInt(b.length)) return null; c += Number(n9 * 32n);
void s4;
return c; })(b.subarray(c)); break;
  case 14n: t3 = 80; break;
  default: return null;
}
if (t3 === null || c + t3 > b.length) return null; c += t3;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array, opts?: { params?: MarketProgramAccount.Params }): MarketProgramAccount | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new MarketProgramAccount(buffer, cached);
    return state;
  }


}

export namespace MarketProgramAccount {
  export type Params = {
    /** ABI path: payload.account_type */
    readonly payload_account_type: bigint;
    /** ABI path: payload.payload_size */
    readonly payload_payload_size: bigint;
  };

  export const ParamKeys = Object.freeze({
    payload_account_type: "payload.account_type",
    payload_payload_size: "payload.payload_size",
  } as const);

  export const Params = {
    fromValues(input: { payload_account_type: number | bigint, payload_payload_size: number | bigint }): Params {
      return {
        payload_account_type: __tnToBigInt(input.payload_account_type),
        payload_payload_size: __tnToBigInt(input.payload_payload_size),
      };
    },
    fromBuilder(source: { dynamicParams(): Params } | { params: Params } | Params): Params {
      if ((source as { dynamicParams?: () => Params }).dynamicParams) {
        return (source as { dynamicParams(): Params }).dynamicParams();
      }
      if ((source as { params?: Params }).params) {
        return (source as { params: Params }).params;
      }
      return source as Params;
    }
  };

  export function params(input: { payload_account_type: number | bigint, payload_payload_size: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class MarketProgramAccountBuilder {
  private __tnPrefixBuffer: Uint8Array;
  private __tnPrefixView: DataView;
  private __tnField_account_type: number | null = null;
  private __tnPayload_payload: { descriptor: typeof MarketProgramAccount.payloadVariantDescriptors[number]; bytes: Uint8Array } | null = null;
  private __tnCachedParams: MarketProgramAccount.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: MarketProgramAccount.Params | null = null;
  private __tnVariantSelector_payload?: __TnVariantSelectorResult<MarketProgramAccountBuilder>;

  constructor() {
    this.__tnPrefixBuffer = new Uint8Array(1);
    this.__tnPrefixView = new DataView(this.__tnPrefixBuffer.buffer, this.__tnPrefixBuffer.byteOffset, this.__tnPrefixBuffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  private __tnAssign_account_type(value: number): void {
    this.__tnField_account_type = value;
    this.__tnInvalidate();
  }

  set_account_type(value: number): this {
    this.__tnAssign_account_type(value);
    return this;
  }

  payload(): __TnVariantSelectorResult<MarketProgramAccountBuilder> {
    if (!this.__tnVariantSelector_payload) {
      this.__tnVariantSelector_payload = __tnCreateVariantSelector(this, MarketProgramAccount.payloadVariantDescriptors, (descriptor, payload) => {
        this.__tnPayload_payload = { descriptor, bytes: new Uint8Array(payload) };
        this.__tnAssign_account_type(descriptor.tag);
      });
    }
    return this.__tnVariantSelector_payload!;
  }

  build(): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_account_type === null) throw new Error("MarketProgramAccountBuilder: field 'account_type' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("MarketProgramAccountBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 1 + payloadLength;
    const footprintSize = MarketProgramAccount.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_account_type === null) throw new Error("MarketProgramAccountBuilder: field 'account_type' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("MarketProgramAccountBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 1 + payloadLength;
    const footprintSize = MarketProgramAccount.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    if (target.length - offset < size) throw new Error("MarketProgramAccountBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): MarketProgramAccount {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = MarketProgramAccount.from_array(buffer, { params });
    if (!view) throw new Error("MarketProgramAccountBuilder: failed to finalize view");
    return view;
  }

  finishView(): MarketProgramAccount {
    return this.finish();
  }

  dynamicParams(): MarketProgramAccount.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): MarketProgramAccount.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = MarketProgramAccount.Params.fromValues({
      payload_account_type: (() => { if (this.__tnField_account_type === null) throw new Error("MarketProgramAccountBuilder: missing enum tag"); return __tnToBigInt(this.__tnField_account_type); })(),
      payload_payload_size: (() => { if (!this.__tnPayload_payload) throw new Error("MarketProgramAccountBuilder: payload 'payload' must be selected before build"); return __tnToBigInt(this.__tnPayload_payload.bytes.length); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    if (this.__tnField_account_type === null) throw new Error("MarketProgramAccountBuilder: field 'account_type' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("MarketProgramAccountBuilder: payload variant not selected");
    const view = new DataView(target.buffer, target.byteOffset, target.byteLength);
    target.set(this.__tnPrefixBuffer, 0);
    view.setUint8(0, this.__tnField_account_type);
    target.set(this.__tnPayload_payload.bytes, 1);
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: MarketProgramAccount.Params): void {
    const result = MarketProgramAccount.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ MarketProgramAccount }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("MarketProgramAccount", (params) => MarketProgramAccount.__tnInvokeFootprint(params));
__tnRegisterValidate("MarketProgramAccount", (buffer, params) => MarketProgramAccount.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("MarketProgramAccount", (buffer) => { const result = MarketProgramAccount.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });
