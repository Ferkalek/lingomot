import type { HTMLAttributes } from "react";
import { cx } from "@/lib/cx";

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  /** page — 1120 px; study — 560 px (тренажер) */
  size?: "page" | "study";
};

export function Container({ size = "page", className, ...rest }: ContainerProps) {
  return (
    <div
      className={cx("mx-auto w-full px-4 md:px-6 wide:px-8", size === "study" ? "max-w-study" : "max-w-page", className)}
      {...rest}
    />
  );
}
