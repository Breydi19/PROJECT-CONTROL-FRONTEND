// =============================================
// MOCK DATA for Project Controls Application
// =============================================

export type ProjectStatus = "ON TIME" | "AT RISK" | "DELAYED"

export interface Project {
  id: string
  code: string
  name: string
  client: string
  progress: number
  expectedProgress: number
  spi: number
  status: ProjectStatus
  delayPercent: number
  delayDays: number
  startDate: string
  endDate: string
  currentCriticalTask: string
}

export interface GanttTask {
  id: string
  wbs: string
  name: string
  startDate: string
  endDate: string
  progress: number
  isCritical: boolean
  isMilestone: boolean
  duration: number
  parentId?: string
  level: number
}

export interface CriticalPathTask {
  id: string
  name: string
  duration: number
  es: number // Early Start
  ef: number // Early Finish
  ls: number // Late Start
  lf: number // Late Finish
  float: number
  isCritical: boolean
}

export interface TimelineTask {
  id: string
  wbs: string
  name: string
  startDate: string
  endDate: string
  progress: number
  status: "Completed" | "In Progress" | "Not Started" | "Delayed"
  isCurrent: boolean
}

export interface KPIData {
  month: string
  progress: number
  expected: number
}

// Projects list
export const projects: Project[] = [
  {
    id: "proj-001",
    code: "PRJ-2024-001",
    name: "Metro Rail Extension Phase III",
    client: "City Transit Authority",
    progress: 68,
    expectedProgress: 72,
    spi: 0.94,
    status: "AT RISK",
    delayPercent: 5.6,
    delayDays: 18,
    startDate: "2024-01-15",
    endDate: "2026-06-30",
    currentCriticalTask: "Station B - Structural Foundation",
  },
  {
    id: "proj-002",
    code: "PRJ-2024-002",
    name: "Commercial Tower Alpha",
    client: "Meridian Properties",
    progress: 45,
    expectedProgress: 44,
    spi: 1.02,
    status: "ON TIME",
    delayPercent: 0,
    delayDays: 0,
    startDate: "2024-03-01",
    endDate: "2026-09-15",
    currentCriticalTask: "Floor 12 - Steel Erection",
  },
  {
    id: "proj-003",
    code: "PRJ-2024-003",
    name: "Highway Bridge Rehabilitation",
    client: "Dept. of Transportation",
    progress: 32,
    expectedProgress: 48,
    spi: 0.67,
    status: "DELAYED",
    delayPercent: 16.7,
    delayDays: 45,
    startDate: "2024-06-01",
    endDate: "2025-12-31",
    currentCriticalTask: "Pier 3 - Concrete Repair",
  },
  {
    id: "proj-004",
    code: "PRJ-2024-004",
    name: "Water Treatment Plant Upgrade",
    client: "Regional Utilities Board",
    progress: 88,
    expectedProgress: 85,
    spi: 1.04,
    status: "ON TIME",
    delayPercent: 0,
    delayDays: 0,
    startDate: "2023-09-01",
    endDate: "2025-03-31",
    currentCriticalTask: "Filtration System Integration",
  },
  {
    id: "proj-005",
    code: "PRJ-2024-005",
    name: "Solar Farm Installation",
    client: "GreenEnergy Corp",
    progress: 55,
    expectedProgress: 60,
    spi: 0.92,
    status: "AT RISK",
    delayPercent: 8.3,
    delayDays: 12,
    startDate: "2024-04-15",
    endDate: "2025-10-30",
    currentCriticalTask: "Panel Array Section C",
  },
]

