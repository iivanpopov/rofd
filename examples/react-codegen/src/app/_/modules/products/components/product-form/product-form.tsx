import type { Product } from "#gen/api/types"
import { Button } from "#common/components/button"
import { Field } from "#common/components/field"
import { Input } from "#common/components/input"

import { useProductForm } from "./hooks/use-product-form"

import styles from "./product-form.module.css"

interface ProductFormProps {
  product?: Product
  onCancel: () => void
  onSaved: () => void
}

export const ProductForm = ({ product, onCancel, onSaved }: ProductFormProps) => {
  const { functions, features } = useProductForm({ product, onSaved })
  const isEditing = !!product
  const submitLabel = isEditing ? "Save changes" : "Create product"

  return (
    <form noValidate onSubmit={functions.handleSubmit} className={styles.root}>
      <Field.Root invalid={!!features.form.formState.errors.title}>
        <Field.Label>Title</Field.Label>
        <Input
          isInvalid={!!features.form.formState.errors.title}
          placeholder="Wireless Mechanical Keyboard"
          {...features.form.register("title")}
        />
        <Field.Error>{features.form.formState.errors.title?.message}</Field.Error>
      </Field.Root>

      <Field.Root invalid={!!features.form.formState.errors.description}>
        <Field.Label>Description</Field.Label>
        <Input
          isInvalid={!!features.form.formState.errors.description}
          placeholder="Short product summary"
          {...features.form.register("description")}
        />
        <Field.Error>{features.form.formState.errors.description?.message}</Field.Error>
      </Field.Root>

      <div className={styles.group}>
        <Field.Root invalid={!!features.form.formState.errors.price}>
          <Field.Label>Price (USD)</Field.Label>
          <Input
            type="number"
            step="0.01"
            isInvalid={!!features.form.formState.errors.price}
            placeholder="99.99"
            {...features.form.register("price")}
          />
          <Field.Error>{features.form.formState.errors.price?.message}</Field.Error>
        </Field.Root>

        {!isEditing && (
          <Field.Root invalid={!!features.form.formState.errors.category}>
            <Field.Label>Category</Field.Label>
            <Input
              isInvalid={!!features.form.formState.errors.category}
              placeholder="smartphones"
              {...features.form.register("category")}
            />
            <Field.Error>{features.form.formState.errors.category?.message}</Field.Error>
          </Field.Root>
        )}
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={features.form.formState.isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
