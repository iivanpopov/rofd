import type { CSSProperties } from 'react'

import { cn } from '#common/lib/class-name'

import styles from './skeleton.module.css'

export interface SkeletonProps {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  className?: string
}

export const Skeleton = ({ width = '100%', height = 20, className }: SkeletonProps) => (
  <div aria-hidden="true" style={{ width, height }} className={cn(styles.root, className)} />
)
