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

/* ----- TYPE DEFINITION FOR Date ----- */

const __tn_ir_Date = {
  typeName: "Date",
  root: { op: "const", value: 6n }
} as const;

export class Date {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Date {
    if (!buffer || buffer.length === undefined) throw new Error("Date.__tnCreateView requires a Uint8Array");
    return new Date(new Uint8Array(buffer));
  }

  static builder(): DateBuilder {
    return new DateBuilder();
  }

  static fromBuilder(builder: DateBuilder): Date | null {
    const buffer = builder.build();
    return Date.from_array(buffer);
  }

  get_year(): number {
    const offset = 0;
    return this.view.getInt32(offset, true); /* little-endian */
  }

  set_year(value: number): void {
    const offset = 0;
    this.view.setInt32(offset, value, true); /* little-endian */
  }

  get year(): number {
    return this.get_year();
  }

  set year(value: number) {
    this.set_year(value);
  }

  get_month(): number {
    const offset = 4;
    return this.view.getUint8(offset);
  }

  set_month(value: number): void {
    const offset = 4;
    this.view.setUint8(offset, value);
  }

  get month(): number {
    return this.get_month();
  }

  set month(value: number) {
    this.set_month(value);
  }

  get_day(): number {
    const offset = 5;
    return this.view.getUint8(offset);
  }

  set_day(value: number): void {
    const offset = 5;
    this.view.setUint8(offset, value);
  }

  get day(): number {
    return this.get_day();
  }

  set day(value: number) {
    this.set_day(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Date.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Date, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Date');
    }
    return __tnBigIntToNumber(irResult, 'Date::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 6) return { ok: false, code: "tn.buffer_too_small", consumed: 6 };
    return { ok: true, consumed: 6 };
  }

  static new(year: number, month: number, day: number): Date {
    const buffer = new Uint8Array(6);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setInt32(0, year, true); /* year (little-endian) */
    view.setUint8(4, month); /* month */
    view.setUint8(5, day); /* day */

    return new Date(buffer);
  }

  static from_array(buffer: Uint8Array): Date | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Date(buffer);
  }

}

export class DateBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(6);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_year(value: number): this {
    this.view.setInt32(0, value, true);
    return this;
  }

  set_month(value: number): this {
    this.view.setUint8(4, value);
    return this;
  }

  set_day(value: number): this {
    this.view.setUint8(5, value);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Date", Date.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Date", Date.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Date {
    const view = Date.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Date");
    return view;
  }
}

