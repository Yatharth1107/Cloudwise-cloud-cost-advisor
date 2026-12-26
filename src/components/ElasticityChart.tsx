
"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface HourlyResult {
  hour: number;
  requests: number;
  requiredInstances: number;
  provisionedInstances: number;
  capacity: number;
  slaBreached: boolean;
}

interface ElasticityChartProps {
  data: HourlyResult[];
}

export default function ElasticityChart({
  data,
}: ElasticityChartProps) {
  // Find the peak number of instances required during the day
  const fixedPeakInstances =
    data.length > 0
      ? Math.max(...data.map((item) => item.requiredInstances))
      : 0;

  // Prepare chart data
  const chartData = data.map((item) => ({
    hour: `${item.hour}:00`,
    required: item.requiredInstances,
    elasticProvisioned: item.provisionedInstances,
    fixedProvisioned: fixedPeakInstances,
  }));

  return (
    <div className="w-full rounded-xl border border-gray-700 bg-gray-900 p-5">
      <h2 className="mb-2 text-xl font-semibold text-white">
        24-Hour Elasticity Simulation
      </h2>

      <p className="mb-5 text-sm text-gray-400">
        Comparison of hourly demand, elastic scaling and fixed
        peak provisioning.
      </p>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 20,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#374151"
            />

            <XAxis
              dataKey="hour"
              stroke="#9CA3AF"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              allowDecimals={false}
              stroke="#9CA3AF"
              label={{
                value: "Instances",
                angle: -90,
                position: "insideLeft",
                fill: "#9CA3AF",
              }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid #374151",
                borderRadius: "8px",
                color: "#fff",
              }}
            />

            <Legend />

            {/* Actual hourly demand */}
            <Line
              type="monotone"
              dataKey="required"
              name="Required Instances"
              stroke="#22c55e"
              strokeWidth={2}
              dot={false}
            />

            {/* Dynamic elastic provisioning */}
            <Line
              type="monotone"
              dataKey="elasticProvisioned"
              name="Elastic Provisioned"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
            />

            {/* Constant provisioning based on peak demand */}
            <Line
              type="monotone"
              dataKey="fixedProvisioned"
              name="Fixed Peak Provisioning"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 rounded-lg border border-gray-700 bg-gray-950 p-3">
        <p className="text-sm text-gray-400">
          Fixed instances required throughout the day:
          <span className="ml-2 font-semibold text-yellow-400">
            {fixedPeakInstances}
          </span>
        </p>
      </div>
    </div>
  );
}
