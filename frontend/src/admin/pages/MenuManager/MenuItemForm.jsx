import { ImageOff } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import Modal from '../../components/Modal'
import { FormError, SelectField, Switch, TextField } from '../../components/fields'
import { useEditForm } from '../../hooks/useEditForm'

// ========== Add / edit a dish ==========

function toPayload(values) {
  return {
    name: values.name.trim(),
    category_id: Number(values.category_id),
    description: values.description.trim(),
    price: values.price === '' ? null : Number(values.price),
    image_url: values.image_url.trim() || null,
    display_order: values.display_order === '' ? 0 : Number(values.display_order),
    is_available: values.is_available,
    is_signature: values.is_signature,
  }
}

function ImagePreview({ url }) {
  return (
    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-canvas-deep">
      {url ? (
        <img key={url} src={url} alt="" className="size-full object-cover" onError={(event) => (event.currentTarget.style.display = 'none')} />
      ) : (
        <ImageOff className="size-5 text-muted" aria-hidden="true" />
      )}
    </div>
  )
}

export default function MenuItemForm({ item, categories, defaultCategoryId, nextOrder, onSave, onClose }) {
  const isEditing = Boolean(item)
  const form = useEditForm(
    {
      name: item?.name ?? '',
      category_id: String(item?.category_id ?? defaultCategoryId ?? categories[0]?.id ?? ''),
      description: item?.description ?? '',
      price: item ? String(item.price) : '',
      image_url: item?.image_url ?? '',
      display_order: String(item?.display_order ?? nextOrder),
      is_available: item?.is_available ?? true,
      is_signature: item?.is_signature ?? false,
    },
    (values) => onSave(toPayload(values)),
  )
  const { values, handleChange, fieldErrors } = form

  return (
    <Modal
      title={isEditing ? 'Edit menu item' : 'New menu item'}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton variant="primary" type="submit" form="menu-item-form" isLoading={form.isSaving}>
            {isEditing ? 'Save changes' : 'Add item'}
          </AdminButton>
        </>
      }
    >
      <form id="menu-item-form" noValidate onSubmit={form.handleSubmit} className="space-y-4">
        <FormError message={form.formError} />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Name" name="name" value={values.name} onChange={handleChange} error={fieldErrors.name} required />
          <SelectField
            label="Category"
            name="category_id"
            value={values.category_id}
            onChange={handleChange}
            error={fieldErrors.category_id}
            options={categories.map((category) => ({ value: String(category.id), label: category.name }))}
            required
          />
        </div>

        <TextField
          label="Description"
          name="description"
          multiline
          rows={3}
          value={values.description}
          onChange={handleChange}
          error={fieldErrors.description}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Price (USD)"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={handleChange}
            error={fieldErrors.price}
            required
          />
          <TextField
            label="Display order"
            name="display_order"
            type="number"
            min="0"
            value={values.display_order}
            onChange={handleChange}
            error={fieldErrors.display_order}
            hint="Lower numbers appear first in the category."
          />
        </div>

        <div className="flex items-start gap-3">
          <ImagePreview url={values.image_url.trim()} />
          <TextField
            label="Image URL"
            name="image_url"
            type="url"
            placeholder="https://…"
            value={values.image_url}
            onChange={handleChange}
            error={fieldErrors.image_url}
            hint="Optional. A link to a photo of the dish."
            className="flex-1"
          />
        </div>

        <div className="grid gap-4 border-t border-line/60 pt-4 sm:grid-cols-2">
          <Switch
            name="is_available"
            checked={values.is_available}
            onChange={handleChange}
            label="Available"
            description="Unavailable dishes stay saved but are hidden from the website."
          />
          <Switch
            name="is_signature"
            checked={values.is_signature}
            onChange={handleChange}
            label="Signature dish"
            description="Featured on the home page."
          />
        </div>
      </form>
    </Modal>
  )
}
