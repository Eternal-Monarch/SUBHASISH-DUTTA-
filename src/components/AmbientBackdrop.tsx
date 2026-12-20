export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#060918]"
    >
      {/* Base midnight indigo atmospheric depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 0%, rgba(30, 27, 75, 0.72) 0%, rgba(6, 9, 24, 0.96) 72%)',
        }}
      />

      {/* Electric cyan aurora orb — top left */}
      <div
        className="aurora-orb-a absolute -top-28 -left-24 h-[34rem] w-[34rem] rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(34, 211, 238, 0.34) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 72%)',
        }}
      />

      {/* Soft violet fluid orb — center right */}
      <div
        className="aurora-orb-b absolute top-[18%] -right-24 h-[38rem] w-[38rem] rounded-full blur-[125px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, rgba(99, 102, 241, 0.16) 48%, transparent 74%)',
        }}
      />

      {/* Subtle aurora emerald-teal glow — bottom center */}
      <div
        className="aurora-orb-c absolute -bottom-36 left-[22%] h-[32rem] w-[36rem] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(20, 184, 166, 0.24) 0%, rgba(59, 130, 246, 0.14) 50%, transparent 74%)',
        }}
      />

      {/* Subtle dark contrast vignette for consistent WCAG legibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 40%, transparent 35%, rgba(4, 7, 19, 0.52) 100%)',
        }}
      />
    </div>
  );
}
