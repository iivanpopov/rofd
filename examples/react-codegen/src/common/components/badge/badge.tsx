import type { HTMLAttributes } from "react"

import { cn } from "#common/lib/class-name"

import styles from "./badge.module.css"

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "accent" | "success" | "warning" | "danger"
}

export const Badge = ({ tone = "neutral", className, children, ...props }: BadgeProps) => (
  <span {...props} data-tone={tone} className={cn(styles.root, className)}>
    {children}
  </span>
)
