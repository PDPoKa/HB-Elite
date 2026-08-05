"use client";

import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  Dumbbell,
  Flame,
  History,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type SetType = "warmup" | "working";

type TrainingSet = {
  id: string;
  type: SetType;
  weight: string;
  reps: string;
  rpe: string;
  done: boolean;
};

type WorkoutExercise = {
  id: string;
  name: string;
  category: string;
  target: string;
  notes: string;
  sets: TrainingSet[];
};

type WorkoutDraft = {
  id: string;
  template: "A" | "B" | "custom";
  date: string;
  title: string;
  exercises: WorkoutExercise[];
  notes: string;
};

type SavedWorkout = WorkoutDraft & {
  savedAt: string;
  durationMinutes: number;
};

type ExerciseDefinition = {
  name: string;
  category: string;
  target: string;
};

const STORAGE_HISTORY = "hb-elite-gym-history-v2";
const STORAGE_DRAFT = "hb-elite-gym-draft-v2";

const exerciseLibrary: ExerciseDefinition[] = [
  { name: "Beinpresse", category: "Beine", target: "3 × 8–12" },
  { name: "Einbeinige Beinpresse", category: "Beine", target: "3 × 10 je Seite" },
  { name: "Beinbeuger sitzend", category: "Beine", target: "3 × 10–15" },
  { name: "Beinstrecker", category: "Beine", target: "3 × 10–15" },
  { name: "Rumänisches Kreuzheben mit Kurzhanteln", category: "Beine", target: "3 × 8–10" },
  { name: "Goblet Squat", category: "Beine", target: "3 × 8–12" },
  { name: "Wadenheben", category: "Beine", target: "3 × 12–15" },
  { name: "Brustpresse neutral", category: "Brust", target: "3 × 8–12" },
  { name: "Schrägbank-Maschine", category: "Brust", target: "3 × 8–12" },
  { name: "Kurzhantel-Bankdrücken neutral", category: "Brust", target: "3 × 8–12" },
  { name: "Latzug neutral", category: "Rücken", target: "3 × 8–12" },
  { name: "Rudern sitzend neutral", category: "Rücken", target: "3 × 8–12" },
  { name: "Kabelrudern", category: "Rücken", target: "3 × 8–12" },
  { name: "Face Pulls", category: "Schulter", target: "3 × 12–15" },
  { name: "Schulterpresse Maschine neutral", category: "Schulter", target: "3 × 8–12" },
  { name: "Seitheben Maschine", category: "Schulter", target: "3 × 12–15" },
  { name: "Pallof Press", category: "Core", target: "3 × 10 je Seite" },
  { name: "Cable Chop", category: "Core", target: "3 × 10 je Seite" },
  { name: "Farmer Walk", category: "Athletik", target: "3 × 30–40 Sek." },
  { name: "Schlitten schieben", category: "Athletik", target: "4 × 15–20 m" },
];

const templates: Record<"A" | "B", ExerciseDefinition[]> = {
  A: [
    exerciseLibrary[0],
    exerciseLibrary[7],
    exerciseLibrary[10],
    exerciseLibrary[2],
    exerciseLibrary[11],
    exerciseLibrary[16],
  ],
  B: [
    exerciseLibrary[4],
    exerciseLibrary[8],
    exerciseLibrary[1],
    exerciseLibrary[12],
    exerciseLibrary[18],
    exerciseLibrary[6],
  ],
};

function stableSetId(exerciseIndex: number, setIndex: number) {
  return `initial-set-${exerciseIndex}-${setIndex}`;
}

function makeSets(exerciseIndex: number, amount = 3): TrainingSet[] {
  return Array.from({ length: amount }, (_, setIndex) => ({
    id: stableSetId(exerciseIndex, setIndex),
    type: "working",
    weight: "",
    reps: "",
    rpe: "",
    done: false,
  }));
}

