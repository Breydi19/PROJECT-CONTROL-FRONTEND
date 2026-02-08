// Schedule parser for CSV/Excel files
// Parses uploaded schedule files into structured task data

export interface ParsedTask {
  wbs: string
  taskName: string
  duration: number
  startDate: string
  endDate: string
  predecessors: string
  progress: number
  weight: number
}

export interface ParseResult {
  tasks: ParsedTask[]
  warnings: string[]
  errors: string[]
  columnMapping: Record<string, string>
}

export interface ValidationResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
  stats: {
    totalTasks: number
    tasksWithDates: number
    tasksWithProgress: number
    tasksWithPredecessors: number
    dateRange: { start: string; end: string } | null
    avgProgress: number
  }
}

// Known column name mappings (case-insensitive)
const COLUMN_ALIASES: Record<string, string[]> = {
  wbs: ["wbs", "wbs code", "wbs_code", "code", "id", "task id", "task_id", "activity id", "activity_id"],
  taskName: ["task name", "task_name", "name", "activity name", "activity_name", "description", "task", "activity"],
  duration: ["duration", "dur", "original duration", "original_duration", "planned duration", "planned_duration", "days"],
  startDate: ["start date", "start_date", "start", "planned start", "planned_start", "early start", "early_start", "baseline start"],
  endDate: ["end date", "end_date", "finish", "end", "planned finish", "planned_finish", "early finish", "early_finish", "baseline finish"],
  predecessors: ["predecessors", "predecessor", "pred", "dependencies", "dependency", "predecessor id"],
  progress: ["progress", "% complete", "percent complete", "percent_complete", "physical % complete", "actual %", "completion"],
  weight: ["weight", "task weight", "ponderacion", "peso", "weight %"],
}

function normalizeColumnName(name: string): string {
  return name.trim().toLowerCase().replace(/[_\-]+/g, " ").replace(/\s+/g, " ")
}

function autoMapColumns(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {}

  for (const header of headers) {
    const normalized = normalizeColumnName(header)
    for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (aliases.includes(normalized) && !mapping[field]) {
        mapping[field] = header
        break
      }
    }
  }

  return mapping
}

function parseDate(value: string): string {
  if (!value || value.trim() === "") return ""

  // Try various date formats
  const cleaned = value.trim()

  // Try ISO format
  const isoDate = new Date(cleaned)
  if (!isNaN(isoDate.getTime())) {
    return isoDate.toISOString().split("T")[0]
  }

  // Try DD/MM/YYYY
  const ddmmyyyy = cleaned.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0]
    }
  }

  // Try MM/DD/YYYY
  const mmddyyyy = cleaned.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  if (mmddyyyy) {
    const [, month, day, year] = mmddyyyy
    const date = new Date(Number(year), Number(month) - 1, Number(day))
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0]
    }
  }

  return ""
}

function parseNumber(value: string | number): number {
  if (typeof value === "number") return value
  if (!value || value.trim() === "") return 0
  const cleaned = value.replace(/[%,]/g, "").trim()
  const num = Number.parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

export function parseCSV(content: string): { headers: string[]; rows: string[][] } {
  const lines = content.split(/\r?\n/).filter((line) => line.trim() !== "")
  if (lines.length === 0) return { headers: [], rows: [] }

  // Simple CSV parser handling quoted fields
  function parseLine(line: string): string[] {
    const result: string[] = []
    let current = ""
    let inQuotes = false

    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"'
          i++
        } else {
          inQuotes = !inQuotes
        }
      } else if (char === "," && !inQuotes) {
        result.push(current.trim())
        current = ""
      } else {
        current += char
      }
    }
    result.push(current.trim())
    return result
  }

  const headers = parseLine(lines[0])
  const rows = lines.slice(1).map(parseLine)

  return { headers, rows }
}

