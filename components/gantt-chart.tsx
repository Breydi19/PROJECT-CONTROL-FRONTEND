"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { 
  ChevronRight, 
  ChevronDown, 
  ZoomIn, 
  ZoomOut,
  Download,
  Printer,
  Settings
} from "lucide-react"

import { getProjectGantt, type GanttTask } from "@/services/projects.service"

/* =========================
   TYPES & CONSTANTS
========================= */
const LEFT_PANEL_WIDTH = 400
const ROW_HEIGHT = 48
const HEADER_HEIGHT = 56

type ZoomLevel = "day" | "week" | "month"

type GanttChartProps = {
  projectId: number
  projectName?: string
  projectCode?: string
  showTitle?: boolean // Control si se muestra el título interno
}

/* =========================
   UTILITY FUNCTIONS
========================= */
function parseDate(dateStr: string) {
  return new Date(dateStr)
}

function daysBetween(start: Date, end: Date) {
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", { 
    month: "short", 
    day: "numeric",
    year: "numeric" 
  })
}

function getISOWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

function getWeeksBetween(start: Date, end: Date) {
  const weeks: Date[] = []
  const current = new Date(start)
  current.setDate(current.getDate() - current.getDay() + 1)

  while (current <= end) {
    weeks.push(new Date(current))
    current.setDate(current.getDate() + 7)
  }

  return weeks
}

function getMonthsBetween(start: Date, end: Date) {
  const months: { 
    label: string
    shortLabel: string
    start: Date
    end: Date
    year: number 
  }[] = []
  const current = new Date(start.getFullYear(), start.getMonth(), 1)

  while (current <= end) {
    const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0)

    months.push({
      label: current.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      shortLabel: current.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
      start: new Date(current),
      end: monthEnd,
      year: current.getFullYear(),
    })

    current.setMonth(current.getMonth() + 1)
  }

  return months
}

function getDaysInRange(start: Date, end: Date) {
  const days: { 
    date: Date
    day: number
    month: number
    isWeekend: boolean 
  }[] = []
  const current = new Date(start)

  while (current <= end) {
    const dayOfWeek = current.getDay()
    days.push({
      date: new Date(current),
      day: current.getDate(),
      month: current.getMonth(),
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    })
    current.setDate(current.getDate() + 1)
  }

  return days
}