__tnRegisterFootprint("Date", (params) => Date.__tnInvokeFootprint(params));
__tnRegisterValidate("Date", (buffer, params) => Date.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Date", (buffer) => { const result = Date.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Duration ----- */

const __tn_ir_Duration = {
  typeName: "Duration",
  root: { op: "const", value: 12n }
} as const;

export class Duration {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Duration {
    if (!buffer || buffer.length === undefined) throw new Error("Duration.__tnCreateView requires a Uint8Array");
    return new Duration(new Uint8Array(buffer));
  }

  static builder(): DurationBuilder {
    return new DurationBuilder();
  }

  static fromBuilder(builder: DurationBuilder): Duration | null {
    const buffer = builder.build();
    return Duration.from_array(buffer);
  }

  get_seconds(): bigint {
    const offset = 0;
    return this.view.getBigInt64(offset, true); /* little-endian */
  }

  set_seconds(value: bigint): void {
    const offset = 0;
    this.view.setBigInt64(offset, value, true); /* little-endian */
  }

  get seconds(): bigint {
    return this.get_seconds();
  }

  set seconds(value: bigint) {
    this.set_seconds(value);
  }

  get_nanos(): number {
    const offset = 8;
    return this.view.getInt32(offset, true); /* little-endian */
  }

  set_nanos(value: number): void {
    const offset = 8;
    this.view.setInt32(offset, value, true); /* little-endian */
  }

  get nanos(): number {
    return this.get_nanos();
  }

  set nanos(value: number) {
    this.set_nanos(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Duration.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Duration, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Duration');
    }
    return __tnBigIntToNumber(irResult, 'Duration::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 12) return { ok: false, code: "tn.buffer_too_small", consumed: 12 };
    return { ok: true, consumed: 12 };
  }

  static new(seconds: bigint, nanos: number): Duration {
    const buffer = new Uint8Array(12);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setBigInt64(0, seconds, true); /* seconds (little-endian) */
    view.setInt32(8, nanos, true); /* nanos (little-endian) */

    return new Duration(buffer);
  }

  static from_array(buffer: Uint8Array): Duration | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Duration(buffer);
  }

}

export class DurationBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(12);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_seconds(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigInt64(0, cast, true);
    return this;
  }

  set_nanos(value: number): this {
    this.view.setInt32(8, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Duration", Duration.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Duration", Duration.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Duration {
    const view = Duration.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Duration");
    return view;
  }
}

__tnRegisterFootprint("Duration", (params) => Duration.__tnInvokeFootprint(params));
__tnRegisterValidate("Duration", (buffer, params) => Duration.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Duration", (buffer) => { const result = Duration.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR FixedPoint ----- */

const __tn_ir_FixedPoint = {
  typeName: "FixedPoint",
  root: { op: "const", value: 9n }
} as const;

export class FixedPoint {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): FixedPoint {
    if (!buffer || buffer.length === undefined) throw new Error("FixedPoint.__tnCreateView requires a Uint8Array");
    return new FixedPoint(new Uint8Array(buffer));
  }

  static builder(): FixedPointBuilder {
    return new FixedPointBuilder();
  }

  static fromBuilder(builder: FixedPointBuilder): FixedPoint | null {
    const buffer = builder.build();
    return FixedPoint.from_array(buffer);
  }

  get_mantissa(): bigint {
    const offset = 0;
    return this.view.getBigInt64(offset, true); /* little-endian */
  }

  set_mantissa(value: bigint): void {
    const offset = 0;
    this.view.setBigInt64(offset, value, true); /* little-endian */
  }

  get mantissa(): bigint {
    return this.get_mantissa();
  }

  set mantissa(value: bigint) {
    this.set_mantissa(value);
  }

  get_scale(): number {
    const offset = 8;
    return this.view.getUint8(offset);
  }

  set_scale(value: number): void {
    const offset = 8;
    this.view.setUint8(offset, value);
  }

  get scale(): number {
    return this.get_scale();
  }

  set scale(value: number) {
    this.set_scale(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_FixedPoint.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_FixedPoint, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for FixedPoint');
    }
    return __tnBigIntToNumber(irResult, 'FixedPoint::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 9) return { ok: false, code: "tn.buffer_too_small", consumed: 9 };
    return { ok: true, consumed: 9 };
  }

  static new(mantissa: bigint, scale: number): FixedPoint {
    const buffer = new Uint8Array(9);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setBigInt64(0, mantissa, true); /* mantissa (little-endian) */
    view.setUint8(8, scale); /* scale */

    return new FixedPoint(buffer);
  }

  static from_array(buffer: Uint8Array): FixedPoint | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new FixedPoint(buffer);
  }

}

export class FixedPointBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(9);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_mantissa(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigInt64(0, cast, true);
    return this;
  }

  set_scale(value: number): this {
    this.view.setUint8(8, value);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("FixedPoint", FixedPoint.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("FixedPoint", FixedPoint.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): FixedPoint {
    const view = FixedPoint.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build FixedPoint");
    return view;
  }
}

__tnRegisterFootprint("FixedPoint", (params) => FixedPoint.__tnInvokeFootprint(params));
__tnRegisterValidate("FixedPoint", (buffer, params) => FixedPoint.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("FixedPoint", (buffer) => { const result = FixedPoint.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Hash ----- */

const __tn_ir_Hash = {
  typeName: "Hash",
  root: { op: "const", value: 32n }
} as const;

export class Hash {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Hash {
    if (!buffer || buffer.length === undefined) throw new Error("Hash.__tnCreateView requires a Uint8Array");
    return new Hash(new Uint8Array(buffer));
  }

  static builder(): HashBuilder {
    return new HashBuilder();
  }

  static fromBuilder(builder: HashBuilder): Hash | null {
    const buffer = builder.build();
    return Hash.from_array(buffer);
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
    return __tnEvalFootprint(__tn_ir_Hash.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Hash, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Hash');
    }
    return __tnBigIntToNumber(irResult, 'Hash::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 32) return { ok: false, code: "tn.buffer_too_small", consumed: 32 };
    return { ok: true, consumed: 32 };
  }

  static from_array(buffer: Uint8Array): Hash | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Hash(buffer);
  }

}

export class HashBuilder {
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
    __tnBuilderValidateOrThrow("Hash", Hash.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Hash", Hash.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Hash {
    const view = Hash.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Hash");
    return view;
  }
}

__tnRegisterFootprint("Hash", (params) => Hash.__tnInvokeFootprint(params));
__tnRegisterValidate("Hash", (buffer, params) => Hash.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Hash", (buffer) => { const result = Hash.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR InstructionData ----- */

const __tn_ir_InstructionData = {
  typeName: "InstructionData",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 8n } } }, right: { op: "align", alignment: 1, node: { op: "mul", left: { op: "field", param: "data.data_size" }, right: { op: "const", value: 1n } } } } }
} as const;

export class InstructionData {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private __tnParams: InstructionData.Params;

  private constructor(private buffer: Uint8Array, params?: InstructionData.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = InstructionData.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("InstructionData: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: InstructionData.Params, fieldContext?: Record<string, number | bigint> }): InstructionData {
    if (!buffer || buffer.length === undefined) throw new Error("InstructionData.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = InstructionData.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("InstructionData.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new InstructionData(new Uint8Array(buffer), params, opts?.fieldContext);
    return instance;
  }

  dynamicParams(): InstructionData.Params {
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
    throw new Error("InstructionData: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "InstructionData::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("InstructionData: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): InstructionDataBuilder {
    return new InstructionDataBuilder();
  }

  static fromBuilder(builder: InstructionDataBuilder): InstructionData | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return InstructionData.from_array(buffer, { params });
  }

  static readonly flexibleArrayWriters = Object.freeze([
    { field: "data", method: "data", sizeField: "data_size", paramKey: "data_size", elementSize: 1 },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: InstructionData.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 10) {
      return null;
    }
    const __tnParam_data_data_size = __tnToBigInt(view.getBigUint64(2, true));
    const __tnExtractedParams = InstructionData.Params.fromValues({
      data_data_size: __tnParam_data_data_size,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_program_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_program_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get program_idx(): number {
    return this.get_program_idx();
  }

  set program_idx(value: number) {
    this.set_program_idx(value);
  }

  get_data_size(): bigint {
    const offset = 2;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_data_size(value: bigint): void {
    const offset = 2;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get data_size(): bigint {
    return this.get_data_size();
  }

  set data_size(value: bigint) {
    this.set_data_size(value);
  }

  get_data_length(): number {
    return __tnCountNumber(this.__tnResolveFieldRefU64("data_size"));
  }

  get_data_at(index: number): number {
    const offset = 10;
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
    const offset = 10;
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
    return __tnEvalFootprint(__tn_ir_InstructionData.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_InstructionData, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(data_data_size: number | bigint): bigint {
    const params = InstructionData.Params.fromValues({
      data_data_size: data_data_size,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: InstructionData.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["data.data_size"] = params.data_data_size;
    return record;
  }

  static footprintIrFromParams(params: InstructionData.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: InstructionData.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for InstructionData');
    return __tnBigIntToNumber(irResult, 'InstructionData::footprintFromParams');
  }

  static footprintFromValues(input: { data_data_size: number | bigint }): number {
    const params = InstructionData.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: InstructionData.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: InstructionData.Params }): { ok: boolean; code?: string; consumed?: number; params?: InstructionData.Params } {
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
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'InstructionData::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'InstructionData::validate') : undefined;
    return { ok: true, consumed, params };
  }

  static from_array(buffer: Uint8Array, opts?: { params?: InstructionData.Params }): InstructionData | null {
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
    const state = new InstructionData(buffer, cached);
    return state;
  }


}

export namespace InstructionData {
  export type Params = {
    /** ABI path: data.data_size */
    readonly data_data_size: bigint;
  };

  export const ParamKeys = Object.freeze({
    data_data_size: "data.data_size",
  } as const);

  export const Params = {
    fromValues(input: { data_data_size: number | bigint }): Params {
      return {
        data_data_size: __tnToBigInt(input.data_data_size),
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

  export function params(input: { data_data_size: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class InstructionDataBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: InstructionData.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: InstructionData.Params | null = null;
  private __tnFam_data: Uint8Array | null = null;
  private __tnFam_dataCount: number | null = null;
  private __tnFamWriter_data?: __TnFamWriterResult<InstructionDataBuilder>;

  constructor() {
    this.buffer = new Uint8Array(10);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_program_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_data_size(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(2, cast, true);
    this.__tnInvalidate();
    return this;
  }

  data(): __TnFamWriterResult<InstructionDataBuilder> {
    if (!this.__tnFamWriter_data) {
      this.__tnFamWriter_data = __tnCreateFamWriter(this, "data", (payload) => {
        const bytes = new Uint8Array(payload);
        const elementCount = bytes.length;
        this.__tnFam_data = bytes;
        this.__tnFam_dataCount = elementCount;
        this.set_data_size(__tnToBigInt(elementCount));
        this.__tnInvalidate();
      });
    }
    return this.__tnFamWriter_data!;
  }

  private __tnSyncLengths(): void {
    if (this.__tnFam_dataCount !== null) this.set_data_size(__tnToBigInt(this.__tnFam_dataCount));
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = InstructionData.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = InstructionData.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("InstructionDataBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): InstructionData {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = InstructionData.from_array(buffer, { params });
    if (!view) throw new Error("InstructionDataBuilder: failed to finalize view");
    return view;
  }

  finishView(): InstructionData {
    return this.finish();
  }

  dynamicParams(): InstructionData.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): InstructionData.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = InstructionData.Params.fromValues({
      data_data_size: (() => { if (this.__tnFam_dataCount === null) throw new Error("InstructionDataBuilder: field 'data' must be written before computing params"); return __tnToBigInt(this.__tnFam_dataCount); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_data_bytes = this.__tnFam_data;
    if (!__tnLocal_data_bytes) throw new Error("InstructionDataBuilder: field 'data' must be written before build");
    target.set(__tnLocal_data_bytes, cursor);
    cursor += __tnLocal_data_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: InstructionData.Params): void {
    const result = InstructionData.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ InstructionData }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("InstructionData", (params) => InstructionData.__tnInvokeFootprint(params));
__tnRegisterValidate("InstructionData", (buffer, params) => InstructionData.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("InstructionData", (buffer) => { const result = InstructionData.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftBurnArgs ----- */

const __tn_ir_NftBurnArgs = {
  typeName: "NftBurnArgs",
  root: { op: "const", value: 4n }
} as const;

export class NftBurnArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftBurnArgs {
    if (!buffer || buffer.length === undefined) throw new Error("NftBurnArgs.__tnCreateView requires a Uint8Array");
    return new NftBurnArgs(new Uint8Array(buffer));
  }

  static builder(): NftBurnArgsBuilder {
    return new NftBurnArgsBuilder();
  }

  static fromBuilder(builder: NftBurnArgsBuilder): NftBurnArgs | null {
    const buffer = builder.build();
    return NftBurnArgs.from_array(buffer);
  }

  get_nft_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_account_idx(): number {
    return this.get_nft_account_idx();
  }

  set nft_account_idx(value: number) {
    this.set_nft_account_idx(value);
  }

  get_mint_account_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftBurnArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftBurnArgs, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftBurnArgs');
    }
    return __tnBigIntToNumber(irResult, 'NftBurnArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 4) return { ok: false, code: "tn.buffer_too_small", consumed: 4 };
    return { ok: true, consumed: 4 };
  }

  static new(nft_account_idx: number, mint_account_idx: number): NftBurnArgs {
    const buffer = new Uint8Array(4);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, nft_account_idx, true); /* nft_account_idx (little-endian) */
    view.setUint16(2, mint_account_idx, true); /* mint_account_idx (little-endian) */

    return new NftBurnArgs(buffer);
  }

  static from_array(buffer: Uint8Array): NftBurnArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftBurnArgs(buffer);
  }

}

export class NftBurnArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(4);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_nft_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftBurnArgs", NftBurnArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftBurnArgs", NftBurnArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftBurnArgs {
    const view = NftBurnArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftBurnArgs");
    return view;
  }
}

__tnRegisterFootprint("NftBurnArgs", (params) => NftBurnArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("NftBurnArgs", (buffer, params) => NftBurnArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftBurnArgs", (buffer) => { const result = NftBurnArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftError ----- */

const __tn_ir_NftError = {
  typeName: "NftError",
  root: { op: "const", value: 8n }
} as const;

export class NftError_error_invalid_instruction_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftError_error_invalid_instruction_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("NftError_error_invalid_instruction_Inner.__tnCreateView requires a Uint8Array");
    return new NftError_error_invalid_instruction_Inner(new Uint8Array(buffer));
  }

}

export class NftError_error_invalid_account_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftError_error_invalid_account_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("NftError_error_invalid_account_Inner.__tnCreateView requires a Uint8Array");
    return new NftError_error_invalid_account_Inner(new Uint8Array(buffer));
  }

}

export class NftError_error_mint_already_initialized_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftError_error_mint_already_initialized_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("NftError_error_mint_already_initialized_Inner.__tnCreateView requires a Uint8Array");
    return new NftError_error_mint_already_initialized_Inner(new Uint8Array(buffer));
  }

}

export class NftError_error_unauthorized_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftError_error_unauthorized_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("NftError_error_unauthorized_Inner.__tnCreateView requires a Uint8Array");
    return new NftError_error_unauthorized_Inner(new Uint8Array(buffer));
  }

}

export class NftError_error_max_supply_reached_Inner {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftError_error_max_supply_reached_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("NftError_error_max_supply_reached_Inner.__tnCreateView requires a Uint8Array");
    return new NftError_error_max_supply_reached_Inner(new Uint8Array(buffer));
  }

}

export class NftError_error_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): NftError_error_Inner {
    return new NftError_error_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftError_error_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    const tag = opts?.fieldContext?.["code"];
    if (tag !== undefined) {
      if (__tnTagEquals(tag, 1)) descriptor = { name: "invalid_instruction", tag: 1, payloadSize: 0 };
      if (__tnTagEquals(tag, 2)) descriptor = { name: "invalid_account", tag: 2, payloadSize: 0 };
      if (__tnTagEquals(tag, 3)) descriptor = { name: "mint_already_initialized", tag: 3, payloadSize: 0 };
      if (__tnTagEquals(tag, 4)) descriptor = { name: "unauthorized", tag: 4, payloadSize: 0 };
      if (__tnTagEquals(tag, 5)) descriptor = { name: "max_supply_reached", tag: 5, payloadSize: 0 };
    }
    return new NftError_error_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asInvalidInstruction(): NftError_error_invalid_instruction_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 1)) return null;
    return NftError_error_invalid_instruction_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asInvalidAccount(): NftError_error_invalid_account_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 2)) return null;
    return NftError_error_invalid_account_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMintAlreadyInitialized(): NftError_error_mint_already_initialized_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 3)) return null;
    return NftError_error_mint_already_initialized_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asUnauthorized(): NftError_error_unauthorized_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 4)) return null;
    return NftError_error_unauthorized_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMaxSupplyReached(): NftError_error_max_supply_reached_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 5)) return null;
    return NftError_error_max_supply_reached_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class NftError {
  private view: DataView;
  private static readonly __tnFieldOffset_error = 8;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftError {
    if (!buffer || buffer.length === undefined) throw new Error("NftError.__tnCreateView requires a Uint8Array");
    return new NftError(new Uint8Array(buffer));
  }

  static builder(): NftErrorBuilder {
    return new NftErrorBuilder();
  }

  static fromBuilder(builder: NftErrorBuilder): NftError | null {
    const buffer = builder.build();
    return NftError.from_array(buffer);
  }

  static readonly errorVariantDescriptors = Object.freeze([
    {
      name: "invalid_instruction",
      tag: 1,
      payloadSize: 0,
      payloadType: "NftError::error::invalid_instruction",
      createPayloadBuilder: () => null,
    },
    {
      name: "invalid_account",
      tag: 2,
      payloadSize: 0,
      payloadType: "NftError::error::invalid_account",
      createPayloadBuilder: () => null,
    },
    {
      name: "mint_already_initialized",
      tag: 3,
      payloadSize: 0,
      payloadType: "NftError::error::mint_already_initialized",
      createPayloadBuilder: () => null,
    },
    {
      name: "unauthorized",
      tag: 4,
      payloadSize: 0,
      payloadType: "NftError::error::unauthorized",
      createPayloadBuilder: () => null,
    },
    {
      name: "max_supply_reached",
      tag: 5,
      payloadSize: 0,
      payloadType: "NftError::error::max_supply_reached",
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

  errorVariant(): typeof NftError.errorVariantDescriptors[number] | null {
    const tag: number | bigint | null = this.get_code();
    return NftError.errorVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  error(): NftError_error_Inner {
    const descriptor = this.errorVariant();
    if (!descriptor) throw new Error("NftError: unknown error variant");
    const offset = NftError.__tnFieldOffset_error;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("NftError: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    return NftError_error_Inner.__tnCreate(slice, descriptor, undefined);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftError.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftError, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftError');
    }
    return __tnBigIntToNumber(irResult, 'NftError::footprint');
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
  case 1n: t3 = 0; break;
  case 2n: t3 = 0; break;
  case 3n: t3 = 0; break;
  case 4n: t3 = 0; break;
  case 5n: t3 = 0; break;
  default: return null;
}
if (t3 === null || c + t3 > b.length) return null; c += t3;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array): NftError | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftError(buffer);
  }

}

export class NftErrorBuilder {
  private tag: bigint | null = null;
  private payload: Uint8Array | null = null;

  constructor() {}

  select_invalid_instruction(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_invalid_instruction expects 0 bytes");
    this.tag = 1n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_invalid_account(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_invalid_account expects 0 bytes");
    this.tag = 2n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_mint_already_initialized(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_mint_already_initialized expects 0 bytes");
    this.tag = 3n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_unauthorized(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_unauthorized expects 0 bytes");
    this.tag = 4n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  select_max_supply_reached(payload: Uint8Array | { build(): Uint8Array }): this {
    const bytes = payload instanceof Uint8Array ? payload : payload.build();
    if (bytes.length !== 0) throw new Error("select_max_supply_reached expects 0 bytes");
    this.tag = 5n;
    this.payload = new Uint8Array(bytes);
    return this;
  }

  build(): Uint8Array {
    if (this.tag === null || !this.payload) throw new Error("NftError builder missing variant");
    const buffer = new Uint8Array(8 + this.payload.length);
    new DataView(buffer.buffer).setBigUint64(0, this.tag, true);
    buffer.set(this.payload, 8);
    __tnBuilderValidateOrThrow("NftError", NftError.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const bytes = this.build();
    if (target.length - offset < bytes.length) throw new Error("target buffer too small");
    target.set(bytes, offset);
    return target;
  }

  finish(): NftError {
    const view = NftError.from_array(this.build());
    if (!view) throw new Error("failed to build NftError");
    return view;
  }
}

__tnRegisterFootprint("NftError", (params) => NftError.__tnInvokeFootprint(params));
__tnRegisterValidate("NftError", (buffer, params) => NftError.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftError", (buffer) => { const result = NftError.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftInstructionHeader ----- */

const __tn_ir_NftInstructionHeader = {
  typeName: "NftInstructionHeader",
  root: { op: "const", value: 4n }
} as const;

export class NftInstructionHeader {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftInstructionHeader {
    if (!buffer || buffer.length === undefined) throw new Error("NftInstructionHeader.__tnCreateView requires a Uint8Array");
    return new NftInstructionHeader(new Uint8Array(buffer));
  }

  static builder(): NftInstructionHeaderBuilder {
    return new NftInstructionHeaderBuilder();
  }

  static fromBuilder(builder: NftInstructionHeaderBuilder): NftInstructionHeader | null {
    const buffer = builder.build();
    return NftInstructionHeader.from_array(buffer);
  }

  get_discriminant(): number {
    const offset = 0;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_discriminant(value: number): void {
    const offset = 0;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get discriminant(): number {
    return this.get_discriminant();
  }

  set discriminant(value: number) {
    this.set_discriminant(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftInstructionHeader.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftInstructionHeader, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftInstructionHeader');
    }
    return __tnBigIntToNumber(irResult, 'NftInstructionHeader::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 4) return { ok: false, code: "tn.buffer_too_small", consumed: 4 };
    return { ok: true, consumed: 4 };
  }

  static new(discriminant: number): NftInstructionHeader {
    const buffer = new Uint8Array(4);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint32(0, discriminant, true); /* discriminant (little-endian) */

    return new NftInstructionHeader(buffer);
  }

  static from_array(buffer: Uint8Array): NftInstructionHeader | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftInstructionHeader(buffer);
  }

}

export class NftInstructionHeaderBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(4);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_discriminant(value: number): this {
    this.view.setUint32(0, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftInstructionHeader", NftInstructionHeader.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftInstructionHeader", NftInstructionHeader.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftInstructionHeader {
    const view = NftInstructionHeader.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftInstructionHeader");
    return view;
  }
}

__tnRegisterFootprint("NftInstructionHeader", (params) => NftInstructionHeader.__tnInvokeFootprint(params));
__tnRegisterValidate("NftInstructionHeader", (buffer, params) => NftInstructionHeader.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftInstructionHeader", (buffer) => { const result = NftInstructionHeader.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftMetadata ----- */

const __tn_ir_NftMetadata = {
  typeName: "NftMetadata",
  root: { op: "const", value: 264n }
} as const;

export class NftMetadata {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftMetadata {
    if (!buffer || buffer.length === undefined) throw new Error("NftMetadata.__tnCreateView requires a Uint8Array");
    return new NftMetadata(new Uint8Array(buffer));
  }

  static builder(): NftMetadataBuilder {
    return new NftMetadataBuilder();
  }

  static fromBuilder(builder: NftMetadataBuilder): NftMetadata | null {
    const buffer = builder.build();
    return NftMetadata.from_array(buffer);
  }

  get_flags(): bigint {
    const offset = 0;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_flags(value: bigint): void {
    const offset = 0;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get flags(): bigint {
    return this.get_flags();
  }

  set flags(value: bigint) {
    this.set_flags(value);
  }

  get_external_metadata_uri(): number[] {
    const offset = 8;
    const result: number[] = [];
    for (let i = 0; i < 256; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_external_metadata_uri(value: number[]): void {
    const offset = 8;
    if (value.length !== 256) {
      throw new Error('Array length must be 256');
    }
    for (let i = 0; i < 256; i++) {
      this.view.setUint8((offset + i * 1), value[i]);
    }
  }

  get external_metadata_uri(): number[] {
    return this.get_external_metadata_uri();
  }

  set external_metadata_uri(value: number[]) {
    this.set_external_metadata_uri(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftMetadata.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftMetadata, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftMetadata');
    }
    return __tnBigIntToNumber(irResult, 'NftMetadata::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 264) return { ok: false, code: "tn.buffer_too_small", consumed: 264 };
    return { ok: true, consumed: 264 };
  }

  static from_array(buffer: Uint8Array): NftMetadata | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftMetadata(buffer);
  }

}

export class NftMetadataBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(264);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_flags(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(0, cast, true);
    return this;
  }

  set_external_metadata_uri(values: number[]): this {
    if (values.length !== 256) throw new Error("external_metadata_uri expects 256 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 8 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftMetadata", NftMetadata.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftMetadata", NftMetadata.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftMetadata {
    const view = NftMetadata.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftMetadata");
    return view;
  }
}

__tnRegisterFootprint("NftMetadata", (params) => NftMetadata.__tnInvokeFootprint(params));
__tnRegisterValidate("NftMetadata", (buffer, params) => NftMetadata.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftMetadata", (buffer) => { const result = NftMetadata.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftMintToArgs ----- */

const __tn_ir_NftMintToArgs = {
  typeName: "NftMintToArgs",
  root: { op: "const", value: 270n }
} as const;

export class NftMintToArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftMintToArgs {
    if (!buffer || buffer.length === undefined) throw new Error("NftMintToArgs.__tnCreateView requires a Uint8Array");
    return new NftMintToArgs(new Uint8Array(buffer));
  }

  static builder(): NftMintToArgsBuilder {
    return new NftMintToArgsBuilder();
  }

  static fromBuilder(builder: NftMintToArgsBuilder): NftMintToArgs | null {
    const buffer = builder.build();
    return NftMintToArgs.from_array(buffer);
  }

  get_mint_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  get_nft_account_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_account_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_account_idx(): number {
    return this.get_nft_account_idx();
  }

  set nft_account_idx(value: number) {
    this.set_nft_account_idx(value);
  }

  get_owner_account_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_owner_account_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get owner_account_idx(): number {
    return this.get_owner_account_idx();
  }

  set owner_account_idx(value: number) {
    this.set_owner_account_idx(value);
  }

  get_metadata(): NftMetadata {
    const offset = 6;
    const slice = this.buffer.subarray(offset, offset + 264);
    return NftMetadata.from_array(slice)!;
  }

  set_metadata(value: NftMetadata): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 6;
    this.buffer.set(sourceBytes, offset);
  }

  get metadata(): NftMetadata {
    return this.get_metadata();
  }

  set metadata(value: NftMetadata) {
    this.set_metadata(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftMintToArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftMintToArgs, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftMintToArgs');
    }
    return __tnBigIntToNumber(irResult, 'NftMintToArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 270) return { ok: false, code: "tn.buffer_too_small", consumed: 270 };
    return { ok: true, consumed: 270 };
  }

  static from_array(buffer: Uint8Array): NftMintToArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftMintToArgs(buffer);
  }

}

export class NftMintToArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(270);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_nft_account_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_owner_account_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  set_metadata(value: Uint8Array): this {
    if (value.length !== 264) throw new Error("metadata expects 264 bytes");
    this.buffer.set(value, 6);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftMintToArgs", NftMintToArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftMintToArgs", NftMintToArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftMintToArgs {
    const view = NftMintToArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftMintToArgs");
    return view;
  }
}

__tnRegisterFootprint("NftMintToArgs", (params) => NftMintToArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("NftMintToArgs", (buffer, params) => NftMintToArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftMintToArgs", (buffer) => { const result = NftMintToArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftTransferArgs ----- */

const __tn_ir_NftTransferArgs = {
  typeName: "NftTransferArgs",
  root: { op: "const", value: 6n }
} as const;

export class NftTransferArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftTransferArgs {
    if (!buffer || buffer.length === undefined) throw new Error("NftTransferArgs.__tnCreateView requires a Uint8Array");
    return new NftTransferArgs(new Uint8Array(buffer));
  }

  static builder(): NftTransferArgsBuilder {
    return new NftTransferArgsBuilder();
  }

  static fromBuilder(builder: NftTransferArgsBuilder): NftTransferArgs | null {
    const buffer = builder.build();
    return NftTransferArgs.from_array(buffer);
  }

  get_nft_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_account_idx(): number {
    return this.get_nft_account_idx();
  }

  set nft_account_idx(value: number) {
    this.set_nft_account_idx(value);
  }

  get_dest_account_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_dest_account_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get dest_account_idx(): number {
    return this.get_dest_account_idx();
  }

  set dest_account_idx(value: number) {
    this.set_dest_account_idx(value);
  }

  get_mint_account_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftTransferArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftTransferArgs, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftTransferArgs');
    }
    return __tnBigIntToNumber(irResult, 'NftTransferArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 6) return { ok: false, code: "tn.buffer_too_small", consumed: 6 };
    return { ok: true, consumed: 6 };
  }

  static new(nft_account_idx: number, dest_account_idx: number, mint_account_idx: number): NftTransferArgs {
    const buffer = new Uint8Array(6);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setUint16(0, nft_account_idx, true); /* nft_account_idx (little-endian) */
    view.setUint16(2, dest_account_idx, true); /* dest_account_idx (little-endian) */
    view.setUint16(4, mint_account_idx, true); /* mint_account_idx (little-endian) */

    return new NftTransferArgs(buffer);
  }

  static from_array(buffer: Uint8Array): NftTransferArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftTransferArgs(buffer);
  }

}

export class NftTransferArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(6);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_nft_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_dest_account_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(4, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftTransferArgs", NftTransferArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftTransferArgs", NftTransferArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftTransferArgs {
    const view = NftTransferArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftTransferArgs");
    return view;
  }
}

__tnRegisterFootprint("NftTransferArgs", (params) => NftTransferArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("NftTransferArgs", (buffer, params) => NftTransferArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftTransferArgs", (buffer) => { const result = NftTransferArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftUpdateMetadataArgs ----- */

const __tn_ir_NftUpdateMetadataArgs = {
  typeName: "NftUpdateMetadataArgs",
  root: { op: "const", value: 268n }
} as const;

export class NftUpdateMetadataArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftUpdateMetadataArgs {
    if (!buffer || buffer.length === undefined) throw new Error("NftUpdateMetadataArgs.__tnCreateView requires a Uint8Array");
    return new NftUpdateMetadataArgs(new Uint8Array(buffer));
  }

  static builder(): NftUpdateMetadataArgsBuilder {
    return new NftUpdateMetadataArgsBuilder();
  }

  static fromBuilder(builder: NftUpdateMetadataArgsBuilder): NftUpdateMetadataArgs | null {
    const buffer = builder.build();
    return NftUpdateMetadataArgs.from_array(buffer);
  }

  get_nft_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_account_idx(): number {
    return this.get_nft_account_idx();
  }

  set nft_account_idx(value: number) {
    this.set_nft_account_idx(value);
  }

  get_mint_account_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  get_metadata(): NftMetadata {
    const offset = 4;
    const slice = this.buffer.subarray(offset, offset + 264);
    return NftMetadata.from_array(slice)!;
  }

  set_metadata(value: NftMetadata): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 4;
    this.buffer.set(sourceBytes, offset);
  }

  get metadata(): NftMetadata {
    return this.get_metadata();
  }

  set metadata(value: NftMetadata) {
    this.set_metadata(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftUpdateMetadataArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftUpdateMetadataArgs, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftUpdateMetadataArgs');
    }
    return __tnBigIntToNumber(irResult, 'NftUpdateMetadataArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 268) return { ok: false, code: "tn.buffer_too_small", consumed: 268 };
    return { ok: true, consumed: 268 };
  }

  static from_array(buffer: Uint8Array): NftUpdateMetadataArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftUpdateMetadataArgs(buffer);
  }

}

export class NftUpdateMetadataArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(268);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_nft_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(2, value, true);
    return this;
  }

  set_metadata(value: Uint8Array): this {
    if (value.length !== 264) throw new Error("metadata expects 264 bytes");
    this.buffer.set(value, 4);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftUpdateMetadataArgs", NftUpdateMetadataArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftUpdateMetadataArgs", NftUpdateMetadataArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftUpdateMetadataArgs {
    const view = NftUpdateMetadataArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftUpdateMetadataArgs");
    return view;
  }
}

__tnRegisterFootprint("NftUpdateMetadataArgs", (params) => NftUpdateMetadataArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("NftUpdateMetadataArgs", (buffer, params) => NftUpdateMetadataArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftUpdateMetadataArgs", (buffer) => { const result = NftUpdateMetadataArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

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

/* ----- TYPE DEFINITION FOR Seed ----- */

const __tn_ir_Seed = {
  typeName: "Seed",
  root: { op: "const", value: 32n }
} as const;

export class Seed {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Seed {
    if (!buffer || buffer.length === undefined) throw new Error("Seed.__tnCreateView requires a Uint8Array");
    return new Seed(new Uint8Array(buffer));
  }

  static builder(): SeedBuilder {
    return new SeedBuilder();
  }

  static fromBuilder(builder: SeedBuilder): Seed | null {
    const buffer = builder.build();
    return Seed.from_array(buffer);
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
    return __tnEvalFootprint(__tn_ir_Seed.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Seed, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Seed');
    }
    return __tnBigIntToNumber(irResult, 'Seed::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 32) return { ok: false, code: "tn.buffer_too_small", consumed: 32 };
    return { ok: true, consumed: 32 };
  }

  static from_array(buffer: Uint8Array): Seed | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Seed(buffer);
  }

}

export class SeedBuilder {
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
    __tnBuilderValidateOrThrow("Seed", Seed.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Seed", Seed.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Seed {
    const view = Seed.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Seed");
    return view;
  }
}

__tnRegisterFootprint("Seed", (params) => Seed.__tnInvokeFootprint(params));
__tnRegisterValidate("Seed", (buffer, params) => Seed.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Seed", (buffer) => { const result = Seed.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Signature ----- */

const __tn_ir_Signature = {
  typeName: "Signature",
  root: { op: "const", value: 64n }
} as const;

export class Signature {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Signature {
    if (!buffer || buffer.length === undefined) throw new Error("Signature.__tnCreateView requires a Uint8Array");
    return new Signature(new Uint8Array(buffer));
  }

  static builder(): SignatureBuilder {
    return new SignatureBuilder();
  }

  static fromBuilder(builder: SignatureBuilder): Signature | null {
    const buffer = builder.build();
    return Signature.from_array(buffer);
  }

  get_bytes(): number[] {
    const offset = 0;
    const result: number[] = [];
    for (let i = 0; i < 64; i++) {
      result.push(this.view.getUint8((offset + i * 1)));
    }
    return result;
  }

  set_bytes(value: number[]): void {
    const offset = 0;
    if (value.length !== 64) {
      throw new Error('Array length must be 64');
    }
    for (let i = 0; i < 64; i++) {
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
    return __tnEvalFootprint(__tn_ir_Signature.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Signature, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Signature');
    }
    return __tnBigIntToNumber(irResult, 'Signature::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 64) return { ok: false, code: "tn.buffer_too_small", consumed: 64 };
    return { ok: true, consumed: 64 };
  }

  static from_array(buffer: Uint8Array): Signature | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Signature(buffer);
  }

}

export class SignatureBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(64);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_bytes(values: number[]): this {
    if (values.length !== 64) throw new Error("bytes expects 64 elements");
    for (let i = 0; i < values.length; i++) {
      const byteOffset = 0 + i * 1;
      this.view.setUint8(byteOffset, values[i]);
    }
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Signature", Signature.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Signature", Signature.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Signature {
    const view = Signature.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Signature");
    return view;
  }
}

__tnRegisterFootprint("Signature", (params) => Signature.__tnInvokeFootprint(params));
__tnRegisterValidate("Signature", (buffer, params) => Signature.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Signature", (buffer) => { const result = Signature.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR StateProofHeader ----- */

const __tn_ir_StateProofHeader = {
  typeName: "StateProofHeader",
  root: { op: "const", value: 40n }
} as const;

export class StateProofHeader {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): StateProofHeader {
    if (!buffer || buffer.length === undefined) throw new Error("StateProofHeader.__tnCreateView requires a Uint8Array");
    return new StateProofHeader(new Uint8Array(buffer));
  }

  static builder(): StateProofHeaderBuilder {
    return new StateProofHeaderBuilder();
  }

  static fromBuilder(builder: StateProofHeaderBuilder): StateProofHeader | null {
    const buffer = builder.build();
    return StateProofHeader.from_array(buffer);
  }

  get_type_slot(): bigint {
    const offset = 0;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_type_slot(value: bigint): void {
    const offset = 0;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get type_slot(): bigint {
    return this.get_type_slot();
  }

  set type_slot(value: bigint) {
    this.set_type_slot(value);
  }

  get_path_bitset(): Hash {
    const offset = 8;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Hash.from_array(slice)!;
  }

  set_path_bitset(value: Hash): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 8;
    this.buffer.set(sourceBytes, offset);
  }

  get path_bitset(): Hash {
    return this.get_path_bitset();
  }

  set path_bitset(value: Hash) {
    this.set_path_bitset(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_StateProofHeader.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_StateProofHeader, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for StateProofHeader');
    }
    return __tnBigIntToNumber(irResult, 'StateProofHeader::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 40) return { ok: false, code: "tn.buffer_too_small", consumed: 40 };
    return { ok: true, consumed: 40 };
  }

  static from_array(buffer: Uint8Array): StateProofHeader | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new StateProofHeader(buffer);
  }

}

export class StateProofHeaderBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(40);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_type_slot(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(0, cast, true);
    return this;
  }

  set_path_bitset(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("path_bitset expects 32 bytes");
    this.buffer.set(value, 8);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("StateProofHeader", StateProofHeader.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("StateProofHeader", StateProofHeader.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): StateProofHeader {
    const view = StateProofHeader.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build StateProofHeader");
    return view;
  }
}

__tnRegisterFootprint("StateProofHeader", (params) => StateProofHeader.__tnInvokeFootprint(params));
__tnRegisterValidate("StateProofHeader", (buffer, params) => StateProofHeader.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("StateProofHeader", (buffer) => { const result = StateProofHeader.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR Timestamp ----- */

const __tn_ir_Timestamp = {
  typeName: "Timestamp",
  root: { op: "const", value: 12n }
} as const;

export class Timestamp {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): Timestamp {
    if (!buffer || buffer.length === undefined) throw new Error("Timestamp.__tnCreateView requires a Uint8Array");
    return new Timestamp(new Uint8Array(buffer));
  }

  static builder(): TimestampBuilder {
    return new TimestampBuilder();
  }

  static fromBuilder(builder: TimestampBuilder): Timestamp | null {
    const buffer = builder.build();
    return Timestamp.from_array(buffer);
  }

  get_seconds(): bigint {
    const offset = 0;
    return this.view.getBigInt64(offset, true); /* little-endian */
  }

  set_seconds(value: bigint): void {
    const offset = 0;
    this.view.setBigInt64(offset, value, true); /* little-endian */
  }

  get seconds(): bigint {
    return this.get_seconds();
  }

  set seconds(value: bigint) {
    this.set_seconds(value);
  }

  get_nanos(): number {
    const offset = 8;
    return this.view.getInt32(offset, true); /* little-endian */
  }

  set_nanos(value: number): void {
    const offset = 8;
    this.view.setInt32(offset, value, true); /* little-endian */
  }

  get nanos(): number {
    return this.get_nanos();
  }

  set nanos(value: number) {
    this.set_nanos(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_Timestamp.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_Timestamp, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for Timestamp');
    }
    return __tnBigIntToNumber(irResult, 'Timestamp::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 12) return { ok: false, code: "tn.buffer_too_small", consumed: 12 };
    return { ok: true, consumed: 12 };
  }

  static new(seconds: bigint, nanos: number): Timestamp {
    const buffer = new Uint8Array(12);
    const view = new DataView(buffer.buffer);

    let offset = 0;
    view.setBigInt64(0, seconds, true); /* seconds (little-endian) */
    view.setInt32(8, nanos, true); /* nanos (little-endian) */

    return new Timestamp(buffer);
  }

  static from_array(buffer: Uint8Array): Timestamp | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new Timestamp(buffer);
  }

}

export class TimestampBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(12);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_seconds(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigInt64(0, cast, true);
    return this;
  }

  set_nanos(value: number): this {
    this.view.setInt32(8, value, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("Timestamp", Timestamp.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("Timestamp", Timestamp.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): Timestamp {
    const view = Timestamp.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build Timestamp");
    return view;
  }
}

__tnRegisterFootprint("Timestamp", (params) => Timestamp.__tnInvokeFootprint(params));
__tnRegisterValidate("Timestamp", (buffer, params) => Timestamp.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("Timestamp", (buffer) => { const result = Timestamp.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftAccount ----- */

const __tn_ir_NftAccount = {
  typeName: "NftAccount",
  root: { op: "const", value: 336n }
} as const;

export class NftAccount {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftAccount {
    if (!buffer || buffer.length === undefined) throw new Error("NftAccount.__tnCreateView requires a Uint8Array");
    return new NftAccount(new Uint8Array(buffer));
  }

  static builder(): NftAccountBuilder {
    return new NftAccountBuilder();
  }

  static fromBuilder(builder: NftAccountBuilder): NftAccount | null {
    const buffer = builder.build();
    return NftAccount.from_array(buffer);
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

  get_owner(): Pubkey {
    const offset = 32;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_owner(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 32;
    this.buffer.set(sourceBytes, offset);
  }

  get owner(): Pubkey {
    return this.get_owner();
  }

  set owner(value: Pubkey) {
    this.set_owner(value);
  }

  get_id(): bigint {
    const offset = 64;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_id(value: bigint): void {
    const offset = 64;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get id(): bigint {
    return this.get_id();
  }

  set id(value: bigint) {
    this.set_id(value);
  }

  get_metadata(): NftMetadata {
    const offset = 72;
    const slice = this.buffer.subarray(offset, offset + 264);
    return NftMetadata.from_array(slice)!;
  }

  set_metadata(value: NftMetadata): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 72;
    this.buffer.set(sourceBytes, offset);
  }

  get metadata(): NftMetadata {
    return this.get_metadata();
  }

  set metadata(value: NftMetadata) {
    this.set_metadata(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftAccount.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftAccount, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftAccount');
    }
    return __tnBigIntToNumber(irResult, 'NftAccount::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 336) return { ok: false, code: "tn.buffer_too_small", consumed: 336 };
    return { ok: true, consumed: 336 };
  }

  static from_array(buffer: Uint8Array): NftAccount | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftAccount(buffer);
  }

}

export class NftAccountBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(336);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_mint(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint expects 32 bytes");
    this.buffer.set(value, 0);
    return this;
  }

  set_owner(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("owner expects 32 bytes");
    this.buffer.set(value, 32);
    return this;
  }

  set_id(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(64, cast, true);
    return this;
  }

  set_metadata(value: Uint8Array): this {
    if (value.length !== 264) throw new Error("metadata expects 264 bytes");
    this.buffer.set(value, 72);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftAccount", NftAccount.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftAccount", NftAccount.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftAccount {
    const view = NftAccount.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftAccount");
    return view;
  }
}

__tnRegisterFootprint("NftAccount", (params) => NftAccount.__tnInvokeFootprint(params));
__tnRegisterValidate("NftAccount", (buffer, params) => NftAccount.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftAccount", (buffer) => { const result = NftAccount.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftInitializeMintArgs ----- */

const __tn_ir_NftInitializeMintArgs = {
  typeName: "NftInitializeMintArgs",
  root: { op: "const", value: 66n }
} as const;

export class NftInitializeMintArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftInitializeMintArgs {
    if (!buffer || buffer.length === undefined) throw new Error("NftInitializeMintArgs.__tnCreateView requires a Uint8Array");
    return new NftInitializeMintArgs(new Uint8Array(buffer));
  }

  static builder(): NftInitializeMintArgsBuilder {
    return new NftInitializeMintArgsBuilder();
  }

  static fromBuilder(builder: NftInitializeMintArgsBuilder): NftInitializeMintArgs | null {
    const buffer = builder.build();
    return NftInitializeMintArgs.from_array(buffer);
  }

  get_mint_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  get_mint_authority(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint_authority(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get mint_authority(): Pubkey {
    return this.get_mint_authority();
  }

  set mint_authority(value: Pubkey) {
    this.set_mint_authority(value);
  }

  get_seed(): Seed {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Seed.from_array(slice)!;
  }

  set_seed(value: Seed): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get seed(): Seed {
    return this.get_seed();
  }

  set seed(value: Seed) {
    this.set_seed(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftInitializeMintArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftInitializeMintArgs, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftInitializeMintArgs');
    }
    return __tnBigIntToNumber(irResult, 'NftInitializeMintArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 66) return { ok: false, code: "tn.buffer_too_small", consumed: 66 };
    return { ok: true, consumed: 66 };
  }

  static from_array(buffer: Uint8Array): NftInitializeMintArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftInitializeMintArgs(buffer);
  }

}

export class NftInitializeMintArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(66);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_mint_authority(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint_authority expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  set_seed(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("seed expects 32 bytes");
    this.buffer.set(value, 34);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftInitializeMintArgs", NftInitializeMintArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftInitializeMintArgs", NftInitializeMintArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftInitializeMintArgs {
    const view = NftInitializeMintArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftInitializeMintArgs");
    return view;
  }
}

__tnRegisterFootprint("NftInitializeMintArgs", (params) => NftInitializeMintArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("NftInitializeMintArgs", (buffer, params) => NftInitializeMintArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftInitializeMintArgs", (buffer) => { const result = NftInitializeMintArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftMintAccount ----- */

const __tn_ir_NftMintAccount = {
  typeName: "NftMintAccount",
  root: { op: "const", value: 48n }
} as const;

export class NftMintAccount {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftMintAccount {
    if (!buffer || buffer.length === undefined) throw new Error("NftMintAccount.__tnCreateView requires a Uint8Array");
    return new NftMintAccount(new Uint8Array(buffer));
  }

  static builder(): NftMintAccountBuilder {
    return new NftMintAccountBuilder();
  }

  static fromBuilder(builder: NftMintAccountBuilder): NftMintAccount | null {
    const buffer = builder.build();
    return NftMintAccount.from_array(buffer);
  }

  get_mint_authority(): Pubkey {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint_authority(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get mint_authority(): Pubkey {
    return this.get_mint_authority();
  }

  set mint_authority(value: Pubkey) {
    this.set_mint_authority(value);
  }

  get_supply(): bigint {
    const offset = 32;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_supply(value: bigint): void {
    const offset = 32;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get supply(): bigint {
    return this.get_supply();
  }

  set supply(value: bigint) {
    this.set_supply(value);
  }

  get_next_id(): bigint {
    const offset = 40;
    return this.view.getBigUint64(offset, true); /* little-endian */
  }

  set_next_id(value: bigint): void {
    const offset = 40;
    this.view.setBigUint64(offset, value, true); /* little-endian */
  }

  get next_id(): bigint {
    return this.get_next_id();
  }

  set next_id(value: bigint) {
    this.set_next_id(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftMintAccount.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftMintAccount, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftMintAccount');
    }
    return __tnBigIntToNumber(irResult, 'NftMintAccount::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 48) return { ok: false, code: "tn.buffer_too_small", consumed: 48 };
    return { ok: true, consumed: 48 };
  }

  static from_array(buffer: Uint8Array): NftMintAccount | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftMintAccount(buffer);
  }

}

export class NftMintAccountBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(48);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_mint_authority(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint_authority expects 32 bytes");
    this.buffer.set(value, 0);
    return this;
  }

  set_supply(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(32, cast, true);
    return this;
  }

  set_next_id(value: bigint): this {
    const cast = __tnToBigInt(value);
    this.view.setBigUint64(40, cast, true);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftMintAccount", NftMintAccount.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftMintAccount", NftMintAccount.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftMintAccount {
    const view = NftMintAccount.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftMintAccount");
    return view;
  }
}

__tnRegisterFootprint("NftMintAccount", (params) => NftMintAccount.__tnInvokeFootprint(params));
__tnRegisterValidate("NftMintAccount", (buffer, params) => NftMintAccount.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftMintAccount", (buffer) => { const result = NftMintAccount.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftProgramAccount ----- */

const __tn_ir_NftProgramAccount = {
  typeName: "NftProgramAccount",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 1n } }, right: { op: "align", alignment: 1, node: { op: "switch", tag: "NftProgramAccount::payload.account_type", cases: [{ value: 1, node: { op: "align", alignment: 1, node: { op: "const", value: 48n } } }, { value: 2, node: { op: "align", alignment: 1, node: { op: "const", value: 336n } } }] } } } }
} as const;

export class NftProgramAccount_payload_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): NftProgramAccount_payload_Inner {
    return new NftProgramAccount_payload_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftProgramAccount_payload_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    const tag = opts?.fieldContext?.["account_type"];
    if (tag !== undefined) {
      if (__tnTagEquals(tag, 1)) descriptor = { name: "mint_v1", tag: 1, payloadSize: 48 };
      if (__tnTagEquals(tag, 2)) descriptor = { name: "nft_v1", tag: 2, payloadSize: 336 };
    }
    return new NftProgramAccount_payload_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asMintV1(): NftMintAccount | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 1)) return null;
    return NftMintAccount.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asNftV1(): NftAccount | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 2)) return null;
    return NftAccount.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class NftProgramAccount {
  private view: DataView;
  private static readonly __tnFieldOffset_payload = 1;
  private __tnParams: NftProgramAccount.Params;

  private constructor(private buffer: Uint8Array, params?: NftProgramAccount.Params) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = NftProgramAccount.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("NftProgramAccount: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: NftProgramAccount.Params, fieldContext?: Record<string, number | bigint> }): NftProgramAccount {
    if (!buffer || buffer.length === undefined) throw new Error("NftProgramAccount.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = NftProgramAccount.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("NftProgramAccount.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new NftProgramAccount(new Uint8Array(buffer), params);
    return instance;
  }

  dynamicParams(): NftProgramAccount.Params {
    return this.__tnParams;
  }

  static builder(): NftProgramAccountBuilder {
    return new NftProgramAccountBuilder();
  }

  static fromBuilder(builder: NftProgramAccountBuilder): NftProgramAccount | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return NftProgramAccount.from_array(buffer, { params });
  }

  static readonly payloadVariantDescriptors = Object.freeze([
    {
      name: "mint_v1",
      tag: 1,
      payloadSize: 48,
      payloadType: "NftProgramAccount::payload::mint_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftMintAccount),
    },
    {
      name: "nft_v1",
      tag: 2,
      payloadSize: 336,
      payloadType: "NftProgramAccount::payload::nft_v1",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftAccount),
    },
  ] as const);

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: NftProgramAccount.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 1) {
      return null;
    }
    const __tnParam_payload_account_type = __tnToBigInt(view.getUint8(0));
    const __tnExtractedParams = NftProgramAccount.Params.fromValues({
      payload_account_type: __tnParam_payload_account_type,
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

  payloadVariant(): typeof NftProgramAccount.payloadVariantDescriptors[number] | null {
    const tag: number | bigint | null = this.get_account_type();
    return NftProgramAccount.payloadVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  payload(): NftProgramAccount_payload_Inner {
    const descriptor = this.payloadVariant();
    if (!descriptor) throw new Error("NftProgramAccount: unknown payload variant");
    const offset = NftProgramAccount.__tnFieldOffset_payload;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("NftProgramAccount: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    return NftProgramAccount_payload_Inner.__tnCreate(slice, descriptor, undefined);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftProgramAccount.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftProgramAccount, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(payload_account_type: number | bigint): bigint {
    const params = NftProgramAccount.Params.fromValues({
      payload_account_type: payload_account_type,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: NftProgramAccount.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["payload.account_type"] = params.payload_account_type;
    record["NftProgramAccount::payload.account_type"] = params.payload_account_type;
    return record;
  }

  static footprintIrFromParams(params: NftProgramAccount.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: NftProgramAccount.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftProgramAccount');
    return __tnBigIntToNumber(irResult, 'NftProgramAccount::footprintFromParams');
  }

  static footprintFromValues(input: { payload_account_type: number | bigint }): number {
    const params = NftProgramAccount.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: NftProgramAccount.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: NftProgramAccount.Params }): { ok: boolean; code?: string; consumed?: number; params?: NftProgramAccount.Params } {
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
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftProgramAccount::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftProgramAccount::validate') : undefined;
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
  case 1n: t3 = 48; break;
  case 2n: t3 = 336; break;
  default: return null;
}
if (t3 === null || c + t3 > b.length) return null; c += t3;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array, opts?: { params?: NftProgramAccount.Params }): NftProgramAccount | null {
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
    const state = new NftProgramAccount(buffer, cached);
    return state;
  }


}

export namespace NftProgramAccount {
  export type Params = {
    /** ABI path: payload.account_type */
    readonly payload_account_type: bigint;
  };

  export const ParamKeys = Object.freeze({
    payload_account_type: "payload.account_type",
  } as const);

  export const Params = {
    fromValues(input: { payload_account_type: number | bigint }): Params {
      return {
        payload_account_type: __tnToBigInt(input.payload_account_type),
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

  export function params(input: { payload_account_type: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class NftProgramAccountBuilder {
  private __tnPrefixBuffer: Uint8Array;
  private __tnPrefixView: DataView;
  private __tnField_account_type: number | null = null;
  private __tnPayload_payload: { descriptor: typeof NftProgramAccount.payloadVariantDescriptors[number]; bytes: Uint8Array } | null = null;
  private __tnCachedParams: NftProgramAccount.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: NftProgramAccount.Params | null = null;
  private __tnVariantSelector_payload?: __TnVariantSelectorResult<NftProgramAccountBuilder>;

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

  payload(): __TnVariantSelectorResult<NftProgramAccountBuilder> {
    if (!this.__tnVariantSelector_payload) {
      this.__tnVariantSelector_payload = __tnCreateVariantSelector(this, NftProgramAccount.payloadVariantDescriptors, (descriptor, payload) => {
        this.__tnPayload_payload = { descriptor, bytes: new Uint8Array(payload) };
        this.__tnAssign_account_type(descriptor.tag);
      });
    }
    return this.__tnVariantSelector_payload!;
  }

  build(): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_account_type === null) throw new Error("NftProgramAccountBuilder: field 'account_type' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("NftProgramAccountBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 1 + payloadLength;
    const footprintSize = NftProgramAccount.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_account_type === null) throw new Error("NftProgramAccountBuilder: field 'account_type' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("NftProgramAccountBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 1 + payloadLength;
    const footprintSize = NftProgramAccount.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    if (target.length - offset < size) throw new Error("NftProgramAccountBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): NftProgramAccount {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = NftProgramAccount.from_array(buffer, { params });
    if (!view) throw new Error("NftProgramAccountBuilder: failed to finalize view");
    return view;
  }

  finishView(): NftProgramAccount {
    return this.finish();
  }

  dynamicParams(): NftProgramAccount.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): NftProgramAccount.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = NftProgramAccount.Params.fromValues({
      payload_account_type: (() => { if (this.__tnField_account_type === null) throw new Error("NftProgramAccountBuilder: missing enum tag"); return __tnToBigInt(this.__tnField_account_type); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    if (this.__tnField_account_type === null) throw new Error("NftProgramAccountBuilder: field 'account_type' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("NftProgramAccountBuilder: payload variant not selected");
    const view = new DataView(target.buffer, target.byteOffset, target.byteLength);
    target.set(this.__tnPrefixBuffer, 0);
    view.setUint8(0, this.__tnField_account_type);
    target.set(this.__tnPayload_payload.bytes, 1);
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: NftProgramAccount.Params): void {
    const result = NftProgramAccount.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ NftProgramAccount }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("NftProgramAccount", (params) => NftProgramAccount.__tnInvokeFootprint(params));
__tnRegisterValidate("NftProgramAccount", (buffer, params) => NftProgramAccount.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftProgramAccount", (buffer) => { const result = NftProgramAccount.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftSetAuthorityArgs ----- */

const __tn_ir_NftSetAuthorityArgs = {
  typeName: "NftSetAuthorityArgs",
  root: { op: "const", value: 34n }
} as const;

export class NftSetAuthorityArgs {
  private view: DataView;

  private constructor(private buffer: Uint8Array) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftSetAuthorityArgs {
    if (!buffer || buffer.length === undefined) throw new Error("NftSetAuthorityArgs.__tnCreateView requires a Uint8Array");
    return new NftSetAuthorityArgs(new Uint8Array(buffer));
  }

  static builder(): NftSetAuthorityArgsBuilder {
    return new NftSetAuthorityArgsBuilder();
  }

  static fromBuilder(builder: NftSetAuthorityArgsBuilder): NftSetAuthorityArgs | null {
    const buffer = builder.build();
    return NftSetAuthorityArgs.from_array(buffer);
  }

  get_mint_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  get_new_authority(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_new_authority(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get new_authority(): Pubkey {
    return this.get_new_authority();
  }

  set new_authority(value: Pubkey) {
    this.set_new_authority(value);
  }

  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftSetAuthorityArgs.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftSetAuthorityArgs, buffer, __tnParams);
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
      throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftSetAuthorityArgs');
    }
    return __tnBigIntToNumber(irResult, 'NftSetAuthorityArgs::footprint');
  }

  static validate(buffer: Uint8Array, _opts?: { params?: never }): { ok: boolean; code?: string; consumed?: number } {
    if (buffer.length < 34) return { ok: false, code: "tn.buffer_too_small", consumed: 34 };
    return { ok: true, consumed: 34 };
  }

  static from_array(buffer: Uint8Array): NftSetAuthorityArgs | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    const validation = this.validate(buffer);
    if (!validation.ok) {
      return null;
    }
    return new NftSetAuthorityArgs(buffer);
  }

}

export class NftSetAuthorityArgsBuilder {
  private buffer: Uint8Array;
  private view: DataView;

  constructor() {
    this.buffer = new Uint8Array(34);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    return this;
  }

  set_new_authority(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("new_authority expects 32 bytes");
    this.buffer.set(value, 2);
    return this;
  }

  build(): Uint8Array {
    const buffer = this.buffer.slice();
    __tnBuilderValidateOrThrow("NftSetAuthorityArgs", NftSetAuthorityArgs.validate(buffer));
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    if (target.length - offset < this.buffer.length) throw new Error("target buffer too small");
    __tnBuilderValidateOrThrow("NftSetAuthorityArgs", NftSetAuthorityArgs.validate(this.buffer));
    target.set(this.buffer, offset);
    return target;
  }

  finish(): NftSetAuthorityArgs {
    const view = NftSetAuthorityArgs.from_array(this.buffer.slice());
    if (!view) throw new Error("failed to build NftSetAuthorityArgs");
    return view;
  }
}

__tnRegisterFootprint("NftSetAuthorityArgs", (params) => NftSetAuthorityArgs.__tnInvokeFootprint(params));
__tnRegisterValidate("NftSetAuthorityArgs", (buffer, params) => NftSetAuthorityArgs.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftSetAuthorityArgs", (buffer) => { const result = NftSetAuthorityArgs.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR StateProof ----- */

const __tn_ir_StateProof = {
  typeName: "StateProof",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 40n } }, right: { op: "align", alignment: 1, node: { op: "field", param: "proof_body.payload_size" } } } }
} as const;

export class StateProof_proof_body_existing_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;

  private constructor(private buffer: Uint8Array, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): StateProof_proof_body_existing_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("StateProof_proof_body_existing_Inner.__tnCreateView requires a Uint8Array");
    return new StateProof_proof_body_existing_Inner(new Uint8Array(buffer), opts?.fieldContext);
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
    throw new Error("StateProof_proof_body_existing_Inner: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "StateProof_proof_body_existing_Inner::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("StateProof_proof_body_existing_Inner: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  get_sibling_hashes_length(): number {
    return __tnCountNumber(__tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.0")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.1"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.2")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.3")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.4")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.5"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.6")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.7"))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.8")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.9"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.10")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.11")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.12")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.13"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.14")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.15")))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.16")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.17"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.18")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.19")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.20")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.21"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.22")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.23"))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.24")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.25"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.26")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.27")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.28")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.29"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.30")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.31"))))))));
  }

  get_sibling_hashes_at(index: number): Hash {
    const offset = 0;
    const slice = this.buffer.subarray((offset + index * 32), (offset + (index + 1) * 32));
    return Hash.from_array(slice)!;
  }

  get_sibling_hashes(): Hash[] {
    const len = this.get_sibling_hashes_length();
    const result: Hash[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_sibling_hashes_at(i));
    }
    return result;
  }

  set_sibling_hashes_at(index: number, value: Hash): void {
    const offset = 0;
    const slice = this.buffer.subarray(offset + index * 32, offset + (index + 1) * 32);
    slice.set(value['buffer']);
  }

  set_sibling_hashes(value: Hash[]): void {
    const len = Math.min(this.get_sibling_hashes_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_sibling_hashes_at(i, value[i]);
    }
  }

  get sibling_hashes(): Hash[] {
    return this.get_sibling_hashes();
  }

  set sibling_hashes(value: Hash[]) {
    this.set_sibling_hashes(value);
  }

}

export class StateProof_proof_body_updating_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;

  private constructor(private buffer: Uint8Array, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): StateProof_proof_body_updating_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("StateProof_proof_body_updating_Inner.__tnCreateView requires a Uint8Array");
    return new StateProof_proof_body_updating_Inner(new Uint8Array(buffer), opts?.fieldContext);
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
    throw new Error("StateProof_proof_body_updating_Inner: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "StateProof_proof_body_updating_Inner::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("StateProof_proof_body_updating_Inner: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  get_existing_leaf_hash(): Hash {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Hash.from_array(slice)!;
  }

  set_existing_leaf_hash(value: Hash): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get existing_leaf_hash(): Hash {
    return this.get_existing_leaf_hash();
  }

  set existing_leaf_hash(value: Hash) {
    this.set_existing_leaf_hash(value);
  }

  get_sibling_hashes_length(): number {
    return __tnCountNumber(__tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.0")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.1"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.2")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.3")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.4")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.5"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.6")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.7"))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.8")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.9"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.10")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.11")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.12")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.13"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.14")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.15")))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.16")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.17"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.18")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.19")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.20")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.21"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.22")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.23"))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.24")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.25"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.26")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.27")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.28")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.29"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.30")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.31"))))))));
  }

  get_sibling_hashes_at(index: number): Hash {
    const offset = 32;
    const slice = this.buffer.subarray((offset + index * 32), (offset + (index + 1) * 32));
    return Hash.from_array(slice)!;
  }

  get_sibling_hashes(): Hash[] {
    const len = this.get_sibling_hashes_length();
    const result: Hash[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_sibling_hashes_at(i));
    }
    return result;
  }

  set_sibling_hashes_at(index: number, value: Hash): void {
    const offset = 32;
    const slice = this.buffer.subarray(offset + index * 32, offset + (index + 1) * 32);
    slice.set(value['buffer']);
  }

  set_sibling_hashes(value: Hash[]): void {
    const len = Math.min(this.get_sibling_hashes_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_sibling_hashes_at(i, value[i]);
    }
  }

  get sibling_hashes(): Hash[] {
    return this.get_sibling_hashes();
  }

  set sibling_hashes(value: Hash[]) {
    this.set_sibling_hashes(value);
  }

}

export class StateProof_proof_body_creation_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;

  private constructor(private buffer: Uint8Array, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): StateProof_proof_body_creation_Inner {
    if (!buffer || buffer.length === undefined) throw new Error("StateProof_proof_body_creation_Inner.__tnCreateView requires a Uint8Array");
    return new StateProof_proof_body_creation_Inner(new Uint8Array(buffer), opts?.fieldContext);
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
    throw new Error("StateProof_proof_body_creation_Inner: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "StateProof_proof_body_creation_Inner::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("StateProof_proof_body_creation_Inner: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  get_existing_leaf_pubkey(): Pubkey {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_existing_leaf_pubkey(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get existing_leaf_pubkey(): Pubkey {
    return this.get_existing_leaf_pubkey();
  }

  set existing_leaf_pubkey(value: Pubkey) {
    this.set_existing_leaf_pubkey(value);
  }

  get_existing_leaf_hash(): Hash {
    const offset = 32;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Hash.from_array(slice)!;
  }

  set_existing_leaf_hash(value: Hash): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 32;
    this.buffer.set(sourceBytes, offset);
  }

  get existing_leaf_hash(): Hash {
    return this.get_existing_leaf_hash();
  }

  set existing_leaf_hash(value: Hash) {
    this.set_existing_leaf_hash(value);
  }

  get_sibling_hashes_length(): number {
    return __tnCountNumber(__tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.0")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.1"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.2")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.3")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.4")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.5"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.6")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.7"))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.8")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.9"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.10")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.11")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.12")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.13"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.14")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.15")))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.16")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.17"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.18")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.19")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.20")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.21"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.22")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.23"))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.24")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.25"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.26")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.27")))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.28")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.29"))), __tnU64Op("add", __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.30")), __tnU64Unary("popcount", this.__tnResolveFieldRefU64("hdr.path_bitset.bytes.31"))))))));
  }

  get_sibling_hashes_at(index: number): Hash {
    const offset = 64;
    const slice = this.buffer.subarray((offset + index * 32), (offset + (index + 1) * 32));
    return Hash.from_array(slice)!;
  }

  get_sibling_hashes(): Hash[] {
    const len = this.get_sibling_hashes_length();
    const result: Hash[] = [];
    for (let i = 0; i < len; i++) {
      result.push(this.get_sibling_hashes_at(i));
    }
    return result;
  }

  set_sibling_hashes_at(index: number, value: Hash): void {
    const offset = 64;
    const slice = this.buffer.subarray(offset + index * 32, offset + (index + 1) * 32);
    slice.set(value['buffer']);
  }

  set_sibling_hashes(value: Hash[]): void {
    const len = Math.min(this.get_sibling_hashes_length(), value.length);
    for (let i = 0; i < len; i++) {
      this.set_sibling_hashes_at(i, value[i]);
    }
  }

  get sibling_hashes(): Hash[] {
    return this.get_sibling_hashes();
  }

  set sibling_hashes(value: Hash[]) {
    this.set_sibling_hashes(value);
  }

}