export function mapRowsToTasks(
  headers: string[],
  rows: string[][],
  columnMapping: Record<string, string>
): ParseResult {
  const tasks: ParsedTask[] = []
  const warnings: string[] = []
  const errors: string[] = []

  // Build index map
  const indexMap: Record<string, number> = {}
  for (const [field, header] of Object.entries(columnMapping)) {
    const idx = headers.indexOf(header)
    if (idx !== -1) {
      indexMap[field] = idx
    }
  }

  if (!indexMap.taskName && indexMap.taskName !== 0) {
    errors.push("Task Name column is required but not mapped.")
    return { tasks, warnings, errors, columnMapping }
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    if (row.length === 0 || row.every((cell) => cell.trim() === "")) continue

    const taskName = indexMap.taskName !== undefined ? row[indexMap.taskName]?.trim() : ""
    if (!taskName) {
      warnings.push(`Row ${i + 2}: Empty task name, skipped.`)
      continue
    }

    const task: ParsedTask = {
      wbs: indexMap.wbs !== undefined ? row[indexMap.wbs]?.trim() || "" : `${i + 1}`,
      taskName,
      duration: indexMap.duration !== undefined ? parseNumber(row[indexMap.duration] || "0") : 0,
      startDate: indexMap.startDate !== undefined ? parseDate(row[indexMap.startDate] || "") : "",
      endDate: indexMap.endDate !== undefined ? parseDate(row[indexMap.endDate] || "") : "",
      predecessors: indexMap.predecessors !== undefined ? row[indexMap.predecessors]?.trim() || "" : "",
      progress: indexMap.progress !== undefined ? parseNumber(row[indexMap.progress] || "0") : 0,
      weight: indexMap.weight !== undefined ? parseNumber(row[indexMap.weight] || "0") : 0,
    }

    // Auto-calculate duration if dates exist
    if (task.startDate && task.endDate && task.duration === 0) {
      const start = new Date(task.startDate)
      const end = new Date(task.endDate)
      task.duration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    }

    // Validate progress range
    if (task.progress > 100) {
      warnings.push(`Row ${i + 2}: Progress ${task.progress}% exceeds 100%, capped.`)
      task.progress = 100
    }

    tasks.push(task)
  }

  if (tasks.length === 0) {
    errors.push("No valid tasks found in the file.")
  }

  return { tasks, warnings, errors, columnMapping }
}

export function validateTasks(tasks: ParsedTask[]): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (tasks.length === 0) {
    return {
      isValid: false,
      errors: ["No tasks to validate."],
      warnings: [],
      stats: { totalTasks: 0, tasksWithDates: 0, tasksWithProgress: 0, tasksWithPredecessors: 0, dateRange: null, avgProgress: 0 },
    }
  }

  let tasksWithDates = 0
  let tasksWithProgress = 0
  let tasksWithPredecessors = 0
  let totalProgress = 0
  let minDate = ""
  let maxDate = ""

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i]

    if (!task.taskName) {
      errors.push(`Task ${i + 1}: Missing task name.`)
    }

    if (task.startDate && task.endDate) {
      tasksWithDates++
      if (task.startDate > task.endDate) {
        errors.push(`Task "${task.taskName}": Start date is after end date.`)
      }
      if (!minDate || task.startDate < minDate) minDate = task.startDate
      if (!maxDate || task.endDate > maxDate) maxDate = task.endDate
    } else if (!task.startDate || !task.endDate) {
      warnings.push(`Task "${task.taskName}": Missing start or end date.`)
    }

    if (task.progress > 0) tasksWithProgress++
    totalProgress += task.progress

    if (task.predecessors) tasksWithPredecessors++

    if (task.duration < 0) {
      errors.push(`Task "${task.taskName}": Negative duration.`)
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalTasks: tasks.length,
      tasksWithDates,
      tasksWithProgress,
      tasksWithPredecessors,
      dateRange: minDate && maxDate ? { start: minDate, end: maxDate } : null,
      avgProgress: tasks.length > 0 ? Math.round(totalProgress / tasks.length) : 0,
    },
  }
}

export function getAutoColumnMapping(headers: string[]): Record<string, string> {
  return autoMapColumns(headers)
}

export function generateCSVTemplate(): string {
  const headers = ["WBS", "Task Name", "Duration", "Start Date", "End Date", "Predecessors", "Progress", "Weight"]
  const exampleRows = [
    ["1", "Project Initiation", "30", "2025-01-15", "2025-02-14", "", "100", "5"],
    ["1.1", "Site Survey", "10", "2025-01-15", "2025-01-25", "", "100", "3"],
    ["1.2", "Permits & Approvals", "20", "2025-01-25", "2025-02-14", "1.1", "80", "2"],
    ["2", "Foundation Work", "45", "2025-02-15", "2025-04-01", "1", "50", "15"],
    ["2.1", "Excavation", "15", "2025-02-15", "2025-03-02", "1.2", "60", "8"],
    ["2.2", "Concrete Pouring", "30", "2025-03-02", "2025-04-01", "2.1", "30", "7"],
    ["3", "Structural Work", "60", "2025-04-01", "2025-06-01", "2", "0", "25"],
    ["3.1", "Steel Erection", "30", "2025-04-01", "2025-05-01", "2.2", "0", "15"],
    ["3.2", "Concrete Framing", "30", "2025-05-01", "2025-06-01", "3.1", "0", "10"],
  ]

  return [headers.join(","), ...exampleRows.map((row) => row.join(","))].join("\n")
}
