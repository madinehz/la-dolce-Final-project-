import { useState } from 'react'
import Container from '../../components/ui/Container'
import ImageCard from '../../components/ui/ImageCard'
import StatusMessage from '../../components/ui/StatusMessage'
import PageHeader from '../../components/shared/PageHeader'
import { images } from '../../data/images'
import { useAsyncData } from '../../hooks/useAsyncData'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getReservationRules } from '../../services/reservationService'
import ReservationForm from './components/ReservationForm'
import ReservationConfirmation from './components/ReservationConfirmation'
import ReservationPolicies from './components/ReservationPolicies'

export default function Reservation() {
  useDocumentTitle('Reserve a Table')

  const { data: rules, isLoading, error } = useAsyncData(getReservationRules)
  const [reservation, setReservation] = useState(null)

  function handleReserved(newReservation) {
    setReservation(newReservation)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <PageHeader title="Reserve a Table" subtitle="Your table is waiting for you" />

      <Container size="wide" className="pb-20 md:pb-28">
        <StatusMessage isLoading={isLoading} error={error} />

        {rules && (
          <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
            {/* ========== Form or confirmation ========== */}
            <div>
              {reservation ? (
                <ReservationConfirmation reservation={reservation} rules={rules} onReset={() => setReservation(null)} />
              ) : (
                <ReservationForm rules={rules} onReserved={handleReserved} />
              )}
            </div>

            {/* ========== Side image + booking info ========== */}
            <aside className="space-y-6">
              <ImageCard
                src={images.tableSetting}
                alt="A table set with wine glasses and linen napkins"
                zoom={false}
                className="photo-shadow aspect-[4/5] max-lg:hidden"
              />
              <ReservationPolicies rules={rules} />
            </aside>
          </div>
        )}
      </Container>
    </>
  )
}
