"use client"

import { TimelineView } from "@/components/timeline-view"
import { useProject } from "@/components/project-provider"

export default function TimelinePage() {
  const { selectedProject } = useProject()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Timeline
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedProject.name} - Task Schedule &amp; Progress
        </p>
      </div>
      <TimelineView />
    </div>
  )
}
