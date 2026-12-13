import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Contact() {
  useDocumentTitle('Contact')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="Contact" title="Get in Touch" subtitle="We'd love to hear from you" />
    </div>
  )
}