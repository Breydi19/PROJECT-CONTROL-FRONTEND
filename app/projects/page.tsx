"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Users } from "lucide-react"
import { getProjectsDashboard } from "@/services/projects.service";

import { getProjects } from "@/services/projects.service"

type Project = {
  id: number
  code: string
  name: string
  client: string
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)


  useEffect(() => {
    getProjectsDashboard()
      .then((data: any[]) => {
        console.log("dashboard data", data)

        setProjects(
          data.map((p) => ({
            id: p.id,
            code: p.code,
            name: p.name,
            client: p.client,
          }))
        )
      })
      .catch((err) => {
        console.error("Error loading projects", err)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading projects...
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        No projects found
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Projects
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage and monitor all active projects
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.id}`}
            className="group rounded-lg border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <p className="font-mono text-xs text-muted-foreground">
                  {project.code}
                </p>
                <h3 className="mt-1 truncate text-sm font-semibold text-card-foreground group-hover:text-primary">
                  {project.name}
                </h3>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <Users className="h-3 w-3" />
              <span>{project.client}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
