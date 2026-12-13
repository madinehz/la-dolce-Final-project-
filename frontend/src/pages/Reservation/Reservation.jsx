import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Reservation() {
  useDocumentTitle('Reservation')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="Reservation" title="Reserve a Table" subtitle="The booking form is built on day 5." />
    </div>
  )
}