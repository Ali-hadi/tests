import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowLeftRight, Copy, Scale } from "lucide-react";
import { useState } from "react";
import { convertMass, formatMass, massUnits, type MassUnit } from "@/lib/mass-converter";
import { createSeo } from "@/lib/seo";

const path = "/tools/weight-converter";

export const Route = createFileRoute("/tools/weight-converter")({
  head: () =>
    createSeo({
      title: "Free Weight Converter: Kilograms, Pounds, Grams & Ounces | AiTouchSolutions",
      description:
        "Convert weight and mass instantly between kg, lb, grams, ounces, milligrams and metric tonnes. Free calculator with formulas, examples and no sign-up.",
      path,
      keywords: ["weight converter", "kg to lbs", "lbs to kg", "gram to ounce", "mass converter"],
    }),
  component: WeightConverterPage,
});

const examples: { amount: string; from: MassUnit; to: MassUnit }[] = [
  { amount: "1", from: "kg", to: "lb" },
  { amount: "1", from: "lb", to: "kg" },
  { amount: "1", from: "oz", to: "g" },
  { amount: "16", from: "oz", to: "lb" },
  { amount: "1", from: "t", to: "kg" },
  { amount: "1", from: "g", to: "mg" },
  { amount: "5", from: "kg", to: "g" },
  { amount: "150", from: "lb", to: "kg" },
];

const fieldClass =
  "w-full min-h-12 rounded-lg border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-teal";
const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal disabled:cursor-not-allowed disabled:opacity-50";

function UnitSelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: MassUnit;
  onChange: (value: MassUnit) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <select
        id={id}
        className={fieldClass}
        value={value}
        onChange={(event) => onChange(event.target.value as MassUnit)}
      >
        {massUnits.map((unit) => (
          <option key={unit.id} value={unit.id}>
            {unit.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function WeightConverterPage() {
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState<MassUnit>("kg");
  const [to, setTo] = useState<MassUnit>("lb");
  const [copyStatus, setCopyStatus] = useState("");
  const result = convertMass(amount, from, to);
  const display = result.ok ? formatMass(result.value) : "";

  function updateAmount(value: string) {
    setAmount(value);
    setCopyStatus("");
  }
  function updateFrom(value: MassUnit) {
    setFrom(value);
    setCopyStatus("");
  }
  function updateTo(value: MassUnit) {
    setTo(value);
    setCopyStatus("");
  }
  function swap() {
    if (!result.ok) return;
    setAmount(String(result.value));
    setFrom(to);
    setTo(from);
    setCopyStatus("");
  }
  async function copyResult() {
    if (!result.ok) return;
    try {
      await navigator.clipboard.writeText(`${display} ${to}`);
      setCopyStatus("Result copied.");
    } catch {
      setCopyStatus("Clipboard unavailable. Select the result and copy it manually.");
    }
  }

  return (
    <>
      <section className="mx-auto max-w-[1100px] px-5 pb-12 pt-28 sm:px-8 lg:pt-40">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All tools
        </Link>
        <div className="mt-8 flex items-center gap-3 text-sm font-semibold text-teal">
          <Scale className="h-5 w-5" aria-hidden="true" /> Free everyday calculator
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Free weight converter
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
          Convert kilograms to pounds, pounds to kilograms, ounces to grams, milligrams and metric
          tonnes. Enter any non-negative amount and the result updates instantly. No account or
          credits required.
        </p>
        <section
          aria-labelledby="calculator-heading"
          className="mt-8 rounded-2xl border border-border bg-ink p-5 shadow-lg sm:p-8"
        >
          <h2 id="calculator-heading" className="font-display text-2xl font-bold">
            Weight and mass calculator
          </h2>
          <div className="mt-6">
            <label htmlFor="mass-amount" className="mb-2 block text-sm font-semibold">
              Amount
            </label>
            <input
              id="mass-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => updateAmount(event.target.value)}
              aria-invalid={!result.ok}
              aria-describedby="amount-help"
              className={fieldClass}
            />
            <p id="amount-help" className="mt-2 text-sm text-muted-foreground">
              Use a decimal point, such as 2.5. Scientific notation such as 1e-3 works too.
            </p>
          </div>
          <div className="mt-6 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <UnitSelect id="mass-from" label="From unit" value={from} onChange={updateFrom} />
            <button
              type="button"
              onClick={swap}
              disabled={!result.ok}
              className={secondaryButtonClass + " sm:min-h-12"}
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Swap
            </button>
            <UnitSelect id="mass-to" label="To unit" value={to} onChange={updateTo} />
          </div>
          <div className="mt-7 rounded-xl border border-teal/30 bg-teal/5 p-5 sm:p-6">
            <p className="text-sm font-semibold text-muted-foreground">Converted weight</p>
            <output
              id="mass-result"
              htmlFor="mass-amount mass-from mass-to"
              aria-live="polite"
              className="mt-2 block break-all font-display text-3xl font-bold leading-tight text-teal sm:text-4xl"
            >
              {result.ok ? (
                `${display} ${to}`
              ) : (
                <span className="text-base text-orange">{result.error}</span>
              )}
            </output>
            <p className="mt-2 text-sm text-muted-foreground">
              Rounded to up to 12 significant digits for everyday conversions.
            </p>
            <button
              type="button"
              onClick={copyResult}
              disabled={!result.ok}
              className={secondaryButtonClass + " mt-4"}
            >
              <Copy className="h-4 w-4" aria-hidden="true" /> Copy result
            </button>
            <p role="status" className="mt-2 min-h-5 text-sm text-muted-foreground">
              {copyStatus}
            </p>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            The calculation happens on your device. Entered amounts are not sent to a conversion
            API.
          </p>
        </section>
      </section>
      <section
        aria-labelledby="examples-heading"
        className="mx-auto max-w-[1100px] px-5 pb-12 sm:px-8"
      >
        <h2 id="examples-heading" className="font-display text-3xl font-bold">
          Common weight conversions
        </h2>
        <p className="mt-3 text-muted-foreground">
          For cooking, parcel weights, fitness tracking and metric/imperial specifications. Select
          an example to try it in the calculator.
        </p>
        <div className="mt-5 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Examples of common mass conversions</caption>
            <thead className="border-b border-border bg-ink">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Amount
                </th>
                <th scope="col" className="px-4 py-3">
                  Equivalent
                </th>
                <th scope="col" className="px-4 py-3">
                  Try it
                </th>
              </tr>
            </thead>
            <tbody>
              {examples.map((example) => {
                const conversion = convertMass(example.amount, example.from, example.to);
                return (
                  <tr
                    key={`${example.amount}-${example.from}-${example.to}`}
                    className="border-b border-border last:border-b-0"
                  >
                    <td className="px-4 py-3">
                      {example.amount} {example.from}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {conversion.ok ? `${formatMass(conversion.value)} ${example.to}` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="min-h-11 rounded-md px-2 text-teal underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal"
                        onClick={() => {
                          updateAmount(example.amount);
                          updateFrom(example.from);
                          updateTo(example.to);
                          document.getElementById("mass-amount")?.focus();
                        }}
                        aria-label={`Try ${example.amount} ${example.from} to ${example.to}`}
                      >
                        Use
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1100px] gap-10 px-5 pb-24 sm:px-8 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold">How the conversion works</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Multiply your amount by the kilogram equivalent of the starting unit, then divide by the
            kilogram equivalent of the target unit. For example, 5 lb × 0.45359237 = 2.26796185 kg.
            To go from kilograms to pounds, divide kilograms by 0.45359237.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            The factors used are defined exactly in the international avoirdupois and metric
            systems: 1 lb = 0.45359237 kg; 1 oz = 0.028349523125 kg; 1 g = 0.001 kg; 1 mg = 0.000001
            kg; 1 metric tonne = 1,000 kg. The displayed result is rounded using ordinary browser
            arithmetic.
          </p>
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold">Which weight units are supported?</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            The converter measures mass, commonly called weight in everyday use. It supports metric
            kilograms, grams, milligrams and tonnes, plus standard avoirdupois pounds and ounces. An
            ounce here is a unit of mass, not a fluid ounce or a troy ounce; a metric tonne is
            different from a US short ton or UK long ton.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            For everyday tasks this precision is practical. For medication, engineering or regulated
            trade, check the required precision and use the approved measurement procedure.
          </p>
        </div>
      </section>
    </>
  );
}
