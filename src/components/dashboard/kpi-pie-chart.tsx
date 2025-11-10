'use client';
import { Pie, PieChart, ResponsiveContainer, Cell } from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';

interface KpiPieChartProps {
  data: { name: string; value: number; fill: string }[];
}

export function KpiPieChart({ data }: KpiPieChartProps) {
  const chartConfig = data.reduce((acc, { name, fill }) => {
    acc[name] = {
      label: name,
      color: fill,
    };
    return acc;
  }, {} as ChartConfig);

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full aspect-square">
        <ResponsiveContainer width="100%" height={250}>
            <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name} (${value})`}>
                     {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                </Pie>
                <ChartTooltipContent />
            </PieChart>
        </ResponsiveContainer>
    </ChartContainer>
  );
}
