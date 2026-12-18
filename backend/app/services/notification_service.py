"""Notifications placeholder.

Today these only write to the log. Email / SMS / WhatsApp senders can be added
here later without touching the reservation or contact logic.
"""

from app.core.logging import get_logger
from app.models import ContactMessage, Reservation

logger = get_logger("notifications")


def reservation_received(reservation: Reservation) -> None:
    logger.info(
        "Reservation %s received (%s, %s guests, %s %s)",
        reservation.reference,
        reservation.status.value,
        reservation.guests,
        reservation.reservation_date,
        reservation.reservation_time.strftime("%H:%M"),
    )


def reservation_status_changed(reservation: Reservation, previous_status: str) -> None:
    logger.info("Reservation %s: %s -> %s", reservation.reference, previous_status, reservation.status.value)


def contact_message_received(message: ContactMessage) -> None:
    logger.info("New contact message #%s", message.id)
