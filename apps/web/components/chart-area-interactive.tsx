"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { format, subDays, eachDayOfInterval, startOfDay } from "date-fns"
import { motion } from "motion/react"
import { BarChart3 } from "lucide-react"

import { useIsMobile } from "~/hooks/use-mobile"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "~/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "~/components/ui/toggle-group"
import { trpc } from "~/trpc/client"

const chartConfig = {
  responses: {
    label: "Responses",
    color: "var(--studio-brand)",
  },
} satisfies ChartConfig

export function ChartAreaInteractive() {
  const isMobile = useIsMobile()
  const [timeRange, setTimeRange] = React.useState("30d")
  const { data: activity } = trpc.form.submissionActivity.useQuery()

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("7d")
    }
  }, [isMobile])

  // Process real submission growth data by date
  const chartData = React.useMemo(() => {
    const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90
    const today = startOfDay(new Date())
    const startDate = subDays(today, days - 1)

    const dateRange = eachDayOfInterval({ start: startDate, end: today })

    // Count real submissions per day
    const countsByDate = new Map(activity?.map(row=>[row.day,row.responses]));
    return dateRange.map((d) => {
      const dateStr = format(d, "yyyy-MM-dd")
      return {
        date: dateStr,
        responses: countsByDate.get(dateStr) || 0,
      }
    })
  }, [activity, timeRange])

  const totalCount = React.useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.responses, 0)
  }, [chartData])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as const }}
    >
      <Card className="bg-card border border-border border-t-input text-[var(--studio-brand)] backdrop-blur-md transform-gpu rounded-lg shadow-md relative overflow-hidden transition-all duration-300">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
          <div>
            <CardTitle className="text-sm font-bold text-[var(--studio-brand)] tracking-tight">Form Response Growth</CardTitle>
            <CardDescription className="text-xs text-[var(--muted-foreground)] mt-0.5 font-medium">
              Daily submission intake and trend analysis
            </CardDescription>
          </div>

          <CardAction className="flex items-center gap-2">
            <ToggleGroup
              type="single"
              value={timeRange}
              onValueChange={(val) => val && setTimeRange(val)}
              className="hidden sm:inline-flex bg-muted p-0.5 rounded-xl border border-border"
            >
              <ToggleGroupItem value="90d" className="text-xs h-7 px-2.5 rounded-lg data-[state=on]:bg-secondary data-[state=on]:text-[var(--studio-brand)] text-[var(--muted-foreground)]">
                3 Months
              </ToggleGroupItem>
              <ToggleGroupItem value="30d" className="text-xs h-7 px-2.5 rounded-lg data-[state=on]:bg-secondary data-[state=on]:text-[var(--studio-brand)] text-[var(--muted-foreground)]">
                30 Days
              </ToggleGroupItem>
              <ToggleGroupItem value="7d" className="text-xs h-7 px-2.5 rounded-lg data-[state=on]:bg-secondary data-[state=on]:text-[var(--studio-brand)] text-[var(--muted-foreground)]">
                7 Days
              </ToggleGroupItem>
            </ToggleGroup>

            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="sm:hidden h-8 w-[110px] bg-muted border-border text-xs rounded-xl text-[var(--studio-brand)]">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent className="bg-secondary border-border text-[var(--studio-brand)] text-xs rounded-xl">
                <SelectItem value="90d">3 Months</SelectItem>
                <SelectItem value="30d">30 Days</SelectItem>
                <SelectItem value="7d">7 Days</SelectItem>
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>

        <CardContent className="px-2 pt-4 sm:px-4 sm:pt-6">
          {totalCount === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-3 h-[220px]">
              <div className="p-3.5 rounded-lg border border-border bg-muted text-studio-brand">
                <BarChart3 className="size-6" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h4 className="text-sm font-semibold text-[var(--studio-brand)] tracking-tight">No responses yet</h4>
                <p className="text-xs text-[var(--muted-foreground)] font-normal">
                  Share your form to start collecting submissions.
                </p>
              </div>
            </div>
          ) : (
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[220px] w-full"
            >
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="fillResponses" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--studio-brand)"
                      stopOpacity={0.22}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--studio-brand)"
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={32}
                  stroke="var(--muted-foreground)"
                  tickFormatter={(value) => {
                    const date = new Date(value)
                    return date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }}
                />
                <ChartTooltip
                  cursor={{ stroke: "rgba(241,239,234,0.25)", strokeDasharray: "3 3" }}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => {
                        return new Date(value).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      }}
                      indicator="dot"
                    />
                  }
                />
                <Area
                  dataKey="responses"
                  type="monotone"
                  fill="url(#fillResponses)"
                  stroke="var(--studio-brand)"
                  strokeWidth={2}
                  isAnimationActive={true}
                  animationDuration={1200}
                />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
