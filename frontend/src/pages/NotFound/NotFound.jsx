import Button from '../../components/ui/Button'
import PageHeader from '../../components/shared/PageHeader'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')

  return (
    <div className="pb-24">
      <PageHeader eyebrow="404" title="Page not found" subtitle="The page you are looking for has moved or no longer exists.">
        <div className="flex justify-center">
          <Button to="/" withArrow>
            Back to Home
          </Button>
        </div>
      </PageHeader>
    </div>
  )
}
