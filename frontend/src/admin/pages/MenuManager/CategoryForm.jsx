import AdminButton from '../../components/AdminButton'
import Modal from '../../components/Modal'
import { FormError, Switch, TextField } from '../../components/fields'
import { useEditForm } from '../../hooks/useEditForm'

// ========== Add / edit a menu category ==========

function toPayload(values) {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    display_order: values.display_order === '' ? 0 : Number(values.display_order),
    is_active: values.is_active,
  }
}

export default function CategoryForm({ category, nextOrder, onSave, onClose }) {
  const isEditing = Boolean(category)
  const form = useEditForm(
    {
      name: category?.name ?? '',
      description: category?.description ?? '',
      display_order: String(category?.display_order ?? nextOrder),
      is_active: category?.is_active ?? true,
    },
    (values) => onSave(toPayload(values)),
  )

  return (
    <Modal
      title={isEditing ? 'Edit category' : 'New category'}
      onClose={onClose}
      footer={
        <>
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton variant="primary" type="submit" form="category-form" isLoading={form.isSaving}>
            {isEditing ? 'Save changes' : 'Add category'}
          </AdminButton>
        </>
      }
    >
      <form id="category-form" noValidate onSubmit={form.handleSubmit} className="space-y-4">
        <FormError message={form.formError} />
        <TextField
          label="Name"
          name="name"
          value={form.values.name}
          onChange={form.handleChange}
          error={form.fieldErrors.name}
          required
        />
        <TextField
          label="Description"
          name="description"
          multiline
          rows={2}
          value={form.values.description}
          onChange={form.handleChange}
          error={form.fieldErrors.description}
          hint="Optional. Shown under the category name."
        />
        <TextField
          label="Display order"
          name="display_order"
          type="number"
          min="0"
          value={form.values.display_order}
          onChange={form.handleChange}
          error={form.fieldErrors.display_order}
          hint="Lower numbers appear first."
        />
        <Switch
          name="is_active"
          checked={form.values.is_active}
          onChange={form.handleChange}
          label="Show on the website"
          description="Hidden categories and their dishes disappear from the public menu."
        />
      </form>
    </Modal>
  )
}
