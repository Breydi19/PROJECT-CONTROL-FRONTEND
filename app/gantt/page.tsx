"use client"

import { GanttChart } from "@/components/gantt-chart"
import { useProject } from "@/components/project-provider"

export default function GanttPage() {
  const { selectedProject } = useProject()

  // 🛡️ Guard obligatorio
  if (!selectedProject) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Please select a project to view the Gantt chart.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Gantt Chart
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedProject.name} – Work Breakdown Structure & Schedule
        </p>
      </div>

      <GanttChart projectId={selectedProject.id} />
    </div>
  )
}
