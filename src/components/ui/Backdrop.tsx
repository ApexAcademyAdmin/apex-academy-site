import Image from "next/image";
import { cn } from "./cn";

/**
 * The home-hero atmosphere, reusable anywhere: green light, the diagonal
 * texture and (optionally) the oversized A-mark. Place inside a `relative
 * overflow-hidden` parent.
 */
export function Backdrop({
  light = "right",
  mark = true,
  markClassName,
  className,
}: {
  /** where the green light sits */
  light?: "right" | "left" | "center" | "bottom";
  mark?: boolean;
  /** full position/size/opacity for the A-mark (replaces the default) */
  markClassName?: string;
  className?: string;
}) {
  const glow = {
    right: "bg-[radial-gradient(ellipse_50%_70%_at_78%_45%,rgb(23_252_19/0.12),transparent_70%)]",
    left: "bg-[radial-gradient(ellipse_50%_70%_at_18%_40%,rgb(23_252_19/0.11),transparent_70%)]",
    center: "bg-[radial-gradient(ellipse_60%_80%_at_50%_30%,rgb(23_252_19/0.10),transparent_70%)]",
    bottom: "bg-[radial-gradient(ellipse_60%_100%_at_50%_100%,rgb(23_252_19/0.14),transparent_70%)]",
  }[light];

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      <div className={cn("absolute inset-0", glow)} />
      <div className="absolute inset-0 opacity-40 [background-image:repeating-linear-gradient(-78deg,transparent_0_46px,rgb(255_255_255/0.025)_46px_47px)] [mask-image:linear-gradient(to_bottom,black,transparent_92%)]" />
      {mark && (
        <Image
          src="/logos/apex-a-mark.fcc03f.png"
          alt=""
          width={680}
          height={680}
          className={cn(
            "absolute",
            markClassName ?? cn("top-1/2 hidden w-[38rem] -translate-y-1/2 opacity-[0.05] lg:block", light === "left" ? "-left-24" : "-right-24"),
          )}
        />
      )}
    </div>
  );
}