// Gantt tasks for a project
export const ganttTasks: GanttTask[] = [
  { id: "g1", wbs: "1", name: "Project Initiation", startDate: "2024-01-15", endDate: "2024-02-28", progress: 100, isCritical: false, isMilestone: false, duration: 45, level: 0 },
  { id: "g2", wbs: "1.1", name: "Site Survey & Assessment", startDate: "2024-01-15", endDate: "2024-02-10", progress: 100, isCritical: false, isMilestone: false, duration: 27, parentId: "g1", level: 1 },
  { id: "g3", wbs: "1.2", name: "Permits & Approvals", startDate: "2024-02-01", endDate: "2024-02-28", progress: 100, isCritical: true, isMilestone: false, duration: 28, parentId: "g1", level: 1 },
  { id: "g4", wbs: "1.3", name: "Initiation Complete", startDate: "2024-02-28", endDate: "2024-02-28", progress: 100, isCritical: false, isMilestone: true, duration: 0, parentId: "g1", level: 1 },
  { id: "g5", wbs: "2", name: "Station A Construction", startDate: "2024-03-01", endDate: "2024-09-30", progress: 100, isCritical: true, isMilestone: false, duration: 214, level: 0 },
  { id: "g6", wbs: "2.1", name: "Excavation & Grading", startDate: "2024-03-01", endDate: "2024-04-30", progress: 100, isCritical: true, isMilestone: false, duration: 61, parentId: "g5", level: 1 },
  { id: "g7", wbs: "2.2", name: "Foundation Work", startDate: "2024-05-01", endDate: "2024-06-30", progress: 100, isCritical: true, isMilestone: false, duration: 61, parentId: "g5", level: 1 },
  { id: "g8", wbs: "2.3", name: "Structural Steel", startDate: "2024-07-01", endDate: "2024-08-31", progress: 100, isCritical: false, isMilestone: false, duration: 62, parentId: "g5", level: 1 },
  { id: "g9", wbs: "2.4", name: "MEP Rough-in", startDate: "2024-08-01", endDate: "2024-09-30", progress: 100, isCritical: false, isMilestone: false, duration: 61, parentId: "g5", level: 1 },
  { id: "g10", wbs: "3", name: "Station B Construction", startDate: "2024-10-01", endDate: "2025-08-31", progress: 62, isCritical: true, isMilestone: false, duration: 335, level: 0 },
  { id: "g11", wbs: "3.1", name: "Structural Foundation", startDate: "2024-10-01", endDate: "2025-01-31", progress: 85, isCritical: true, isMilestone: false, duration: 123, parentId: "g10", level: 1 },
  { id: "g12", wbs: "3.2", name: "Superstructure", startDate: "2025-02-01", endDate: "2025-05-31", progress: 40, isCritical: true, isMilestone: false, duration: 120, parentId: "g10", level: 1 },
  { id: "g13", wbs: "3.3", name: "Finishing Works", startDate: "2025-06-01", endDate: "2025-08-31", progress: 0, isCritical: false, isMilestone: false, duration: 92, parentId: "g10", level: 1 },
  { id: "g14", wbs: "4", name: "Track Installation", startDate: "2025-04-01", endDate: "2025-12-31", progress: 15, isCritical: true, isMilestone: false, duration: 275, level: 0 },
  { id: "g15", wbs: "4.1", name: "Rail Procurement", startDate: "2025-04-01", endDate: "2025-06-30", progress: 30, isCritical: false, isMilestone: false, duration: 91, parentId: "g14", level: 1 },
  { id: "g16", wbs: "4.2", name: "Track Laying Section A-B", startDate: "2025-07-01", endDate: "2025-10-31", progress: 0, isCritical: true, isMilestone: false, duration: 123, parentId: "g14", level: 1 },
  { id: "g17", wbs: "4.3", name: "Signal Integration", startDate: "2025-11-01", endDate: "2025-12-31", progress: 0, isCritical: true, isMilestone: false, duration: 61, parentId: "g14", level: 1 },
  { id: "g18", wbs: "5", name: "Testing & Commissioning", startDate: "2026-01-01", endDate: "2026-06-30", progress: 0, isCritical: true, isMilestone: false, duration: 181, level: 0 },
  { id: "g19", wbs: "5.1", name: "System Integration Testing", startDate: "2026-01-01", endDate: "2026-03-31", progress: 0, isCritical: true, isMilestone: false, duration: 90, parentId: "g18", level: 1 },
  { id: "g20", wbs: "5.2", name: "Trial Operations", startDate: "2026-04-01", endDate: "2026-05-31", progress: 0, isCritical: true, isMilestone: false, duration: 61, parentId: "g18", level: 1 },
  { id: "g21", wbs: "5.3", name: "Project Handover", startDate: "2026-06-30", endDate: "2026-06-30", progress: 0, isCritical: true, isMilestone: true, duration: 0, parentId: "g18", level: 1 },
]

// Critical Path tasks
export const criticalPathTasks: CriticalPathTask[] = [
  { id: "cp1", name: "Permits & Approvals", duration: 28, es: 0, ef: 28, ls: 0, lf: 28, float: 0, isCritical: true },
  { id: "cp2", name: "Excavation & Grading", duration: 61, es: 28, ef: 89, ls: 28, lf: 89, float: 0, isCritical: true },
  { id: "cp3", name: "Foundation Work", duration: 61, es: 89, ef: 150, ls: 89, lf: 150, float: 0, isCritical: true },
  { id: "cp4", name: "Structural Steel", duration: 62, es: 150, ef: 212, ls: 165, lf: 227, float: 15, isCritical: false },
  { id: "cp5", name: "Structural Foundation", duration: 123, es: 259, ef: 382, ls: 259, lf: 382, float: 0, isCritical: true },
  { id: "cp6", name: "Superstructure", duration: 120, es: 382, ef: 502, ls: 382, lf: 502, float: 0, isCritical: true },
  { id: "cp7", name: "Finishing Works", duration: 92, es: 502, ef: 594, ls: 520, lf: 612, float: 18, isCritical: false },
  { id: "cp8", name: "Track Laying Section A-B", duration: 123, es: 548, ef: 671, ls: 548, lf: 671, float: 0, isCritical: true },
  { id: "cp9", name: "Signal Integration", duration: 61, es: 671, ef: 732, ls: 671, lf: 732, float: 0, isCritical: true },
  { id: "cp10", name: "System Integration Testing", duration: 90, es: 732, ef: 822, ls: 732, lf: 822, float: 0, isCritical: true },
  { id: "cp11", name: "Trial Operations", duration: 61, es: 822, ef: 883, ls: 822, lf: 883, float: 0, isCritical: true },
  { id: "cp12", name: "Project Handover", duration: 0, es: 883, ef: 883, ls: 883, lf: 883, float: 0, isCritical: true },
]

