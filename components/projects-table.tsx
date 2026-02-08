"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { projects, getStatusBgColor } from "@/lib/data"
import { ArrowUpRight } from "lucide-react"

export function ProjectsTable() {
  return (
    <div className="rounded-lg border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="text-sm font-semibold text-card-foreground">
          Project Portfolio
        </h3>
        <Link
          href="/projects"
          className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View All
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="text-xs font-semibold uppercase tracking-wider">
              Code
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">
              Project Name
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">
              Client
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider">
              Progress
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-center">
              SPI
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-center">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((project) => (
            <TableRow key={project.id}>
              <TableCell className="font-mono text-xs font-medium">
                {project.code}
              </TableCell>
              <TableCell>
                <Link
                  href={`/projects/${project.id}`}
                  className="text-sm font-medium text-foreground hover:text-primary hover:underline"
                >
                  {project.name}
                </Link>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {project.client}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Progress
                    value={project.progress}
                    className="h-2 w-20"
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {project.progress}%
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-center">
                <span
                  className={`text-sm font-semibold ${
                    project.spi >= 1
                      ? "text-emerald-600"
                      : project.spi >= 0.9
                        ? "text-amber-600"
                        : "text-red-600"
                  }`}
                >
                  {project.spi.toFixed(2)}
                </span>
              </TableCell>
              <TableCell className="text-center">
                <Badge
                  variant="outline"
                  className={getStatusBgColor(project.status)}
                >
                  {project.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
