import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Gallery() {
  useDocumentTitle('Gallery')

  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="Gallery"
        title="Moments at La Dolce"
        subtitle="Moments from our kitchen, our dining room and the evenings in between"
      />
    </div>
  )
}