export class StateProof_proof_body_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): StateProof_proof_body_Inner {
    return new StateProof_proof_body_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): StateProof_proof_body_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    return new StateProof_proof_body_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asExisting(): StateProof_proof_body_existing_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 0)) return null;
    return StateProof_proof_body_existing_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asUpdating(): StateProof_proof_body_updating_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 1)) return null;
    return StateProof_proof_body_updating_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asCreation(): StateProof_proof_body_creation_Inner | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 2)) return null;
    return StateProof_proof_body_creation_Inner.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class StateProof {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private static readonly __tnFieldOffset_proof_body = 40;
  private __tnParams: StateProof.Params;
  private __tnDerivedParams: Record<string, bigint> | null = null;

  private constructor(private buffer: Uint8Array, params?: StateProof.Params, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = StateProof.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("StateProof: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
      this.__tnDerivedParams = derived.derived;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: StateProof.Params, fieldContext?: Record<string, number | bigint> }): StateProof {
    if (!buffer || buffer.length === undefined) throw new Error("StateProof.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    let derivedRecord: Record<string, bigint> | null = null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = StateProof.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("StateProof.__tnCreateView: failed to derive params");
      params = derived.params;
      derivedRecord = derived.derived;
    }
    const instance = new StateProof(new Uint8Array(buffer), params, opts?.fieldContext);
    if (derivedRecord) instance.__tnDerivedParams = derivedRecord;
    return instance;
  }

  dynamicParams(): StateProof.Params {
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
    throw new Error("StateProof: field reference '" + path + "' is not available; provide fieldContext when creating this view");
  }

  private __tnResolveFieldRef(path: string): number {
    const value = this.__tnResolveFieldRefRaw(path);
    return typeof value === "bigint" ? __tnBigIntToNumber(value, "StateProof::__tnResolveFieldRef") : value;
  }

  private __tnResolveFieldRefU64(path: string): bigint {
    return __tnU64(__tnToBigInt(this.__tnResolveFieldRefRaw(path)));
  }

  private __tnResolveContextU64(path: string): bigint {
    if (this.__tnFieldContext && Object.prototype.hasOwnProperty.call(this.__tnFieldContext, path)) return __tnU64(__tnToBigInt(this.__tnFieldContext[path]));
    throw new Error("StateProof: enclosing field '" + path + "' is not available; provide fieldContext when creating this view");
  }

  static builder(): StateProofBuilder {
    return new StateProofBuilder();
  }

  static fromBuilder(builder: StateProofBuilder): StateProof | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return StateProof.from_array(buffer, { params });
  }

  static readonly proof_bodyVariantDescriptors = Object.freeze([
    {
      name: "existing",
      tag: 0,
      payloadSize: null,
      payloadType: "StateProof::proof_body::existing",
      createPayloadBuilder: () => null,
    },
    {
      name: "updating",
      tag: 1,
      payloadSize: null,
      payloadType: "StateProof::proof_body::updating",
      createPayloadBuilder: () => null,
    },
    {
      name: "creation",
      tag: 2,
      payloadSize: null,
      payloadType: "StateProof::proof_body::creation",
      createPayloadBuilder: () => null,
    },
  ] as const);

  static __tnComputeSequentialLayout(view: DataView, buffer: Uint8Array): { params: Record<string, bigint> | null; offsets: Record<string, number> | null; derived: Record<string, bigint> | null } | null {
    const derived: Record<string, bigint> = Object.create(null);
    const __tnLength = buffer.length;
    let __tnParamSeq_proof_body_payload_size: bigint | null = null;
    let __tnCursorMutable = 0;
    if (__tnLength < 8) return null;
    const __tnRef_hdr_type_slot = view.getBigUint64(0, true);
    if (__tnCursorMutable + 40 > __tnLength) return null;
    __tnCursorMutable += 40;
    const __tnEnumTagChecked_proof_body = __tnU64Op("and", __tnU64Op("shr", __tnU64(__tnToBigInt(__tnRef_hdr_type_slot)), 62n), 3n);
    if (__tnEnumTagChecked_proof_body === null) return null;
    const __tnEnumTagValue_proof_body = __tnEnumTagChecked_proof_body;
    let __tnEnumSize_proof_body = 0;
    switch (__tnToBigInt(__tnEnumTagValue_proof_body)) {
      case 0n: break;
      case 1n: break;
      case 2n: break;
      default: return null;
    }
    if (__tnCursorMutable > __tnLength) return null;
    __tnEnumSize_proof_body = __tnLength - __tnCursorMutable;
    __tnCursorMutable = __tnLength;
    derived["StateProof__proof_body_computed_tag"] = __tnToBigInt(__tnEnumTagValue_proof_body);
    __tnParamSeq_proof_body_payload_size = __tnToBigInt(__tnEnumSize_proof_body);
    const params: Record<string, bigint> = Object.create(null);
    if (__tnParamSeq_proof_body_payload_size === null) return null;
    params["proof_body_payload_size"] = __tnParamSeq_proof_body_payload_size as bigint;
    return { params, offsets: null, derived: derived };
  }

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: StateProof.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 8) {
      return null;
    }
    const __tnParam_proof_body_hdr_type_slot = __tnToBigInt(view.getBigUint64(0, true));
    const __tnLayout = StateProof.__tnComputeSequentialLayout(view, buffer);
    if (!__tnLayout || !__tnLayout.params) return null;
    const __tnSeqParams = __tnLayout.params;
    const __tnParamSeq_proof_body_payload_size = __tnSeqParams["proof_body_payload_size"];
    if (__tnParamSeq_proof_body_payload_size === undefined) return null;
    const __tnExtractedParams = StateProof.Params.fromValues({
      proof_body_hdr_type_slot: __tnParam_proof_body_hdr_type_slot,
      proof_body_payload_size: __tnParamSeq_proof_body_payload_size as bigint,
    });
    return { params: __tnExtractedParams, derived: (__tnLayout && __tnLayout.derived ? __tnLayout.derived : null) };
  }

  private __tnEnsureDerivedParams(): Record<string, bigint> | null {
    if (this.__tnDerivedParams) return this.__tnDerivedParams;
    const layout = StateProof.__tnComputeSequentialLayout(this.view, this.buffer);
    if (!layout || !layout.derived) return null;
    this.__tnDerivedParams = layout.derived;
    return this.__tnDerivedParams;
  }

  private __tnReadDerivedParam(key: string): number | null {
    const params = this.__tnEnsureDerivedParams();
    if (!params) return null;
    const value = params[key];
    if (value === undefined) return null;
    return __tnBigIntToNumber(value, "StateProof::__tnReadDerivedParam");
  }

  private __tnReadDerivedParamU64(key: string): bigint | null {
    const params = this.__tnEnsureDerivedParams();
    const value = params ? params[key] : undefined;
    return value === undefined ? null : value;
  }

  get_hdr(): StateProofHeader {
    const offset = 0;
    const slice = this.buffer.subarray(offset, offset + 40);
    return StateProofHeader.from_array(slice)!;
  }

  set_hdr(value: StateProofHeader): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 0;
    this.buffer.set(sourceBytes, offset);
  }

  get hdr(): StateProofHeader {
    return this.get_hdr();
  }

  set hdr(value: StateProofHeader) {
    this.set_hdr(value);
  }

  get_proof_body_computed_tag(): number {
    let tag = this.__tnReadDerivedParam("StateProof__proof_body_computed_tag");
    if (tag === null) {
      tag = (__tnTagNumber(__tnU64Op("and", __tnU64Op("shr", this.__tnResolveFieldRefU64("hdr.type_slot"), 62n), 3n)));
    }
    return tag;
  }

  proofBodyVariant(): typeof StateProof.proof_bodyVariantDescriptors[number] | null {
    let tag: number | bigint | null = this.__tnReadDerivedParamU64("StateProof__proof_body_computed_tag");
    if (tag === null) tag = __tnU64Op("and", __tnU64Op("shr", this.__tnResolveFieldRefU64("hdr.type_slot"), 62n), 3n);
    return StateProof.proof_bodyVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  proof_body(): StateProof_proof_body_Inner {
    const descriptor = this.proofBodyVariant();
    if (!descriptor) throw new Error("StateProof: unknown proof_body variant");
    const offset = StateProof.__tnFieldOffset_proof_body;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("StateProof: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    const __tnAutoContext: Record<string, number | bigint> = {
      "hdr.path_bitset.bytes.0": this.view.getUint8(8),
      "hdr.path_bitset.bytes.1": this.view.getUint8(9),
      "hdr.path_bitset.bytes.10": this.view.getUint8(18),
      "hdr.path_bitset.bytes.11": this.view.getUint8(19),
      "hdr.path_bitset.bytes.12": this.view.getUint8(20),
      "hdr.path_bitset.bytes.13": this.view.getUint8(21),
      "hdr.path_bitset.bytes.14": this.view.getUint8(22),
      "hdr.path_bitset.bytes.15": this.view.getUint8(23),
      "hdr.path_bitset.bytes.16": this.view.getUint8(24),
      "hdr.path_bitset.bytes.17": this.view.getUint8(25),
      "hdr.path_bitset.bytes.18": this.view.getUint8(26),
      "hdr.path_bitset.bytes.19": this.view.getUint8(27),
      "hdr.path_bitset.bytes.2": this.view.getUint8(10),
      "hdr.path_bitset.bytes.20": this.view.getUint8(28),
      "hdr.path_bitset.bytes.21": this.view.getUint8(29),
      "hdr.path_bitset.bytes.22": this.view.getUint8(30),
      "hdr.path_bitset.bytes.23": this.view.getUint8(31),
      "hdr.path_bitset.bytes.24": this.view.getUint8(32),
      "hdr.path_bitset.bytes.25": this.view.getUint8(33),
      "hdr.path_bitset.bytes.26": this.view.getUint8(34),
      "hdr.path_bitset.bytes.27": this.view.getUint8(35),
      "hdr.path_bitset.bytes.28": this.view.getUint8(36),
      "hdr.path_bitset.bytes.29": this.view.getUint8(37),
      "hdr.path_bitset.bytes.3": this.view.getUint8(11),
      "hdr.path_bitset.bytes.30": this.view.getUint8(38),
      "hdr.path_bitset.bytes.31": this.view.getUint8(39),
      "hdr.path_bitset.bytes.4": this.view.getUint8(12),
      "hdr.path_bitset.bytes.5": this.view.getUint8(13),
      "hdr.path_bitset.bytes.6": this.view.getUint8(14),
      "hdr.path_bitset.bytes.7": this.view.getUint8(15),
      "hdr.path_bitset.bytes.8": this.view.getUint8(16),
      "hdr.path_bitset.bytes.9": this.view.getUint8(17),
    };
    const __tnMergedContext = this.__tnFieldContext ? { ...__tnAutoContext, ...this.__tnFieldContext } : __tnAutoContext;
    return StateProof_proof_body_Inner.__tnCreate(slice, descriptor, __tnMergedContext);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_StateProof.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_StateProof, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint): bigint {
    const params = StateProof.Params.fromValues({
      proof_body_hdr_type_slot: proof_body_hdr_type_slot,
      proof_body_payload_size: proof_body_payload_size,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: StateProof.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof_body.hdr.type_slot"] = params.proof_body_hdr_type_slot;
    record["proof_body.payload_size"] = params.proof_body_payload_size;
    return record;
  }

  static footprintIrFromParams(params: StateProof.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: StateProof.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for StateProof');
    return __tnBigIntToNumber(irResult, 'StateProof::footprintFromParams');
  }

  static footprintFromValues(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): number {
    const params = StateProof.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: StateProof.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: StateProof.Params }): { ok: boolean; code?: string; consumed?: number; params?: StateProof.Params } {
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
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'StateProof::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'StateProof::validate') : undefined;
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed, params };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
const s2 = c;
if (c + 8 > b.length) return null; const x3 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const s4 = c;
const av5 = v; const ao6 = c;
if (c + 32 > b.length) return null; c += 32;
void s4;
void s2;
let t7: number | null = null;
switch ((__tnU64Op("and", __tnU64Op("shr", x3, 62n), 3n)) as bigint | null) {
  case 0n: t7 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s8 = c;
const n9 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 31))))))))); if (n9 === null || n9 < 0n) return null;
if (BigInt(c) + n9 * 32n > BigInt(b.length)) return null; c += Number(n9 * 32n);
void s8;
return c; })(b.subarray(c)); break;
  case 1n: t7 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s10 = c;
