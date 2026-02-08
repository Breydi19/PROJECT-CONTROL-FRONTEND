"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  BarChart,
  Bar,
  Cell,
} from "recharts"

import { useProject } from "@/components/project-provider"
import { KPICard } from "@/components/kpi-card"

export function KPIDashboard() {
  const { selectedProject } = useProject()

  // 🔐 GUARDIA DE SEGURIDAD
  if (!selectedProject) {
    return null
  }

  // ✅ valores seguros
  const progress = selectedProject.progress ?? 0
  const spi = selectedProject.spi ?? 1
  const delayDays = selectedProject.delayDays ?? 0

  const spiGaugeData = [
    {
      name: "SPI",
      value: spi * 100,
      fill:
        spi >= 1
          ? "hsl(160, 60%, 40%)"
          : spi >= 0.9
            ? "hsl(38, 92%, 50%)"
            : "hsl(0, 72%, 51%)",
    },
  ]

  const delayData = [
    {
      name: "Delay Days",
      value: delayDays,
      fill:
        delayDays > 30
          ? "hsl(0, 72%, 51%)"
          : delayDays > 0
            ? "hsl(38, 92%, 50%)"
            : "hsl(160, 60%, 40%)",
    },
  ]

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <KPICard
          title="Overall Progress"
          value={`${progress}%`}
          variant={progress >= 50 ? "success" : "warning"}
        />

        <KPICard
          title="SPI"
          value={spi.toFixed(2)}
          variant={
            spi >= 1
              ? "success"
              : spi >= 0.9
                ? "warning"
                : "danger"
          }
        />

        <KPICard
          title="Delay (Days)"
          value={delayDays}
          subtitle="days"
          variant={
            delayDays > 30
              ? "danger"
              : delayDays > 0
                ? "warning"
                : "success"
          }
        />

        <KPICard
          title="Project Status"
          value={selectedProject.status}
          variant={
            selectedProject.status === "ON TIME"
              ? "success"
              : selectedProject.status === "AT RISK"
                ? "warning"
                : "danger"
          }
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* SPI Gauge */}
        <div className="rounded-lg border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold">
            Schedule Performance Index
          </h3>

          <ResponsiveContainer width="100%" height={220}>
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="90%"
              barSize={16}
              data={spiGaugeData}
              startAngle={180}
              endAngle={0}
            >
              <RadialBar
                dataKey="value"
                cornerRadius={8}
                background
              />
            </RadialBarChart>
          </ResponsiveContainer>

          <div className="-mt-16 text-center">
            <span className="text-3xl font-bold">
              {spi.toFixed(2)}
            </span>
            <p className="mt-1 text-xs text-muted-foreground">
              {spi >= 1
                ? "Ahead of Schedule"
                : spi >= 0.9
                  ? "Slightly Behind"
                  : "Behind Schedule"}
            </p>
          </div>
        </div>

        {/* Delay Bar */}
        <div className="rounded-lg border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold">
            Delay Overview
          </h3>

          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={delayData}>
              <XAxis hide />
              <YAxis />
              <Bar dataKey="value">
                {delayData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
