import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function About() {
  useDocumentTitle('About')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="Our Story" title="About La Dolce" subtitle="A family kitchen in Istanbul since 2014" />
    </div>
  )
}