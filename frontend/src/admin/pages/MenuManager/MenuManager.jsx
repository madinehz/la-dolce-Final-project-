import { useMemo, useState } from 'react'
import { ImageOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import AdminButton from '../../components/AdminButton'
import Badge from '../../components/Badge'
import ConfirmDialog from '../../components/ConfirmDialog'
import { EmptyState, ErrorState, LoadingRows } from '../../components/DataState'
import PageHeader from '../../components/PageHeader'
import { Switch, TextField } from '../../components/fields'
import { useToast } from '../../context/ToastContext'
import { useResource } from '../../hooks/useResource'
import { getErrorMessage } from '../../utils/errors'
import { pluralize } from '../../utils/format'
import {
  createCategory,
  createMenuItem,
  deleteCategory,
  deleteMenuItem,
  listCategories,
  listMenuItems,
  setMenuItemAvailability,
  updateCategory,
  updateMenuItem,
} from '../../../services/admin/menuApi'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { formatPrice } from '../../../utils/format'
import { cn } from '../../../utils/cn'
import CategoryForm from './CategoryForm'
import MenuItemForm from './MenuItemForm'

async function loadMenu() {
  const [categories, items] = await Promise.all([listCategories(), listMenuItems()])
  return { categories, items }
}

const nextOrderAfter = (list) => (list.length ? Math.max(...list.map((entry) => entry.display_order)) + 1 : 0)

// ========== Dish photo (falls back to an icon if the link is broken) ==========

function DishImage({ url, isAvailable }) {
  const [hasFailed, setHasFailed] = useState(false)

  if (!url || hasFailed) {
    return (
      <div className="flex size-full items-center justify-center">
        <ImageOff className="size-4 text-muted" aria-hidden="true" />
      </div>
    )
  }
  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      onError={() => setHasFailed(true)}
      className={cn('size-full object-cover', !isAvailable && 'opacity-40 grayscale')}
    />
  )
}

// ========== One dish ==========

function MenuItemRow({ item, isToggling, onToggle, onEdit, onDelete }) {
  return (
    <li className={cn('flex gap-3 px-4 py-3 sm:items-center sm:gap-4', !item.is_available && 'bg-canvas-deep/40')}>
      <div className="size-14 shrink-0 overflow-hidden rounded-lg border border-line/70 bg-canvas-deep sm:size-16">
        <DishImage url={item.image_url} isAvailable={item.is_available} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className={cn('font-medium', item.is_available ? 'text-ink' : 'text-muted line-through')}>{item.name}</p>
          {item.is_signature && <Badge tone="gold">Signature</Badge>}
          {!item.is_available && <Badge tone="danger">Unavailable</Badge>}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs text-muted">{item.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 sm:hidden">
          <span className="text-sm font-semibold text-gold">{formatPrice(item.price)}</span>
          <Switch
            checked={item.is_available}
            onChange={() => onToggle(item)}
            disabled={isToggling}
            label="Available"
          />
        </div>
      </div>

      <span className="hidden w-20 text-right text-sm font-semibold text-gold sm:block">{formatPrice(item.price)}</span>
      <span className="hidden w-12 text-center text-xs text-muted sm:block" title="Display order">
        #{item.display_order}
      </span>
      <div className="hidden sm:block">
        <Switch
          checked={item.is_available}
          onChange={() => onToggle(item)}
          disabled={isToggling}
          ariaLabel={`${item.name} available`}
        />
      </div>

      <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
        <AdminButton size="icon" variant="ghost" icon={Pencil} onClick={() => onEdit(item)} aria-label={`Edit ${item.name}`} title="Edit" />
        <AdminButton
          size="icon"
          variant="danger-ghost"
          icon={Trash2}
          onClick={() => onDelete(item)}
          aria-label={`Delete ${item.name}`}
          title="Delete"
        />
      </div>
    </li>
  )
}

// ========== Page ==========