const s11 = c;
const av12 = v; const ao13 = c;
if (c + 32 > b.length) return null; c += 32;
void s11;
const n14 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 31))))))))); if (n14 === null || n14 < 0n) return null;
if (BigInt(c) + n14 * 32n > BigInt(b.length)) return null; c += Number(n14 * 32n);
void s10;
return c; })(b.subarray(c)); break;
  case 2n: t7 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s15 = c;
const s16 = c;
const av17 = v; const ao18 = c;
if (c + 32 > b.length) return null; c += 32;
void s16;
const s19 = c;
const av20 = v; const ao21 = c;
if (c + 32 > b.length) return null; c += 32;
void s19;
const n22 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av5.getUint8(ao6 + 31))))))))); if (n22 === null || n22 < 0n) return null;
if (BigInt(c) + n22 * 32n > BigInt(b.length)) return null; c += Number(n22 * 32n);
void s15;
return c; })(b.subarray(c)); break;
  default: return null;
}
if (t7 === null || c + t7 > b.length) return null; c += t7;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array, opts?: { params?: StateProof.Params }): StateProof | null {
    if (!buffer || buffer.length === undefined) {
      return null;
    }
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    let params = opts?.params ?? null;
    let derivedRecord: Record<string, bigint> | null = null;
    if (!params) {
      const derived = this.__tnExtractParams(view, buffer);
      if (!derived) return null;
      params = derived.params;
      derivedRecord = derived.derived;
    }
    const validation = this.validate(buffer, { params });
    if (!validation.ok) {
      return null;
    }
    const cached = validation.params ?? params;
    const state = new StateProof(buffer, cached);
    if (derivedRecord) state.__tnDerivedParams = derivedRecord;
    return state;
  }


}

