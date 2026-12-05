import type { CSSProperties, JSXElementConstructor, ReactNode } from "react";

type Part<Props> = JSXElementConstructor<Props>;
type Chart<Data> = Part<{
  children: ReactNode;
  data: Data[];
  margin: { top: number; right: number; bottom: number; left: number };
  barGap?: number;
}>;

export interface ChartComponents<Data> {
  ResponsiveContainer: Part<{ width: "100%"; height: "100%"; children: ReactNode }>;
  CartesianGrid: Part<{ stroke: string; strokeDasharray: string; vertical: boolean }>;
  XAxis: Part<{
    dataKey: "month";
    tick: { fill: string; fontSize: number };
    tickLine: false;
    axisLine: { stroke: string };
  }>;
  YAxis: Part<{
    tickFormatter: (value: number) => string;
    tick: { fill: string; fontSize: number };
    tickLine: false;
    axisLine: false;
    width: number;
  }>;
  Tooltip: Part<{
    formatter: (value: unknown, name: unknown) => [string, string];
    contentStyle: CSSProperties;
  }>;
}

export interface CashFlowChartComponents<Data> extends ChartComponents<Data> {
  BarChart: Chart<Data>;
  Bar: Part<{ dataKey: string; name: string; fill: string; radius: [number, number, number, number]; maxBarSize: number }>;
}

export interface SalesChartComponents<Data> extends ChartComponents<Data> {
  LineChart: Chart<Data>;
  Line: Part<{
    type: "monotone";
    dataKey: string;
    name: string;
    stroke: string;
    strokeWidth: number;
    strokeDasharray?: string;
    dot: false;
    activeDot: { r: number };
  }>;
}
