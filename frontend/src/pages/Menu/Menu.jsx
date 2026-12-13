import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Menu() {
  useDocumentTitle('Menu')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="Our Menu" title="Menu" subtitle="A selection of dishes crafted with passion" />
    </div>
  )
}