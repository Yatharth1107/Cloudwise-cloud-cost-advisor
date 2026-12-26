
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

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

export default function ScenarioDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchScenario() {
      try {
        const response = await fetch(`/api/scenarios/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Scenario not found");
        }

        setScenario(data.scenario);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchScenario();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Loading scenario...
      </main>
    );
  }

  if (error || !scenario) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        <h1 className="text-2xl font-bold text-red-400">
          Unable to load scenario
        </h1>
        <p className="mt-3 text-slate-400">{error || "Scenario not found."}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold text-blue-400">CLOUDWISE</p>

        <h1 className="mt-3 text-3xl font-bold">{scenario.name}</h1>

        <p className="mt-2 text-slate-400">
          Saved workload configuration
        </p>

        <section className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">Number of users</p>
            <h2 className="mt-2 text-2xl font-bold">{scenario.users}</h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">Storage required</p>
            <h2 className="mt-2 text-2xl font-bold">
              {scenario.storage} GB
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">Monthly data transfer</p>
            <h2 className="mt-2 text-2xl font-bold">
              {scenario.dataTransfer} GB
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">OS-level control required</p>
            <h2 className="mt-2 text-2xl font-bold">
              {scenario.needsOSControl ? "Yes" : "No"}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">Data must remain on campus</p>
            <h2 className="mt-2 text-2xl font-bold">
              {scenario.dataOnCampus ? "Yes" : "No"}
            </h2>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">24-hour traffic curve</h2>

          <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-6">
            {scenario.traffic.map((value, index) => (
              <div
                key={index}
                className="rounded-lg bg-slate-950 p-3 text-center"
              >
                <p className="text-xs text-slate-500">Hour {index}</p>
                <p className="mt-1 font-semibold text-blue-400">{value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
