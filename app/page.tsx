"use client"

import { AlertTriangle } from "lucide-react"
import { KPICard } from "@/components/kpi-card"
import { ProjectsTable } from "@/components/projects-table"
import { useProject } from "@/components/project-provider"
import { getStatusBgColor } from "@/lib/data"
import { Badge } from "@/components/ui/badge"

export default function DashboardPage() {
  const { selectedProject } = useProject()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Executive Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Portfolio overview and key performance indicators
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <KPICard
          title="Overall Progress"
          value={`${selectedProject.progress}%`}
          variant={
            selectedProject.progress >= selectedProject.expectedProgress
              ? "success"
              : "warning"
          }
          trend={
            selectedProject.progress >= selectedProject.expectedProgress
              ? "up"
              : "down"
          }
          trendLabel={
            selectedProject.progress >= selectedProject.expectedProgress
              ? "On Track"
              : "Behind Schedule"
          }
        />
        <KPICard
          title="Expected Progress"
          value={`${selectedProject.expectedProgress}%`}
          variant="default"
          trend="neutral"
          trendLabel="Baseline"
        />
        <KPICard
          title="Delay"
          value={`${selectedProject.delayPercent}%`}
          variant={
            selectedProject.delayPercent > 10
              ? "danger"
              : selectedProject.delayPercent > 0
                ? "warning"
                : "success"
          }
          trend={selectedProject.delayPercent > 0 ? "down" : "up"}
          trendLabel={
            selectedProject.delayPercent === 0
              ? "No Delay"
              : "Delay Detected"
          }
        />
        <KPICard
          title="Delay (Days)"
          value={selectedProject.delayDays}
          subtitle="days"
          variant={
            selectedProject.delayDays > 30
              ? "danger"
              : selectedProject.delayDays > 0
                ? "warning"
                : "success"
          }
        />
        <KPICard
          title="SPI"
          value={selectedProject.spi.toFixed(2)}
          variant={
            selectedProject.spi >= 1
              ? "success"
              : selectedProject.spi >= 0.9
                ? "warning"
                : "danger"
          }
          trend={selectedProject.spi >= 1 ? "up" : "down"}
          trendLabel={
            selectedProject.spi >= 1
              ? "Ahead of Schedule"
              : "Behind Schedule"
          }
        />
        <KPICard
          title="Project Status"
          value={selectedProject.status}
          variant={
            selectedProject.status === "ON TIME"
              ? "success"
              : selectedProject.status === "AT RISK"
                ? "warning"
                : "danger"
          }
        />
      </div>

      {/* Current Critical Task */}
      <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Current Critical Task
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-card-foreground">
              {selectedProject.currentCriticalTask}
            </p>
          </div>
          <Badge
            variant="outline"
            className={`ml-auto shrink-0 ${getStatusBgColor(selectedProject.status)}`}
          >
            {selectedProject.status}
          </Badge>
        </div>
      </div>

      {/* Projects Table */}
      <ProjectsTable />
    </div>
  )
}
