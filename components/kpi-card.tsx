import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface KPICardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: "up" | "down" | "neutral"
  trendLabel?: string
  variant?: "default" | "success" | "warning" | "danger"
}

export function KPICard({
  title,
  value,
  subtitle,
  trend,
  trendLabel,
  variant = "default",
}: KPICardProps) {
  const borderColors = {
    default: "border-l-primary",
    success: "border-l-emerald-500",
    warning: "border-l-amber-500",
    danger: "border-l-red-500",
  }

  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
        "border-l-4",
        borderColors[variant]
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <div className="mt-2 flex items-end gap-2">
        <span className="text-2xl font-bold text-card-foreground">{value}</span>
        {subtitle && (
          <span className="pb-0.5 text-sm text-muted-foreground">
            {subtitle}
          </span>
        )}
      </div>
      {trend && (
        <div
          className={cn(
            "mt-2 flex items-center gap-1 text-xs font-medium",
            trend === "up" && "text-emerald-600",
            trend === "down" && "text-red-600",
            trend === "neutral" && "text-muted-foreground"
          )}
        >
          <TrendIcon className="h-3 w-3" />
          {trendLabel && <span>{trendLabel}</span>}
        </div>
      )}
    </div>
  )
}
