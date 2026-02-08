"use client"

import type { ReactNode } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { ProjectProvider } from "@/components/project-provider"

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ProjectProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <div className="flex flex-1 flex-col pl-16 lg:pl-56">
          <AppHeader />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </ProjectProvider>
  )
}
