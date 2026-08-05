type LogoMarkProps = {
  size?: number;
};

export function LogoMark({ size = 44 }: LogoMarkProps) {
  return (
    <div
      aria-label="HB Elite Logo"
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-400 to-emerald-700 shadow-lg shadow-emerald-950/40"
      style={{ width: size, height: size }}
    >
      <span className="text-lg font-black tracking-[-0.12em] text-[#041109]">
        HB
      </span>
      <span className="absolute bottom-1 right-1 h-2 w-2 rounded-full bg-white/90" />
    </div>
  );
}
