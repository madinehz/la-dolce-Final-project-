import AdminButton from '../../components/AdminButton'
import Modal from '../../components/Modal'
import { FormError, SelectField, Switch, TextField } from '../../components/fields'
import { useEditForm } from '../../hooks/useEditForm'

// ========== Add / edit a review ==========

const RATING_OPTIONS = [5, 4, 3, 2, 1].map((value) => ({
  value: String(value),
  label: `${'★'.repeat(value)}${'☆'.repeat(5 - value)}  (${value})`,
}))

function toPayload(values) {
  return {
    customer_name: values.customer_name.trim(),
    rating: Number(values.rating),
    review_text: values.review_text.trim(),
    avatar_url: values.avatar_url.trim() || null,
    is_visible: values.is_visible,
  }
}

export default function ReviewForm({ review, onSave, onClose }) {
  const isEditing = Boolean(review)
  const form = useEditForm(
    {
      customer_name: review?.customer_name ?? '',
      rating: String(review?.rating ?? 5),
      review_text: review?.review_text ?? '',
      avatar_url: review?.avatar_url ?? '',
      is_visible: review?.is_visible ?? true,
    },
    (values) => onSave(toPayload(values)),
  )
  const { values, handleChange, fieldErrors } = form

  return (
    <Modal
      title={isEditing ? 'Edit review' : 'New review'}
      onClose={onClose}
      footer={
        <>
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton variant="primary" type="submit" form="review-form" isLoading={form.isSaving}>
            {isEditing ? 'Save changes' : 'Add review'}
          </AdminButton>
        </>
      }
    >
      <form id="review-form" noValidate onSubmit={form.handleSubmit} className="space-y-4">
        <FormError message={form.formError} />
        <div className="grid gap-4 sm:grid-cols-[1fr_11rem]">
          <TextField
            label="Customer name"
            name="customer_name"
            value={values.customer_name}
            onChange={handleChange}
            error={fieldErrors.customer_name}
            required
          />
          <SelectField
            label="Rating"
            name="rating"
            value={values.rating}
            onChange={handleChange}
            error={fieldErrors.rating}
            options={RATING_OPTIONS}
            required
          />
        </div>
        <TextField
          label="Review"
          name="review_text"
          multiline
          rows={4}
          value={values.review_text}
          onChange={handleChange}
          error={fieldErrors.review_text}
          required
        />
        <TextField
          label="Photo URL"
          name="avatar_url"
          type="url"
          placeholder="https://…"
          value={values.avatar_url}
          onChange={handleChange}
          error={fieldErrors.avatar_url}
          hint="Optional. Without a photo the website shows the customer's initials."
        />
        <Switch
          name="is_visible"
          checked={values.is_visible}
          onChange={handleChange}
          label="Visible on the website"
        />
      </form>
    </Modal>
  )
}
