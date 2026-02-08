"use client"

import { useState } from "react"
import { Bell, ChevronDown, Search, X, Clock } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

import { useProject } from "@/components/project-provider"

export function AppHeader() {
  const { selectedProject, projects, setSelectedProjectId } = useProject()
  const [searchOpen, setSearchOpen] = useState(false)

  // 🛡️ Guardia: sin proyecto no renderiza header
  if (!selectedProject) {
    return null
  }

  const today = new Date()
  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card">
      {/* Top strip */}
      <div className="flex h-8 items-center justify-between border-b border-border/50 bg-muted/30 px-6 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formattedDate}
          </span>
          <span className="hidden md:inline">|</span>
          <span className="hidden md:inline">
            Organization: Meridian Construction Group
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">Licensed to: Enterprise Plan</span>
          <span>|</span>
          <span>UTC-05:00</span>
        </div>
      </div>

      {/* Main header */}
      <div className="flex h-12 items-center justify-between px-6">
        {/* Left side */}
        <div className="flex items-center gap-4">
          {/* Project selector */}
          <Select
            value={String(selectedProject.id)}
            onValueChange={(id) => setSelectedProjectId(Number(id))}
          >
            <SelectTrigger className="h-8 w-72 text-xs">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={String(project.id)}>
                  <span className="font-mono font-medium">
                    {project.code}
                  </span>
                  <span className="ml-2 text-muted-foreground">
                    {project.name}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status badge */}
          <Badge variant="outline" className="text-[10px]">
            {selectedProject.status ?? "ON TIME"}
          </Badge>

          {/* Quick KPIs */}
          <div className="hidden items-center gap-1 text-xs text-muted-foreground lg:flex">
            <span>SPI:</span>
            <span className="font-bold">
              {(selectedProject.spi ?? 1).toFixed(2)}
            </span>
            <span className="mx-2">|</span>
            <span>Progress:</span>
            <span className="font-bold">
              {selectedProject.progress ?? 0}%
            </span>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Search */}
          {searchOpen ? (
            <div className="flex items-center gap-1 rounded-lg border border-border px-2">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                className="h-8 w-48 bg-transparent text-xs outline-none"
                placeholder="Search..."
                autoFocus
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Search className="h-4 w-4" />
            </button>
          )}

          {/* Notifications */}
          <button
            type="button"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-1 top-1 flex h-3 w-3 items-center justify-center rounded-full bg-destructive text-[9px] text-white">
              3
            </span>
          </button>

          {/* User */}
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-muted"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              AM
            </div>
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          </button>
        </div>
      </div>
    </header>
  )
}
