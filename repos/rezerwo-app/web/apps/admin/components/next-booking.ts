import type { Booking } from "@rezerwo/api-client";

/** The earliest confirmed booking of the room that has not ended yet; a meeting in progress counts. */
export function nextBookingFor(roomId: string, bookings: Booking[], now: Date): Booking | undefined {
  return bookings
    .filter((booking) => booking.roomId === roomId && booking.status === "confirmed" && new Date(booking.endsAt) > now)
    .reduce<Booking | undefined>((next, booking) => (!next || new Date(booking.startsAt) < new Date(next.startsAt) ? booking : next), undefined);
}
