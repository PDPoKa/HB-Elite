"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Dumbbell,
  GraduationCap,
  Hand,
  LayoutDashboard,
  Salad,
  Settings,
} from "lucide-react";
import { LogoMark } from "@/components/logo-mark";

const items = [
  { href: "/dashboard", label: "Start", icon: LayoutDashboard },
  { href: "/gym", label: "Gym", icon: Dumbbell },
  { href: "/handball", label: "Handball", icon: Hand },
  { href: "/sport-abi", label: "Sport-Abi", icon: GraduationCap },
  { href: "/ernaehrung", label: "Ernährung", icon: Salad },
  { href: "/statistiken", label: "Statistik", icon: BarChart3 },
];

export function AppNavigation() {
  const pathname = usePathname();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-[var(--line)] bg-[#090e16]/95 p-5 backdrop-blur lg:block">
        <div className="mb-10 flex items-center gap-3">
          <LogoMark />
          <div>
            <p className="font-black">HB Elite</p>
            <p className="text-xs text-[var(--muted)]">Performance Hub</p>
          </div>
        </div>

        <nav className="space-y-2">
          {items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-emerald-400 text-[#041109]"
                    : "text-[var(--muted)] hover:bg-[var(--surface-strong)] hover:text-white"
                }`}
              >
                <Icon size={20} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Activity size={17} className="text-[var(--accent)]" />
            Sport-Abi
          </div>
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            Zieltermin: 5. Mai 2027
          </p>
        </div>
      </aside>

      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-[var(--line)] bg-[#080c13]/95 px-2 pt-2 backdrop-blur lg:hidden">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold ${
                active ? "text-[var(--accent)]" : "text-[var(--muted)]"
              }`}
            >
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
