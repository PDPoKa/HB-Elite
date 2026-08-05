import { Bell, Settings } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/logo-mark";

export function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--line)] bg-[#070a0f]/85 px-4 py-3 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3 lg:hidden">
        <LogoMark size={38} />
        <div>
          <p className="text-sm font-black">HB Elite</p>
          <p className="text-[10px] text-[var(--muted)]">Version 0.1</p>
        </div>
      </div>

      <div className="hidden lg:block">
        <p className="text-sm text-[var(--muted)]">
          Trainieren. Tracken. Verbessern.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          aria-label="Benachrichtigungen"
          className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
        >
          <Bell size={18} />
        </button>
        <Link
          href="/einstellungen"
          aria-label="Einstellungen"
          className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
        >
          <Settings size={18} />
        </Link>
      </div>
    </header>
  );
}
