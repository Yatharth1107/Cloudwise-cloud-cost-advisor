
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ElasticityChart from "@/components/ElasticityChart";

const defaultTraffic =
  "10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 120, 110, 100, 90, 80, 70, 60, 40, 30, 20";

interface SavedScenario {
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

interface HourlyResult {
  hour: number;
  requests: number;
  requiredInstances: number;
  provisionedInstances: number;
  capacity: number;
  slaBreached: boolean;
}

const costLabels = [
  ["onDemandIaaS", "On-demand IaaS", "PAY AS YOU GO"],
  ["reservedIaaS", "Reserved IaaS", "40% RESERVED DISCOUNT"],
  ["paas", "PaaS", "MANAGED PLATFORM"],
  ["saas", "SaaS", "PER USER PRICING"],
  ["onPremise", "On-premise", "SELF-HOSTED"],
] as const;

const formatCurrency = (value: number) =>
  `₹${Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080f20]/80 px-4 py-3.5 text-sm text-slate-100 placeholder:text-slate-600 outline-none transition duration-200 focus:border-blue-500/70 focus:ring-2 focus:ring-blue-500/15";

const panelClass =
  "interactive-card rounded-2xl border border-white/[0.08] bg-[#0d162b]/80 shadow-[0_12px_45px_rgba(0,0,0,0.18)] backdrop-blur-xl";

export default function Home() {
  const [name, setName] = useState("College ERP");
  const [users, setUsers] = useState("500");
  const [traffic, setTraffic] = useState(defaultTraffic);
  const [storage, setStorage] = useState("100");
  const [dataTransfer, setDataTransfer] = useState("50");
  const [needsOSControl, setNeedsOSControl] = useState(false);
  const [dataOnCampus, setDataOnCampus] = useState(false);

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);
  const [scenariosError, setScenariosError] = useState("");

  async function fetchSavedScenarios() {
    setScenariosLoading(true);
    setScenariosError("");

    try {
      const response = await fetch("/api/scenarios");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not fetch scenarios.");
      }

      setSavedScenarios(data.scenarios);
    } catch (err) {
      setScenariosError(
        err instanceof Error ? err.message : "Could not load scenarios."
      );
    } finally {
      setScenariosLoading(false);
    }
  }

  useEffect(() => {
    fetchSavedScenarios();
  }, []);

  async function handleEstimate() {
    setError("");
    setMessage("");
    setResult(null);

    const trafficValues = traffic
      .split(",")
      .map((value) => Number(value.trim()));

    if (
      trafficValues.length !== 24 ||
      trafficValues.some(
        (value) => !Number.isFinite(value) || value < 0
      )
    ) {
      setError("Please enter exactly 24 valid, non-negative traffic values.");
      return;
    }

    const workload = {
      users: Number(users),
      traffic: trafficValues,
      storage: Number(storage),
      dataTransfer: Number(dataTransfer),
      needsOSControl,
      dataOnCampus,
    };

    if (
      !name.trim() ||
      !Number.isInteger(workload.users) ||
      workload.users < 1 ||
      !Number.isFinite(workload.storage) ||
      workload.storage < 0 ||
      !Number.isFinite(workload.dataTransfer) ||
      workload.dataTransfer < 0
    ) {
      setError("Please enter valid workload details.");
      return;
    }

    setLoading(true);

    try {
      const estimateResponse = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(workload),
      });

      const estimateData = await estimateResponse.json();

      if (!estimateResponse.ok || !estimateData.success) {
        throw new Error(estimateData.message || "Estimation failed.");
      }

      const elasticityResponse = await fetch("/api/elasticity", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          traffic: trafficValues,
          instanceCapacity: 100,
          hourlyCost: 4,
        }),
      });

      const elasticityData = await elasticityResponse.json();

      if (!elasticityResponse.ok || !elasticityData.success) {
        throw new Error(
          elasticityData.message || "Elasticity simulation failed."
        );
      }

      setResult({
        ...estimateData,
        workload,
        simulation: elasticityData.simulation,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          ...result.workload,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save scenario.");
      }

      setMessage("Scenario saved successfully in MongoDB Atlas!");
      await fetchSavedScenarios();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save scenario."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this scenario?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/scenarios/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete scenario.");
      }

      setMessage("Scenario deleted successfully!");
      await fetchSavedScenarios();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete scenario."
      );
    } finally {
      setDeletingId("");
    }
  }

  const computeCosts = result?.costs?.breakdown?.compute ?? {};
  const storageCost = Number(result?.costs?.breakdown?.storage ?? 0);
  const transferCost = Number(
    result?.costs?.breakdown?.dataTransfer ?? 0
  );

  const slaBreachResults: HourlyResult[] =
    result?.simulation?.hourlyResults ?? [];

  const breachedHours = slaBreachResults.filter(
    (item) => item.slaBreached
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070b18] text-slate-100">
      {/* Ambient background effects */}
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
              className="rounded-lg bg-blue-500/15 px-3 py-2 text-xs font-semibold text-blue-300 transition hover:bg-blue-500/20 sm:px-4 sm:text-sm"
            >
              Dashboard
            </Link>

            <Link
              href="/compare"
              className="rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white sm:px-4 sm:text-sm"
            >
              Compare Scenarios
            </Link>

            <Link
              href="/how-we-decide"
              className="rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white sm:px-4 sm:text-sm"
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
              CLOUD INTELLIGENCE PLATFORM
            </div>

            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl">
              Make smarter
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                cloud decisions.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400 md:text-base">
              Analyze workloads, compare infrastructure costs, and discover
              the right cloud architecture for your application — all in one
              intelligent workspace.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#workload"
                className="glow-button inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-blue-500/30"
              >
                Analyze workload
                <span aria-hidden="true">→</span>
              </a>

              <Link
                href="/how-we-decide"
                className="glow-button rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.08] hover:text-white"
              >
                Explore our methodology
              </Link>
            </div>
          </div>

          <div className="relative mt-10 grid max-w-3xl grid-cols-3 gap-3 border-t border-white/[0.08] pt-7 md:mt-12">
            {[
              ["05", "Cloud cost models"],
              ["24H", "Traffic simulation"],
              ["70%", "Target utilization"],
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

        {/* Feature overview */}
        <section className="mb-12 grid gap-4 sm:grid-cols-3">
          {[
            {
              number: "01",
              title: "Architecture intelligence",
              description: "Find the right service and deployment model.",
              accent: "from-blue-500 to-cyan-400",
            },
            {
              number: "02",
              title: "Cost optimization",
              description: "Compare five infrastructure pricing models.",
              accent: "from-indigo-500 to-violet-400",
            },
            {
              number: "03",
              title: "Elasticity simulation",
              description: "Understand scaling, savings and SLA impact.",
              accent: "from-violet-500 to-fuchsia-400",
            },
          ].map((item) => (
            <div
              key={item.number}
              className={`${panelClass} group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-400/25`}
            >
              <div
                className={`absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r ${item.accent} opacity-70`}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.18em] text-slate-600">
                  {item.number}
                </span>
                <span
                  className={`h-2 w-2 rounded-full bg-gradient-to-r ${item.accent}`}
                />
              </div>
              <h3 className="mt-5 text-base font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </section>

        {/* Workload Configuration */}
        <section id="workload" className={`${panelClass} scroll-mt-28 p-6 md:p-9`}>
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-blue-400">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                CONFIGURATION
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Workload configuration
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Define your application requirements to generate an
                infrastructure recommendation.
              </p>
            </div>

            <div className="rounded-xl border border-violet-400/15 bg-violet-400/[0.06] px-3 py-2 text-xs font-medium text-violet-300">
              New analysis
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-400">
                Scenario name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
                placeholder="College ERP"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-400">
                Number of users
              </label>
              <input
                type="number"
                min="1"
                value={users}
                onChange={(e) => setUsers(e.target.value)}
                className={inputClass}
                placeholder="500"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-400">
                Storage required (GB)
              </label>
              <input
                type="number"
                min="0"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className={inputClass}
                placeholder="100"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-400">
                Monthly data transfer out (GB)
              </label>
              <input
                type="number"
                min="0"
                value={dataTransfer}
                onChange={(e) => setDataTransfer(e.target.value)}
                className={inputClass}
                placeholder="50"
              />
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-400">
                24-hour traffic curve
              </label>
              <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 text-[10px] text-slate-500">
                REQUESTS / SECOND
              </span>
            </div>

            <textarea
              value={traffic}
              onChange={(e) => setTraffic(e.target.value)}
              rows={4}
              className={`${inputClass} resize-y font-mono text-xs leading-6`}
            />

            <p className="mt-2 text-xs text-slate-600">
              Enter exactly 24 comma-separated values, one for each hour.
            </p>
          </div>

          <div className="mt-7 grid gap-3 md:grid-cols-2">
            <label className="group flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-blue-400/30 hover:bg-blue-400/[0.04]">
              <input
                type="checkbox"
                checked={needsOSControl}
                onChange={(e) => setNeedsOSControl(e.target.checked)}
                className="mt-1 h-4 w-4 accent-blue-500"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-200">
                  OS-level control required
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  My application needs operating system-level access.
                </span>
              </span>
            </label>

            <label className="group flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition hover:border-violet-400/30 hover:bg-violet-400/[0.04]">
              <input
                type="checkbox"
                checked={dataOnCampus}
                onChange={(e) => setDataOnCampus(e.target.checked)}
                className="mt-1 h-4 w-4 accent-violet-500"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-200">
                  On-campus data restriction
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  My data must remain within campus infrastructure.
                </span>
              </span>
            </label>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={handleEstimate}
              disabled={loading}
              className="glow-button inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/15 transition duration-200 hover:-translate-y-0.5 hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analyzing workload...
                </>
              ) : (
                <>
                  Generate cloud estimate
                  <span aria-hidden="true">→</span>
                </>
              )}
            </button>

            <span className="text-xs text-slate-600">
              Powered by CloudWise recommendation engine
            </span>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {message && (
            <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-4 text-sm text-emerald-300">
              {message}
            </div>
          )}
        </section>

        {/* Estimation Results */}
        {result && (
          <div className="mt-10 space-y-7">
            {/* Results heading */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="mb-2 text-[10px] font-bold tracking-[0.2em] text-emerald-400">
                  ANALYSIS COMPLETE
                </div>
                <h2 className="text-2xl font-bold text-white">
                  Your cloud analysis
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Results for {name}
                </p>
              </div>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs font-semibold text-emerald-300">
                Estimate generated
              </span>
            </div>

            {/* Recommendations */}
            <section className={`${panelClass} overflow-hidden`}>
              <div className="border-b border-white/[0.07] px-6 py-5 md:px-8">
                <div className="text-[10px] font-bold tracking-[0.2em] text-violet-400">
                  ARCHITECTURE INTELLIGENCE
                </div>
                <h3 className="mt-2 text-xl font-bold text-white">
                  Cloud recommendations
                </h3>
              </div>

              <div className="grid gap-4 p-6 md:grid-cols-2 md:p-8">
                <div className="relative overflow-hidden rounded-2xl border border-blue-400/15 bg-gradient-to-br from-blue-500/[0.10] to-[#0b1225] p-6">
                  <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-500/10 blur-2xl" />
                  <p className="relative text-[10px] font-bold tracking-[0.18em] text-blue-300">
                    RECOMMENDED SERVICE MODEL
                  </p>
                  <h4 className="relative mt-4 text-3xl font-bold text-white">
                    {result.recommendation.serviceModel}
                  </h4>
                  <p className="relative mt-3 text-sm leading-6 text-slate-400">
                    {result.recommendation.serviceReason}
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.10] to-[#0b1225] p-6">
                  <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-500/10 blur-2xl" />
                  <p className="relative text-[10px] font-bold tracking-[0.18em] text-violet-300">
                    RECOMMENDED DEPLOYMENT MODEL
                  </p>
                  <h4 className="relative mt-4 text-3xl font-bold text-white">
                    {result.recommendation.deploymentModel}
                  </h4>
                  <p className="relative mt-3 text-sm leading-6 text-slate-400">
                    {result.recommendation.deploymentReason}
                  </p>
                </div>
              </div>
            </section>

            {/* Cost Comparison */}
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
                    Compare the estimated monthly cost across five models.
                  </p>
                </div>
                <span className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-slate-400">
                  INR / MONTH
                </span>
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {costLabels.map(([key, label, description], index) => {
                  const compute = Number(computeCosts[key] ?? 0);
                  const total = Number(result.costs[key] ?? 0);
                  const isReserved = key === "reservedIaaS";

                  return (
                    <div
                      key={key}
                      className={`interactive-card group relative overflow-hidden rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 ${
                        isReserved
                          ? "border-violet-400/25 bg-gradient-to-br from-violet-500/[0.10] to-[#0a1122]"
                          : "border-white/[0.07] bg-[#080f20]/70 hover:border-blue-400/20"
                      }`}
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

                      <div className="mt-6">
                        <p className="text-[10px] font-semibold tracking-[0.14em] text-slate-500">
                          TOTAL MONTHLY COST
                        </p>
                        <p className="mt-1 text-2xl font-bold tracking-tight text-white">
                          {formatCurrency(total)}
                        </p>
                      </div>

                      <div className="mt-5 space-y-3 border-t border-white/[0.07] pt-4">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Compute</span>
                          <span className="font-semibold text-slate-200">
                            {formatCurrency(compute)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Storage</span>
                          <span className="font-semibold text-slate-200">
                            {formatCurrency(storageCost)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">Data transfer</span>
                          <span className="font-semibold text-slate-200">
                            {formatCurrency(transferCost)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                        <span className="text-xs font-semibold text-slate-400">
                          Total
                        </span>
                        <span className="text-sm font-bold text-blue-300">
                          {formatCurrency(total)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mx-5 mb-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 md:mx-6">
                <div className="mb-3 text-xs font-semibold text-slate-300">
                  Workload cost inputs
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Storage required</span>
                    <span className="font-semibold text-slate-300">
                      {result.workload.storage} GB
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Monthly data transfer</span>
                    <span className="font-semibold text-slate-300">
                      {result.workload.dataTransfer} GB
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-6 md:px-6">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="glow-button inline-flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/[0.08] px-5 py-3 text-sm font-semibold text-blue-300 transition hover:border-blue-400/50 hover:bg-blue-500/[0.15] disabled:opacity-50"
                >
                  {saving ? "Saving scenario..." : "Save this scenario"}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </section>

            {/* Elasticity Simulation */}
            {result.simulation && (
              <section className={`${panelClass} overflow-hidden`}>
                <div className="border-b border-white/[0.07] px-6 py-5 md:px-8">
                  <div className="text-[10px] font-bold tracking-[0.2em] text-violet-400">
                    AUTO-SCALING ANALYSIS
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-white">
                    Elasticity simulation
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Compare fixed and elastic provisioning using IaaS Small
                    instances across your 24-hour traffic pattern.
                  </p>
                </div>

                <div className="p-5 md:p-7">
                  <div className="rounded-2xl border border-white/[0.07] bg-[#080f20]/70 p-3 md:p-5">
                    <ElasticityChart
                      data={result.simulation.hourlyResults}
                    />
                  </div>

                  <div className="mb-4 mt-7">
                    <p className="text-[10px] font-bold tracking-[0.18em] text-slate-500">
                      PERFORMANCE METRICS
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {[
                      {
                        label: "Fixed daily compute cost",
                        value: formatCurrency(result.simulation.fixedCost),
                        detail: "24-hour fixed provisioning",
                        color: "text-blue-300",
                      },
                      {
                        label: "Elastic daily compute cost",
                        value: formatCurrency(result.simulation.elasticCost),
                        detail: "24-hour dynamic provisioning",
                        color: "text-violet-300",
                      },
                      {
                        label: "Money saved in 24 hours",
                        value: formatCurrency(result.simulation.moneySaved),
                        detail: "Fixed cost minus elastic cost",
                        color: "text-emerald-300",
                      },
                      {
                        label: "Fixed provisioning waste",
                        value: `${result.simulation.fixedWastePercent}%`,
                        detail: "Unused fixed capacity",
                        color: "text-slate-100",
                      },
                      {
                        label: "Elastic provisioning waste",
                        value: `${result.simulation.elasticWastePercent}%`,
                        detail: "Unused elastic capacity",
                        color: "text-slate-100",
                      },
                      {
                        label: "SLA breach hours",
                        value: `${result.simulation.slaBreachHours} / 24`,
                        detail: "Hours exceeding available capacity",
                        color:
                          result.simulation.slaBreachHours > 0
                            ? "text-red-300"
                            : "text-emerald-300",
                      },
                    ].map((metric) => (
                      <div
                        key={metric.label}
                        className="interactive-card rounded-xl border border-white/[0.07] bg-[#080f20]/75 p-5 transition hover:border-blue-400/20"
                      >
                        <p className="text-xs font-medium text-slate-500">
                          {metric.label}
                        </p>
                        <p className={`mt-3 text-2xl font-bold ${metric.color}`}>
                          {metric.value}
                        </p>
                        <p className="mt-2 text-[10px] text-slate-600">
                          {metric.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* SLA breach details */}
                  <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#080f20]/75 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="text-sm font-bold text-white">
                        SLA breach details
                      </h4>
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                          breachedHours.length > 0
                            ? "border border-red-400/20 bg-red-400/[0.08] text-red-300"
                            : "border border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300"
                        }`}
                      >
                        {breachedHours.length > 0
                          ? `${breachedHours.length} BREACH HOUR(S)`
                          : "NO BREACHES"}
                      </span>
                    </div>

                    {breachedHours.length > 0 ? (
                      <div className="mt-4">
                        <p className="text-xs text-slate-500">
                          Traffic exceeded available provisioned capacity
                          during these hours:
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {breachedHours.map((item) => (
                            <span
                              key={item.hour}
                              className="rounded-lg border border-red-400/20 bg-red-400/[0.07] px-3 py-2 text-xs font-bold text-red-300"
                            >
                              {String(item.hour).padStart(2, "0")}:00
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-emerald-300">
                        No SLA breaches occurred during the 24-hour simulation.
                      </p>
                    )}
                  </div>

                  <div className="mt-5 rounded-xl border border-blue-400/10 bg-blue-400/[0.04] p-4">
                    <p className="text-xs leading-6 text-slate-400">
                      <strong className="text-blue-300">
                        Simulation settings:
                      </strong>{" "}
                      70% target utilization, minimum 1 instance and 1-hour
                      scale-up delay. Fixed and elastic costs shown here are
                      for the 24-hour simulation, not the 30-day monthly cost
                      comparison above.
                    </p>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* Saved Scenarios */}
        <section className={`${panelClass} mt-10 overflow-hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-6 md:px-8">
            <div>
              <div className="text-[10px] font-bold tracking-[0.2em] text-blue-400">
                YOUR WORKSPACE
              </div>
              <h3 className="mt-2 text-xl font-bold text-white">
                Saved scenarios
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Access and manage your saved workload configurations.
              </p>
            </div>

            <button
              onClick={fetchSavedScenarios}
              disabled={scenariosLoading}
              className="glow-button rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-blue-400/30 hover:bg-blue-400/[0.07] hover:text-blue-300 disabled:opacity-50"
            >
              {scenariosLoading ? "Refreshing..." : "↻ Refresh"}
            </button>
          </div>

          <div className="p-6 md:p-8">
            {scenariosError && (
              <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300">
                {scenariosError}
              </div>
            )}

            {scenariosLoading ? (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-8 text-center text-sm text-slate-500">
                Loading saved scenarios...
              </div>
            ) : savedScenarios.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-400/[0.07] text-xl text-blue-300">
                  +
                </div>
                <h4 className="mt-4 text-base font-semibold text-white">
                  No saved scenarios yet
                </h4>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Generate a cloud estimate and save your first scenario to
                  start building your workspace.
                </p>
                <a
                  href="#workload"
                  className="glow-button mt-5 inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                >
                  Create a scenario →
                </a>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {savedScenarios.map((scenario) => (
                  <div
                    key={scenario._id}
                    className="interactive-card group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#080f20]/75 p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-400/25 hover:shadow-xl hover:shadow-blue-950/20"
                  >
                    <div className="absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-blue-500 to-violet-500 opacity-60 transition group-hover:opacity-100" />

                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[9px] font-bold tracking-[0.17em] text-slate-600">
                          WORKLOAD SCENARIO
                        </p>
                        <h4 className="mt-2 text-base font-bold text-white">
                          {scenario.name}
                        </h4>
                      </div>
                      <span className="rounded-lg border border-blue-400/15 bg-blue-400/[0.06] px-2 py-1 text-[9px] font-bold text-blue-300">
                        SAVED
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-lg bg-white/[0.025] p-3">
                        <p className="text-[10px] text-slate-600">Users</p>
                        <p className="mt-1 text-sm font-bold text-slate-200">
                          {scenario.users.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="rounded-lg bg-white/[0.025] p-3">
                        <p className="text-[10px] text-slate-600">Storage</p>
                        <p className="mt-1 text-sm font-bold text-slate-200">
                          {scenario.storage} GB
                        </p>
                      </div>
                      <div className="rounded-lg bg-white/[0.025] p-3">
                        <p className="text-[10px] text-slate-600">
                          Data transfer
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-200">
                          {scenario.dataTransfer} GB
                        </p>
                      </div>
                      <div className="rounded-lg bg-white/[0.025] p-3">
                        <p className="text-[10px] text-slate-600">
                          OS control
                        </p>
                        <p className="mt-1 text-sm font-bold text-slate-200">
                          {scenario.needsOSControl ? "Required" : "No"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-[10px] text-slate-600">
                      <span>
                        Campus restriction:{" "}
                        {scenario.dataOnCampus ? "Yes" : "No"}
                      </span>
                      <span>
                        {new Date(scenario.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="mt-5 flex gap-2 border-t border-white/[0.07] pt-4">
                      <Link
                        href={`/scenario/${scenario._id}`}
                        className="glow-button flex-1 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2.5 text-center text-xs font-bold text-white transition hover:opacity-90"
                      >
                        View scenario →
                      </Link>

                      <button
                        onClick={() => handleDelete(scenario._id)}
                        disabled={deletingId === scenario._id}
                        className="rounded-lg border border-red-400/20 bg-red-400/[0.04] px-3 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === scenario._id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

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
