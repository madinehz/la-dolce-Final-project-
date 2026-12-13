import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Home() {
  useDocumentTitle()

  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="Modern Italian Kitchen · Istanbul"
        title="Good Food. Good Mood."
        subtitle="Exceptional food, warm hospitality and an unforgettable atmosphere."
      />
    </div>
  )
}