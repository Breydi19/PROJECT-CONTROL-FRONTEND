"use client"

import { criticalPathTasks } from "@/lib/data"
import { cn } from "@/lib/utils"
import { ArrowRight } from "lucide-react"

type CriticalPathViewProps = {
  projectId: number
}

export function CriticalPathView({ projectId }: CriticalPathViewProps) {

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="h-3 w-8 rounded bg-red-500" />
          <span>Critical (Float = 0)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-8 rounded bg-muted-foreground/30" />
          <span>Non-Critical (Float &gt; 0)</span>
        </div>
      </div>

      {/* Flow Visualization */}
      <div className="overflow-x-auto rounded-lg border border-border bg-card p-6 shadow-sm">
        <div className="flex items-start gap-2">
          {criticalPathTasks.map((task, index) => (
            <div key={task.id} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-52 shrink-0 rounded-lg border-2 p-4 transition-shadow hover:shadow-md",
                  task.isCritical
                    ? "border-red-300 bg-red-50"
                    : "border-border bg-muted/30"
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase",
                      task.isCritical
                        ? "bg-red-500 text-red-50"
                        : "bg-muted-foreground/20 text-muted-foreground"
                    )}
                  >
                    {task.isCritical ? "Critical" : "Non-Critical"}
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {task.duration}d
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-2 text-sm font-semibold leading-snug",
                    task.isCritical ? "text-red-900" : "text-card-foreground"
                  )}
                >
                  {task.name}
                </p>

                {/* CPM data grid */}
                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-border pt-2">
                  <div className="text-[10px]">
                    <span className="text-muted-foreground">ES: </span>
                    <span className="font-mono font-semibold text-card-foreground">
                      {task.es}
                    </span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-muted-foreground">EF: </span>
                    <span className="font-mono font-semibold text-card-foreground">
                      {task.ef}
                    </span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-muted-foreground">LS: </span>
                    <span className="font-mono font-semibold text-card-foreground">
                      {task.ls}
                    </span>
                  </div>
                  <div className="text-[10px]">
                    <span className="text-muted-foreground">LF: </span>
                    <span className="font-mono font-semibold text-card-foreground">
                      {task.lf}
                    </span>
                  </div>
                </div>

                {/* Float */}
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">
                    Total Float:
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      task.float === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-emerald-100 text-emerald-700"
                    )}
                  >
                    {task.float} days
                  </span>
                </div>
              </div>

              {/* Arrow connector */}
              {index < criticalPathTasks.length - 1 && (
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/50" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Summary Table */}
      <div className="rounded-lg border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-semibold text-card-foreground">
            Critical Path Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Task
                </th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Duration
                </th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  ES
                </th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  EF
                </th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  LS
                </th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  LF
                </th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Float
                </th>
                <th className="px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Critical
                </th>
              </tr>
            </thead>
            <tbody>
              {criticalPathTasks.map((task) => (
                <tr
                  key={task.id}
                  className={cn(
                    "border-b border-border transition-colors",
                    task.isCritical
                      ? "bg-red-50/50 hover:bg-red-50"
                      : "hover:bg-muted/50"
                  )}
                >
                  <td className="px-4 py-2.5 font-medium text-card-foreground">
                    {task.name}
                  </td>
                  <td className="px-4 py-2.5 text-center font-mono text-muted-foreground">
                    {task.duration}d
                  </td>
                  <td className="px-4 py-2.5 text-center font-mono text-muted-foreground">
                    {task.es}
                  </td>
                  <td className="px-4 py-2.5 text-center font-mono text-muted-foreground">
                    {task.ef}
                  </td>
                  <td className="px-4 py-2.5 text-center font-mono text-muted-foreground">
                    {task.ls}
                  </td>
                  <td className="px-4 py-2.5 text-center font-mono text-muted-foreground">
                    {task.lf}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-bold",
                        task.float === 0
                          ? "bg-red-100 text-red-700"
                          : "bg-emerald-100 text-emerald-700"
                      )}
                    >
                      {task.float}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    {task.isCritical ? (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-red-50">
                        {"!"}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {"--"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