export namespace StateProof {
  export type Params = {
    /** ABI path: proof_body.hdr.type_slot */
    readonly proof_body_hdr_type_slot: bigint;
    /** ABI path: proof_body.payload_size */
    readonly proof_body_payload_size: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_body_hdr_type_slot: "proof_body.hdr.type_slot",
    proof_body_payload_size: "proof_body.payload_size",
  } as const);

  export const Params = {
    fromValues(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): Params {
      return {
        proof_body_hdr_type_slot: __tnToBigInt(input.proof_body_hdr_type_slot),
        proof_body_payload_size: __tnToBigInt(input.proof_body_payload_size),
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

  export function params(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class StateProofBuilder {
  private __tnPrefixBuffer: Uint8Array;
  private __tnPrefixView: DataView;
  private __tnPayload_proof_body: { descriptor: typeof StateProof.proof_bodyVariantDescriptors[number]; bytes: Uint8Array } | null = null;
  private __tnCachedParams: StateProof.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: StateProof.Params | null = null;
  private __tnVariantSelector_proof_body?: __TnVariantSelectorResult<StateProofBuilder>;

  constructor() {
    this.__tnPrefixBuffer = new Uint8Array(40);
    this.__tnPrefixView = new DataView(this.__tnPrefixBuffer.buffer, this.__tnPrefixBuffer.byteOffset, this.__tnPrefixBuffer.byteLength);
  }

  set_hdr(value: Uint8Array): this {
    if (value.length !== 40) throw new Error("hdr expects 40 bytes");
    this.__tnPrefixBuffer.set(value, 0);
    this.__tnInvalidate();
    return this;
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  proof_body(): __TnVariantSelectorResult<StateProofBuilder> {
    if (!this.__tnVariantSelector_proof_body) {
      this.__tnVariantSelector_proof_body = __tnCreateVariantSelector(this, StateProof.proof_bodyVariantDescriptors, (descriptor, payload) => {
        this.__tnPayload_proof_body = { descriptor, bytes: new Uint8Array(payload) };
        this.__tnInvalidate();
      });
    }
    return this.__tnVariantSelector_proof_body!;
  }

  build(): Uint8Array {
    const params = this.__tnComputeParams();
    if (!this.__tnPayload_proof_body) throw new Error("StateProofBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_proof_body.bytes.length;
    const requiredSize = 40 + payloadLength;
    const footprintSize = StateProof.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const params = this.__tnComputeParams();
    if (!this.__tnPayload_proof_body) throw new Error("StateProofBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_proof_body.bytes.length;
    const requiredSize = 40 + payloadLength;
    const footprintSize = StateProof.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    if (target.length - offset < size) throw new Error("StateProofBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): StateProof {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = StateProof.from_array(buffer, { params });
    if (!view) throw new Error("StateProofBuilder: failed to finalize view");
    return view;
  }

  finishView(): StateProof {
    return this.finish();
  }

  dynamicParams(): StateProof.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): StateProof.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = StateProof.Params.fromValues({
      proof_body_hdr_type_slot: (() => { const slice = this.__tnPrefixBuffer.subarray(0, 40); const header = StateProofHeader.from_array(slice); if (!header) throw new Error("StateProofBuilder: field 'hdr' must be set before build"); return __tnToBigInt(header.get_type_slot()); })(),
      proof_body_payload_size: (() => { if (!this.__tnPayload_proof_body) throw new Error("StateProofBuilder: payload 'proof_body' must be selected before build"); return __tnToBigInt(this.__tnPayload_proof_body.bytes.length); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    if (!this.__tnPayload_proof_body) throw new Error("StateProofBuilder: payload variant not selected");
    const view = new DataView(target.buffer, target.byteOffset, target.byteLength);
    target.set(this.__tnPrefixBuffer, 0);
    target.set(this.__tnPayload_proof_body.bytes, 40);
    const __tnLayout = StateProof.__tnComputeSequentialLayout(view, target);
    if (!__tnLayout || !__tnLayout.derived) throw new Error("StateProofBuilder: failed to derive enum tag");
    const __tnDerivedTagValue = __tnLayout.derived["StateProof__proof_body_computed_tag"];
    if (__tnDerivedTagValue === undefined) throw new Error("StateProofBuilder: computed enum tag missing");
    const __tnDerivedTag = __tnBigIntToNumber(__tnDerivedTagValue, "StateProofBuilder::__tnWriteInto");
    const __tnExpectedTag = this.__tnPayload_proof_body!.descriptor.tag;
    if (__tnDerivedTag !== __tnExpectedTag) throw new Error("StateProofBuilder: computed enum tag does not match selected variant");
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: StateProof.Params): void {
    const result = StateProof.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ StateProof }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("StateProof", (params) => StateProof.__tnInvokeFootprint(params));
__tnRegisterValidate("StateProof", (buffer, params) => StateProof.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("StateProof", (buffer) => { const result = StateProof.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftInitializeMintWithProof ----- */

const __tn_ir_NftInitializeMintWithProof = {
  typeName: "NftInitializeMintWithProof",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 32n } } }, right: { op: "align", alignment: 1, node: { op: "call", typeName: "StateProof", args: [{ name: "proof_body.hdr.type_slot", source: "proof_body.hdr.type_slot" }, { name: "proof_body.payload_size", source: "proof_body.payload_size" }] } } } }
} as const;

export class NftInitializeMintWithProof {
  private view: DataView;
  private __tnParams: NftInitializeMintWithProof.Params;

  private constructor(private buffer: Uint8Array, params?: NftInitializeMintWithProof.Params) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = NftInitializeMintWithProof.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("NftInitializeMintWithProof: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: NftInitializeMintWithProof.Params, fieldContext?: Record<string, number | bigint> }): NftInitializeMintWithProof {
    if (!buffer || buffer.length === undefined) throw new Error("NftInitializeMintWithProof.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = NftInitializeMintWithProof.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("NftInitializeMintWithProof.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new NftInitializeMintWithProof(new Uint8Array(buffer), params);
    return instance;
  }

  dynamicParams(): NftInitializeMintWithProof.Params {
    return this.__tnParams;
  }

  static builder(): NftInitializeMintWithProofBuilder {
    return new NftInitializeMintWithProofBuilder();
  }

  static fromBuilder(builder: NftInitializeMintWithProofBuilder): NftInitializeMintWithProof | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return NftInitializeMintWithProof.from_array(buffer, { params });
  }

  static __tnComputeSequentialLayout(view: DataView, buffer: Uint8Array): { params: Record<string, bigint> | null; offsets: Record<string, number> | null; derived: Record<string, bigint> | null } | null {
    const __tnLength = buffer.length;
    let __tnParamSeq_proof_body_hdr_type_slot: bigint | null = null;
    let __tnParamSeq_proof_body_payload_size: bigint | null = null;
    let __tnFieldValue_mint_account_idx: number | null = null;
    let __tnCursorMutable = 0;
    if (__tnCursorMutable + 2 > __tnLength) return null;
    const __tnRead_mint_account_idx = view.getUint16(__tnCursorMutable, true);
    __tnFieldValue_mint_account_idx = __tnRead_mint_account_idx;
    __tnCursorMutable += 2;
    if (__tnCursorMutable + 32 > __tnLength) return null;
    __tnCursorMutable += 32;
    if (__tnCursorMutable + 32 > __tnLength) return null;
    __tnCursorMutable += 32;
    const __tnTyperefResult_state_proof = __tnInvokeDynamicValidate("StateProof", buffer.subarray(__tnCursorMutable));
    if (!__tnTyperefResult_state_proof.ok || __tnTyperefResult_state_proof.consumed === undefined) return null;
    const __tnTyperefParams_state_proof = __tnTyperefResult_state_proof.params ?? null;
    if (!__tnTyperefParams_state_proof || __tnTyperefParams_state_proof["proof_body_hdr_type_slot"] === undefined) return null;
    __tnParamSeq_proof_body_hdr_type_slot = __tnTyperefParams_state_proof["proof_body_hdr_type_slot"];
    if (!__tnTyperefParams_state_proof || __tnTyperefParams_state_proof["proof_body_payload_size"] === undefined) return null;
    __tnParamSeq_proof_body_payload_size = __tnTyperefParams_state_proof["proof_body_payload_size"];
    __tnCursorMutable += __tnBigIntToNumber(__tnTyperefResult_state_proof.consumed, "NftInitializeMintWithProof::state_proof");
    const params: Record<string, bigint> = Object.create(null);
    if (__tnParamSeq_proof_body_hdr_type_slot === null) return null;
    params["proof_body_hdr_type_slot"] = __tnParamSeq_proof_body_hdr_type_slot as bigint;
    if (__tnParamSeq_proof_body_payload_size === null) return null;
    params["proof_body_payload_size"] = __tnParamSeq_proof_body_payload_size as bigint;
    return { params, offsets: null, derived: null };
  }

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: NftInitializeMintWithProof.Params; derived: Record<string, bigint> | null } | null {
    const __tnLayout = NftInitializeMintWithProof.__tnComputeSequentialLayout(view, buffer);
    if (!__tnLayout || !__tnLayout.params) return null;
    const __tnSeqParams = __tnLayout.params;
    const __tnParamSeq_proof_body_hdr_type_slot = __tnSeqParams["proof_body_hdr_type_slot"];
    if (__tnParamSeq_proof_body_hdr_type_slot === undefined) return null;
    const __tnParamSeq_proof_body_payload_size = __tnSeqParams["proof_body_payload_size"];
    if (__tnParamSeq_proof_body_payload_size === undefined) return null;
    const __tnExtractedParams = NftInitializeMintWithProof.Params.fromValues({
      proof_body_hdr_type_slot: __tnParamSeq_proof_body_hdr_type_slot as bigint,
      proof_body_payload_size: __tnParamSeq_proof_body_payload_size as bigint,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_mint_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  get_mint_authority(): Pubkey {
    const offset = 2;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Pubkey.from_array(slice)!;
  }

  set_mint_authority(value: Pubkey): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 2;
    this.buffer.set(sourceBytes, offset);
  }

  get mint_authority(): Pubkey {
    return this.get_mint_authority();
  }

  set mint_authority(value: Pubkey) {
    this.set_mint_authority(value);
  }

  get_seed(): Seed {
    const offset = 34;
    const slice = this.buffer.subarray(offset, offset + 32);
    return Seed.from_array(slice)!;
  }

  set_seed(value: Seed): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 34;
    this.buffer.set(sourceBytes, offset);
  }

  get seed(): Seed {
    return this.get_seed();
  }

  set seed(value: Seed) {
    this.set_seed(value);
  }

  get_state_proof(): StateProof {
    const offset = 66;
    const tail = this.buffer.subarray(offset);
    const validation = StateProof.validate(tail);
    if (!validation.ok || validation.consumed === undefined) {
      throw new Error("NftInitializeMintWithProof: failed to read field 'state_proof' (invalid nested payload)");
    }
    const length = validation.consumed;
    const slice = tail.subarray(0, length);
    const opts = validation.params ? { params: validation.params } : undefined;
    return StateProof.from_array(slice, opts)!;
  }

  set_state_proof(value: StateProof): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 66;
    this.buffer.set(sourceBytes, offset);
  }

  get state_proof(): StateProof {
    return this.get_state_proof();
  }

  set state_proof(value: StateProof) {
    this.set_state_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftInitializeMintWithProof.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftInitializeMintWithProof, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint): bigint {
    const params = NftInitializeMintWithProof.Params.fromValues({
      proof_body_hdr_type_slot: proof_body_hdr_type_slot,
      proof_body_payload_size: proof_body_payload_size,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: NftInitializeMintWithProof.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof_body.hdr.type_slot"] = params.proof_body_hdr_type_slot;
    record["proof_body.payload_size"] = params.proof_body_payload_size;
    return record;
  }

  static footprintIrFromParams(params: NftInitializeMintWithProof.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: NftInitializeMintWithProof.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftInitializeMintWithProof');
    return __tnBigIntToNumber(irResult, 'NftInitializeMintWithProof::footprintFromParams');
  }

  static footprintFromValues(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): number {
    const params = NftInitializeMintWithProof.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: NftInitializeMintWithProof.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: NftInitializeMintWithProof.Params }): { ok: boolean; code?: string; consumed?: number; params?: NftInitializeMintWithProof.Params } {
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
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftInitializeMintWithProof::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftInitializeMintWithProof::validate') : undefined;
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed, params };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
if (c + 2 > b.length) return null; const x2 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const s3 = c;
const av4 = v; const ao5 = c;
if (c + 32 > b.length) return null; c += 32;
void s3;
const s6 = c;
const av7 = v; const ao8 = c;
if (c + 32 > b.length) return null; c += 32;
void s6;
const s9 = c;
const s10 = c;
if (c + 8 > b.length) return null; const x11 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const s12 = c;
const av13 = v; const ao14 = c;
if (c + 32 > b.length) return null; c += 32;
void s12;
void s10;
let t15: number | null = null;
switch ((__tnU64Op("and", __tnU64Op("shr", x11, 62n), 3n)) as bigint | null) {
  case 0n: t15 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s16 = c;
const n17 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 31))))))))); if (n17 === null || n17 < 0n) return null;
if (BigInt(c) + n17 * 32n > BigInt(b.length)) return null; c += Number(n17 * 32n);
void s16;
return c; })(b.subarray(c)); break;
  case 1n: t15 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s18 = c;
