"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Bell, Globe, Lock, Palette, User, Database } from "lucide-react"
import { cn } from "@/lib/utils"

const sections = [
  {
    id: "general",
    label: "General",
    icon: Globe,
    description: "Application preferences and defaults",
  },
  {
    id: "profile",
    label: "Profile",
    icon: User,
    description: "User profile and account settings",
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    description: "Email and in-app notification preferences",
  },
  {
    id: "appearance",
    label: "Appearance",
    icon: Palette,
    description: "Theme and display preferences",
  },
  {
    id: "security",
    label: "Security",
    icon: Lock,
    description: "Password and authentication settings",
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: Database,
    description: "External services and API connections",
  },
]

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("general")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account and application preferences
        </p>
      </div>

      <div className="flex gap-6">
        {/* Settings Nav */}
        <nav className="w-56 shrink-0 space-y-1">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setActiveSection(section.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                activeSection === section.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <section.icon className="h-4 w-4" />
              {section.label}
            </button>
          ))}
        </nav>

        {/* Settings Content */}
        <div className="flex-1">
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            {activeSection === "general" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    General Settings
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Configure your application defaults
                  </p>
                </div>
                <div className="space-y-4">
                  <SettingsField
                    label="Organization Name"
                    value="Meridian Construction Group"
                  />
                  <SettingsField
                    label="Default Timezone"
                    value="UTC-05:00 (Eastern Time)"
                  />
                  <SettingsField label="Date Format" value="MM/DD/YYYY" />
                  <SettingsField
                    label="Default Currency"
                    value="USD ($)"
                  />
                  <SettingsField
                    label="Working Days"
                    value="Monday - Friday"
                  />
                  <SettingsField
                    label="Hours per Day"
                    value="8 hours"
                  />
                </div>
              </div>
            )}

            {activeSection === "profile" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Profile Settings
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Manage your personal information
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                    AM
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground">
                      Alex Morgan
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Project Director
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <SettingsField label="Full Name" value="Alex Morgan" />
                  <SettingsField
                    label="Email"
                    value="alex.morgan@meridian-cg.com"
                  />
                  <SettingsField label="Role" value="Project Director" />
                  <SettingsField
                    label="Department"
                    value="Project Management Office"
                  />
                </div>
              </div>
            )}

            {activeSection === "notifications" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Notification Preferences
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Configure how you receive updates
                  </p>
                </div>
                <div className="space-y-4">
                  <SettingsToggle
                    label="Email Notifications"
                    description="Receive project updates via email"
                    defaultChecked
                  />
                  <SettingsToggle
                    label="Delay Alerts"
                    description="Get notified when projects fall behind"
                    defaultChecked
                  />
                  <SettingsToggle
                    label="Milestone Reminders"
                    description="Receive reminders for upcoming milestones"
                    defaultChecked
                  />
                  <SettingsToggle
                    label="Weekly Summary"
                    description="Receive a weekly portfolio summary"
                    defaultChecked={false}
                  />
                </div>
              </div>
            )}

            {activeSection === "appearance" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Appearance
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Customize the look and feel
                  </p>
                </div>
                <div className="space-y-4">
                  <SettingsField label="Theme" value="Light" />
                  <SettingsField label="Sidebar" value="Expanded" />
                  <SettingsField label="Gantt Chart Scale" value="Month" />
                  <SettingsField label="Table Density" value="Comfortable" />
                </div>
              </div>
            )}

            {activeSection === "security" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Security
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Manage authentication and access
                  </p>
                </div>
                <div className="space-y-4">
                  <SettingsField
                    label="Password"
                    value="Last changed 30 days ago"
                  />
                  <SettingsToggle
                    label="Two-Factor Authentication"
                    description="Add an extra layer of security"
                    defaultChecked
                  />
                  <SettingsField label="Active Sessions" value="2 devices" />
                </div>
              </div>
            )}

            {activeSection === "integrations" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-card-foreground">
                    Integrations
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Connected services and APIs
                  </p>
                </div>
                <div className="space-y-3">
                  <IntegrationItem
                    name="Primavera P6"
                    description="Schedule data sync"
                    connected
                  />
                  <IntegrationItem
                    name="Microsoft Project"
                    description="Task import/export"
                    connected
                  />
                  <IntegrationItem
                    name="SAP ERP"
                    description="Cost data integration"
                    connected={false}
                  />
                  <IntegrationItem
                    name="Power BI"
                    description="Advanced analytics"
                    connected={false}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SettingsField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
      <span className="text-sm font-medium text-card-foreground">{label}</span>
      <span className="text-sm text-muted-foreground">{value}</span>
    </div>
  )
}

function SettingsToggle({
  label,
  description,
  defaultChecked,
}: {
  label: string
  description: string
  defaultChecked: boolean
}) {
  const [checked, setChecked] = useState(defaultChecked)

  return (
    <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
      <div>
        <p className="text-sm font-medium text-card-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => setChecked(!checked)}
        className={cn(
          "relative h-6 w-11 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted-foreground/30"
        )}
        role="switch"
        aria-checked={checked}
        aria-label={label}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-card shadow-sm transition-transform",
            checked && "translate-x-5"
          )}
        />
      </button>
    </div>
  )
}

function IntegrationItem({
  name,
  description,
  connected,
}: {
  name: string
  description: string
  connected: boolean
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
      <div>
        <p className="text-sm font-medium text-card-foreground">{name}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Badge
        variant="outline"
        className={
          connected
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-muted text-muted-foreground border-border"
        }
      >
        {connected ? "Connected" : "Not Connected"}
      </Badge>
    </div>
  )
}
