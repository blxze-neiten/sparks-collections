"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Mon", amount: 12000 },
  { name: "Tue", amount: 19000 },
  { name: "Wed", amount: 15000 },
  { name: "Thu", amount: 22000 },
  { name: "Fri", amount: 28000 },
  { name: "Sat", amount: 35000 },
  { name: "Sun", amount: 18000 },
];

export function SalesChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="name"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
        />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickFormatter={(value) => `KES ${value / 1000}k`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            borderColor: "hsl(var(--border))",
            borderRadius: "var(--radius)",
          }}
          labelStyle={{ color: "hsl(var(--card-foreground))" }}
          itemStyle={{ color: "hsl(var(--primary))" }}
          formatter={(value: number) => [
            `KES ${value.toLocaleString()}`,
            "Sales",
          ]}
        />
        <Bar
          dataKey="amount"
          fill="hsl(var(--primary))"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