export default function MenuManager() {
  useDocumentTitle('Menu')
  const toast = useToast()
  const { data, isLoading, error, reload, setData } = useResource(loadMenu)
  const [search, setSearch] = useState('')
  const [dialog, setDialog] = useState(null)
  const [togglingId, setTogglingId] = useState(null)

  const closeDialog = () => setDialog(null)

  /* ---------- Items grouped under their category ---------- */
  const groups = useMemo(() => {
    if (!data) return []
    const term = search.trim().toLowerCase()
    return data.categories.map((category) => ({
      category,
      items: data.items.filter(
        (item) =>
          item.category_id === category.id &&
          (!term || item.name.toLowerCase().includes(term) || item.description.toLowerCase().includes(term)),
      ),
      total: data.items.filter((item) => item.category_id === category.id).length,
    }))
  }, [data, search])

  /* ---------- Categories ---------- */
  async function saveCategory(category, payload) {
    if (category) await updateCategory(category.id, payload)
    else await createCategory(payload)
    toast.success(category ? 'Category updated.' : 'Category added.')
    closeDialog()
    reload()
  }

  async function removeCategory(category) {
    try {
      await deleteCategory(category.id)
      toast.success('Category deleted.')
      reload()
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError))
      throw deleteError
    }
  }

  /* ---------- Items ---------- */
  async function saveItem(item, payload) {
    if (item) await updateMenuItem(item.id, payload)
    else await createMenuItem(payload)
    toast.success(item ? 'Menu item updated.' : 'Menu item added.')
    closeDialog()
    reload()
  }

  async function removeItem(item) {
    try {
      await deleteMenuItem(item.id)
      toast.success('Menu item deleted.')
      reload()
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError))
      throw deleteError
    }
  }

  async function toggleAvailability(item) {
    setTogglingId(item.id)
    try {
      const updated = await setMenuItemAvailability(item.id, !item.is_available)
      setData((current) => ({
        ...current,
        items: current.items.map((entry) => (entry.id === updated.id ? updated : entry)),
      }))
      toast.success(updated.is_available ? `${updated.name} is available again.` : `${updated.name} marked as unavailable.`)
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError))
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Menu"
        description="Categories and dishes shown on the website. Switch off a dish to hide it without deleting it."
        actions={
          data && (
            <>
              <AdminButton icon={Plus} onClick={() => setDialog({ type: 'category' })}>
                Add category
              </AdminButton>
              <AdminButton
                variant="primary"
                icon={Plus}
                disabled={data.categories.length === 0}
                onClick={() => setDialog({ type: 'item' })}
              >
                Add item
              </AdminButton>
            </>
          )
        }
      />

      {isLoading && !data && <LoadingRows rows={6} label="Loading menu" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && (
        <>
          <div className="relative mb-5 max-w-sm">
            <TextField
              label="Find a dish"
              type="search"
              placeholder="Search by name or description"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="[&_input]:pl-9"
            />
            <Search className="pointer-events-none absolute bottom-2.5 left-3 size-4 text-muted" aria-hidden="true" />
          </div>

          {groups.length === 0 && (
            <EmptyState
              title="No categories yet"
              description="Add a category first, then add dishes to it."
              action={
                <AdminButton variant="primary" icon={Plus} onClick={() => setDialog({ type: 'category' })}>
                  Add category
                </AdminButton>
              }
            />
          )}

          <div className="space-y-5">
            {groups.map(({ category, items, total }) => (
              <section key={category.id} className="overflow-hidden rounded-xl border border-line/80 bg-surface/50">
                <header className="flex flex-col gap-3 border-b border-line/70 bg-canvas-deep/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-sans text-base font-semibold tracking-normal text-ink">{category.name}</h2>
                      <span className="text-xs text-muted">#{category.display_order}</span>
                      {!category.is_active && <Badge tone="danger">Hidden</Badge>}
                    </div>
                    <p className="text-xs text-muted">
                      {pluralize(total, 'item')}
                      {category.description && ` · ${category.description}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <AdminButton
                      size="sm"
                      variant="ghost"
                      icon={Plus}
                      onClick={() => setDialog({ type: 'item', categoryId: category.id })}
                    >
                      Item
                    </AdminButton>
                    <AdminButton
                      size="sm"
                      variant="ghost"
                      icon={Pencil}
                      onClick={() => setDialog({ type: 'category', category })}
                    >
                      Edit
                    </AdminButton>
                    <AdminButton
                      size="sm"
                      variant="danger-ghost"
                      icon={Trash2}
                      onClick={() => setDialog({ type: 'delete-category', category })}
                    >
                      Delete
                    </AdminButton>
                  </div>
                </header>

                {items.length === 0 ? (
                  <p className="px-4 py-5 text-sm text-muted">
                    {search ? 'No dishes match your search.' : 'No dishes in this category yet.'}
                  </p>
                ) : (
                  <ul className="divide-y divide-line/50">
                    {items.map((item) => (
                      <MenuItemRow
                        key={item.id}
                        item={item}
                        isToggling={togglingId === item.id}
                        onToggle={toggleAvailability}
                        onEdit={(selected) => setDialog({ type: 'item', item: selected })}
                        onDelete={(selected) => setDialog({ type: 'delete-item', item: selected })}
                      />
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </>
      )}

      {/* ---------- Dialogs ---------- */}
      {dialog?.type === 'category' && (
        <CategoryForm
          category={dialog.category}
          nextOrder={nextOrderAfter(data.categories)}
          onSave={(payload) => saveCategory(dialog.category, payload)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'item' && (
        <MenuItemForm
          item={dialog.item}
          categories={data.categories}
          defaultCategoryId={dialog.categoryId}
          nextOrder={nextOrderAfter(data.items.filter((item) => item.category_id === (dialog.categoryId ?? data.categories[0]?.id)))}
          onSave={(payload) => saveItem(dialog.item, payload)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete-category' && (
        <ConfirmDialog
          title="Delete category?"
          message={`Are you sure you want to delete "${dialog.category.name}"? A category can only be deleted when it has no dishes.`}
          confirmLabel="Delete category"
          onConfirm={() => removeCategory(dialog.category)}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete-item' && (
        <ConfirmDialog
          title="Delete menu item?"
          message={`Are you sure you want to delete "${dialog.item.name}"? To hide it for a while, switch it to unavailable instead.`}
          confirmLabel="Delete item"
          onConfirm={() => removeItem(dialog.item)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}
