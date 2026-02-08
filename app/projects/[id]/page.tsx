"use client"

import { useEffect, useState } from "react"
import { useParams, notFound } from "next/navigation"
import Link from "next/link"
import { Calendar, ArrowLeft } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { KPICard } from "@/components/kpi-card"
import { GanttChart } from "@/components/gantt-chart"
import { CriticalPathView } from "@/components/critical-path-view"
import { TimelineView } from "@/components/timeline-view"
import { KPIDashboard } from "@/components/kpi-dashboard"
import { Progress } from "@/components/ui/progress"

import { getStatusBgColor } from "@/lib/data"
import { getProjectFull } from "@/services/projects.service"

type ProjectFull = {
  project: {
    id: number
    code: string
    name: string
    client: string
  }
  progress: number
  forecast: {
    expectedProgress: number
    delay: number
    status: "ON TIME" | "AT RISK" | "DELAYED"
  }
  executive: {
    SPI: number
    delayDays: number
    status: "ON TIME" | "AT RISK" | "DELAYED"
    currentTask: string | null
  }
}

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>()
  const projectId = Number(params.id)

  const [data, setData] = useState<ProjectFull | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!projectId) return

    getProjectFull(projectId)
      .then(setData)
      .catch((err) => {
        console.error("Error loading project", err)
        setData(null)
      })
      .finally(() => setLoading(false))
  }, [projectId])

  if (loading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading project...
      </div>
    )
  }

  if (!data) {
    notFound()
  }

  const { project, progress, forecast, executive } = data

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link
          href="/projects"
          className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <p className="font-mono text-xs text-muted-foreground">
              {project.code}
            </p>
            <Badge
              variant="outline"
              className={getStatusBgColor(executive.status)}
            >
              {executive.status}
            </Badge>
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            {project.name}
          </h1>

          <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
            <span>{project.client}</span>
            {executive.currentTask && (
              <span>Current task: {executive.currentTask}</span>
            )}
          </div>
        </div>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Progress
          </p>
          <div className="mt-2 flex items-center gap-3">
            <Progress value={progress} className="h-2 flex-1" />
            <span className="text-lg font-bold text-card-foreground">
              {progress}%
            </span>
          </div>
        </div>

        <KPICard
          title="SPI"
          value={executive.SPI.toFixed(2)}
          variant={
            executive.SPI >= 1
              ? "success"
              : executive.SPI >= 0.9
              ? "warning"
              : "danger"
          }
        />

        <KPICard
          title="Delay"
          value={`${executive.delayDays}d`}
          variant={
            executive.delayDays > 30
              ? "danger"
              : executive.delayDays > 0
              ? "warning"
              : "success"
          }
        />

        <KPICard
          title="Expected"
          value={`${forecast.expectedProgress}%`}
          variant="default"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="gantt" className="space-y-4">
        <TabsList>
          <TabsTrigger value="gantt">Gantt</TabsTrigger>
          <TabsTrigger value="critical-path">Critical Path</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="kpis">KPIs</TabsTrigger>
        </TabsList>

        <TabsContent value="gantt">
          <GanttChart projectId={projectId} />
        </TabsContent>

        <TabsContent value="critical-path">
          <CriticalPathView projectId={projectId} />
        </TabsContent>

        <TabsContent value="timeline">
          <TimelineView projectId={projectId} />
        </TabsContent>

        <TabsContent value="kpis">
  <KPIDashboard />
</TabsContent>

      </Tabs>
    </div>
  )
}
