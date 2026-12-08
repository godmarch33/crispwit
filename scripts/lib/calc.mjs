// The `calc` field of number tasks: safe arithmetic that recomputes the answer. No eval.
// Grammar: sum = product (("+" | "-") product)*; product = unary (("*" | "/") unary)*;
// unary = ("-" | "+") unary | primary ("^" unary)?; primary = number | "(" sum ")" | name "(" sum ("," sum)* ")".

/**
 * Functions `calc` may use, by name.
 * @type {Record<string, (...args: number[]) => number>}
 */
export const FUNCTIONS = {
  round: (x, digits = 0) => Math.round(x * 10 ** digits) / 10 ** digits,
  floor: Math.floor,
  ceil: Math.ceil,
  abs: Math.abs,
  sqrt: Math.sqrt,
  ln: Math.log,
  log10: Math.log10,
  exp: Math.exp,
  min: Math.min,
  max: Math.max,
};

const TOKEN = /\s*(?:(\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+)|([a-z][a-z0-9]*)|(\*\*|[-+*/^(),]))/giy;

/** Splits an expression into { num } | { name } | { op } tokens. */
function tokenize(expr) {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < expr.length) {
    const at = TOKEN.lastIndex;
    const m = TOKEN.exec(expr);
    if (!m) {
      const rest = expr.slice(at).trimStart();
      if (rest === "") break;
      throw new Error(`unexpected "${rest[0]}" at position ${expr.length - rest.length + 1}`);
    }
    if (m[1]) tokens.push({ num: Number(m[1].replaceAll("_", "")) });
    else if (m[2]) tokens.push({ name: m[2] });
    else tokens.push({ op: m[3] === "**" ? "^" : m[3] });
  }
  return tokens;
}

const peek = (c) => c.tokens[c.i]?.op;
const show = (t) => t.op ?? t.name ?? t.num;

/** Steps over `op`, which must come next. */
function consume(c, op) {
  if (peek(c) !== op) throw new Error(`expected "${op}"`);
  c.i++;
}

function sum(c) {
  let value = product(c);
  while (peek(c) === "+" || peek(c) === "-") value = c.tokens[c.i++].op === "+" ? value + product(c) : value - product(c);
  return value;
}

function product(c) {
  let value = unary(c);
  while (peek(c) === "*" || peek(c) === "/") value = c.tokens[c.i++].op === "*" ? value * unary(c) : value / unary(c);
  return value;
}

/** Unary minus binds looser than "^", so -2^2 = -4 as in math; "^" is right-associative. */
function unary(c) {
  if (peek(c) === "-" || peek(c) === "+") return c.tokens[c.i++].op === "-" ? -unary(c) : unary(c);
  const base = primary(c);
  if (peek(c) !== "^") return base;
  c.i++;
  return base ** unary(c);
}

function primary(c) {
  const t = c.tokens[c.i++];
  if (!t) throw new Error("ends too early");
  if ("num" in t) return t.num;
  if (t.name) return call(c, t.name);
  if (t.op !== "(") throw new Error(`unexpected "${t.op}"`);
  const value = sum(c);
  consume(c, ")");
  return value;
}

function call(c, name) {
  const fn = FUNCTIONS[name.toLowerCase()];
  if (!fn) throw new Error(`unknown function "${name}"; use ${Object.keys(FUNCTIONS).join(", ")}`);
  consume(c, "(");
  const args = [sum(c)];
  while (peek(c) === ",") {
    c.i++;
    args.push(sum(c));
  }
  consume(c, ")");
  return fn(...args);
}

/** Computes `expr`. Throws an Error with a readable message when it is malformed or not a finite number. */
export function evaluate(expr) {
  const cursor = { tokens: tokenize(expr), i: 0 };
  if (cursor.tokens.length === 0) throw new Error("is empty");
  const value = sum(cursor);
  if (cursor.i < cursor.tokens.length) throw new Error(`unexpected "${show(cursor.tokens[cursor.i])}"`);
  if (!Number.isFinite(value)) throw new Error(`result is not a finite number (${value})`);
  return value;
}
