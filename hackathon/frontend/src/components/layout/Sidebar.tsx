import { NavLink } from "react-router-dom";
import { LayoutDashboard, Rocket, Users, TrendingUp, Calendar, Bot, Building2, Sparkles, DollarSign, Layers, FileText, MessageSquare } from "lucide-react";

const NAV = [
  { to: "/dashboard",    icon: LayoutDashboard, label: "Dashboard"    },
  { to: "/startups",     icon: Rocket,          label: "Startups"     },
  { to: "/investors",    icon: Users,           label: "Investors"    },
  { to: "/deals",        icon: TrendingUp,      label: "Deal Flow"    },
  { to: "/fundraising",  icon: DollarSign,      label: "Fundraising"  },
  { to: "/accelerators", icon: Layers,          label: "Accelerators" },
  { to: "/events",       icon: Calendar,        label: "Events"       },
  { to: "/documents",    icon: FileText,        label: "Documents"    },
  { to: "/messages",     icon: MessageSquare,   label: "Messages"     },
  { to: "/ai-analyzer",  icon: Bot,             label: "AI Analyzer"  },
  { to: "/ai-assistant", icon: Sparkles,        label: "AI Assistant" },
];

export default function Sidebar() {
  return (
    <aside className="w-56 shrink-0 flex flex-col bg-card border-r border-border">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Building2 size={15} className="text-primary-foreground" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">IFAVHUB</p>
          <p className="text-[10px] text-muted-foreground">Ecosystem Platform</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-0.5 overflow-y-auto">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
             ${isActive
               ? "bg-primary/15 text-primary font-semibold"
               : "text-muted-foreground hover:text-foreground hover:bg-accent"
             }`
          }>
            <Icon size={15} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-accent cursor-pointer transition-colors">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
            A
          </div>
          <div>
            <p className="text-xs font-medium text-foreground">Admin</p>
            <p className="text-[10px] text-muted-foreground">Ecosystem Manager</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