// Timeline tasks
export const timelineTasks: TimelineTask[] = [
  { id: "t1", wbs: "1.1", name: "Site Survey & Assessment", startDate: "2024-01-15", endDate: "2024-02-10", progress: 100, status: "Completed", isCurrent: false },
  { id: "t2", wbs: "1.2", name: "Permits & Approvals", startDate: "2024-02-01", endDate: "2024-02-28", progress: 100, status: "Completed", isCurrent: false },
  { id: "t3", wbs: "2.1", name: "Excavation & Grading", startDate: "2024-03-01", endDate: "2024-04-30", progress: 100, status: "Completed", isCurrent: false },
  { id: "t4", wbs: "2.2", name: "Foundation Work", startDate: "2024-05-01", endDate: "2024-06-30", progress: 100, status: "Completed", isCurrent: false },
  { id: "t5", wbs: "2.3", name: "Structural Steel", startDate: "2024-07-01", endDate: "2024-08-31", progress: 100, status: "Completed", isCurrent: false },
  { id: "t6", wbs: "2.4", name: "MEP Rough-in", startDate: "2024-08-01", endDate: "2024-09-30", progress: 100, status: "Completed", isCurrent: false },
  { id: "t7", wbs: "3.1", name: "Structural Foundation", startDate: "2024-10-01", endDate: "2025-01-31", progress: 85, status: "In Progress", isCurrent: true },
  { id: "t8", wbs: "3.2", name: "Superstructure", startDate: "2025-02-01", endDate: "2025-05-31", progress: 40, status: "In Progress", isCurrent: false },
  { id: "t9", wbs: "3.3", name: "Finishing Works", startDate: "2025-06-01", endDate: "2025-08-31", progress: 0, status: "Not Started", isCurrent: false },
  { id: "t10", wbs: "4.1", name: "Rail Procurement", startDate: "2025-04-01", endDate: "2025-06-30", progress: 30, status: "Delayed", isCurrent: false },
  { id: "t11", wbs: "4.2", name: "Track Laying Section A-B", startDate: "2025-07-01", endDate: "2025-10-31", progress: 0, status: "Not Started", isCurrent: false },
  { id: "t12", wbs: "4.3", name: "Signal Integration", startDate: "2025-11-01", endDate: "2025-12-31", progress: 0, status: "Not Started", isCurrent: false },
  { id: "t13", wbs: "5.1", name: "System Integration Testing", startDate: "2026-01-01", endDate: "2026-03-31", progress: 0, status: "Not Started", isCurrent: false },
  { id: "t14", wbs: "5.2", name: "Trial Operations", startDate: "2026-04-01", endDate: "2026-05-31", progress: 0, status: "Not Started", isCurrent: false },
]

// KPI monthly data
export const kpiMonthlyData: KPIData[] = [
  { month: "Jan 24", progress: 2, expected: 3 },
  { month: "Feb 24", progress: 6, expected: 7 },
  { month: "Mar 24", progress: 12, expected: 12 },
  { month: "Apr 24", progress: 18, expected: 17 },
  { month: "May 24", progress: 24, expected: 23 },
  { month: "Jun 24", progress: 30, expected: 29 },
  { month: "Jul 24", progress: 36, expected: 35 },
  { month: "Aug 24", progress: 41, expected: 41 },
  { month: "Sep 24", progress: 46, expected: 47 },
  { month: "Oct 24", progress: 50, expected: 53 },
  { month: "Nov 24", progress: 55, expected: 59 },
  { month: "Dec 24", progress: 60, expected: 65 },
  { month: "Jan 25", progress: 64, expected: 69 },
  { month: "Feb 25", progress: 68, expected: 72 },
]

export function getProjectById(id: string): Project | undefined {
  return projects.find((p) => p.id === id)
}

export function getStatusColor(status: ProjectStatus): string {
  switch (status) {
    case "ON TIME":
      return "text-success"
    case "AT RISK":
      return "text-warning"
    case "DELAYED":
      return "text-destructive"
  }
}

export function getStatusBgColor(status: ProjectStatus): string {
  switch (status) {
    case "ON TIME":
      return "bg-emerald-50 text-emerald-700 border-emerald-200"
    case "AT RISK":
      return "bg-amber-50 text-amber-700 border-amber-200"
    case "DELAYED":
      return "bg-red-50 text-red-700 border-red-200"
  }
}