const s19 = c;
const av20 = v; const ao21 = c;
if (c + 32 > b.length) return null; c += 32;
void s19;
const n22 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 31))))))))); if (n22 === null || n22 < 0n) return null;
if (BigInt(c) + n22 * 32n > BigInt(b.length)) return null; c += Number(n22 * 32n);
void s18;
return c; })(b.subarray(c)); break;
  case 2n: t15 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s23 = c;
const s24 = c;
const av25 = v; const ao26 = c;
if (c + 32 > b.length) return null; c += 32;
void s24;
const s27 = c;
const av28 = v; const ao29 = c;
if (c + 32 > b.length) return null; c += 32;
void s27;
const n30 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 31))))))))); if (n30 === null || n30 < 0n) return null;
if (BigInt(c) + n30 * 32n > BigInt(b.length)) return null; c += Number(n30 * 32n);
void s23;
return c; })(b.subarray(c)); break;
  default: return null;
}
if (t15 === null || c + t15 > b.length) return null; c += t15;
void s9;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array, opts?: { params?: NftInitializeMintWithProof.Params }): NftInitializeMintWithProof | null {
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
    const state = new NftInitializeMintWithProof(buffer, cached);
    return state;
  }


}

export namespace NftInitializeMintWithProof {
  export type Params = {
    /** ABI path: proof_body.hdr.type_slot */
    readonly proof_body_hdr_type_slot: bigint;
    /** ABI path: proof_body.payload_size */
    readonly proof_body_payload_size: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_body_hdr_type_slot: "proof_body.hdr.type_slot",
    proof_body_payload_size: "proof_body.payload_size",
  } as const);

  export const Params = {
    fromValues(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): Params {
      return {
        proof_body_hdr_type_slot: __tnToBigInt(input.proof_body_hdr_type_slot),
        proof_body_payload_size: __tnToBigInt(input.proof_body_payload_size),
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

  export function params(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class NftInitializeMintWithProofBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: NftInitializeMintWithProof.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: NftInitializeMintWithProof.Params | null = null;
  private __tnTail_state_proof: Uint8Array | null = null;
  private __tnTailParams_state_proof: Record<string, bigint> | null = null;

  constructor() {
    this.buffer = new Uint8Array(66);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_mint_authority(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("mint_authority expects 32 bytes");
    this.buffer.set(value, 2);
    this.__tnInvalidate();
    return this;
  }

  set_seed(value: Uint8Array): this {
    if (value.length !== 32) throw new Error("seed expects 32 bytes");
    this.buffer.set(value, 34);
    this.__tnInvalidate();
    return this;
  }

  set_state_proof(value: StateProof | __TnStructFieldInput): this {
    const bytes = __tnResolveStructFieldInput(value as __TnStructFieldInput, "NftInitializeMintWithProofBuilder::state_proof");
    const validation = __tnInvokeDynamicValidate("StateProof", bytes);
    if (!validation.ok || validation.consumed === undefined) throw new Error("NftInitializeMintWithProofBuilder: field 'state_proof' failed validation");
    if (__tnBigIntToNumber(validation.consumed, "NftInitializeMintWithProofBuilder::state_proof") !== bytes.length) throw new Error("NftInitializeMintWithProofBuilder: field 'state_proof' validation did not consume the full buffer");
    this.__tnTail_state_proof = bytes;
    this.__tnTailParams_state_proof = validation.params ?? null;
    this.__tnInvalidate();
    return this;
  }

  private __tnSyncLengths(): void {
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = NftInitializeMintWithProof.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = NftInitializeMintWithProof.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("NftInitializeMintWithProofBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): NftInitializeMintWithProof {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = NftInitializeMintWithProof.from_array(buffer, { params });
    if (!view) throw new Error("NftInitializeMintWithProofBuilder: failed to finalize view");
    return view;
  }

  finishView(): NftInitializeMintWithProof {
    return this.finish();
  }

  dynamicParams(): NftInitializeMintWithProof.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): NftInitializeMintWithProof.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = NftInitializeMintWithProof.Params.fromValues({
      proof_body_hdr_type_slot: (() => { const params = this.__tnTailParams_state_proof; if (!params || params["proof_body_hdr_type_slot"] === undefined) throw new Error("NftInitializeMintWithProofBuilder: field 'state_proof' must be written before computing params"); return params["proof_body_hdr_type_slot"]; })(),
      proof_body_payload_size: (() => { const params = this.__tnTailParams_state_proof; if (!params || params["proof_body_payload_size"] === undefined) throw new Error("NftInitializeMintWithProofBuilder: field 'state_proof' must be written before computing params"); return params["proof_body_payload_size"]; })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_state_proof_bytes = this.__tnTail_state_proof;
    if (!__tnLocal_state_proof_bytes) throw new Error("NftInitializeMintWithProofBuilder: field 'state_proof' must be written before build");
    target.set(__tnLocal_state_proof_bytes, cursor);
    cursor += __tnLocal_state_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: NftInitializeMintWithProof.Params): void {
    const result = NftInitializeMintWithProof.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ NftInitializeMintWithProof }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("NftInitializeMintWithProof", (params) => NftInitializeMintWithProof.__tnInvokeFootprint(params));
__tnRegisterValidate("NftInitializeMintWithProof", (buffer, params) => NftInitializeMintWithProof.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftInitializeMintWithProof", (buffer) => { const result = NftInitializeMintWithProof.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftMintToWithProof ----- */

const __tn_ir_NftMintToWithProof = {
  typeName: "NftMintToWithProof",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "add", left: { op: "add", left: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 2n } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 2n } } }, right: { op: "align", alignment: 1, node: { op: "const", value: 264n } } }, right: { op: "align", alignment: 1, node: { op: "call", typeName: "StateProof", args: [{ name: "proof_body.hdr.type_slot", source: "proof_body.hdr.type_slot" }, { name: "proof_body.payload_size", source: "proof_body.payload_size" }] } } } }
} as const;

export class NftMintToWithProof {
  private view: DataView;
  private __tnParams: NftMintToWithProof.Params;

  private constructor(private buffer: Uint8Array, params?: NftMintToWithProof.Params) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = NftMintToWithProof.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("NftMintToWithProof: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: NftMintToWithProof.Params, fieldContext?: Record<string, number | bigint> }): NftMintToWithProof {
    if (!buffer || buffer.length === undefined) throw new Error("NftMintToWithProof.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = NftMintToWithProof.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("NftMintToWithProof.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new NftMintToWithProof(new Uint8Array(buffer), params);
    return instance;
  }

  dynamicParams(): NftMintToWithProof.Params {
    return this.__tnParams;
  }

  static builder(): NftMintToWithProofBuilder {
    return new NftMintToWithProofBuilder();
  }

  static fromBuilder(builder: NftMintToWithProofBuilder): NftMintToWithProof | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return NftMintToWithProof.from_array(buffer, { params });
  }

  static __tnComputeSequentialLayout(view: DataView, buffer: Uint8Array): { params: Record<string, bigint> | null; offsets: Record<string, number> | null; derived: Record<string, bigint> | null } | null {
    const __tnLength = buffer.length;
    let __tnParamSeq_proof_body_hdr_type_slot: bigint | null = null;
    let __tnParamSeq_proof_body_payload_size: bigint | null = null;
    let __tnFieldValue_mint_account_idx: number | null = null;
    let __tnFieldValue_nft_account_idx: number | null = null;
    let __tnFieldValue_owner_account_idx: number | null = null;
    let __tnCursorMutable = 0;
    if (__tnCursorMutable + 2 > __tnLength) return null;
    const __tnRead_mint_account_idx = view.getUint16(__tnCursorMutable, true);
    __tnFieldValue_mint_account_idx = __tnRead_mint_account_idx;
    __tnCursorMutable += 2;
    if (__tnCursorMutable + 2 > __tnLength) return null;
    const __tnRead_nft_account_idx = view.getUint16(__tnCursorMutable, true);
    __tnFieldValue_nft_account_idx = __tnRead_nft_account_idx;
    __tnCursorMutable += 2;
    if (__tnCursorMutable + 2 > __tnLength) return null;
    const __tnRead_owner_account_idx = view.getUint16(__tnCursorMutable, true);
    __tnFieldValue_owner_account_idx = __tnRead_owner_account_idx;
    __tnCursorMutable += 2;
    if (__tnCursorMutable + 264 > __tnLength) return null;
    __tnCursorMutable += 264;
    const __tnTyperefResult_state_proof = __tnInvokeDynamicValidate("StateProof", buffer.subarray(__tnCursorMutable));
    if (!__tnTyperefResult_state_proof.ok || __tnTyperefResult_state_proof.consumed === undefined) return null;
    const __tnTyperefParams_state_proof = __tnTyperefResult_state_proof.params ?? null;
    if (!__tnTyperefParams_state_proof || __tnTyperefParams_state_proof["proof_body_hdr_type_slot"] === undefined) return null;
    __tnParamSeq_proof_body_hdr_type_slot = __tnTyperefParams_state_proof["proof_body_hdr_type_slot"];
    if (!__tnTyperefParams_state_proof || __tnTyperefParams_state_proof["proof_body_payload_size"] === undefined) return null;
    __tnParamSeq_proof_body_payload_size = __tnTyperefParams_state_proof["proof_body_payload_size"];
    __tnCursorMutable += __tnBigIntToNumber(__tnTyperefResult_state_proof.consumed, "NftMintToWithProof::state_proof");
    const params: Record<string, bigint> = Object.create(null);
    if (__tnParamSeq_proof_body_hdr_type_slot === null) return null;
    params["proof_body_hdr_type_slot"] = __tnParamSeq_proof_body_hdr_type_slot as bigint;
    if (__tnParamSeq_proof_body_payload_size === null) return null;
    params["proof_body_payload_size"] = __tnParamSeq_proof_body_payload_size as bigint;
    return { params, offsets: null, derived: null };
  }

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: NftMintToWithProof.Params; derived: Record<string, bigint> | null } | null {
    const __tnLayout = NftMintToWithProof.__tnComputeSequentialLayout(view, buffer);
    if (!__tnLayout || !__tnLayout.params) return null;
    const __tnSeqParams = __tnLayout.params;
    const __tnParamSeq_proof_body_hdr_type_slot = __tnSeqParams["proof_body_hdr_type_slot"];
    if (__tnParamSeq_proof_body_hdr_type_slot === undefined) return null;
    const __tnParamSeq_proof_body_payload_size = __tnSeqParams["proof_body_payload_size"];
    if (__tnParamSeq_proof_body_payload_size === undefined) return null;
    const __tnExtractedParams = NftMintToWithProof.Params.fromValues({
      proof_body_hdr_type_slot: __tnParamSeq_proof_body_hdr_type_slot as bigint,
      proof_body_payload_size: __tnParamSeq_proof_body_payload_size as bigint,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_mint_account_idx(): number {
    const offset = 0;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_mint_account_idx(value: number): void {
    const offset = 0;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get mint_account_idx(): number {
    return this.get_mint_account_idx();
  }

  set mint_account_idx(value: number) {
    this.set_mint_account_idx(value);
  }

  get_nft_account_idx(): number {
    const offset = 2;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_nft_account_idx(value: number): void {
    const offset = 2;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get nft_account_idx(): number {
    return this.get_nft_account_idx();
  }

  set nft_account_idx(value: number) {
    this.set_nft_account_idx(value);
  }

  get_owner_account_idx(): number {
    const offset = 4;
    return this.view.getUint16(offset, true); /* little-endian */
  }

  set_owner_account_idx(value: number): void {
    const offset = 4;
    this.view.setUint16(offset, value, true); /* little-endian */
  }

  get owner_account_idx(): number {
    return this.get_owner_account_idx();
  }

  set owner_account_idx(value: number) {
    this.set_owner_account_idx(value);
  }

  get_metadata(): NftMetadata {
    const offset = 6;
    const slice = this.buffer.subarray(offset, offset + 264);
    return NftMetadata.from_array(slice)!;
  }

  set_metadata(value: NftMetadata): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 6;
    this.buffer.set(sourceBytes, offset);
  }

  get metadata(): NftMetadata {
    return this.get_metadata();
  }

  set metadata(value: NftMetadata) {
    this.set_metadata(value);
  }

  get_state_proof(): StateProof {
    const offset = 270;
    const tail = this.buffer.subarray(offset);
    const validation = StateProof.validate(tail);
    if (!validation.ok || validation.consumed === undefined) {
      throw new Error("NftMintToWithProof: failed to read field 'state_proof' (invalid nested payload)");
    }
    const length = validation.consumed;
    const slice = tail.subarray(0, length);
    const opts = validation.params ? { params: validation.params } : undefined;
    return StateProof.from_array(slice, opts)!;
  }

  set_state_proof(value: StateProof): void {
    /* Copy bytes from source struct to this field */
    const sourceBytes = (value as any).buffer as Uint8Array;
    const offset = 270;
    this.buffer.set(sourceBytes, offset);
  }

  get state_proof(): StateProof {
    return this.get_state_proof();
  }

  set state_proof(value: StateProof) {
    this.set_state_proof(value);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftMintToWithProof.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftMintToWithProof, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint): bigint {
    const params = NftMintToWithProof.Params.fromValues({
      proof_body_hdr_type_slot: proof_body_hdr_type_slot,
      proof_body_payload_size: proof_body_payload_size,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: NftMintToWithProof.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["proof_body.hdr.type_slot"] = params.proof_body_hdr_type_slot;
    record["proof_body.payload_size"] = params.proof_body_payload_size;
    return record;
  }

  static footprintIrFromParams(params: NftMintToWithProof.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: NftMintToWithProof.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftMintToWithProof');
    return __tnBigIntToNumber(irResult, 'NftMintToWithProof::footprintFromParams');
  }

  static footprintFromValues(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): number {
    const params = NftMintToWithProof.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: NftMintToWithProof.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: NftMintToWithProof.Params }): { ok: boolean; code?: string; consumed?: number; params?: NftMintToWithProof.Params } {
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
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftMintToWithProof::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftMintToWithProof::validate') : undefined;
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed, params };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
if (c + 2 > b.length) return null; const x2 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x3 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x4 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const s5 = c;
if (c + 8 > b.length) return null; const x6 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const av7 = v; const ao8 = c;
if (c + 256 > b.length) return null; c += 256;
void s5;
const s9 = c;
const s10 = c;
if (c + 8 > b.length) return null; const x11 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const s12 = c;
const av13 = v; const ao14 = c;
if (c + 32 > b.length) return null; c += 32;
void s12;
void s10;
let t15: number | null = null;
switch ((__tnU64Op("and", __tnU64Op("shr", x11, 62n), 3n)) as bigint | null) {
  case 0n: t15 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s16 = c;
const n17 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 31))))))))); if (n17 === null || n17 < 0n) return null;
if (BigInt(c) + n17 * 32n > BigInt(b.length)) return null; c += Number(n17 * 32n);
void s16;
return c; })(b.subarray(c)); break;
  case 1n: t15 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s18 = c;
