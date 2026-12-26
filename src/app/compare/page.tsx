
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Scenario {
  _id: string;
  name: string;
  users: number;
  traffic: number[];
  storage: number;
  dataTransfer: number;
  needsOSControl: boolean;
  dataOnCampus: boolean;
  createdAt: string;
}

interface CostResult {
  onDemandIaaS: number;
  reservedIaaS: number;
  paas: number;
  saas: number;
  onPremise: number;
}

const costLabels: {
  key: keyof CostResult;
  label: string;
  description: string;
}[] = [
  { key: "onDemandIaaS", label: "On-demand IaaS", description: "PAY AS YOU GO" },
  { key: "reservedIaaS", label: "Reserved IaaS", description: "40% RESERVED DISCOUNT" },
  { key: "paas", label: "PaaS", description: "MANAGED PLATFORM" },
  { key: "saas", label: "SaaS", description: "PER USER PRICING" },
  { key: "onPremise", label: "On-premise", description: "SELF-HOSTED" },
];

const panelClass =
  "interactive-card rounded-2xl border border-white/[0.08] bg-[#0d162b]/80 shadow-[0_12px_45px_rgba(0,0,0,0.18)] backdrop-blur-xl";

const selectClass =
  "w-full rounded-xl border border-white/10 bg-[#080f20]/90 px-4 py-3.5 text-sm text-slate-100 outline-none transition focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15";

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [firstId, setFirstId] = useState("");
  const [secondId, setSecondId] = useState("");
  const [firstCost, setFirstCost] = useState<CostResult | null>(null);
  const [secondCost, setSecondCost] = useState<CostResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadScenarios() {
      try {
        const response = await fetch("/api/scenarios");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load scenarios.");
        }

        setScenarios(data.scenarios);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load scenarios."
        );
      } finally {
        setLoading(false);
      }
    }

    loadScenarios();
  }, []);

  async function compareScenarios() {
    setError("");
    setFirstCost(null);
    setSecondCost(null);

    if (!firstId || !secondId) {
      setError("Please select both scenarios.");
      return;
    }

    if (firstId === secondId) {
      setError("Please select two different scenarios.");
      return;
    }

    const first = scenarios.find((item) => item._id === firstId);
    const second = scenarios.find((item) => item._id === secondId);

    if (!first || !second) {
      setError("Selected scenarios could not be found.");
      return;
    }

    setComparing(true);

    try {
      const [firstResponse, secondResponse] = await Promise.all([
        fetch("/api/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(first),
        }),
        fetch("/api/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(second),
        }),
      ]);

      const [firstData, secondData] = await Promise.all([
        firstResponse.json(),
        secondResponse.json(),
      ]);

      if (
        !firstResponse.ok ||
        !secondResponse.ok ||
        !firstData.success ||
        !secondData.success
      ) {
        throw new Error("Could not calculate comparison costs.");
      }

      setFirstCost(firstData.costs);
      setSecondCost(secondData.costs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Comparison failed."
      );
    } finally {
      setComparing(false);
    }
  }

  const firstScenario = scenarios.find((item) => item._id === firstId);
  const secondScenario = scenarios.find((item) => item._id === secondId);

  function formatCurrency(value: number) {
    return `₹${Number(value ?? 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b18] text-slate-100">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-48 h-[550px] w-[550px] rounded-full bg-blue-600/[0.10] blur-[130px]" />
        <div className="absolute -right-48 top-20 h-[500px] w-[500px] rounded-full bg-violet-600/[0.10] blur-[140px]" />
        <div className="absolute bottom-0 left-1/3 h-[350px] w-[500px] rounded-full bg-indigo-600/[0.06] blur-[120px]" />
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#070b18]/85 px-5 py-4 backdrop-blur-2xl md:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className="group flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-600/20 transition group-hover:shadow-blue-500/40">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6 text-white"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M6 17.5h11a4 4 0 0 0 .4-8A6 6 0 0 0 6 8a4.8 4.8 0 0 0 0 9.5Z" />
                <path d="m9 13 3-3 3 3M12 10v7" />
              </svg>
            </div>

            <div>
              <span className="block text-xl font-bold tracking-tight text-white">
                Cloud<span className="text-blue-400">Wise</span>
              </span>
              <span className="block text-[9px] font-semibold tracking-[0.23em] text-slate-500">
                CLOUD INTELLIGENCE
              </span>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.025] p-1">
            <Link
              href="/"
              className="glow-button rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white sm:px-4 sm:text-sm"
            >
              Dashboard
            </Link>

            <Link
              href="/compare"
              className="rounded-lg bg-blue-500/15 px-3 py-2 text-xs font-semibold text-blue-300 sm:px-4 sm:text-sm"
            >
              Compare Scenarios
            </Link>

            <Link
              href="/how-we-decide"
              className="glow-button rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white sm:px-4 sm:text-sm"
            >
              How We Decide
            </Link>
          </div>
        </div>
      </nav>

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-10 md:px-10 md:pt-14">
        {/* Hero */}
        <section className="relative mb-10 overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#101d39] via-[#11152d] to-[#17102e] px-7 py-10 shadow-2xl shadow-blue-950/20 md:px-12 md:py-14">
          <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-70">
            <div className="absolute right-10 top-8 h-48 w-48 rounded-full bg-blue-500/20 blur-[90px]" />
            <div className="absolute bottom-0 right-32 h-48 w-48 rounded-full bg-violet-500/20 blur-[90px]" />
            <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(148,163,184,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.3)_1px,transparent_1px)] [background-size:35px_35px]" />
          </div>

          <div className="relative max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.08] px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-blue-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
              CLOUDWISE ANALYTICS
            </div>

            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl">
              Compare your
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                cloud scenarios.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400 md:text-base">
              Evaluate two saved workloads side by side and understand how
              their estimated monthly infrastructure costs differ across five
              cloud models.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#scenario-selection"
                className="glow-button inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20"
              >
                Start comparison <span aria-hidden="true">→</span>
              </a>

              <Link
                href="/"
                className="glow-button rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.08] hover:text-white"
              >
                Back to dashboard
              </Link>
            </div>
          </div>

          <div className="relative mt-10 grid max-w-3xl grid-cols-3 gap-3 border-t border-white/[0.08] pt-7 md:mt-12">
            {[
              ["02", "Workloads compared"],
              ["05", "Cloud cost models"],
              ["720H", "Monthly cost basis"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                  {value}
                </p>
                <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Scenario selection */}
        <section
          id="scenario-selection"
          className={`${panelClass} scroll-mt-28 p-6 md:p-9`}
        >
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-blue-400">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                COMPARISON WORKSPACE
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-white">
                Select scenarios
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Choose two different saved workloads to calculate and compare
                their costs.
              </p>
            </div>

            <span className="rounded-xl border border-violet-400/15 bg-violet-400/[0.06] px-3 py-2 text-xs font-medium text-violet-300">
              Side-by-side analysis
            </span>
          </div>

          {loading ? (
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-8 text-center text-sm text-slate-500">
              Loading saved scenarios...
            </div>
          ) : scenarios.length < 2 ? (
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-5 text-sm leading-6 text-amber-200">
              You need at least two saved scenarios to compare them. Go to the
              dashboard and save more scenarios.

              <div className="mt-4">
                <Link
                  href="/"
                  className="glow-button inline-flex rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white"
                >
                  Go to dashboard →
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2">
                <div className="interactive-card rounded-2xl border border-blue-400/15 bg-[#080f20]/65 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15 text-sm font-bold text-blue-300">
                      A
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        First scenario
                      </p>
                      <p className="text-[10px] tracking-wider text-slate-500">
                        BASELINE WORKLOAD
                      </p>
                    </div>
                  </div>

                  <select
                    value={firstId}
                    onChange={(e) => setFirstId(e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Select scenario</option>
                    {scenarios.map((scenario) => (
                      <option key={scenario._id} value={scenario._id}>
                        {scenario.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="interactive-card rounded-2xl border border-violet-400/15 bg-[#080f20]/65 p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-sm font-bold text-violet-300">
                      B
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Second scenario
                      </p>
                      <p className="text-[10px] tracking-wider text-slate-500">
                        COMPARISON WORKLOAD
                      </p>
                    </div>
                  </div>

                  <select
                    value={secondId}
                    onChange={(e) => setSecondId(e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Select scenario</option>
                    {scenarios.map((scenario) => (
                      <option key={scenario._id} value={scenario._id}>
                        {scenario.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={compareScenarios}
                disabled={comparing}
                className="glow-button mt-6 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {comparing ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Comparing scenarios...
                  </>
                ) : (
                  <>
                    Compare scenarios <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300">
              {error}
            </div>
          )}
        </section>

        {/* Comparison results */}
        {firstScenario && secondScenario && firstCost && secondCost && (
          <div className="mt-10 space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="mb-2 text-[10px] font-bold tracking-[0.2em] text-emerald-400">
                  ANALYSIS COMPLETE
                </div>

                <h2 className="text-2xl font-bold text-white">
                  Comparison results
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review workload profiles and monthly cost differences.
                </p>
              </div>

              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs font-semibold text-emerald-300">
                Estimate generated
              </span>
            </div>

            {/* Scenario details */}
            <section className="grid gap-4 md:grid-cols-2">
              {[firstScenario, secondScenario].map((scenario, index) => (
                <div
                  key={scenario._id}
                  className={`${panelClass} p-6 md:p-7`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className={`text-[10px] font-bold tracking-[0.18em] ${
                          index === 0 ? "text-blue-300" : "text-violet-300"
                        }`}
                      >
                        SCENARIO {index === 0 ? "A" : "B"}
                      </p>

                      <h3 className="mt-2 text-xl font-bold text-white">
                        {scenario.name}
                      </h3>
                    </div>

                    <span
                      className={`rounded-lg border px-2.5 py-1 text-[9px] font-bold ${
                        index === 0
                          ? "border-blue-400/20 bg-blue-400/[0.07] text-blue-300"
                          : "border-violet-400/20 bg-violet-400/[0.07] text-violet-300"
                      }`}
                    >
                      {index === 0 ? "BASELINE" : "COMPARISON"}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {[
                      ["Users", scenario.users.toLocaleString("en-IN")],
                      ["Storage", `${scenario.storage} GB`],
                      ["Data transfer", `${scenario.dataTransfer} GB`],
                      ["Peak traffic", `${Math.max(...scenario.traffic)} req/s`],
                      [
                        "OS control",
                        scenario.needsOSControl ? "Required" : "Not required",
                      ],
                      [
                        "Campus restriction",
                        scenario.dataOnCampus ? "Yes" : "No",
                      ],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="rounded-xl border border-white/[0.05] bg-[#080f20]/65 p-3"
                      >
                        <p className="text-[10px] text-slate-500">{label}</p>
                        <p className="mt-1 text-sm font-semibold text-slate-200">
                          {value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* Cost comparison */}
            <section className={`${panelClass} overflow-hidden`}>
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.07] px-6 py-5 md:px-8">
                <div>
                  <div className="text-[10px] font-bold tracking-[0.2em] text-blue-400">
                    FINANCIAL INTELLIGENCE
                  </div>

                  <h3 className="mt-2 text-xl font-bold text-white">
                    Monthly cost comparison
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Compare estimated costs across five infrastructure models.
                  </p>
                </div>

                <span className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-slate-400">
                  INR / MONTH
                </span>
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {costLabels.map(({ key, label, description }, index) => {
                  const firstValue = Number(firstCost[key] ?? 0);
                  const secondValue = Number(secondCost[key] ?? 0);
                  const difference = Math.abs(firstValue - secondValue);
                  const firstIsLower = firstValue < secondValue;
                  const equal = firstValue === secondValue;

                  return (
                    <div
                      key={key}
                      className="interactive-card relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#080f20]/70 p-5"
                    >
                      <div
                        className={`absolute left-0 top-0 h-[2px] w-full ${
                          index % 2 === 0
                            ? "bg-gradient-to-r from-blue-500 to-cyan-400"
                            : "bg-gradient-to-r from-indigo-500 to-violet-500"
                        }`}
                      />

                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-base font-bold text-white">
                            {label}
                          </h4>

                          <p className="mt-1 text-[9px] font-bold tracking-[0.15em] text-slate-500">
                            {description}
                          </p>
                        </div>

                        <span className="text-xs text-slate-600">
                          0{index + 1}
                        </span>
                      </div>

                      <div className="mt-6 space-y-3">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-slate-500">
                            {firstScenario.name}
                          </span>
                          <span className="font-bold text-blue-300">
                            {formatCurrency(firstValue)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-slate-500">
                            {secondScenario.name}
                          </span>
                          <span className="font-bold text-violet-300">
                            {formatCurrency(secondValue)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                        <span className="text-xs font-semibold text-slate-400">
                          Difference
                        </span>
                        <span className="text-sm font-bold text-white">
                          {formatCurrency(difference)}
                        </span>
                      </div>

                      <p
                        className={`mt-2 text-[10px] font-semibold ${
                          equal
                            ? "text-slate-500"
                            : firstIsLower
                              ? "text-blue-300"
                              : "text-violet-300"
                        }`}
                      >
                        {equal
                          ? "Both scenarios cost the same"
                          : `${firstIsLower ? firstScenario.name : secondScenario.name} is less expensive`}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mx-5 mb-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 md:mx-6">
                <p className="text-xs leading-6 text-slate-400">
                  <strong className="text-blue-300">
                    Calculation note:
                  </strong>{" "}
                  All values are estimated monthly costs using the ABES
                  fictional cloud rate card. The difference is the absolute
                  difference between the two scenario estimates.
                </p>
              </div>
            </section>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-white/[0.07] pt-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-base font-bold text-white">
                Cloud<span className="text-blue-400">Wise</span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Cloud Cost & Architecture Advisor
              </p>
            </div>

            <div className="flex flex-wrap gap-5 text-xs text-slate-500">
              <Link href="/" className="transition hover:text-blue-300">
                Dashboard
              </Link>
              <Link href="/compare" className="transition hover:text-blue-300">
                Compare
              </Link>
              <Link
                href="/how-we-decide"
                className="transition hover:text-blue-300"
              >
                Methodology
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-[10px] text-slate-700">
            © {new Date().getFullYear()} CloudWise. Cloud intelligence for
            smarter infrastructure decisions.
          </p>
        </footer>
      </div>
    </main>
  );
}
