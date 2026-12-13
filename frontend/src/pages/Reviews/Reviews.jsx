import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Reviews() {
  useDocumentTitle('Reviews')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="Reviews" title="What Our Guests Say" subtitle="Kind words from the people who dine with us" />
    </div>
  )
}