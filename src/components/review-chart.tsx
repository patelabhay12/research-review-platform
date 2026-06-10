"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

interface ChartData {
  name: string;
  value: number;
  color: string;
}

export function ReviewChart({ pending, included, excluded, maybe }: { pending: number, included: number, excluded: number, maybe: number }) {
  const data: ChartData[] = [
    { name: "Pending", value: pending, color: "#64748b" }, // slate-500
    { name: "Included", value: included, color: "#10b981" }, // emerald-500
    { name: "Excluded", value: excluded, color: "#f43f5e" }, // rose-500
    { name: "Maybe", value: maybe, color: "#f59e0b" }, // amber-500
  ].filter(d => d.value > 0)

  if (data.length === 0) {
    return (
      <div className="h-[250px] flex items-center justify-center text-slate-400 text-sm italic">
        No articles to display.
      </div>
    )
  }

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            itemStyle={{ color: '#0f172a', fontWeight: 500 }}
          />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
