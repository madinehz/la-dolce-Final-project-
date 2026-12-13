import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Gallery() {
  useDocumentTitle('Gallery')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="Gallery" title="Moments at La Dolce" subtitle="This page is built on day 4." />
    </div>
  )
}