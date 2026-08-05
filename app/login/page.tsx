import { Dumbbell, LockKeyhole } from "lucide-react";
import { LogoMark } from "@/components/logo-mark";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;
  const hasError = params.error === "1";

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <section className="w-full max-w-md rounded-3xl border border-[var(--line)] bg-[var(--surface)]/95 p-7 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="mb-8 flex items-center gap-4">
          <LogoMark size={62} />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
              Performance Hub
            </p>
            <h1 className="text-3xl font-black tracking-tight">HB Elite</h1>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-4">
          <div className="flex items-center gap-3">
            <Dumbbell className="text-[var(--accent)]" size={22} />
            <p className="text-sm text-[var(--muted)]">
              Sport-Abi, Gym und Handball an einem Ort.
            </p>
          </div>
        </div>

        <form action="/api/unlock" method="post" className="space-y-4">
          <label htmlFor="password" className="block text-sm font-semibold">
            Passwort
          </label>
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[#0b111a] px-4">
            <LockKeyhole size={20} className="text-[var(--muted)]" />
            <input
              id="password"
              name="password"
              type="password"
              autoFocus
              required
              placeholder="Passwort eingeben"
              className="w-full bg-transparent py-4 outline-none placeholder:text-slate-600"
            />
          </div>

          {hasError && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              Das Passwort war falsch.
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-2xl bg-[var(--accent)] px-5 py-4 font-black text-[#041109] transition hover:brightness-110"
          >
            App öffnen
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--muted)]">
          Erster privater Prototyp · Version 0.1
        </p>
      </section>
    </main>
  );
}
