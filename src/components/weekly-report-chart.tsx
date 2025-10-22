"use client";

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const data = [
  { name: "Mon", tasks: 2 },
  { name: "Tue", tasks: 3 },
  { name: "Wed", tasks: 1 },
  { name: "Thu", tasks: 4 },
  { name: "Fri", tasks: 2 },
  { name: "Sat", tasks: 0 },
  { name: "Sun", tasks: 1 },
];

export function WeeklyReportChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Report</CardTitle>
        <CardDescription>You completed 5/7 tasks this week and improved your projected grade in Data Structures.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
            />
            <Bar dataKey="tasks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
