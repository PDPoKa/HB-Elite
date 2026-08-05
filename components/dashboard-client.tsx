"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Dumbbell,
  Flame,
  Moon,
  PersonStanding,
} from "lucide-react";
import { FitnessRing } from "@/components/fitness-ring";

const weeklyPlan: Record<
  number,
  { title: string; detail: string; icon: typeof Dumbbell }
> = {
  0: {
    title: "3000-m-Training",
    detail: "Vorschlag: 12:00–12:45 Uhr",
    icon: PersonStanding,
  },
  1: {
    title: "Regeneration & Lernen",
    detail: "C-Jugend 16:00–18:00 Uhr",
    icon: Moon,
  },
  2: {
    title: "Handballtraining",
    detail: "20:00–22:00 Uhr",
    icon: Flame,
  },
  3: {
    title: "Trainer + E-Sport",
    detail: "C-Jugend und E-Sport",
    icon: Clock3,
  },
  4: {
    title: "Gym Ganzkörper A",
    detail: "Vorschlag: 16:30–17:45 Uhr",
    icon: Dumbbell,
  },
  5: {
    title: "Trainer + Turnier",
    detail: "C-Jugend und E-Sport",
    icon: Flame,
  },
  6: {
    title: "Gym Ganzkörper B",
    detail: "Vorschlag: 11:00–12:15 Uhr",
    icon: Dumbbell,
  },
};

type Checks = {
  training: boolean;
  movement: boolean;
  nutrition: boolean;
  sleep: boolean;
};

const defaultChecks: Checks = {
  training: false,
  movement: false,
  nutrition: false,
  sleep: false,
};

export function DashboardClient() {
  const [checks, setChecks] = useState<Checks>(defaultChecks);
  const [mounted, setMounted] = useState(false);

  const todayKey = useMemo(() => {
    const date = new Date();
    return `hb-elite-checks-${date.toISOString().slice(0, 10)}`;
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem(todayKey);
    if (stored) {
      try {
        setChecks(JSON.parse(stored) as Checks);
      } catch {
        setChecks(defaultChecks);
      }
    }
    setMounted(true);
  }, [todayKey]);

  function toggle(key: keyof Checks) {
    setChecks((current) => {
      const updated = { ...current, [key]: !current[key] };
      window.localStorage.setItem(todayKey, JSON.stringify(updated));
      return updated;
    });
  }

  const today = weeklyPlan[new Date().getDay()];
  const TodayIcon = today.icon;
  const examDate = new Date("2027-05-05T09:00:00");
  const daysLeft = Math.max(
    0,
    Math.ceil((examDate.getTime() - Date.now()) / 86_400_000),
  );

  const movementProgress = checks.movement ? 100 : 0;
  const nutritionProgress = checks.nutrition ? 100 : 0;
  const trainingProgress = checks.training ? 100 : 0;

  if (!mounted) {
    return <div className="h-96 animate-pulse rounded-3xl bg-[var(--surface)]" />;
  }

  return (
    <div className="space-y-5">
      <section>
        <p className="text-sm font-semibold text-[var(--accent)]">
          Willkommen bei HB Elite
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
          Dein Performance-Dashboard
        </h1>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <article className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Heute geplant</p>
              <h2 className="mt-1 text-2xl font-black">{today.title}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">{today.detail}</p>
            </div>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-400/10 text-[var(--accent)]">
              <TodayIcon size={24} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Metric value="2.600" label="kcal" />
            <Metric value="180–200" label="g Eiweiß" />
            <Metric value={`${daysLeft}`} label="Tage bis Abi" />
          </div>
        </article>

        <article className="rounded-3xl border border-[var(--line)] bg-gradient-to-br from-emerald-400 to-emerald-700 p-5 text-[#041109]">
          <p className="text-sm font-bold opacity-75">Sport-Abi</p>
          <p className="mt-3 text-4xl font-black">{daysLeft}</p>
          <p className="font-bold">Tage bis zum Ziel</p>
          <p className="mt-5 text-sm font-semibold opacity-80">
            Handball · 3000 m · Step-Aerobic
          </p>
        </article>
      </section>

      <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="mb-6">
          <p className="text-sm text-[var(--muted)]">Tagesfortschritt</p>
          <h2 className="text-2xl font-black">Fitness-Ringe</h2>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FitnessRing
            label="Training"
            value={trainingProgress}
            detail="Einheit"
            color="#4ade80"
          />
          <FitnessRing
            label="Bewegung"
            value={movementProgress}
            detail="7.000 Schritte"
            color="#60a5fa"
          />
          <FitnessRing
            label="Ernährung"
            value={nutritionProgress}
            detail="Kalorienziel"
            color="#fb923c"
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="mb-4 flex items-center gap-3">
            <CheckCircle2 className="text-[var(--accent)]" />
            <h2 className="text-xl font-black">Tages-Check</h2>
          </div>
          <div className="space-y-2">
            <CheckRow
              label="Geplantes Training erledigt"
              checked={checks.training}
              onClick={() => toggle("training")}
            />
            <CheckRow
              label="Mindestens 7.000 Schritte"
              checked={checks.movement}
              onClick={() => toggle("movement")}
            />
            <CheckRow
              label="Kalorienziel ungefähr eingehalten"
              checked={checks.nutrition}
              onClick={() => toggle("nutrition")}
            />
            <CheckRow
              label="Mindestens 7 Stunden Schlaf"
              checked={checks.sleep}
              onClick={() => toggle("sleep")}
            />
          </div>
        </article>

        <article className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Aktuelle Phase</p>
          <h2 className="mt-1 text-xl font-black">Grundlage aufbauen</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Der erste Fokus liegt auf einer realistischen Routine, besserer
            Grundlagenausdauer und zwei verlässlichen Ganzkörpereinheiten pro
            Woche.
          </p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#253246]">
            <div className="h-full w-[18%] rounded-full bg-[var(--accent)]" />
          </div>
          <p className="mt-2 text-xs text-[var(--muted)]">
            Aufbauphase · Woche 1
          </p>
        </article>
      </section>
    </div>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-[var(--surface-strong)] p-3">
      <p className="text-lg font-black">{value}</p>
      <p className="text-xs text-[var(--muted)]">{label}</p>
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onClick,
}: {
  label: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-3 text-left"
    >
      <span
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
          checked
            ? "border-emerald-400 bg-emerald-400 text-[#041109]"
            : "border-slate-600"
        }`}
      >
        {checked && <CheckCircle2 size={16} />}
      </span>
      <span className="text-sm font-semibold">{label}</span>
    </button>
  );
}
