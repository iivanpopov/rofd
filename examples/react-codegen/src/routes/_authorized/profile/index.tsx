import { useQueryClient } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"

import { Badge } from "#common/components/badge"
import { Button } from "#common/components/button"
import { toast } from "#common/components/toast"
import { authMeQueryKey } from "#gen/api/queries"
import { clearAuthToken } from "#routes/_/modules/auth"

import styles from "./index.module.css"

const ProfilePage = () => {
  const routeContext = Route.useRouteContext()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const user = routeContext.user

  const handleLogout = async () => {
    clearAuthToken()
    queryClient.clear()
    queryClient.setQueryData(authMeQueryKey(), null)
    toast.add({ title: "Signed out", type: "info" })
    await navigate({ to: "/" })
  }

  return (
    <div className={styles.root}>
      <section className={styles.panel}>
        <div className={styles.header}>
          <img src={user.image} alt={user.firstName} className={styles.avatar} />
          <div className={styles.heading}>
            <h1 className={styles.title}>
              {user.firstName} {user.lastName}
            </h1>
            <p className={styles.description}>
              @{user.username} · {user.email}
            </p>
            {!!user.role && <Badge tone="accent">{user.role}</Badge>}
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </section>
    </div>
  )
}

export const Route = createFileRoute("/_authorized/profile/")({
  component: ProfilePage,
})
