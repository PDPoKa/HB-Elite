import { Construction } from "lucide-react";

export default function Page() {
  return (
    <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-400/10 text-[var(--accent)]">
        <Construction size={24} />
      </div>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
        Geplant für v0.3
      </p>
      <h1 className="mt-2 text-3xl font-black">Handball</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-[var(--muted)]">
        Explosivität, Sprint, Beweglichkeit und handballspezifische Tests.
      </p>
    </section>
  );
}
