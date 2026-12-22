import { createFileRoute } from '@tanstack/react-router'
import * as v from 'valibot'

import { Button } from '#common/components/button'
import { Field } from '#common/components/field'
import { Input } from '#common/components/input'

import { useLoginForm } from './_/hooks/use-login-form'

import styles from './index.module.css'

const loginSearchSchema = v.object({
  redirect: v.optional(v.fallback(v.string(), '')),
})

const LoginPage = () => {
  const { state, functions, features } = useLoginForm()

  return (
    <div className={styles.root}>
      <section className={styles.panel}>
        <div className={styles.heading}>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.description}>Sign in to manage your account.</p>
        </div>

        <form noValidate onSubmit={functions.handleSubmit} className={styles.form}>
          <Field.Root invalid={!!features.form.formState.errors.username}>
            <Field.Label>Username</Field.Label>
            <Input
              autoComplete="username"
              isInvalid={!!features.form.formState.errors.username}
              placeholder="emilys"
              {...features.form.register('username')}
            />
            <Field.Error>{features.form.formState.errors.username?.message}</Field.Error>
          </Field.Root>

          <Field.Root invalid={!!features.form.formState.errors.password}>
            <Field.Label>Password</Field.Label>
            <Input
              type="password"
              autoComplete="current-password"
              isInvalid={!!features.form.formState.errors.password}
              placeholder="emilyspass"
              {...features.form.register('password')}
            />
            <Field.Error>{features.form.formState.errors.password?.message}</Field.Error>
          </Field.Root>

          {state.submitError.length > 0 && (
            <p role="alert" data-tone="danger" className={styles.notice}>
              {state.submitError}
            </p>
          )}

          <div className={styles.actions}>
            <Button type="submit" isLoading={features.form.formState.isSubmitting}>
              Sign in
            </Button>
            <Button variant="secondary" onClick={functions.handleFillDemo}>
              Fill demo user
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

export const Route = createFileRoute('/_auth/login/')({
  validateSearch: loginSearchSchema,
  component: LoginPage,
})