/* =========================
   MAIN COMPONENT
========================= */
export function GanttChart({ projectId, projectName, projectCode, showTitle = true }: GanttChartProps) {
  const [zoom, setZoom] = useState<ZoomLevel>("day")
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set())
  const [tasks, setTasks] = useState<GanttTask[]>([])
  const [loading, setLoading] = useState(true)
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getProjectGantt(projectId)
      .then(setTasks)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [projectId])

  // Calcular inicio del proyecto basado en la primera tarea
  const projectStart = useMemo(() => {
    if (!tasks.length) return new Date()
    // Usar el día EXACTO de inicio de la primera tarea
    return new Date(Math.min(...tasks.map((t) => parseDate(t.start).getTime())))
  }, [tasks])

  // Calcular fin del proyecto basado en la última tarea
  const projectEnd = useMemo(() => {
    if (!tasks.length) return new Date()
    // Usar el día EXACTO de fin de la última tarea
    return new Date(Math.max(...tasks.map((t) => parseDate(t.end).getTime())))
  }, [tasks])

  const totalDays = daysBetween(projectStart, projectEnd)
  const pixelsPerDay = zoom === "day" ? 32 : zoom === "week" ? 12 : 6
  const timelinePaddingLeft = 20 // Padding para que no empiece pegado
  const todayOffset = daysBetween(projectStart, new Date())

  const months = useMemo(
    () => getMonthsBetween(projectStart, projectEnd),
    [projectStart, projectEnd]
  )

  const weeks = useMemo(
    () => getWeeksBetween(projectStart, projectEnd),
    [projectStart, projectEnd]
  )

  const days = useMemo(
    () => getDaysInRange(projectStart, projectEnd),
    [projectStart, projectEnd]
  )

  // Task hierarchy logic
  const taskChildren = useMemo(() => {
    const childMap = new Map<number, number[]>()

    tasks.forEach((task) => {
      const children = tasks.filter(
        (t) =>
          t.level === task.level + 1 &&
          t.wbs_code.startsWith(task.wbs_code + ".")
      )

      if (children.length > 0) {
        childMap.set(task.id, children.map((c) => c.id))
      }
    })

    return childMap
  }, [tasks])

  const getAllDescendants = (taskId: number): number[] => {
    const children = taskChildren.get(taskId) || []
    const descendants = [...children]

    children.forEach((childId) => {
      descendants.push(...getAllDescendants(childId))
    })

    return descendants
  }

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      for (const collapsedId of collapsed) {
        const descendants = getAllDescendants(collapsedId)
        if (descendants.includes(task.id)) {
          return false
        }
      }
      return true
    })
  }, [tasks, collapsed])

  const toggleCollapse = (id: number) => {
    setCollapsed((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleZoomIn = () => {
    if (zoom === "month") setZoom("week")
    else if (zoom === "week") setZoom("day")
  }

  const handleZoomOut = () => {
    if (zoom === "day") setZoom("week")
    else if (zoom === "week") setZoom("month")
  }

  if (loading) {
    return (
      <div className="flex h-[600px] items-center justify-center rounded-xl border bg-card/50 backdrop-blur">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm font-medium text-muted-foreground">Loading Gantt Chart...</p>
        </div>
      </div>
    )
  }

  const timelineWidth = totalDays * pixelsPerDay + timelinePaddingLeft
  const totalHeight = visibleTasks.length * ROW_HEIGHT

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-6">
        {/* HEADER SECTION - OPCIONAL */}
        {showTitle && (
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Gantt Chart</h1>
              <p className="mt-1.5 text-base text-muted-foreground">
                {projectName} – Work Breakdown Structure & Schedule
              </p>
            </div>

            {/* ACTIONS */}
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent"
                title="Export to PDF"
              >
                <Download className="h-4 w-4" />
                Export
              </button>
              <button
                className="flex items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent"
                title="Print"
              >
                <Printer className="h-4 w-4" />
              </button>
              <button
                className="flex items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent"
                title="Settings"
              >
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ELEGANT ZOOM CONTROLS */}
        <div className="flex items-center justify-between rounded-xl border bg-gradient-to-r from-card to-card/50 p-4 shadow-sm backdrop-blur">
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-muted-foreground">View:</span>
            <div className="inline-flex rounded-lg border bg-background p-1 shadow-sm">
              {(["day", "week", "month"] as ZoomLevel[]).map((level) => (
                <button
                  key={level}
                  onClick={() => setZoom(level)}
                  className={cn(
                    "rounded-md px-6 py-2 text-sm font-medium transition-all duration-200",
                    zoom === level
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-muted-foreground">Zoom:</span>
            <div className="flex gap-1">
              <button
                onClick={handleZoomOut}
                disabled={zoom === "month"}
                className={cn(
                  "rounded-lg border bg-background p-2.5 shadow-sm transition-all",
                  zoom === "month"
                    ? "cursor-not-allowed opacity-40"
                    : "hover:bg-accent hover:shadow"
                )}
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <button
                onClick={handleZoomIn}
                disabled={zoom === "day"}
                className={cn(
                  "rounded-lg border bg-background p-2.5 shadow-sm transition-all",
                  zoom === "day"
                    ? "cursor-not-allowed opacity-40"
                    : "hover:bg-accent hover:shadow"
                )}
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* GANTT CHART */}
        <div
          ref={chartRef}
          className="relative overflow-hidden rounded-xl border bg-card shadow-xl"
          style={{ maxHeight: "calc(100vh - 350px)" }}
        >
          {/* TIMELINE HEADER */}
          <div className="sticky top-0 z-30 border-b bg-gradient-to-b from-muted/80 to-muted/40 backdrop-blur-sm">
            <div className="flex">
              {/* Left Panel Header */}
              <div
                style={{ width: LEFT_PANEL_WIDTH }}
                className="shrink-0 border-r"
              >
                <div className="flex" style={{ height: HEADER_HEIGHT }}>
                  <div className="flex w-20 shrink-0 items-center justify-center border-r">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      WBS
                    </span>
                  </div>
                  <div className="flex flex-1 items-center px-5">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      Task Name
                    </span>
                  </div>
                </div>
              </div>

              {/* Timeline Header */}
              <div style={{ width: timelineWidth, paddingLeft: timelinePaddingLeft }}>
                {/* MONTH VIEW */}
                {zoom === "month" && (
                  <div className="flex" style={{ height: HEADER_HEIGHT }}>
                    {months.map((m, idx) => {
                      const width = daysBetween(m.start, m.end) * pixelsPerDay

                      return (
                        <div
                          key={idx}
                          className="flex flex-col items-center justify-center border-l"
                          style={{ width }}
                        >
                          <div className="text-sm font-bold uppercase tracking-wider text-foreground">
                            {m.shortLabel}
                          </div>
                          <div className="text-xs font-medium text-muted-foreground">
                            {m.year}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* WEEK VIEW */}
                {zoom === "week" && (
                  <div>
                    <div className="flex border-b border-border/30" style={{ height: HEADER_HEIGHT / 2 }}>
                      {months.map((m, idx) => {
                        const width = daysBetween(m.start, m.end) * pixelsPerDay

                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-center border-l text-sm font-bold uppercase tracking-wider text-foreground"
                            style={{ width }}
                          >
                            {m.shortLabel} {m.year}
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex" style={{ height: HEADER_HEIGHT / 2 }}>
                      {weeks.map((w, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-center border-l text-xs font-semibold text-muted-foreground"
                          style={{ width: 7 * pixelsPerDay }}
                        >
                          W{getISOWeek(w)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* DAY VIEW */}
                {zoom === "day" && (
                  <div>
                    <div className="flex border-b border-border/30" style={{ height: HEADER_HEIGHT / 2 }}>
                      {months.map((m, idx) => {
                        const width = daysBetween(m.start, m.end) * pixelsPerDay

                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-center border-l text-sm font-bold uppercase tracking-wider text-foreground"
                            style={{ width }}
                          >
                            {m.shortLabel} {m.year}
                          </div>
                        )
                      })}
                    </div>
                    <div className="flex" style={{ height: HEADER_HEIGHT / 2 }}>
                      {days.map((d, i) => (
                        <div
                          key={i}
                          className={cn(
                            "flex items-center justify-center border-l text-xs font-semibold",
                            d.isWeekend
                              ? "bg-muted/40 text-muted-foreground/70"
                              : "text-muted-foreground"
                          )}
                          style={{ width: pixelsPerDay }}
                        >
                          {d.day}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* CHART BODY */}
          <div className="relative flex overflow-x-auto overflow-y-auto" style={{ maxHeight: "calc(100vh - 450px)" }}>
            {/* TASK LIST - ELEGANT TABLE */}
            <div
              style={{ width: LEFT_PANEL_WIDTH }}
              className="sticky left-0 z-20 shrink-0 border-r bg-background/95 backdrop-blur"
            >
              {visibleTasks.map((task, index) => {
                const hasChildren = taskChildren.has(task.id)
                const isCollapsed = collapsed.has(task.id)
                const isSummary = hasChildren

                return (
                  <div
                    key={task.id}
                    className={cn(
                      "flex items-center border-b transition-all duration-150",
                      isSummary 
                        ? "bg-gradient-to-r from-blue-50/50 to-transparent font-semibold dark:from-blue-950/20" 
                        : "hover:bg-muted/30",
                      index % 2 === 0 ? "bg-muted/5" : ""
                    )}
                    style={{ height: ROW_HEIGHT }}
                  >
                    {/* WBS Code */}
                    <div className="flex w-20 shrink-0 items-center justify-center border-r px-2">
                      <span className="font-mono text-xs font-medium text-muted-foreground">
                        {task.wbs_code}
                      </span>
                    </div>

                    {/* Task Name */}
                    <div
                      className="flex flex-1 items-center gap-2 px-4"
                      style={{ paddingLeft: 16 + task.level * 24 }}
                    >
                      {hasChildren ? (
                        <button
                          onClick={() => toggleCollapse(task.id)}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-accent/50"
                          aria-label={isCollapsed ? "Expand" : "Collapse"}
                        >
                          {isCollapsed ? (
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </button>
                      ) : (
                        <span className="w-6 shrink-0" />
                      )}
                      <span className={cn(
                        "text-sm break-words leading-tight",
                        isSummary ? "font-semibold text-foreground" : "text-foreground/90"
                      )}>
                        {task.name}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* TIMELINE AREA */}
            <div
              className="relative bg-background"
              style={{ width: timelineWidth, minHeight: totalHeight, paddingLeft: timelinePaddingLeft }}
            >
              {/* Grid Lines */}
              {zoom === "month" &&
                months.map((m, idx) => {
                  const left = daysBetween(projectStart, m.start) * pixelsPerDay + timelinePaddingLeft
                  return (
                    <div
                      key={idx}
                      className="absolute top-0 w-px bg-border/20"
                      style={{ left, height: totalHeight }}
                    />
                  )
                })}

              {zoom === "week" &&
                weeks.map((w, idx) => {
                  const left = daysBetween(projectStart, w) * pixelsPerDay + timelinePaddingLeft
                  return (
                    <div
                      key={idx}
                      className="absolute top-0 w-px bg-border/20"
                      style={{ left, height: totalHeight }}
                    />
                  )
                })}

              {/* Weekend Shading */}
              {days
                .filter((d) => d.isWeekend)
                .map((d, idx) => {
                  const dayIndex = days.indexOf(d)
                  return (
                    <div
                      key={idx}
                      className="absolute top-0 bg-muted/15"
                      style={{
                        left: dayIndex * pixelsPerDay + timelinePaddingLeft,
                        width: pixelsPerDay,
                        height: totalHeight,
                      }}
                    />
                  )
                })}

              {/* Alternating row backgrounds */}
              {visibleTasks.map((_, idx) => (
                idx % 2 === 0 && (
                  <div
                    key={idx}
                    className="absolute bg-muted/5"
                    style={{
                      top: idx * ROW_HEIGHT,
                      height: ROW_HEIGHT,
                      left: 0,
                      right: 0,
                    }}
                  />
                )
              ))}

              {/* TODAY LINE */}
              {todayOffset >= 0 && todayOffset <= totalDays && (
                <>
                  <div
                    className="absolute top-0 z-40 w-[2px] bg-red-500 shadow-lg"
                    style={{ left: todayOffset * pixelsPerDay + timelinePaddingLeft - 1, height: totalHeight }}
                  />
                  <div
                    className="absolute z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-red-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-lg"
                    style={{ 
                      left: todayOffset * pixelsPerDay + timelinePaddingLeft,
                      top: -40
                    }}
                  >
                    Today
                  </div>
                </>
              )}

              {/* TASK BARS */}
              {visibleTasks.map((task, rowIndex) => {
                const taskStartDate = parseDate(task.start)
                const taskEndDate = parseDate(task.end)
                const start = daysBetween(projectStart, taskStartDate) * pixelsPerDay + timelinePaddingLeft
                const duration = Math.max(daysBetween(taskStartDate, taskEndDate), 1) * pixelsPerDay

                const progress = task.progress ?? 0
                const hasChildren = taskChildren.has(task.id)
                const isCompleted = progress === 100
                const barHeight = 28

                return (
                  <div
                    key={task.id}
                    className="absolute"
                    style={{
                      top: rowIndex * ROW_HEIGHT,
                      height: ROW_HEIGHT,
                      left: 0,
                      right: 0,
                    }}
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          className={cn(
                            "absolute overflow-hidden rounded-lg shadow-md transition-all hover:scale-[1.03] hover:shadow-xl cursor-pointer",
                            hasChildren
                              ? isCompleted
                                ? "bg-blue-600"
                                : "bg-blue-500"
                              : isCompleted
                              ? "bg-emerald-600"
                              : "bg-emerald-500/30"
                          )}
                          style={{
                            left: start,
                            width: duration,
                            top: (ROW_HEIGHT - barHeight) / 2,
                            height: barHeight,
                          }}
                        >
                          {/* Progress Fill */}
                          {!isCompleted && (
                            <div
                              className={cn(
                                "h-full transition-all",
                                hasChildren ? "bg-blue-600" : "bg-emerald-600"
                              )}
                              style={{ width: `${progress}%` }}
                            />
                          )}

                          {/* Progress Text */}
                          {duration > 100 && (
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                              {progress}%
                            </div>
                          )}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-sm border-2">
                        <div className="space-y-2">
                          <p className="font-bold text-base">{task.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-mono font-semibold">{task.wbs_code}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                            <span className="text-muted-foreground">Start:</span>
                            <span className="font-medium">{formatDate(taskStartDate)}</span>
                            <span className="text-muted-foreground">End:</span>
                            <span className="font-medium">{formatDate(taskEndDate)}</span>
                            <span className="text-muted-foreground">Progress:</span>
                            <span className="font-bold text-primary">{progress}%</span>
                          </div>
                          {hasChildren && (
                            <p className="text-xs font-semibold italic text-blue-500">
                              Summary Task ({taskChildren.get(task.id)?.length} subtasks)
                            </p>
                          )}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* PROFESSIONAL LEGEND */}
        <div className="flex flex-wrap items-center gap-8 rounded-xl border bg-gradient-to-r from-card to-card/50 p-5 shadow-sm">
          <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Legend:</span>
          
          <div className="flex items-center gap-3">
            <div className="h-5 w-10 rounded-lg bg-emerald-600 shadow-sm" />
            <span className="text-sm font-medium">Completed</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative h-5 w-10 overflow-hidden rounded-lg shadow-sm">
              <div className="absolute inset-0 bg-emerald-500/30" />
              <div className="absolute inset-0 w-1/2 bg-emerald-600" />
            </div>
            <span className="text-sm font-medium">Task (In Progress)</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="h-5 w-10 rounded-lg bg-blue-600 shadow-sm" />
            <span className="text-sm font-medium">Summary Task</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 rounded bg-muted/30" />
            <span className="text-sm font-medium">Weekend</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="h-5 w-[2px] bg-red-500" />
            <span className="text-sm font-medium">Today</span>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}