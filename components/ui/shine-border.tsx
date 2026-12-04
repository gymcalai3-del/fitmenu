import { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ============================================== */
/* ShineBorder with Thin Neon Rainbow Light Flow  */
/* ============================================== */

export type ShineBorderProps = {
  children: ReactNode;
  className?: string;
  borderWidth?: number;
  duration?: number;
  gradient?: string;
};

export const ShineBorder = ({
  children,
  className,
  borderWidth = 1.75,
  duration = 4,
}: ShineBorderProps) => {
  return (
    <div
      className={cn("relative rounded-2xl h-full p-[2px] transition-all", className)}
    >
      {/* Outer Subtle Neon Rainbow Glow */}
      <div
        className="absolute -inset-[1px] rounded-2xl opacity-60 blur-[6px] pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -inset-[250%] animate-spin pointer-events-none"
          style={{
            background:
              'conic-gradient(from 0deg, #ff0055, #ff5500, #ffcc00, #33ff33, #00ffff, #0077ff, #aa00ff, #ff00aa, #ff0055)',
            animationDuration: `${duration}s`,
            animationTimingFunction: 'linear',
          }}
        />
      </div>

      {/* Thin Crisp Rotating Neon Rainbow Border Line */}
      <div
        className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none p-[1.5px]"
        aria-hidden="true"
      >
        <div
          className="absolute -inset-[250%] animate-spin pointer-events-none"
          style={{
            background:
              'conic-gradient(from 0deg, #ff0055, #ff5500, #ffcc00, #33ff33, #00ffff, #0077ff, #aa00ff, #ff00aa, #ff0055)',
            animationDuration: `${duration}s`,
            animationTimingFunction: 'linear',
          }}
        />
      </div>

      {/* Content Container */}
      <div className="relative rounded-[14px] bg-white dark:bg-card text-card-foreground h-full overflow-hidden z-10">
        {children}
      </div>
    </div>
  );
};

export default ShineBorder;
