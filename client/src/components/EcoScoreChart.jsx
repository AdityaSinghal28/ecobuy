import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function EcoScoreChart({ breakdown = [] }) {
  const [chartType, setChartType] = useState('bar');

  if (!breakdown || breakdown.length === 0) return null;

  const chartData = breakdown.map((item) => ({
    name: item.label,
    score: item.score,
    weighted: item.weightedPoints,
    maxPoints: item.maxPoints,
  }));

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
            Why this EcoScore?
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Transparent 6-pillar sustainability breakdown (0–100 per factor)
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-stone-200 p-0.5 dark:border-stone-700" role="group" aria-label="Chart view selector">
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition ${
              chartType === 'bar'
                ? 'bg-forest-600 text-white'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
            }`}
          >
            Bar Chart
          </button>
          <button
            type="button"
            onClick={() => setChartType('radar')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition ${
              chartType === 'radar'
                ? 'bg-forest-600 text-white'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
            }`}
          >
            Radar Chart
          </button>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#d6d3d1" opacity={0.4} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(val) => [`${val} / 100`, 'Factor Score']}
                contentStyle={{
                  borderRadius: '10px',
                  borderColor: '#d6d3d1',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="score" fill="#2e6f4a" radius={[0, 6, 6, 0]} />
            </BarChart>
          ) : (
            <RadarChart data={chartData}>
              <PolarGrid stroke="#a8a29e" opacity={0.4} />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar
                name="Factor Score"
                dataKey="score"
                stroke="#2e6f4a"
                fill="#3f8b5f"
                fillOpacity={0.45}
              />
              <Tooltip formatter={(val) => [`${val} / 100`, 'Factor Score']} />
            </RadarChart>
          )}
        </ResponsiveContainer>
      </div>

      <ul className="mt-5 space-y-3 border-t border-stone-100 pt-4 dark:border-stone-800">
        {breakdown.map((factor) => (
          <li key={factor.key} className="flex flex-col gap-1 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                {factor.label}{' '}
                <span className="text-xs font-normal text-stone-500">({factor.weightPct}% weight)</span>
              </span>
              <span className="font-mono text-xs font-semibold text-forest-700 dark:text-forest-400">
                {factor.weightedPoints} / {factor.maxPoints} pts ({factor.score}%)
              </span>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400">{factor.explanation}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

