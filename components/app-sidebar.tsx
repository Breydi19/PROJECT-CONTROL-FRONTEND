"use client"

import React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FolderKanban,
  GanttChart,
  GitBranch,
  CalendarRange,
  BarChart3,
  Settings,
  Upload,
  FileBarChart,
  ShieldAlert,
  HelpCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const mainNav = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Import Project", href: "/import", icon: Upload },
]

const analysisNav = [
  { label: "Gantt", href: "/gantt", icon: GanttChart },
  { label: "Critical Path", href: "/critical-path", icon: GitBranch },
  { label: "Timeline", href: "/timeline", icon: CalendarRange },
  { label: "KPIs", href: "/kpis", icon: BarChart3 },
]

const managementNav = [
  { label: "Risk Register", href: "/risk-register", icon: ShieldAlert },
  { label: "Reports", href: "/reports", icon: FileBarChart },
]

const bottomNav = [
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Help Center", href: "/help", icon: HelpCircle },
]

function NavSection({
  title,
  items,
  pathname,
}: {
  title?: string
  items: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[]
  pathname: string
}) {
  return (
    <div className="space-y-1">
      {title && (
        <p className="mb-2 hidden px-3 text-[10px] font-bold uppercase tracking-widest text-[hsl(var(--sidebar-foreground))]/40 lg:block">
          {title}
        </p>
      )}
      {items.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(item.href))

        return (
          <Tooltip key={item.href}>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                className={cn(
                  "flex h-9 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors",
                  "text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--sidebar-accent-foreground))]",
                  isActive &&
                    "bg-[hsl(var(--sidebar-accent))] text-[hsl(var(--sidebar-primary))]"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="hidden lg:block">{item.label}</span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="lg:hidden">
              {item.label}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <TooltipProvider delayDuration={0}>
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-16 flex-col items-center border-r border-sidebar-border bg-[hsl(var(--sidebar-background))] py-4 lg:w-56 lg:items-start">
        {/* Logo */}
        <div className="flex h-10 w-full items-center justify-center px-4 lg:justify-start">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--sidebar-primary))]">
              <GanttChart className="h-4 w-4 text-[hsl(var(--sidebar-primary-foreground))]" />
            </div>
            <div className="hidden lg:block">
              <span className="text-sm font-bold tracking-tight text-[hsl(var(--sidebar-primary-foreground))]">
                ProjectCtrl
              </span>
              <p className="text-[9px] uppercase tracking-widest text-[hsl(var(--sidebar-foreground))]/50">
                Enterprise
              </p>
            </div>
          </div>
        </div>

        {/* Main navigation */}
        <nav className="mt-6 flex w-full flex-1 flex-col gap-5 px-2">
          <NavSection items={mainNav} pathname={pathname} />
          <NavSection title="Analysis" items={analysisNav} pathname={pathname} />
          <NavSection title="Management" items={managementNav} pathname={pathname} />
        </nav>

        {/* Bottom nav */}
        <div className="w-full space-y-1 border-t border-[hsl(var(--sidebar-border))] px-2 pt-3">
          <NavSection items={bottomNav} pathname={pathname} />
        </div>

        {/* Version */}
        <div className="hidden w-full px-4 pt-3 lg:block">
          <p className="text-[10px] text-[hsl(var(--sidebar-foreground))]/30">
            v2.4.1 | Enterprise
          </p>
        </div>
      </aside>
    </TooltipProvider>
  )
}
