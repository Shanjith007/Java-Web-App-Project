import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ArrowRight, CalendarCheck, GraduationCap, Target } from "lucide-react";
import { MotivationalQuote } from "@/components/motivational-quote";
import { WeeklyReportChart } from "@/components/weekly-report-chart";
import { Separator } from "@/components/ui/separator";

const featureCards = [
  {
    title: "View Deadlines",
    description: "Manage your assignments and tasks.",
    href: "/dashboard/deadlines",
    icon: CalendarCheck,
    bgColor: "bg-blue-100",
    textColor: "text-blue-800",
  },
  {
    title: "Predict Scores",
    description: "Estimate grades for your courses.",
    href: "/dashboard/predict-grades",
    icon: GraduationCap,
    bgColor: "bg-green-100",
    textColor: "text-green-800",
  },
  {
    title: "Goals & Progress",
    description: "Set and track your personal goals.",
    href: "/dashboard/goals",
    icon: Target,
    bgColor: "bg-yellow-100",
    textColor: "text-yellow-800",
  },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, Student!</h1>
        <p className="text-muted-foreground">Here’s your academic overview for today.</p>
      </div>

      <MotivationalQuote />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {featureCards.map((feature) => (
          <Link href={feature.href} key={feature.title} className="group">
            <Card className="h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xl font-medium">{feature.title}</CardTitle>
                <div className={`p-2 rounded-lg ${feature.bgColor} ${feature.textColor}`}>
                  <feature.icon className="h-6 w-6" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
                <div className="mt-4 flex items-center text-sm font-medium text-primary">
                  Go to section
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Separator />

      <WeeklyReportChart />

    </div>
  );
}
