"use client"

import { CriticalPathView } from "@/components/critical-path-view"
import { useProject } from "@/components/project-provider"

export default function CriticalPathPage() {
  const { selectedProject } = useProject()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Critical Path Method
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedProject.name} - CPM Network Analysis
        </p>
      </div>
      <CriticalPathView />
    </div>
  )
}
