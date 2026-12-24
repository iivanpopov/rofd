import { Link } from "@tanstack/react-router"

import PlusIcon from "~icons/lucide/plus"

import { Button } from "#common/components/button"
import { overlays } from "#routes/_/lib/overlays"
import { useCurrentUser } from "#routes/_/modules/auth"

import styles from "./header.module.css"

export const Header = () => {
  const auth = useCurrentUser()

  const handleOpenCreate = () => {
    overlays.open("createProduct")
  }

  return (
    <header className={styles.root}>
      <div className={styles.inner}>
        <div className={styles.group}>
          <Link to="/" className={styles.brand}>
            Store
          </Link>
          <nav aria-label="Primary" className={styles.nav}>
            <Link to="/" className={styles.link}>
              Catalog
            </Link>
            <Link to="/profile" className={styles.link}>
              Profile
            </Link>
          </nav>
        </div>

        <div className={styles.actions}>
          <Button size="sm" variant="secondary" onClick={handleOpenCreate}>
            <PlusIcon />
            Add product
          </Button>
          {auth.isAuthenticated && (
            <Link to="/profile" className={styles.user}>
              {!!auth.user?.image && (
                <img src={auth.user.image} alt={auth.user.firstName} className={styles.avatar} />
              )}
              <span>{auth.user?.firstName ?? "Account"}</span>
            </Link>
          )}
          {!auth.isAuthenticated && (
            <Link to="/login" className={styles.login}>
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
