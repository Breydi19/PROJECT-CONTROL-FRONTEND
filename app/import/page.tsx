"use client"

import React from "react"

import { useState, useCallback, useRef } from "react"
import { cn } from "@/lib/utils"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Upload,
  FileSpreadsheet,
  FileText,
  FileType,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Download,
  GanttChart,
  GitBranch,
  LayoutDashboard,
  Target,
  Loader2,
  Info,
  File,
} from "lucide-react"
import {
  parseCSV,
  mapRowsToTasks,
  getAutoColumnMapping,
  validateTasks,
  generateCSVTemplate,
  type ParsedTask,
  type ValidationResult,
} from "@/lib/schedule-parser"

type ImportMethod = "excel" | "p6" | "msproject" | "pdf" | null
type WizardStep = 1 | 2 | 3 | 4 | 5

const SCHEDULE_FIELDS = [
  { key: "wbs", label: "WBS", required: false },
  { key: "taskName", label: "Task Name", required: true },
  { key: "duration", label: "Duration", required: false },
  { key: "startDate", label: "Start Date", required: true },
  { key: "endDate", label: "End Date", required: true },
  { key: "predecessors", label: "Predecessors", required: false },
  { key: "progress", label: "Progress (%)", required: false },
  { key: "weight", label: "Weight", required: false },
]

