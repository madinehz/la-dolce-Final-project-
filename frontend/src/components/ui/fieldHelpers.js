// ========== Shared helpers for form controls ==========

export function getDescribedBy(id, error, hint) {
  if (error) return `${id}-error`
  if (hint) return `${id}-hint`
  return undefined
}

export const controlStyles =
  'w-full min-w-0 bg-transparent py-1 text-[0.95rem] text-ink outline-none placeholder:text-muted/60 disabled:cursor-not-allowed disabled:text-muted'