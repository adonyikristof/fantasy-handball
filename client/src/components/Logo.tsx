export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-label="Fantasy Handball logo"
    >
      {/* Handball circle */}
      <circle cx="24" cy="24" r="22" stroke="hsl(25 95% 53%)" strokeWidth="2.5" fill="none" />
      {/* Handball seam lines */}
      <path d="M12 12 Q24 20 36 12" stroke="hsl(25 95% 53%)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M12 36 Q24 28 36 36" stroke="hsl(25 95% 53%)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M8 24 Q16 18 24 24 Q32 30 40 24" stroke="hsl(25 95% 53%)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* F letterform */}
      <text
        x="17"
        y="32"
        fontFamily="Inter, sans-serif"
        fontWeight="800"
        fontSize="22"
        fill="hsl(25 95% 53%)"
      >
        F
      </text>
    </svg>
  );
}

export function LogoFull({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Logo className="h-8 w-8" />
      <div className="flex flex-col leading-none">
        <span className="text-sm font-bold text-foreground tracking-tight">Fantasy Handball</span>
        <span className="text-[10px] text-muted-foreground tracking-wide">Kézilabda fantasy platform</span>
      </div>
    </div>
  );
}
