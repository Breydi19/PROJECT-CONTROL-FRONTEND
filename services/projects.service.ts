import { api } from "./api";

/* =========================
   PROJECTS (CRUD)
========================= */
export function getProjects(): Promise<any[]> {
  return api<any[]>("/projects");
}

/* =========================
   PORTFOLIO DASHBOARD
========================= */
export type ProjectDashboard = {
  project_id: number;
  code: string;
  name: string;
  client: string;
  progress: number;
  expectedProgress: number;
  actualProgress: number;
  delay: number;
  status: "ON_TIME" | "AT_RISK" | "DELAYED";
};

export function getProjectsDashboard(): Promise<ProjectDashboard[]> {
  return api<ProjectDashboard[]>("/projects/dashboard");
}

/* =========================
   FULL PROJECT
========================= */
export type ProjectFull = {
  project: {
    id: number;
    code: string;
    name: string;
    client: string;
  };

  progress: number;

  forecast: {
    expectedProgress: number;
    delay: number;
    status: "ON TIME" | "AT RISK" | "DELAYED";
  };

  executive: {
    SPI: number;
    delayDays: number;
    status: "ON TIME" | "AT RISK" | "DELAYED";
    currentTask: string | null;
  };
};

export function getProjectFull(id: number): Promise<ProjectFull> {
  return api<ProjectFull>(`/projects/${id}/full`);
}

/* =========================
   GANTT
========================= */
export type GanttTask = {
  id: number;
  name: string;
  start: string;
  end: string;
  progress: number;
  critical: boolean;
  wbs_code: string;
  level: number;
};

export function getProjectGantt(projectId: number): Promise<GanttTask[]> {
  return api<GanttTask[]>(`/projects/${projectId}/gantt`);
}
