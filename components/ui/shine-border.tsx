import { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ============================= */
/* ShineBorder (Reusable Wrapper) */
/* ============================= */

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
  borderWidth = 2,
  duration = 4,
  gradient = "from-[#b7ff2a] via-[#3b82f6] to-[#10b981]",
}: ShineBorderProps) => {
  return (
    <div
      className={cn("relative rounded-2xl h-full", className)}
      style={{ padding: borderWidth }}
    >
      {/* Animated Gradient Layer */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
        <div
          className={cn(
            "absolute -inset-[150%] blur-sm animate-spin [background-image:conic-gradient(from_0deg,var(--tw-gradient-stops))] bg-conic",
            gradient
          )}
          style={{ animationDuration: `${duration}s` }}
        />
      </div>

      {/* Content Layer */}
      <div className="relative rounded-2xl bg-white dark:bg-card text-card-foreground h-full overflow-hidden">
        {children}
      </div>
    </div>
  );
};

export default ShineBorder;
