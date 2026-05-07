import {
  BookOpenCheck,
  FileSearch,
  Gavel,
  Landmark,
  Scale,
  ShieldCheck,
  UploadCloud,
  Workflow
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Review Pipeline", icon: Landmark },
  { href: "/upload", label: "Case Intake", icon: UploadCloud },
  { href: "/dashboard", label: "Daubert Scoring", icon: Scale },
  { href: "/explainability", label: "Explainability", icon: Workflow },
  { href: "/cross-examination", label: "Cross-Examination", icon: Gavel },
  { href: "/report", label: "Judicial Report", icon: FileSearch },
  { href: "/demo-analysis", label: "Reference Cases", icon: BookOpenCheck },
  { href: "/analytics", label: "Research Corpus", icon: ShieldCheck },
  { href: "/about-daubert", label: "Daubert Framework", icon: Scale }
];

export function SiteShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-panel/94 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link className="flex items-center gap-3" href="/">
            <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-primary/20 bg-primary text-primary-foreground shadow-line">
              <Scale size={19} />
            </span>
            <span>
              <span className="font-serif-display block text-lg font-semibold leading-5">VeriDict</span>
              <span className="small-caps block text-[10px] text-muted-foreground">Forensic AI admissibility review</span>
            </span>
          </Link>
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
          </div>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-0 px-4 sm:px-6 md:grid-cols-[220px_1fr] lg:px-8">
        <aside className="hidden border-r py-7 md:block">
          <nav className="sticky top-24 space-y-1 pr-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  className="focus-ring flex items-center gap-3 rounded-sm px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  href={item.href}
                  key={item.href}
                >
                  <Icon size={17} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className={cn("min-w-0 py-7 md:pl-7", className)}>{children}</main>
      </div>
    </div>
  );
}
