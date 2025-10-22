"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, PlusCircle, CheckCircle2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deadlines as initialDeadlines } from "@/lib/data";
import type { Deadline } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const priorityColors: Record<Deadline['priority'], string> = {
  High: "bg-red-500 hover:bg-red-500",
  Medium: "bg-yellow-500 hover:bg-yellow-500",
  Low: "bg-green-500 hover:bg-green-500",
};

const formSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  dueDate: z.date({ required_error: "A due date is required." }),
  priority: z.enum(["High", "Medium", "Low"]),
});

export default function DeadlinesPage() {
  const [deadlines, setDeadlines] = useState<Deadline[]>(initialDeadlines);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const completedTasks = deadlines.filter((d) => d.completed).length;
  const totalTasks = deadlines.length;
  const progressValue = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      priority: "Medium",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const newDeadline: Deadline = {
      id: (deadlines.length + 1).toString(),
      name: values.title,
      dueDate: values.dueDate,
      priority: values.priority,
      completed: false,
    };
    setDeadlines([...deadlines, newDeadline].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime()));
    setIsDialogOpen(false);
    form.reset();
  }

  const toggleCompletion = (id: string) => {
    setDeadlines(
      deadlines.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d))
    );
  };
  
  const completedDates = useMemo(() => {
    const datesWithTasks: Record<string, { total: number; completed: number }> = {};
    deadlines.forEach(deadline => {
        const dateStr = format(deadline.dueDate, 'yyyy-MM-dd');
        if (!datesWithTasks[dateStr]) {
            datesWithTasks[dateStr] = { total: 0, completed: 0 };
        }
        datesWithTasks[dateStr].total++;
        if (deadline.completed) {
            datesWithTasks[dateStr].completed++;
        }
    });

    const fullyCompletedDates: Date[] = [];
    for (const dateStr in datesWithTasks) {
        if (datesWithTasks[dateStr].total > 0 && datesWithTasks[dateStr].total === datesWithTasks[dateStr].completed) {
            fullyCompletedDates.push(new Date(dateStr));
        }
    }
    return fullyCompletedDates;
  }, [deadlines]);


  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Your Upcoming Deadlines</h1>
            <p className="text-muted-foreground">Stay on top of your tasks and assignments.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add a new task</DialogTitle>
                <DialogDescription>Fill in the details for your new deadline.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="dueDate" render={({ field }) => (
                     <FormItem className="flex flex-col"><FormLabel>Due date</FormLabel><Popover><PopoverTrigger asChild>
                      <FormControl>
                        <Button variant="outline" className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent></Popover><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="priority" render={({ field }) => (
                    <FormItem><FormLabel>Priority</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    <FormMessage /></FormItem>
                  )}/>
                  <DialogFooter>
                    <Button type="submit">Save Task</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
        
        <div>
          <div className="mb-2 flex justify-between items-center">
             <span className="text-sm font-medium text-muted-foreground">Weekly Progress</span>
            <span className="text-sm font-bold">{completedTasks} of {totalTasks} tasks completed</span>
          </div>
          <Progress value={progressValue} className="h-2" />
        </div>

        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Priority</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deadlines.map((deadline) => (
                <TableRow key={deadline.id} className={cn(deadline.completed && "bg-muted/50")}>
                  <TableCell>
                    <Checkbox checked={deadline.completed} onCheckedChange={() => toggleCompletion(deadline.id)} id={`task-${deadline.id}`} />
                  </TableCell>
                  <TableCell className={cn("font-medium", deadline.completed && "line-through text-muted-foreground")}>
                    {deadline.name}
                  </TableCell>
                  <TableCell className={cn(deadline.completed && "line-through text-muted-foreground")}>{format(deadline.dueDate, "MMM dd, yyyy")}</TableCell>
                  <TableCell>
                    <Badge className={cn(priorityColors[deadline.priority], "text-white")}>{deadline.priority}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Calendar</h2>
        <div className="rounded-lg border">
             <Calendar
                mode="multiple"
                selected={deadlines.map(d => d.dueDate)}
                className="p-3"
                classNames={{
                    day_selected: "bg-primary text-primary-foreground hover:bg-primary/90 focus:bg-primary/90",
                }}
                components={{
                    DayContent: ({ date }) => {
                       const isCompletedDay = completedDates.some(
                          (d) => format(d, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                       );

                       const dayHasTasks = deadlines.some(
                         (d) => format(d.dueDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                       );

                        if (isCompletedDay) {
                            return (
                                <div className="relative h-full w-full flex items-center justify-center">
                                    <span className="z-10 opacity-30">{format(date, 'd')}</span>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <CheckCircle2 className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                            );
                        }
                        
                        if (dayHasTasks) {
                           return <span className="font-bold">{format(date, 'd')}</span>
                        }

                        return <span>{format(date, 'd')}</span>;
                    },
                }}
            />
        </div>
      </div>
    </div>
  );
}
