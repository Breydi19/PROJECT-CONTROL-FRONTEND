"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { getProjects } from "@/services/projects.service"

export type Project = {
  id: number
  code: string
  name: string
  client: string
  status?: string
  spi?: number
  progress?: number
}

interface ProjectContextType {
  projects: Project[]
  selectedProject: Project | null
  setSelectedProjectId: (id: number) => void
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  useEffect(() => {
    getProjects()
      .then((data) => {
        setProjects(data)

        // 👉 selecciona el primero automáticamente
        if (data.length > 0) {
          setSelectedProject(data[0])
        }
      })
      .catch((err) => {
        console.error("Error loading projects", err)
      })
  }, [])

  const setSelectedProjectId = (id: number) => {
    const project = projects.find((p) => p.id === id) || null
    setSelectedProject(project)
  }

  return (
    <ProjectContext.Provider
      value={{
        projects,
        selectedProject,
        setSelectedProjectId,
      }}
    >
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const context = useContext(ProjectContext)
  if (!context) {
    throw new Error("useProject must be used within ProjectProvider")
  }
  return context
}
