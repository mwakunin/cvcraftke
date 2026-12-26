"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Bucket } from "@/lib/time-buckets";

/**
 * How many of one thing happened in each period.
 *
 * The theme's tokens are complete colours (`oklch(…)`), so use `var(--primary)`:
 * `hsl(var(--primary))` is invalid here and leaves the marks undrawn.
 */
export function CountChart({ data, noun }: { data: Bucket[]; noun: string }) {
  if (data.every(({ count }) => count === 0)) {
    return (
      <p className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        No {noun} in this period
      </p>
    );
  }

  const tick = { fill: "var(--muted-foreground)", fontSize: 12 };

  return (
    <>
      <div aria-hidden className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="label"
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              minTickGap={24}
            />
            <YAxis
              allowDecimals={false}
              tick={tick}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              formatter={(value) => [`${value} ${noun}`, null]}
              separator=""
              contentStyle={{
                backgroundColor: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                fontSize: 13,
              }}
              labelStyle={{ color: "var(--muted-foreground)" }}
              itemStyle={{ color: "var(--popover-foreground)" }}
            />
            <Bar
              dataKey="count"
              fill="var(--primary)"
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* In a box, because a table keeps its height and would stretch the page. */}
      <div className="sr-only">
        <table>
          <caption>{noun} per period</caption>
          <tbody>
            {data.map(({ key, label, count }) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
