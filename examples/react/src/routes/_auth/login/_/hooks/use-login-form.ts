import { valibotResolver } from "@hookform/resolvers/valibot"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { useState } from "react"
import { useForm } from "react-hook-form"
import * as v from "valibot"

import { postAuthLogin } from "#api/auth/login"
import { authMeQueryKey } from "#api/auth/me"
import { getApiErrorMessage } from "#api/client"
import { toast } from "#common/components/toast"
import { toResult } from "#common/lib/result"
import { setAuthToken } from "#routes/_/modules/auth"

const loginRoute = getRouteApi("/_auth/login/")

const loginFormSchema = v.object({
  username: v.pipe(v.string(), v.trim(), v.minLength(1, "Username is required")),
  password: v.pipe(v.string(), v.minLength(1, "Password is required")),
})

export const useLoginForm = () => {
  const search = loginRoute.useSearch()
  const navigate = loginRoute.useNavigate()

  const [submitError, setSubmitError] = useState("")

  const queryClient = useQueryClient()
  const loginMutation = useMutation({
    mutationFn: postAuthLogin,
    meta: { isSilentError: true },
  })

  const form = useForm({
    resolver: valibotResolver(loginFormSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const handleFillDemo = () => {
    form.setValue("username", "emilys", { shouldValidate: true })
    form.setValue("password", "emilyspass", { shouldValidate: true })
    setSubmitError("")
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    setSubmitError("")
    const result = await toResult(loginMutation.mutateAsync({ body: values }))
    if (!result.ok) {
      setSubmitError(getApiErrorMessage(result.error))
      return
    }

    setAuthToken(result.data.accessToken)
    await queryClient.invalidateQueries({ queryKey: authMeQueryKey() })
    toast.add({ title: `Welcome back, ${result.data.firstName}!`, type: "success" })

    if (search.redirect) {
      window.location.assign(search.redirect)
      return
    }

    await navigate({ to: "/profile" })
  })

  return {
    state: {
      submitError,
    },
    functions: {
      handleFillDemo,
      handleSubmit,
    },
    features: {
      form,
    },
  }
}
