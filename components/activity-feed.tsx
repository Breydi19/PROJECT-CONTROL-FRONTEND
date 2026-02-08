"use client"

import { cn } from "@/lib/utils"
import {
  CheckCircle2,
  AlertTriangle,
  Upload,
  Clock,
  FileText,
  UserPlus,
  GitBranch,
  TrendingDown,
} from "lucide-react"

interface Activity {
  id: string
  type: "complete" | "delay" | "import" | "update" | "report" | "member" | "baseline" | "risk"
  message: string
  user: string
  timestamp: string
  project?: string
}

const activities: Activity[] = [
  {
    id: "a1",
    type: "complete",
    message: "Marked 'Foundation Work' as 100% complete",
    user: "Alex Morgan",
    timestamp: "2 hours ago",
    project: "Metro Rail Extension",
  },
  {
    id: "a2",
    type: "delay",
    message: "Flagged 'Rail Procurement' as delayed (12 days)",
    user: "System",
    timestamp: "3 hours ago",
    project: "Metro Rail Extension",
  },
  {
    id: "a3",
    type: "import",
    message: "Imported schedule with 45 tasks from 'Bridge_Rehab_v3.csv'",
    user: "Sarah Chen",
    timestamp: "5 hours ago",
    project: "Highway Bridge Rehabilitation",
  },
  {
    id: "a4",
    type: "baseline",
    message: "Set new baseline for project schedule",
    user: "Alex Morgan",
    timestamp: "Yesterday",
    project: "Commercial Tower Alpha",
  },
  {
    id: "a5",
    type: "report",
    message: "Generated monthly progress report for January 2025",
    user: "PMO Dashboard",
    timestamp: "Yesterday",
    project: "Portfolio",
  },
  {
    id: "a6",
    type: "risk",
    message: "New risk identified: Supply chain disruption for steel materials",
    user: "James Wilson",
    timestamp: "2 days ago",
    project: "Commercial Tower Alpha",
  },
  {
    id: "a7",
    type: "member",
    message: "Added Maria Rodriguez as Project Controller",
    user: "Alex Morgan",
    timestamp: "2 days ago",
    project: "Solar Farm Installation",
  },
  {
    id: "a8",
    type: "update",
    message: "Updated progress for 'Superstructure' to 40%",
    user: "David Park",
    timestamp: "3 days ago",
    project: "Metro Rail Extension",
  },
]

const typeConfig = {
  complete: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50" },
  delay: { icon: TrendingDown, color: "text-red-600", bg: "bg-red-50" },
  import: { icon: Upload, color: "text-primary", bg: "bg-blue-50" },
  update: { icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
  report: { icon: FileText, color: "text-primary", bg: "bg-blue-50" },
  member: { icon: UserPlus, color: "text-primary", bg: "bg-blue-50" },
  baseline: { icon: GitBranch, color: "text-emerald-600", bg: "bg-emerald-50" },
  risk: { icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50" },
} as const

export function ActivityFeed() {
  return (
    <div className="rounded-lg border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <h3 className="text-sm font-semibold text-card-foreground">
          Recent Activity
        </h3>
        <button type="button" className="text-xs font-medium text-primary hover:underline">
          View All
        </button>
      </div>
      <div className="max-h-[420px] overflow-y-auto">
        {activities.map((activity, idx) => {
          const config = typeConfig[activity.type]
          const Icon = config.icon
          return (
            <div
              key={activity.id}
              className={cn(
                "flex gap-3 px-5 py-3",
                idx < activities.length - 1 && "border-b border-border"
              )}
            >
              <div className={cn("mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full", config.bg)}>
                <Icon className={cn("h-3.5 w-3.5", config.color)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-card-foreground leading-relaxed">
                  <span className="font-semibold">{activity.user}</span>{" "}
                  {activity.message}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">{activity.timestamp}</span>
                  {activity.project && (
                    <>
                      <span className="text-[10px] text-border">|</span>
                      <span className="text-[10px] font-medium text-muted-foreground">{activity.project}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
