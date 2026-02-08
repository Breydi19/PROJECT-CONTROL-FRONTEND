"use client"

import { KPIDashboard } from "@/components/kpi-dashboard"
import { useProject } from "@/components/project-provider"

export default function KPIsPage() {
  const { selectedProject } = useProject()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Key Performance Indicators
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedProject.name} - Performance Analytics &amp; Metrics
        </p>
      </div>
      <KPIDashboard />
    </div>
  )
}
