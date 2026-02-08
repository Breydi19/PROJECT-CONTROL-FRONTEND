"use client"

import { timelineTasks } from "@/lib/data"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Clock, AlertCircle, Circle } from "lucide-react"

const statusConfig = {
  Completed: {
    icon: CheckCircle2,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  "In Progress": {
    icon: Clock,
    color: "text-primary",
    bgColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  "Not Started": {
    icon: Circle,
    color: "text-muted-foreground",
    bgColor: "bg-muted text-muted-foreground border-border",
  },
  Delayed: {
    icon: AlertCircle,
    color: "text-red-600",
    bgColor: "bg-red-50 text-red-700 border-red-200",
  },
} as const

type TimelineViewProps = {
  projectId: number
}

export function TimelineView({ projectId }: TimelineViewProps) {

  return (
    <div className="space-y-3">
      {timelineTasks.map((task) => {
        const config = statusConfig[task.status]
        const Icon = config.icon

        return (
          <div
            key={task.id}
            className={cn(
              "flex items-center gap-4 rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md",
              task.isCurrent && "ring-2 ring-primary ring-offset-2"
            )}
          >
            {/* Status icon */}
            <div className="flex shrink-0 items-center justify-center">
              <Icon className={cn("h-5 w-5", config.color)} />
            </div>

            {/* Task info */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {task.wbs}
                </span>
                <span className="truncate text-sm font-semibold text-card-foreground">
                  {task.name}
                </span>
                {task.isCurrent && (
                  <Badge className="shrink-0 bg-primary text-primary-foreground">
                    Current
                  </Badge>
                )}
              </div>
              <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                <span>
                  {new Date(task.startDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span>{"to"}</span>
                <span>
                  {new Date(task.endDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            {/* Progress */}
            <div className="flex w-32 shrink-0 items-center gap-2">
              <Progress value={task.progress} className="h-2" />
              <span className="w-10 text-right text-xs font-medium text-muted-foreground">
                {task.progress}%
              </span>
            </div>

            {/* Status badge */}
            <Badge variant="outline" className={cn("shrink-0", config.bgColor)}>
              {task.status}
            </Badge>
          </div>
        )
      })}
    </div>
  )
}