const s19 = c;
const av20 = v; const ao21 = c;
if (c + 32 > b.length) return null; c += 32;
void s19;
const n22 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 31))))))))); if (n22 === null || n22 < 0n) return null;
if (BigInt(c) + n22 * 32n > BigInt(b.length)) return null; c += Number(n22 * 32n);
void s18;
return c; })(b.subarray(c)); break;
  case 2n: t15 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s23 = c;
const s24 = c;
const av25 = v; const ao26 = c;
if (c + 32 > b.length) return null; c += 32;
void s24;
const s27 = c;
const av28 = v; const ao29 = c;
if (c + 32 > b.length) return null; c += 32;
void s27;
const n30 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av13.getUint8(ao14 + 31))))))))); if (n30 === null || n30 < 0n) return null;
if (BigInt(c) + n30 * 32n > BigInt(b.length)) return null; c += Number(n30 * 32n);
void s23;
return c; })(b.subarray(c)); break;
  default: return null;
}
if (t15 === null || c + t15 > b.length) return null; c += t15;
void s9;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array, opts?: { params?: NftMintToWithProof.Params }): NftMintToWithProof | null {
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
    const state = new NftMintToWithProof(buffer, cached);
    return state;
  }


}

export namespace NftMintToWithProof {
  export type Params = {
    /** ABI path: proof_body.hdr.type_slot */
    readonly proof_body_hdr_type_slot: bigint;
    /** ABI path: proof_body.payload_size */
    readonly proof_body_payload_size: bigint;
  };

  export const ParamKeys = Object.freeze({
    proof_body_hdr_type_slot: "proof_body.hdr.type_slot",
    proof_body_payload_size: "proof_body.payload_size",
  } as const);

  export const Params = {
    fromValues(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): Params {
      return {
        proof_body_hdr_type_slot: __tnToBigInt(input.proof_body_hdr_type_slot),
        proof_body_payload_size: __tnToBigInt(input.proof_body_payload_size),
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

  export function params(input: { proof_body_hdr_type_slot: number | bigint, proof_body_payload_size: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class NftMintToWithProofBuilder {
  private buffer: Uint8Array;
  private view: DataView;
  private __tnCachedParams: NftMintToWithProof.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: NftMintToWithProof.Params | null = null;
  private __tnTail_state_proof: Uint8Array | null = null;
  private __tnTailParams_state_proof: Record<string, bigint> | null = null;

  constructor() {
    this.buffer = new Uint8Array(270);
    this.view = new DataView(this.buffer.buffer, this.buffer.byteOffset, this.buffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  set_mint_account_idx(value: number): this {
    this.view.setUint16(0, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_nft_account_idx(value: number): this {
    this.view.setUint16(2, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_owner_account_idx(value: number): this {
    this.view.setUint16(4, value, true);
    this.__tnInvalidate();
    return this;
  }

  set_metadata(value: Uint8Array): this {
    if (value.length !== 264) throw new Error("metadata expects 264 bytes");
    this.buffer.set(value, 6);
    this.__tnInvalidate();
    return this;
  }

  set_state_proof(value: StateProof | __TnStructFieldInput): this {
    const bytes = __tnResolveStructFieldInput(value as __TnStructFieldInput, "NftMintToWithProofBuilder::state_proof");
    const validation = __tnInvokeDynamicValidate("StateProof", bytes);
    if (!validation.ok || validation.consumed === undefined) throw new Error("NftMintToWithProofBuilder: field 'state_proof' failed validation");
    if (__tnBigIntToNumber(validation.consumed, "NftMintToWithProofBuilder::state_proof") !== bytes.length) throw new Error("NftMintToWithProofBuilder: field 'state_proof' validation did not consume the full buffer");
    this.__tnTail_state_proof = bytes;
    this.__tnTailParams_state_proof = validation.params ?? null;
    this.__tnInvalidate();
    return this;
  }

  private __tnSyncLengths(): void {
  }

  build(): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = NftMintToWithProof.footprintFromParams(params);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    this.__tnSyncLengths();
    const params = this.__tnComputeParams();
    const size = NftMintToWithProof.footprintFromParams(params);
    if (target.length - offset < size) throw new Error("NftMintToWithProofBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): NftMintToWithProof {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = NftMintToWithProof.from_array(buffer, { params });
    if (!view) throw new Error("NftMintToWithProofBuilder: failed to finalize view");
    return view;
  }

  finishView(): NftMintToWithProof {
    return this.finish();
  }

  dynamicParams(): NftMintToWithProof.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): NftMintToWithProof.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = NftMintToWithProof.Params.fromValues({
      proof_body_hdr_type_slot: (() => { const params = this.__tnTailParams_state_proof; if (!params || params["proof_body_hdr_type_slot"] === undefined) throw new Error("NftMintToWithProofBuilder: field 'state_proof' must be written before computing params"); return params["proof_body_hdr_type_slot"]; })(),
      proof_body_payload_size: (() => { const params = this.__tnTailParams_state_proof; if (!params || params["proof_body_payload_size"] === undefined) throw new Error("NftMintToWithProofBuilder: field 'state_proof' must be written before computing params"); return params["proof_body_payload_size"]; })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    target.set(this.buffer, 0);
    let cursor = this.buffer.length;
    const __tnLocal_state_proof_bytes = this.__tnTail_state_proof;
    if (!__tnLocal_state_proof_bytes) throw new Error("NftMintToWithProofBuilder: field 'state_proof' must be written before build");
    target.set(__tnLocal_state_proof_bytes, cursor);
    cursor += __tnLocal_state_proof_bytes.length;
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: NftMintToWithProof.Params): void {
    const result = NftMintToWithProof.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ NftMintToWithProof }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("NftMintToWithProof", (params) => NftMintToWithProof.__tnInvokeFootprint(params));
__tnRegisterValidate("NftMintToWithProof", (buffer, params) => NftMintToWithProof.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftMintToWithProof", (buffer) => { const result = NftMintToWithProof.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });

/* ----- TYPE DEFINITION FOR NftInstruction ----- */

const __tn_ir_NftInstruction = {
  typeName: "NftInstruction",
  root: { op: "align", alignment: 1, node: { op: "add", left: { op: "align", alignment: 1, node: { op: "const", value: 4n } }, right: { op: "align", alignment: 1, node: { op: "field", param: "payload.payload_size" } } } }
} as const;

export class NftInstruction_payload_Inner {
  private view: DataView;
  private __tnFieldContext: Record<string, number | bigint> | null = null;
  private constructor(private buffer: Uint8Array, private descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    this.__tnFieldContext = fieldContext ?? null;
  }

  static __tnCreate(payload: Uint8Array, descriptor: __TnVariantDescriptor | null, fieldContext?: Record<string, number | bigint>): NftInstruction_payload_Inner {
    return new NftInstruction_payload_Inner(new Uint8Array(payload), descriptor, fieldContext);
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { fieldContext?: Record<string, number | bigint> }): NftInstruction_payload_Inner {
    let descriptor: __TnVariantDescriptor | null = null;
    const tag = opts?.fieldContext?.["discriminant"];
    if (tag !== undefined) {
      if (__tnTagEquals(tag, 0)) descriptor = { name: "initialize_mint", tag: 0, payloadSize: null };
      if (__tnTagEquals(tag, 1)) descriptor = { name: "mint_to", tag: 1, payloadSize: null };
      if (__tnTagEquals(tag, 2)) descriptor = { name: "transfer", tag: 2, payloadSize: 6 };
      if (__tnTagEquals(tag, 3)) descriptor = { name: "burn", tag: 3, payloadSize: 4 };
      if (__tnTagEquals(tag, 4)) descriptor = { name: "update_metadata", tag: 4, payloadSize: 268 };
      if (__tnTagEquals(tag, 5)) descriptor = { name: "set_authority", tag: 5, payloadSize: 34 };
    }
    return new NftInstruction_payload_Inner(new Uint8Array(buffer), descriptor, opts?.fieldContext);
  }

  bytes(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  variant(): __TnVariantDescriptor | null {
    return this.descriptor;
  }

  asInitializeMint(): NftInitializeMintWithProof | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 0)) return null;
    return NftInitializeMintWithProof.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asMintTo(): NftMintToWithProof | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 1)) return null;
    return NftMintToWithProof.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asTransfer(): NftTransferArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 2)) return null;
    return NftTransferArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asBurn(): NftBurnArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 3)) return null;
    return NftBurnArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asUpdateMetadata(): NftUpdateMetadataArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 4)) return null;
    return NftUpdateMetadataArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

  asSetAuthority(): NftSetAuthorityArgs | null {
    if (!this.descriptor || !__tnTagEquals(this.descriptor.tag, 5)) return null;
    return NftSetAuthorityArgs.__tnCreateView(new Uint8Array(this.buffer), { fieldContext: this.__tnFieldContext ?? undefined });
  }

}

export class NftInstruction {
  private view: DataView;
  private static readonly __tnFieldOffset_payload = 4;
  private __tnParams: NftInstruction.Params;

  private constructor(private buffer: Uint8Array, params?: NftInstruction.Params) {
    this.view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    if (params) {
      this.__tnParams = params;
    } else {
      const derived = NftInstruction.__tnExtractParams(this.view, buffer);
      if (!derived) {
        throw new Error("NftInstruction: failed to derive dynamic parameters");
      }
      this.__tnParams = derived.params;
    }
  }

  static __tnCreateView(buffer: Uint8Array, opts?: { params?: NftInstruction.Params, fieldContext?: Record<string, number | bigint> }): NftInstruction {
    if (!buffer || buffer.length === undefined) throw new Error("NftInstruction.__tnCreateView requires a Uint8Array");
    let params = opts?.params ?? null;
    if (!params) {
      const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
      const derived = NftInstruction.__tnExtractParams(view, buffer);
      if (!derived) throw new Error("NftInstruction.__tnCreateView: failed to derive params");
      params = derived.params;
    }
    const instance = new NftInstruction(new Uint8Array(buffer), params);
    return instance;
  }

  dynamicParams(): NftInstruction.Params {
    return this.__tnParams;
  }

  static builder(): NftInstructionBuilder {
    return new NftInstructionBuilder();
  }

  static fromBuilder(builder: NftInstructionBuilder): NftInstruction | null {
    const buffer = builder.build();
    const params = builder.dynamicParams();
    return NftInstruction.from_array(buffer, { params });
  }

  static readonly payloadVariantDescriptors = Object.freeze([
    {
      name: "initialize_mint",
      tag: 0,
      payloadSize: null,
      payloadType: "NftInstruction::payload::initialize_mint",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftInitializeMintWithProof),
    },
    {
      name: "mint_to",
      tag: 1,
      payloadSize: null,
      payloadType: "NftInstruction::payload::mint_to",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftMintToWithProof),
    },
    {
      name: "transfer",
      tag: 2,
      payloadSize: 6,
      payloadType: "NftInstruction::payload::transfer",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftTransferArgs),
    },
    {
      name: "burn",
      tag: 3,
      payloadSize: 4,
      payloadType: "NftInstruction::payload::burn",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftBurnArgs),
    },
    {
      name: "update_metadata",
      tag: 4,
      payloadSize: 268,
      payloadType: "NftInstruction::payload::update_metadata",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftUpdateMetadataArgs),
    },
    {
      name: "set_authority",
      tag: 5,
      payloadSize: 34,
      payloadType: "NftInstruction::payload::set_authority",
      createPayloadBuilder: () => __tnMaybeCallBuilder(NftSetAuthorityArgs),
    },
  ] as const);

