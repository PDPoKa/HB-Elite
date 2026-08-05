type FitnessRingProps = {
  label: string;
  value: number;
  color: string;
  detail: string;
};

export function FitnessRing({
  label,
  value,
  color,
  detail,
}: FitnessRingProps) {
  const safeValue = Math.max(0, Math.min(value, 100));

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative grid h-24 w-24 place-items-center rounded-full sm:h-28 sm:w-28"
        style={{
          background: `conic-gradient(${color} ${safeValue}%, #263246 ${safeValue}% 100%)`,
        }}
      >
        <div className="absolute inset-[10px] rounded-full bg-[var(--surface)]" />
        <span className="relative text-xl font-black">{safeValue}%</span>
      </div>
      <p className="mt-3 text-sm font-bold">{label}</p>
      <p className="text-center text-xs text-[var(--muted)]">{detail}</p>
    </div>
  );
}