export default function ImportProjectPage() {
  const [method, setMethod] = useState<ImportMethod>(null)
  const [step, setStep] = useState<WizardStep>(1)
  const [file, setFile] = useState<File | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<string[][]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [tasks, setTasks] = useState<ParsedTask[]>([])
  const [validation, setValidation] = useState<ValidationResult | null>(null)
  const [projectName, setProjectName] = useState("")
  const [projectCode, setProjectCode] = useState("")
  const [clientName, setClientName] = useState("")
  const [importComplete, setImportComplete] = useState(false)
  const [parsing, setParsing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = useCallback(
    async (uploadedFile: File) => {
      setFile(uploadedFile)
      setParsing(true)

      try {
        const text = await uploadedFile.text()
        const { headers: parsedHeaders, rows: parsedRows } = parseCSV(text)

        if (parsedHeaders.length === 0) {
          setParsing(false)
          return
        }

        setHeaders(parsedHeaders)
        setRows(parsedRows)

        // Auto-map columns
        const autoMapping = getAutoColumnMapping(parsedHeaders)
        setColumnMapping(autoMapping)

        // Auto-set project name from file name
        const fileName = uploadedFile.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ")
        if (!projectName) setProjectName(fileName)

        setParsing(false)
        setStep(2)
      } catch {
        setParsing(false)
      }
    },
    [projectName]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) handleFileUpload(droppedFile)
    },
    [handleFileUpload]
  )

  const handleMappingChange = (field: string, value: string) => {
    setColumnMapping((prev) => ({
      ...prev,
      [field]: value === "__none__" ? "" : value,
    }))
  }

  const handleStepToValidation = () => {
    const result = mapRowsToTasks(headers, rows, columnMapping)
    setTasks(result.tasks)

    const validationResult = validateTasks(result.tasks)
    // Merge parse warnings
    validationResult.warnings = [...result.warnings, ...validationResult.warnings]
    validationResult.errors = [...result.errors, ...validationResult.errors]

    setValidation(validationResult)
    setStep(3)
  }

  const handleImport = () => {
    setStep(5)
    // Simulate import delay
    setTimeout(() => {
      setImportComplete(true)
    }, 2000)
  }

  const handleDownloadTemplate = () => {
    const csv = generateCSVTemplate()
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "project_schedule_template.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const resetWizard = () => {
    setMethod(null)
    setStep(1)
    setFile(null)
    setHeaders([])
    setRows([])
    setColumnMapping({})
    setTasks([])
    setValidation(null)
    setProjectName("")
    setProjectCode("")
    setClientName("")
    setImportComplete(false)
  }

  const stepLabels = [
    "Upload File",
    "Column Mapping",
    "Validation",
    "Import Summary",
    "Confirm Import",
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Import Project
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a project by importing schedules and project data. Tasks will be automatically extracted from your file.
        </p>
      </div>

      {/* Method Selection */}
      {!method && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Choose Import Method
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <ImportMethodCard
              icon={FileSpreadsheet}
              title="Excel / CSV"
              description="Upload .xlsx, .xls, or .csv schedule files. Supports standard WBS structures."
              features={["WBS, Tasks, Dates, Predecessors", "Auto column detection", "Download template available"]}
              onClick={() => {
                setMethod("excel")
                setStep(1)
              }}
              recommended
            />
            <ImportMethodCard
              icon={FileType}
              title="Primavera P6"
              description="Import from Oracle Primavera P6. Supports XER and XML export formats."
              features={["XER / XML format", "CPM & Schedule data", "Resource assignments"]}
              onClick={() => setMethod("p6")}
              badge="Enterprise"
            />
            <ImportMethodCard
              icon={File}
              title="MS Project"
              description="Import from Microsoft Project. Supports MPP and XML export formats."
              features={["MPP / XML format", "WBS & dependencies", "Baseline data"]}
              onClick={() => setMethod("msproject")}
            />
            <ImportMethodCard
              icon={FileText}
              title="PDF Schedule"
              description="Upload a PDF schedule. Auto-detection extracts tasks from tabular data."
              features={["PDF table extraction", "Auto-detection (Beta)", "Manual validation step"]}
              onClick={() => setMethod("pdf")}
              badge="Beta"
            />
          </div>
        </div>
      )}

      {/* Wizard */}
      {method && (
        <div className="space-y-6">
          {/* Progress Steps */}
          <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between">
              {stepLabels.map((label, idx) => {
                const stepNum = (idx + 1) as WizardStep
                const isActive = step === stepNum
                const isDone = step > stepNum
                return (
                  <div key={label} className="flex flex-1 items-center">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
                          isDone
                            ? "bg-emerald-500 text-emerald-50"
                            : isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                        )}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          stepNum
                        )}
                      </div>
                      <span
                        className={cn(
                          "hidden text-xs font-medium sm:block",
                          isActive ? "text-foreground" : "text-muted-foreground"
                        )}
                      >
                        {label}
                      </span>
                    </div>
                    {idx < stepLabels.length - 1 && (
                      <div
                        className={cn(
                          "mx-3 h-px flex-1",
                          isDone ? "bg-emerald-500" : "bg-border"
                        )}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Step 1: Upload */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">
                  Upload Schedule File
                </h2>
                <button
                  type="button"
                  onClick={resetWizard}
                  className="text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Change method
                </button>
              </div>

              {/* Project Details */}
              <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
                <h3 className="mb-4 text-sm font-semibold text-card-foreground">
                  Project Details
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label htmlFor="project-name" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                      Project Name *
                    </label>
                    <input
                      id="project-name"
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="e.g. Metro Rail Extension Phase III"
                      className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="project-code" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                      Project Code
                    </label>
                    <input
                      id="project-code"
                      type="text"
                      value={projectCode}
                      onChange={(e) => setProjectCode(e.target.value)}
                      placeholder="e.g. PRJ-2025-006"
                      className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label htmlFor="client-name" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                      Client
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. City Transit Authority"
                      className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>
              </div>

              {/* Upload zone */}
              <div
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors",
                  "border-border bg-card hover:border-primary/40 hover:bg-muted/30",
                  parsing && "pointer-events-none opacity-60"
                )}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                {parsing ? (
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                ) : (
                  <Upload className="h-10 w-10 text-muted-foreground/50" />
                )}
                <p className="mt-4 text-sm font-semibold text-card-foreground">
                  {parsing ? "Parsing file..." : "Drag and drop your schedule file here"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {method === "excel" && "Supports .csv, .xlsx, .xls files"}
                  {method === "p6" && "Supports .xer, .xml files from Primavera P6"}
                  {method === "msproject" && "Supports .mpp, .xml files from MS Project"}
                  {method === "pdf" && "Supports .pdf schedule documents"}
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Browse Files
                  </button>
                  {method === "excel" && (
                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Template
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={
                    method === "excel"
                      ? ".csv,.xlsx,.xls"
                      : method === "p6"
                        ? ".xer,.xml"
                        : method === "msproject"
                          ? ".mpp,.xml"
                          : ".pdf"
                  }
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) handleFileUpload(f)
                  }}
                />
              </div>

              {file && (
                <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-sm">
                  <FileSpreadsheet className="h-5 w-5 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-card-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                </div>
              )}
            </div>
          )}

          {/* Step 2: Column Mapping */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                Column Mapping
              </h2>
              <p className="text-sm text-muted-foreground">
                Map your file columns to the required schedule fields. Auto-detected mappings are pre-selected.
              </p>

              <div className="rounded-lg border border-border bg-card shadow-sm">
                <div className="border-b border-border px-5 py-3">
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-primary" />
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-card-foreground">
                        {Object.values(columnMapping).filter(Boolean).length}
                      </strong>{" "}
                      of {SCHEDULE_FIELDS.length} fields auto-mapped.{" "}
                      <strong className="text-card-foreground">{rows.length}</strong> rows detected.
                    </p>
                  </div>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">
                        Schedule Field
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">
                        File Column
                      </TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">
                        Preview (Row 1)
                      </TableHead>
                      <TableHead className="w-20 text-center text-xs font-semibold uppercase tracking-wider">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SCHEDULE_FIELDS.map((field) => {
                      const mapped = columnMapping[field.key]
                      const colIdx = mapped ? headers.indexOf(mapped) : -1
                      const preview = colIdx >= 0 && rows[0] ? rows[0][colIdx] : ""

                      return (
                        <TableRow key={field.key}>
                          <TableCell className="text-sm font-medium text-card-foreground">
                            {field.label}
                            {field.required && (
                              <span className="ml-1 text-destructive">*</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Select
                              value={mapped || "__none__"}
                              onValueChange={(v) => handleMappingChange(field.key, v)}
                            >
                              <SelectTrigger className="h-8 w-52 text-xs">
                                <SelectValue placeholder="Select column..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="__none__">
                                  -- Not Mapped --
                                </SelectItem>
                                {headers.map((h) => (
                                  <SelectItem key={h} value={h}>
                                    {h}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {preview || "--"}
                          </TableCell>
                          <TableCell className="text-center">
                            {mapped ? (
                              <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-500" />
                            ) : field.required ? (
                              <XCircle className="mx-auto h-4 w-4 text-destructive" />
                            ) : (
                              <span className="text-xs text-muted-foreground">--</span>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Data Preview */}
              <div className="rounded-lg border border-border bg-card shadow-sm">
                <div className="border-b border-border px-5 py-3">
                  <h3 className="text-sm font-semibold text-card-foreground">
                    Data Preview (first 5 rows)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="px-3 py-2 text-left font-semibold text-muted-foreground">#</th>
                        {headers.map((h) => (
                          <th key={h} className="px-3 py-2 text-left font-semibold text-muted-foreground">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(0, 5).map((row, idx) => (
                        <tr key={idx} className="border-b border-border hover:bg-muted/30">
                          <td className="px-3 py-2 font-mono text-muted-foreground">{idx + 1}</td>
                          {headers.map((h, colIdx) => (
                            <td key={h} className="px-3 py-2 text-card-foreground">
                              {row[colIdx] || ""}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleStepToValidation}
                  disabled={!columnMapping.taskName}
                  className="flex items-center gap-1.5 rounded-lg bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                >
                  Validate
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Validation */}
          {step === 3 && validation && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                Validation Results
              </h2>

              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <StatCard label="Total Tasks" value={validation.stats.totalTasks} />
                <StatCard label="With Dates" value={validation.stats.tasksWithDates} />
                <StatCard label="With Progress" value={validation.stats.tasksWithProgress} />
                <StatCard label="With Predecessors" value={validation.stats.tasksWithPredecessors} />
                <StatCard label="Avg Progress" value={`${validation.stats.avgProgress}%`} />
              </div>

              {validation.stats.dateRange && (
                <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
                  <p className="text-xs font-medium text-muted-foreground">
                    Project Date Range
                  </p>
                  <p className="mt-1 text-sm font-semibold text-card-foreground">
                    {new Date(validation.stats.dateRange.start).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                    {" to "}
                    {new Date(validation.stats.dateRange.end).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </p>
                </div>
              )}

              {/* Errors */}
              {validation.errors.length > 0 && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <h3 className="text-sm font-semibold text-red-900">
                      Errors ({validation.errors.length})
                    </h3>
                  </div>
                  <ul className="space-y-1">
                    {validation.errors.map((err, idx) => (
                      <li key={idx} className="text-xs text-red-700">{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Warnings */}
              {validation.warnings.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <h3 className="text-sm font-semibold text-amber-900">
                      Warnings ({validation.warnings.length})
                    </h3>
                  </div>
                  <ul className="max-h-40 space-y-1 overflow-y-auto">
                    {validation.warnings.map((warn, idx) => (
                      <li key={idx} className="text-xs text-amber-700">{warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {validation.errors.length === 0 && validation.warnings.length === 0 && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <p className="text-sm font-semibold text-emerald-900">
                      All validations passed. Ready to import.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Mapping
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  disabled={validation.errors.length > 0 && !validation.isValid}
                  className="flex items-center gap-1.5 rounded-lg bg-primary px-6 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                >
                  Review Summary
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Import Summary */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                Import Summary
              </h2>

              {/* Project Info */}
              <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
                <h3 className="mb-3 text-sm font-semibold text-card-foreground">
                  Project Information
                </h3>
                <div className="grid gap-3 md:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Project Name</p>
                    <p className="text-sm font-semibold text-card-foreground">{projectName || "Unnamed Project"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Project Code</p>
                    <p className="text-sm font-semibold text-card-foreground">{projectCode || "Auto-generated"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Client</p>
                    <p className="text-sm font-semibold text-card-foreground">{clientName || "Not specified"}</p>
                  </div>
                </div>
              </div>

              {/* Tasks Preview */}
              <div className="rounded-lg border border-border bg-card shadow-sm">
                <div className="flex items-center justify-between border-b border-border px-5 py-3">
                  <h3 className="text-sm font-semibold text-card-foreground">
                    Tasks to Import ({tasks.length})
                  </h3>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                    Ready
                  </Badge>
                </div>
                <div className="max-h-96 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="text-xs font-semibold uppercase tracking-wider">WBS</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider">Task Name</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-center">Duration</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider">Start</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider">End</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider text-center">Progress</TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wider">Predecessors</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tasks.map((task, idx) => (
                        <TableRow key={idx}>
                          <TableCell className="font-mono text-xs">{task.wbs}</TableCell>
                          <TableCell className="text-sm font-medium">{task.taskName}</TableCell>
                          <TableCell className="text-center font-mono text-xs">{task.duration}d</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{task.startDate}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{task.endDate}</TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <Progress value={task.progress} className="h-1.5 w-12" />
                              <span className="text-xs font-medium">{task.progress}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{task.predecessors || "--"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleImport}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-8 py-2.5 text-sm font-semibold text-emerald-50 transition-colors hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Import
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Importing / Complete */}
          {step === 5 && (
            <div className="flex flex-col items-center justify-center py-16">
              {!importComplete ? (
                <>
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="mt-4 text-sm font-semibold text-foreground">
                    Importing {tasks.length} tasks...
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Calculating CPM, building WBS structure, and generating baselines
                  </p>
                  <Progress value={65} className="mt-6 h-2 w-64" />
                </>
              ) : (
                <>
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-foreground">
                    Import Successful
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {tasks.length} tasks imported for{" "}
                    <strong className="text-foreground">{projectName || "New Project"}</strong>
                  </p>

                  {/* Post-import actions */}
                  <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
                    <PostImportAction icon={GanttChart} label="View Gantt" href="/gantt" />
                    <PostImportAction icon={GitBranch} label="View Critical Path" href="/critical-path" />
                    <PostImportAction icon={LayoutDashboard} label="Go to Dashboard" href="/" />
                    <PostImportAction icon={Target} label="Set Baseline" href="/projects" />
                  </div>

                  <button
                    type="button"
                    onClick={resetWizard}
                    className="mt-6 text-xs font-medium text-primary hover:underline"
                  >
                    Import Another Project
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Sub-components

function ImportMethodCard({
  icon: Icon,
  title,
  description,
  features,
  onClick,
  recommended,
  badge,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  features: string[]
  onClick: () => void
  recommended?: boolean
  badge?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex flex-col rounded-lg border-2 p-5 text-left transition-all hover:shadow-md",
        recommended
          ? "border-primary/30 bg-card hover:border-primary"
          : "border-border bg-card hover:border-primary/30"
      )}
    >
      {recommended && (
        <Badge className="absolute -top-2.5 right-3 bg-primary text-primary-foreground text-[10px]">
          Recommended
        </Badge>
      )}
      {badge && !recommended && (
        <Badge variant="outline" className="absolute -top-2.5 right-3 bg-card text-[10px]">
          {badge}
        </Badge>
      )}
      <Icon className="h-8 w-8 text-primary" />
      <h3 className="mt-3 text-sm font-semibold text-card-foreground group-hover:text-primary">
        {title}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{description}</p>
      <ul className="mt-3 space-y-1 border-t border-border pt-3">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
            {f}
          </li>
        ))}
      </ul>
    </button>
  )
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold text-card-foreground">{value}</p>
    </div>
  )
}

function PostImportAction({
  icon: Icon,
  label,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href: string
}) {
  return (
    <a
      href={href}
      className="flex flex-col items-center gap-2 rounded-lg border border-border bg-card p-4 text-center transition-all hover:border-primary/30 hover:shadow-md"
    >
      <Icon className="h-6 w-6 text-primary" />
      <span className="text-xs font-semibold text-card-foreground">{label}</span>
    </a>
  )
}