  static __tnComputeSequentialLayout(view: DataView, buffer: Uint8Array): { params: Record<string, bigint> | null; offsets: Record<string, number> | null; derived: Record<string, bigint> | null } | null {
    const __tnLength = buffer.length;
    let __tnParamSeq_payload_payload_size: bigint | null = null;
    let __tnFieldValue_discriminant: number | null = null;
    let __tnCursorMutable = 0;
    if (__tnCursorMutable + 4 > __tnLength) return null;
    const __tnRead_discriminant = view.getUint32(__tnCursorMutable, true);
    __tnFieldValue_discriminant = __tnRead_discriminant;
    __tnCursorMutable += 4;
    const __tnEnumTagValue_payload = __tnFieldValue_discriminant;
    if (__tnEnumTagValue_payload === null) return null;
    let __tnEnumSize_payload = 0;
    switch (__tnToBigInt(__tnEnumTagValue_payload)) {
      case 0n: break;
      case 1n: break;
      case 2n: break;
      case 3n: break;
      case 4n: break;
      case 5n: break;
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

  private static __tnExtractParams(view: DataView, buffer: Uint8Array): { params: NftInstruction.Params; derived: Record<string, bigint> | null } | null {
    if (buffer.length < 4) {
      return null;
    }
    const __tnParam_payload_discriminant = __tnToBigInt(view.getUint32(0, true));
    const __tnLayout = NftInstruction.__tnComputeSequentialLayout(view, buffer);
    if (!__tnLayout || !__tnLayout.params) return null;
    const __tnSeqParams = __tnLayout.params;
    const __tnParamSeq_payload_payload_size = __tnSeqParams["payload_payload_size"];
    if (__tnParamSeq_payload_payload_size === undefined) return null;
    const __tnExtractedParams = NftInstruction.Params.fromValues({
      payload_discriminant: __tnParam_payload_discriminant,
      payload_payload_size: __tnParamSeq_payload_payload_size as bigint,
    });
    return { params: __tnExtractedParams, derived: null };
  }

  get_discriminant(): number {
    const offset = 0;
    return this.view.getUint32(offset, true); /* little-endian */
  }

  set_discriminant(value: number): void {
    const offset = 0;
    this.view.setUint32(offset, value, true); /* little-endian */
  }

  get discriminant(): number {
    return this.get_discriminant();
  }

  set discriminant(value: number) {
    this.set_discriminant(value);
  }

  payloadVariant(): typeof NftInstruction.payloadVariantDescriptors[number] | null {
    const tag: number | bigint | null = this.get_discriminant();
    return NftInstruction.payloadVariantDescriptors.find((variant) => __tnTagEquals(tag, variant.tag)) ?? null;
  }

  payload(): NftInstruction_payload_Inner {
    const descriptor = this.payloadVariant();
    if (!descriptor) throw new Error("NftInstruction: unknown payload variant");
    const offset = NftInstruction.__tnFieldOffset_payload;
    const remaining = this.buffer.length - offset;
    const payloadLength = descriptor.payloadSize ?? remaining;
    if (payloadLength < 0 || offset + payloadLength > this.buffer.length) throw new Error("NftInstruction: payload exceeds buffer bounds");
    const slice = this.buffer.subarray(offset, offset + payloadLength);
    return NftInstruction_payload_Inner.__tnCreate(slice, descriptor, undefined);
  }
  private static __tnFootprintInternal(__tnParams: Record<string, bigint>): bigint {
    return __tnEvalFootprint(__tn_ir_NftInstruction.root, { params: __tnParams });
  }

  private static __tnValidateInternal(buffer: Uint8Array, __tnParams: Record<string, bigint>): { ok: boolean; code?: string; consumed?: bigint } {
    return __tnValidateIrTree(__tn_ir_NftInstruction, buffer, __tnParams);
  }

  static __tnInvokeFootprint(__tnParams: Record<string, bigint>): bigint {
    return this.__tnFootprintInternal(__tnParams);
  }

  static __tnInvokeValidate(buffer: Uint8Array, __tnParams: Record<string, bigint>): __TnValidateResult {
    return this.__tnValidateInternal(buffer, __tnParams);
  }

  static footprintIr(payload_discriminant: number | bigint, payload_payload_size: number | bigint): bigint {
    const params = NftInstruction.Params.fromValues({
      payload_discriminant: payload_discriminant,
      payload_payload_size: payload_payload_size,
    });
    return this.footprintIrFromParams(params);
  }

  private static __tnPackParams(params: NftInstruction.Params): Record<string, bigint> {
    const record: Record<string, bigint> = Object.create(null);
    record["payload.discriminant"] = params.payload_discriminant;
    record["payload.payload_size"] = params.payload_payload_size;
    return record;
  }

  static footprintIrFromParams(params: NftInstruction.Params): bigint {
    const __tnParams = this.__tnPackParams(params);
    return this.__tnFootprintInternal(__tnParams);
  }

  static footprintFromParams(params: NftInstruction.Params): number {
    const irResult = this.footprintIrFromParams(params);
    const maxSafe = __tnToBigInt(Number.MAX_SAFE_INTEGER);
    if (__tnBigIntGreaterThan(irResult, maxSafe)) throw new Error('footprint exceeds Number.MAX_SAFE_INTEGER for NftInstruction');
    return __tnBigIntToNumber(irResult, 'NftInstruction::footprintFromParams');
  }

  static footprintFromValues(input: { payload_discriminant: number | bigint, payload_payload_size: number | bigint }): number {
    const params = NftInstruction.params(input);
    return this.footprintFromParams(params);
  }

  static footprint(params: NftInstruction.Params): number {
    return this.footprintFromParams(params);
  }

  static validate(buffer: Uint8Array, opts?: { params?: NftInstruction.Params }): { ok: boolean; code?: string; consumed?: number; params?: NftInstruction.Params } {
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
      return { ok: false, code: irResult.code, consumed: irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftInstruction::validate') : undefined, params };
    }
    const consumed = irResult.consumed ? __tnBigIntToNumber(irResult.consumed, 'NftInstruction::validate') : undefined;
    if (this.__tnWalkTags(buffer) === null) return { ok: false, code: "tn.invalid_tag" };
    return { ok: true, consumed, params };
  }

  /** Walks the value's bytes, checking every enum tag; its size, or null. */
  private static __tnWalkTags(buffer: Uint8Array, ctx: Record<string, number | bigint> = {}): number | null {
    void ctx;
    return ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s1 = c;
if (c + 4 > b.length) return null; const x2 = __tnU64(__tnToBigInt(v.getUint32(c, true))); c += 4;
let t3: number | null = null;
switch ((x2) as bigint | null) {
  case 0n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s4 = c;
if (c + 2 > b.length) return null; const x5 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const s6 = c;
const av7 = v; const ao8 = c;
if (c + 32 > b.length) return null; c += 32;
void s6;
const s9 = c;
const av10 = v; const ao11 = c;
if (c + 32 > b.length) return null; c += 32;
void s9;
const s12 = c;
const s13 = c;
if (c + 8 > b.length) return null; const x14 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const s15 = c;
const av16 = v; const ao17 = c;
if (c + 32 > b.length) return null; c += 32;
void s15;
void s13;
let t18: number | null = null;
switch ((__tnU64Op("and", __tnU64Op("shr", x14, 62n), 3n)) as bigint | null) {
  case 0n: t18 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s19 = c;
const n20 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 31))))))))); if (n20 === null || n20 < 0n) return null;
if (BigInt(c) + n20 * 32n > BigInt(b.length)) return null; c += Number(n20 * 32n);
void s19;
return c; })(b.subarray(c)); break;
  case 1n: t18 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s21 = c;
const s22 = c;
const av23 = v; const ao24 = c;
if (c + 32 > b.length) return null; c += 32;
void s22;
const n25 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 31))))))))); if (n25 === null || n25 < 0n) return null;
if (BigInt(c) + n25 * 32n > BigInt(b.length)) return null; c += Number(n25 * 32n);
void s21;
return c; })(b.subarray(c)); break;
  case 2n: t18 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s26 = c;
const s27 = c;
const av28 = v; const ao29 = c;
if (c + 32 > b.length) return null; c += 32;
void s27;
const s30 = c;
const av31 = v; const ao32 = c;
if (c + 32 > b.length) return null; c += 32;
void s30;
const n33 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av16.getUint8(ao17 + 31))))))))); if (n33 === null || n33 < 0n) return null;
if (BigInt(c) + n33 * 32n > BigInt(b.length)) return null; c += Number(n33 * 32n);
void s26;
return c; })(b.subarray(c)); break;
  default: return null;
}
if (t18 === null || c + t18 > b.length) return null; c += t18;
void s12;
void s4;
return c; })(b.subarray(c)); break;
  case 1n: t3 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s34 = c;
if (c + 2 > b.length) return null; const x35 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x36 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
if (c + 2 > b.length) return null; const x37 = __tnU64(__tnToBigInt(v.getUint16(c, true))); c += 2;
const s38 = c;
if (c + 8 > b.length) return null; const x39 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const av40 = v; const ao41 = c;
if (c + 256 > b.length) return null; c += 256;
void s38;
const s42 = c;
const s43 = c;
if (c + 8 > b.length) return null; const x44 = __tnU64(__tnToBigInt(v.getBigUint64(c, true))); c += 8;
const s45 = c;
const av46 = v; const ao47 = c;
if (c + 32 > b.length) return null; c += 32;
void s45;
void s43;
let t48: number | null = null;
switch ((__tnU64Op("and", __tnU64Op("shr", x44, 62n), 3n)) as bigint | null) {
  case 0n: t48 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s49 = c;
const n50 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 31))))))))); if (n50 === null || n50 < 0n) return null;
if (BigInt(c) + n50 * 32n > BigInt(b.length)) return null; c += Number(n50 * 32n);
void s49;
return c; })(b.subarray(c)); break;
  case 1n: t48 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s51 = c;
const s52 = c;
const av53 = v; const ao54 = c;
if (c + 32 > b.length) return null; c += 32;
void s52;
const n55 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 31))))))))); if (n55 === null || n55 < 0n) return null;
if (BigInt(c) + n55 * 32n > BigInt(b.length)) return null; c += Number(n55 * 32n);
void s51;
return c; })(b.subarray(c)); break;
  case 2n: t48 = ((b: Uint8Array): number | null => { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let c = 0; void v; const s56 = c;
const s57 = c;
const av58 = v; const ao59 = c;
if (c + 32 > b.length) return null; c += 32;
void s57;
const s60 = c;
const av61 = v; const ao62 = c;
if (c + 32 > b.length) return null; c += 32;
void s60;
const n63 = __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 0)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 1))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 2)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 3)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 4)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 5))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 6)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 7))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 8)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 9))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 10)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 11)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 12)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 13))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 14)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 15)))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 16)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 17))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 18)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 19)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 20)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 21))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 22)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 23))))))), __tnU64Op("add", __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 24)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 25))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 26)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 27)))))), __tnU64Op("add", __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 28)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 29))))), __tnU64Op("add", __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 30)))), __tnU64Unary("popcount", __tnU64(__tnToBigInt(av46.getUint8(ao47 + 31))))))))); if (n63 === null || n63 < 0n) return null;
if (BigInt(c) + n63 * 32n > BigInt(b.length)) return null; c += Number(n63 * 32n);
void s56;
return c; })(b.subarray(c)); break;
  default: return null;
}
if (t48 === null || c + t48 > b.length) return null; c += t48;
void s42;
void s34;
return c; })(b.subarray(c)); break;
  case 2n: t3 = 6; break;
  case 3n: t3 = 4; break;
  case 4n: t3 = 268; break;
  case 5n: t3 = 34; break;
  default: return null;
}
if (t3 === null || c + t3 > b.length) return null; c += t3;
void s1;
return c; })(buffer);
  }

  static from_array(buffer: Uint8Array, opts?: { params?: NftInstruction.Params }): NftInstruction | null {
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
    const state = new NftInstruction(buffer, cached);
    return state;
  }


}

export namespace NftInstruction {
  export type Params = {
    /** ABI path: payload.discriminant */
    readonly payload_discriminant: bigint;
    /** ABI path: payload.payload_size */
    readonly payload_payload_size: bigint;
  };

  export const ParamKeys = Object.freeze({
    payload_discriminant: "payload.discriminant",
    payload_payload_size: "payload.payload_size",
  } as const);

  export const Params = {
    fromValues(input: { payload_discriminant: number | bigint, payload_payload_size: number | bigint }): Params {
      return {
        payload_discriminant: __tnToBigInt(input.payload_discriminant),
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

  export function params(input: { payload_discriminant: number | bigint, payload_payload_size: number | bigint }): Params {
    return Params.fromValues(input);
  }
}

export class NftInstructionBuilder {
  private __tnPrefixBuffer: Uint8Array;
  private __tnPrefixView: DataView;
  private __tnField_discriminant: number | null = null;
  private __tnPayload_payload: { descriptor: typeof NftInstruction.payloadVariantDescriptors[number]; bytes: Uint8Array } | null = null;
  private __tnCachedParams: NftInstruction.Params | null = null;
  private __tnLastBuffer: Uint8Array | null = null;
  private __tnLastParams: NftInstruction.Params | null = null;
  private __tnVariantSelector_payload?: __TnVariantSelectorResult<NftInstructionBuilder>;

  constructor() {
    this.__tnPrefixBuffer = new Uint8Array(4);
    this.__tnPrefixView = new DataView(this.__tnPrefixBuffer.buffer, this.__tnPrefixBuffer.byteOffset, this.__tnPrefixBuffer.byteLength);
  }

  private __tnInvalidate(): void {
    this.__tnCachedParams = null;
    this.__tnLastBuffer = null;
    this.__tnLastParams = null;
  }

  private __tnAssign_discriminant(value: number): void {
    this.__tnField_discriminant = value;
    this.__tnInvalidate();
  }

  set_discriminant(value: number): this {
    this.__tnAssign_discriminant(value);
    return this;
  }

  payload(): __TnVariantSelectorResult<NftInstructionBuilder> {
    if (!this.__tnVariantSelector_payload) {
      this.__tnVariantSelector_payload = __tnCreateVariantSelector(this, NftInstruction.payloadVariantDescriptors, (descriptor, payload) => {
        this.__tnPayload_payload = { descriptor, bytes: new Uint8Array(payload) };
        this.__tnAssign_discriminant(descriptor.tag);
      });
    }
    return this.__tnVariantSelector_payload!;
  }

  build(): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_discriminant === null) throw new Error("NftInstructionBuilder: field 'discriminant' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("NftInstructionBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 4 + payloadLength;
    const footprintSize = NftInstruction.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    const buffer = new Uint8Array(size);
    this.__tnWriteInto(buffer);
    this.__tnValidateOrThrow(buffer, params);
    return buffer;
  }

  buildInto(target: Uint8Array, offset = 0): Uint8Array {
    const params = this.__tnComputeParams();
    if (this.__tnField_discriminant === null) throw new Error("NftInstructionBuilder: field 'discriminant' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("NftInstructionBuilder: payload variant not selected");
    const payloadLength = this.__tnPayload_payload.bytes.length;
    const requiredSize = 4 + payloadLength;
    const footprintSize = NftInstruction.footprintFromParams(params);
    const size = Math.max(requiredSize, footprintSize);
    if (target.length - offset < size) throw new Error("NftInstructionBuilder: target buffer too small");
    const slice = target.subarray(offset, offset + size);
    this.__tnWriteInto(slice);
    this.__tnValidateOrThrow(slice, params);
    return target;
  }

  finish(): NftInstruction {
    const buffer = this.build();
    const params = this.__tnLastParams ?? this.__tnComputeParams();
    const view = NftInstruction.from_array(buffer, { params });
    if (!view) throw new Error("NftInstructionBuilder: failed to finalize view");
    return view;
  }

  finishView(): NftInstruction {
    return this.finish();
  }

  dynamicParams(): NftInstruction.Params {
    return this.__tnComputeParams();
  }

  private __tnComputeParams(): NftInstruction.Params {
    if (this.__tnCachedParams) return this.__tnCachedParams;
    const params = NftInstruction.Params.fromValues({
      payload_discriminant: (() => { if (this.__tnField_discriminant === null) throw new Error("NftInstructionBuilder: missing enum tag"); return __tnToBigInt(this.__tnField_discriminant); })(),
      payload_payload_size: (() => { if (!this.__tnPayload_payload) throw new Error("NftInstructionBuilder: payload 'payload' must be selected before build"); return __tnToBigInt(this.__tnPayload_payload.bytes.length); })(),
    });
    this.__tnCachedParams = params;
    return params;
  }

  private __tnWriteInto(target: Uint8Array): void {
    if (this.__tnField_discriminant === null) throw new Error("NftInstructionBuilder: field 'discriminant' must be set before build");
    if (!this.__tnPayload_payload) throw new Error("NftInstructionBuilder: payload variant not selected");
    const view = new DataView(target.buffer, target.byteOffset, target.byteLength);
    target.set(this.__tnPrefixBuffer, 0);
    view.setUint32(0, this.__tnField_discriminant, true);
    target.set(this.__tnPayload_payload.bytes, 4);
  }

  private __tnValidateOrThrow(buffer: Uint8Array, params: NftInstruction.Params): void {
    const result = NftInstruction.validate(buffer, { params });
    if (!result.ok) {
      throw new Error(`${ NftInstruction }Builder: builder produced invalid buffer (code=${result.code ?? "unknown"})`);
    }
    this.__tnLastParams = result.params ?? params;
    this.__tnLastBuffer = buffer;
  }
}

__tnRegisterFootprint("NftInstruction", (params) => NftInstruction.__tnInvokeFootprint(params));
__tnRegisterValidate("NftInstruction", (buffer, params) => NftInstruction.__tnInvokeValidate(buffer, params));
__tnRegisterDynamicValidate("NftInstruction", (buffer) => { const result = NftInstruction.validate(buffer); const params = (result as { params?: Record<string, bigint> }).params; return { ok: result.ok, code: result.code, consumed: result.consumed === undefined ? undefined : __tnToBigInt(result.consumed), params }; });
