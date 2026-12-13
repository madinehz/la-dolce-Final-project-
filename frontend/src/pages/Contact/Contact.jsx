import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Contact() {
  useDocumentTitle('Contact')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="Contact" title="Get in Touch" subtitle="The contact form is built on day 5." />
    </div>
  )
}