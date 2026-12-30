import assert from "node:assert/strict";
import test from "node:test";
import { convertMass, formatMass, massUnits } from "../src/lib/mass-converter.ts";

function value(input, from, to) {
  const result = convertMass(input, from, to);
  assert.ok(result.ok, `${input} ${from} to ${to} succeeds`);
  return result.value;
}
function approx(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * 1e-12, `${actual} ≈ ${expected}`);
}

test("exact unit definitions and common conversions", () => {
  assert.equal(value("1", "lb", "kg"), 0.45359237);
  assert.equal(value("1", "oz", "kg"), 0.028349523125);
  approx(value("1", "oz", "g"), 28.349523125);
  approx(value("16", "oz", "lb"), 1);
  approx(value("1", "kg", "lb"), 2.2046226218487757);
  approx(value("150", "lb", "kg"), 68.0388555);
  approx(value("1", "t", "kg"), 1000);
  approx(value("1", "g", "mg"), 1000);
  approx(value("1", "t", "mg"), 1e9);
});

test("all six units convert consistently in both directions", () => {
  for (const { id: from } of massUnits) {
    for (const { id: to } of massUnits) {
      const converted = value("12.3456789", from, to);
      approx(value(String(converted), to, from), 12.3456789);
      assert.equal(value("0", from, to), 0);
    }
  }
});

test("valid decimal syntax, precision, and same-unit values", () => {
  assert.equal(value(" 12.5 ", "kg", "kg"), 12.5);
  assert.equal(value(".5", "kg", "g"), 500);
  assert.equal(value("1e-3", "kg", "g"), 1);
  assert.equal(value("+2.5", "kg", "g"), 2500);
  assert.equal(formatMass(value("1", "kg", "lb")), "2.20462262185");
  assert.equal(formatMass(value("0.3", "kg", "g")), "300");
  assert.equal(formatMass(value("1e-15", "kg", "g")), "1e-12");
  assert.equal(formatMass(value("0", "mg", "t")), "0");
});

test("rejects malformed, negative, overflowing and underflowing values", () => {
  for (const input of [
    "",
    " ",
    "-1",
    "-0",
    "abc",
    "NaN",
    "Infinity",
    "1,234",
    "0x10",
    "1e",
    "2.3.4",
    "1e309",
    "1e-400",
    "1e-320",
  ]) {
    assert.equal(convertMass(input, "kg", "lb").ok, false, `rejects ${JSON.stringify(input)}`);
  }
  assert.equal(convertMass("1e308", "t", "mg").ok, false);
  assert.equal(convertMass("1e-307", "mg", "t").ok, false);
  assert.equal(value("0e-400", "kg", "g"), 0);
});