function createTemplate(template: "A" | "B"): WorkoutDraft {
  return {
    id: `template-${template}`,
    template,
    date: "",
    title: `Ganzkörper ${template}`,
    notes: "",
    exercises: templates[template].map((exercise, index) => ({
      id: `initial-exercise-${template}-${index}`,
      ...exercise,
      notes: "",
      sets: makeSets(index),
    })),
  };
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function parseNumber(value: string) {
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

function estimatedOneRepMax(weight: number, reps: number) {
  if (weight <= 0 || reps <= 0) return 0;
  return weight * (1 + reps / 30);
}

export function GymClient() {
  const [draft, setDraft] = useState<WorkoutDraft>(() => createTemplate("A"));
  const [history, setHistory] = useState<SavedWorkout[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState<string | null>(null);
  const [restDuration, setRestDuration] = useState(90);
  const [restRemaining, setRestRemaining] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const savedDraft = window.localStorage.getItem(STORAGE_DRAFT);
    const savedHistory = window.localStorage.getItem(STORAGE_HISTORY);

    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft) as WorkoutDraft;
        setDraft({ ...parsed, date: parsed.date || today });
      } catch {
        setDraft({ ...createTemplate("A"), date: today });
      }
    } else {
      setDraft({ ...createTemplate("A"), date: today });
    }

    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory) as SavedWorkout[]);
      } catch {
        setHistory([]);
      }
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_DRAFT, JSON.stringify(draft));
  }, [draft, hydrated]);

  useEffect(() => {
    if (!timerRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }

    timerRef.current = setInterval(() => {
      setRestRemaining((current) => {
        if (current <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const filteredLibrary = useMemo(() => {
    const query = exerciseSearch.trim().toLowerCase();
    if (!query) return exerciseLibrary;
    return exerciseLibrary.filter(
      (exercise) =>
        exercise.name.toLowerCase().includes(query) ||
        exercise.category.toLowerCase().includes(query),
    );
  }, [exerciseSearch]);

  const completedSets = draft.exercises.reduce(
    (sum, exercise) => sum + exercise.sets.filter((set) => set.done).length,
    0,
  );
  const totalSets = draft.exercises.reduce(
    (sum, exercise) => sum + exercise.sets.length,
    0,
  );
  const completion = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  const personalRecords = useMemo(() => {
    const records = new Map<
      string,
      { maxWeight: number; bestOneRepMax: number; reps: number }
    >();

    for (const workout of history) {
      for (const exercise of workout.exercises) {
        const current = records.get(exercise.name) ?? {
          maxWeight: 0,
          bestOneRepMax: 0,
          reps: 0,
        };

        for (const set of exercise.sets) {
          const weight = parseNumber(set.weight);
          const reps = parseNumber(set.reps);
          const oneRepMax = estimatedOneRepMax(weight, reps);

          current.maxWeight = Math.max(current.maxWeight, weight);
          if (oneRepMax > current.bestOneRepMax) {
            current.bestOneRepMax = oneRepMax;
            current.reps = reps;
          }
        }

        records.set(exercise.name, current);
      }
    }

    return Array.from(records.entries())
      .map(([name, values]) => ({ name, ...values }))
      .filter((record) => record.maxWeight > 0)
      .sort((a, b) => b.bestOneRepMax - a.bestOneRepMax)
      .slice(0, 5);
  }, [history]);

  function switchTemplate(template: "A" | "B") {
    const today = new Date().toISOString().slice(0, 10);
    setDraft({ ...createTemplate(template), date: today });
    setSessionStartedAt(null);
  }

  function updateExercise(
    exerciseId: string,
    updater: (exercise: WorkoutExercise) => WorkoutExercise,
  ) {
    setDraft((current) => ({
      ...current,
      exercises: current.exercises.map((exercise) =>
        exercise.id === exerciseId ? updater(exercise) : exercise,
      ),
    }));
  }

  function updateSet(
    exerciseId: string,
    setId: string,
    changes: Partial<TrainingSet>,
  ) {
    updateExercise(exerciseId, (exercise) => ({
      ...exercise,
      sets: exercise.sets.map((set) =>
        set.id === setId ? { ...set, ...changes } : set,
      ),
    }));
  }

  function addSet(exerciseId: string, type: SetType = "working") {
    updateExercise(exerciseId, (exercise) => ({
      ...exercise,
      sets: [
        ...exercise.sets,
        {
          id: createId("set"),
          type,
          weight: exercise.sets.at(-1)?.weight ?? "",
          reps: "",
          rpe: "",
          done: false,
        },
      ],
    }));
  }

  function removeSet(exerciseId: string, setId: string) {
    updateExercise(exerciseId, (exercise) => ({
      ...exercise,
      sets: exercise.sets.filter((set) => set.id !== setId),
    }));
  }

  function setSetAmount(exerciseId: string, nextAmount: number) {
    const safeAmount = Math.max(1, Math.min(10, nextAmount));
    updateExercise(exerciseId, (exercise) => {
      if (safeAmount === exercise.sets.length) return exercise;

      if (safeAmount < exercise.sets.length) {
        return { ...exercise, sets: exercise.sets.slice(0, safeAmount) };
      }

      const missing = safeAmount - exercise.sets.length;
      const additions = Array.from({ length: missing }, () => ({
        id: createId("set"),
        type: "working" as SetType,
        weight: exercise.sets.at(-1)?.weight ?? "",
        reps: "",
        rpe: "",
        done: false,
      }));

      return { ...exercise, sets: [...exercise.sets, ...additions] };
    });
  }

  function addExercise(definition: ExerciseDefinition) {
    setDraft((current) => ({
      ...current,
      template: "custom",
      title:
        current.template === "custom" ? current.title : `${current.title} angepasst`,
      exercises: [
        ...current.exercises,
        {
          id: createId("exercise"),
          ...definition,
          notes: "",
          sets: Array.from({ length: 3 }, () => ({
            id: createId("set"),
            type: "working" as SetType,
            weight: "",
            reps: "",
            rpe: "",
            done: false,
          })),
        },
      ],
    }));
    setLibraryOpen(false);
    setExerciseSearch("");
  }

  function removeExercise(exerciseId: string) {
    setDraft((current) => ({
      ...current,
      template: "custom",
      exercises: current.exercises.filter(
        (exercise) => exercise.id !== exerciseId,
      ),
    }));
  }

  function startRestTimer(seconds = restDuration) {
    setRestDuration(seconds);
    setRestRemaining(seconds);
    setTimerRunning(true);
  }

  function saveWorkout() {
    const now = Date.now();
    const durationMinutes = sessionStartedAt
      ? Math.max(1, Math.round((now - sessionStartedAt) / 60_000))
      : 0;

    const savedWorkout: SavedWorkout = {
      ...draft,
      id: createId("workout"),
      savedAt: new Date().toISOString(),
      durationMinutes,
    };

    const nextHistory = [savedWorkout, ...history].slice(0, 50);
    setHistory(nextHistory);
    window.localStorage.setItem(STORAGE_HISTORY, JSON.stringify(nextHistory));

    const today = new Date().toISOString().slice(0, 10);
    setDraft({ ...createTemplate(draft.template === "B" ? "B" : "A"), date: today });
    window.localStorage.removeItem(STORAGE_DRAFT);
    setSessionStartedAt(null);
    setTimerRunning(false);
    setRestRemaining(restDuration);
  }

  function deleteHistoryEntry(id: string) {
    const nextHistory = history.filter((workout) => workout.id !== id);
    setHistory(nextHistory);
    window.localStorage.setItem(STORAGE_HISTORY, JSON.stringify(nextHistory));
  }

  function previousPerformance(exerciseName: string) {
    for (const workout of history) {
      const previousExercise = workout.exercises.find(
        (exercise) => exercise.name === exerciseName,
      );
      if (previousExercise) {
        const bestSet = previousExercise.sets
          .filter((set) => parseNumber(set.weight) > 0)
          .sort(
            (a, b) =>
              parseNumber(b.weight) - parseNumber(a.weight) ||
              parseNumber(b.reps) - parseNumber(a.reps),
          )[0];

        if (bestSet) {
          return `${bestSet.weight} kg × ${bestSet.reps}`;
        }
      }
    }
    return "Noch kein früherer Wert";
  }

  if (!hydrated) {
    return (
      <div className="h-[520px] animate-pulse rounded-3xl bg-[var(--surface)]" />
    );
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[var(--accent)]">
            HB Elite v2.0
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
            Gym-Tracker
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Trainiere mit frei wählbarer Satzanzahl und dokumentiere Gewicht,
            Wiederholungen, RPE und Aufwärmsätze.
          </p>
        </div>

        <button
          type="button"
          onClick={saveWorkout}
          disabled={totalSets === 0}
          className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 font-black text-[#041109] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={19} />
          Training speichern
        </button>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <article className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                <TemplateButton
                  active={draft.template === "A"}
                  label="Ganzkörper A"
                  onClick={() => switchTemplate("A")}
                />
                <TemplateButton
                  active={draft.template === "B"}
                  label="Ganzkörper B"
                  onClick={() => switchTemplate("B")}
                />
                {draft.template === "custom" && (
                  <span className="rounded-xl border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-sm font-bold text-blue-300">
                    Angepasst
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-[var(--muted)]">
                  Datum
                </label>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      date: event.target.value,
                    }))
                  }
                  className="rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <SummaryCard
                icon={Check}
                label="Fortschritt"
                value={`${completedSets}/${totalSets} Sätze`}
                detail={`${completion}% erledigt`}
              />
              <SummaryCard
                icon={Dumbbell}
                label="Übungen"
                value={`${draft.exercises.length}`}
                detail={draft.title}
              />
              <SummaryCard
                icon={Clock3}
                label="Trainingszeit"
                value={
                  sessionStartedAt
                    ? "läuft"
                    : "noch nicht gestartet"
                }
                detail="Startet beim ersten Satz"
              />
            </div>
          </article>

          {draft.exercises.map((exercise, exerciseIndex) => (
            <article
              key={exercise.id}
              className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)]"
            >
              <div className="border-b border-[var(--line)] p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-black">{exercise.name}</h2>
                      <span className="rounded-full bg-[var(--surface-strong)] px-2.5 py-1 text-[11px] font-semibold text-[var(--muted)]">
                        {exercise.category}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Ziel: {exercise.target}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-blue-300">
                      Letztes Training: {previousPerformance(exercise.name)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeExercise(exercise.id)}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-red-400/20 bg-red-400/10 text-red-300"
                    aria-label={`${exercise.name} entfernen`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--muted)]">
                      Satzanzahl
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSetAmount(exercise.id, exercise.sets.length - 1)
                      }
                      className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="min-w-8 text-center text-lg font-black">
                      {exercise.sets.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSetAmount(exercise.id, exercise.sets.length + 1)
                      }
                      className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface-strong)]"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => addSet(exercise.id, "warmup")}
                      className="rounded-xl border border-orange-400/20 bg-orange-400/10 px-3 py-2 text-xs font-bold text-orange-300"
                    >
                      + Aufwärmsatz
                    </button>
                    <button
                      type="button"
                      onClick={() => addSet(exercise.id)}
                      className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-300"
                    >
                      + Arbeitssatz
                    </button>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto p-4 sm:p-5">
                <div className="min-w-[690px]">
                  <div className="grid grid-cols-[60px_100px_1fr_1fr_1fr_60px] gap-2 px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    <span>Satz</span>
                    <span>Art</span>
                    <span>Gewicht</span>
                    <span>Wdh.</span>
                    <span>RPE</span>
                    <span />
                  </div>

                  <div className="space-y-2">
                    {exercise.sets.map((set, setIndex) => (
                      <div
                        key={set.id}
                        className={`grid grid-cols-[60px_100px_1fr_1fr_1fr_60px] items-center gap-2 rounded-2xl border p-2 transition ${
                          set.done
                            ? "border-emerald-400/30 bg-emerald-400/10"
                            : "border-[var(--line)] bg-[var(--surface-strong)]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (!sessionStartedAt) setSessionStartedAt(Date.now());
                            updateSet(exercise.id, set.id, { done: !set.done });
                            if (!set.done) startRestTimer();
                          }}
                          className={`grid h-10 w-10 place-items-center rounded-xl font-black ${
                            set.done
                              ? "bg-[var(--accent)] text-[#041109]"
                              : "border border-[var(--line)] bg-[#0a111a]"
                          }`}
                        >
                          {set.done ? <Check size={18} /> : setIndex + 1}
                        </button>

                        <select
                          value={set.type}
                          onChange={(event) =>
                            updateSet(exercise.id, set.id, {
                              type: event.target.value as SetType,
                            })
                          }
                          className="h-10 rounded-xl border border-[var(--line)] bg-[#0a111a] px-2 text-xs outline-none"
                        >
                          <option value="working">Arbeit</option>
                          <option value="warmup">Warm-up</option>
                        </select>

                        <NumberInput
                          value={set.weight}
                          placeholder="kg"
                          step="0.5"
                          onChange={(value) =>
                            updateSet(exercise.id, set.id, { weight: value })
                          }
                        />
                        <NumberInput
                          value={set.reps}
                          placeholder="Wdh."
                          step="1"
                          onChange={(value) =>
                            updateSet(exercise.id, set.id, { reps: value })
                          }
                        />
                        <NumberInput
                          value={set.rpe}
                          placeholder="1–10"
                          step="0.5"
                          min="1"
                          max="10"
                          onChange={(value) =>
                            updateSet(exercise.id, set.id, { rpe: value })
                          }
                        />

                        <button
                          type="button"
                          onClick={() => removeSet(exercise.id, set.id)}
                          disabled={exercise.sets.length <= 1}
                          className="grid h-10 w-10 place-items-center rounded-xl text-[var(--muted)] hover:bg-red-400/10 hover:text-red-300 disabled:opacity-30"
                        >
                          <X size={17} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--line)] p-4 sm:p-5">
                <input
                  value={exercise.notes}
                  onChange={(event) =>
                    updateExercise(exercise.id, (current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Notiz zur Übung, Technik oder Handgelenk ..."
                  className="w-full rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] px-4 py-3 text-sm outline-none placeholder:text-slate-600"
                />
              </div>
            </article>
          ))}

          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-emerald-400/40 bg-emerald-400/5 p-5 font-black text-emerald-300"
          >
            <Plus size={20} />
            Übung hinzufügen
          </button>

          <article className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <label className="text-sm font-bold" htmlFor="workout-notes">
              Notizen zur gesamten Einheit
            </label>
            <textarea
              id="workout-notes"
              value={draft.notes}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  notes: event.target.value,
                }))
              }
              placeholder="Energie, Schmerzen, Schlaf, Tagesform ..."
              className="mt-3 min-h-28 w-full resize-y rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-4 text-sm outline-none placeholder:text-slate-600"
            />
          </article>
        </div>

        <aside className="space-y-4">
          <article className="sticky top-24 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-400/10 text-blue-300">
                <Clock3 size={22} />
              </div>
              <div>
                <p className="text-sm text-[var(--muted)]">Pausentimer</p>
                <p className="text-3xl font-black">{formatTime(restRemaining)}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[60, 90, 120].map((seconds) => (
                <button
                  type="button"
                  key={seconds}
                  onClick={() => {
                    setRestDuration(seconds);
                    setRestRemaining(seconds);
                    setTimerRunning(false);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-bold ${
                    restDuration === seconds
                      ? "bg-blue-400 text-[#07111f]"
                      : "border border-[var(--line)] bg-[var(--surface-strong)] text-[var(--muted)]"
                  }`}
                >
                  {seconds} Sek.
                </button>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (restRemaining === 0) setRestRemaining(restDuration);
                  setTimerRunning((current) => !current);
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-400 px-3 py-3 font-black text-[#07111f]"
              >
                {timerRunning ? <Pause size={18} /> : <Play size={18} />}
                {timerRunning ? "Pause" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setRestRemaining(restDuration);
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-3 font-bold"
              >
                <RotateCcw size={17} />
                Reset
              </button>
            </div>

            <div className="my-5 h-px bg-[var(--line)]" />

            <div className="flex items-center gap-2">
              <Trophy size={18} className="text-orange-300" />
              <h3 className="font-black">Persönliche Bestwerte</h3>
            </div>

            {personalRecords.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                Nach dem ersten gespeicherten Training erscheinen hier deine
                stärksten Sätze.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {personalRecords.map((record) => (
                  <div
                    key={record.name}
                    className="rounded-2xl bg-[var(--surface-strong)] p-3"
                  >
                    <p className="truncate text-sm font-bold">{record.name}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Maximalgewicht: {record.maxWeight.toFixed(1)} kg
                    </p>
                    <p className="text-xs font-semibold text-orange-300">
                      Geschätztes 1RM: {record.bestOneRepMax.toFixed(1)} kg
                    </p>
                  </div>
                ))}
              </div>
            )}
          </article>
        </aside>
      </section>

      <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex items-center gap-3">
          <History className="text-[var(--accent)]" />
          <div>
            <p className="text-sm text-[var(--muted)]">Deine Daten</p>
            <h2 className="text-2xl font-black">Trainingshistorie</h2>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="mt-5 rounded-2xl bg-[var(--surface-strong)] p-4 text-sm text-[var(--muted)]">
            Noch keine Einheit gespeichert. Fülle ein Training aus und tippe
            oben auf „Training speichern“.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {history.map((workout) => {
              const expanded = historyOpen === workout.id;
              const workoutSets = workout.exercises.reduce(
                (sum, exercise) => sum + exercise.sets.length,
                0,
              );
              const finishedSets = workout.exercises.reduce(
                (sum, exercise) =>
                  sum + exercise.sets.filter((set) => set.done).length,
                0,
              );

              return (
                <div
                  key={workout.id}
                  className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setHistoryOpen(expanded ? null : workout.id)
                    }
                    className="flex w-full items-center justify-between gap-4 p-4 text-left"
                  >
                    <div>
                      <p className="font-black">{workout.title}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {new Date(workout.savedAt).toLocaleDateString("de-DE")} ·{" "}
                        {finishedSets}/{workoutSets} Sätze ·{" "}
                        {workout.durationMinutes > 0
                          ? `${workout.durationMinutes} Min.`
                          : "Dauer nicht erfasst"}
                      </p>
                    </div>
                    {expanded ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
                  </button>

                  {expanded && (
                    <div className="border-t border-[var(--line)] p-4">
                      <div className="space-y-3">
                        {workout.exercises.map((exercise) => (
                          <div key={exercise.id}>
                            <p className="text-sm font-bold">{exercise.name}</p>
                            <div className="mt-1 flex flex-wrap gap-2">
                              {exercise.sets.map((set, index) => (
                                <span
                                  key={set.id}
                                  className="rounded-lg bg-[#0a111a] px-2 py-1 text-xs text-[var(--muted)]"
                                >
                                  S{index + 1}: {set.weight || "–"} kg ×{" "}
                                  {set.reps || "–"}
                                  {set.rpe ? ` · RPE ${set.rpe}` : ""}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {workout.notes && (
                        <p className="mt-4 rounded-xl bg-[#0a111a] p-3 text-sm text-[var(--muted)]">
                          {workout.notes}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteHistoryEntry(workout.id)}
                        className="mt-4 flex items-center gap-2 text-sm font-bold text-red-300"
                      >
                        <Trash2 size={16} />
                        Eintrag löschen
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {libraryOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-5">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-t-3xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[var(--line)] p-5">
              <div>
                <p className="text-sm text-[var(--muted)]">Übungsbibliothek</p>
                <h2 className="text-2xl font-black">Übung hinzufügen</h2>
              </div>
              <button
                type="button"
                onClick={() => setLibraryOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--surface-strong)]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[#0a111a] px-4">
                <Search size={19} className="text-[var(--muted)]" />
                <input
                  value={exerciseSearch}
                  onChange={(event) => setExerciseSearch(event.target.value)}
                  placeholder="Nach Übung oder Muskelgruppe suchen ..."
                  className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-slate-600"
                />
              </div>

              <div className="mt-4 max-h-[55vh] space-y-2 overflow-y-auto pr-1">
                {filteredLibrary.map((exercise) => (
                  <button
                    type="button"
                    key={exercise.name}
                    onClick={() => addExercise(exercise)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-4 text-left transition hover:border-emerald-400/40"
                  >
                    <div>
                      <p className="font-bold">{exercise.name}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {exercise.category} · {exercise.target}
                      </p>
                    </div>
                    <Plus size={19} className="shrink-0 text-[var(--accent)]" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TemplateButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-4 py-2 text-sm font-bold ${
        active
          ? "bg-[var(--accent)] text-[#041109]"
          : "border border-[var(--line)] bg-[var(--surface-strong)] text-[var(--muted)]"
      }`}
    >
      {label}
    </button>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Flame;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl bg-[var(--surface-strong)] p-4">
      <Icon size={18} className="text-[var(--accent)]" />
      <p className="mt-3 text-xs font-semibold text-[var(--muted)]">{label}</p>
      <p className="mt-1 font-black">{value}</p>
      <p className="mt-1 truncate text-xs text-[var(--muted)]">{detail}</p>
    </div>
  );
}

function NumberInput({
  value,
  placeholder,
  onChange,
  step,
  min,
  max,
}: {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  step: string;
  min?: string;
  max?: string;
}) {
  return (
    <input
      type="number"
      inputMode="decimal"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      step={step}
      min={min}
      max={max}
      className="h-10 min-w-0 rounded-xl border border-[var(--line)] bg-[#0a111a] px-3 text-sm outline-none placeholder:text-slate-600"
    />
  );
}
