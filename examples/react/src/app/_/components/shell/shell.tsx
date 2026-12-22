import type { ReactNode } from "react"

import { Header } from "./components/header"

import styles from "./shell.module.css"

interface ShellProps {
  children: ReactNode
}

export const Shell = ({ children }: ShellProps) => (
  <div className={styles.root}>
    <Header />
    <main className={styles.content}>{children}</main>
  </div>
)
