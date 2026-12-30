// International avoirdupois pound and ounce; tonne means the metric tonne.
// Each defining factor is expressed in kilograms (exact decimal definitions).
export const massUnits = [
  { id: "kg", label: "Kilogram (kg)", kilograms: 1 },
  { id: "g", label: "Gram (g)", kilograms: 0.001 },
  { id: "lb", label: "Pound (lb)", kilograms: 0.45359237 },
  { id: "oz", label: "Ounce (oz)", kilograms: 0.028349523125 },
  { id: "t", label: "Metric tonne (t)", kilograms: 1000 },
  { id: "mg", label: "Milligram (mg)", kilograms: 0.000001 },
] as const;

export type MassUnit = (typeof massUnits)[number]["id"];
type Conversion = { ok: true; value: number } | { ok: false; error: string };
const factors = Object.fromEntries(massUnits.map((unit) => [unit.id, unit.kilograms])) as Record<
  MassUnit,
  number
>;
const minimumNormal = 2.2250738585072014e-308;

export function convertMass(input: string, from: MassUnit, to: MassUnit): Conversion {
  const raw = input.trim();
  if (!raw) return { ok: false, error: "Enter an amount to convert." };
  if (raw.startsWith("-")) return { ok: false, error: "Mass cannot be negative." };
  if (raw.length > 128 || !/^\+?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw)) {
    return { ok: false, error: "Enter a valid number, for example 2.5 or 1e-3." };
  }
  const amount = Number(raw);
  const mantissa = raw.split(/[eE]/)[0];
  if (!Number.isFinite(amount) || (amount === 0 && /[1-9]/.test(mantissa))) {
    return { ok: false, error: "That amount is outside the calculator’s numeric range." };
  }
  // Dividing the factors first avoids an unnecessary overflowing intermediate.
  const value = from === to ? amount : amount * (factors[from] / factors[to]);
  if (
    !Number.isFinite(value) ||
    (amount > 0 && (amount < minimumNormal || value < minimumNormal))
  ) {
    return { ok: false, error: "That conversion is outside the calculator’s numeric range." };
  }
  return { ok: true, value };
}

// Keep useful precision without exposing floating-point artifacts like 0.30000000000000004.
// JavaScript uses scientific notation automatically for very small or very large values.
export function formatMass(value: number): string {
  return Number(value.toPrecision(12)).toString();
}
