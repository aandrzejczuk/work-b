import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { nextBookingFor } from "../components/next-booking";

const now = new Date("2026-12-17T10:00:00Z");
const booking = (id: string, startsAt: string, endsAt: string, status: Booking["status"] = "confirmed", roomId = "wisla"): Booking =>
  ({ id, roomId, roomName: roomId, office: "Warszawa", startsAt, endsAt, title: id, attendees: 2, status });

describe("nextBookingFor", () => {
  it("picks the earliest upcoming booking from unsorted data", () => {
    const bookings = [booking("later", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z"), booking("first", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z")];
    expect(nextBookingFor("wisla", bookings, now)?.id).toBe("first");
  });

  it("counts a meeting in progress and skips one that has ended", () => {
    const bookings = [booking("ended", "2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z"), booking("ongoing", "2026-12-17T09:30:00Z", "2026-12-17T10:30:00Z"), booking("later", "2026-12-17T11:00:00Z", "2026-12-17T12:00:00Z")];
    expect(nextBookingFor("wisla", bookings, now)?.id).toBe("ongoing");
  });

  it("ignores cancelled bookings and other rooms", () => {
    const bookings = [booking("cancelled", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", "cancelled"), booking("other", "2026-12-18T08:30:00Z", "2026-12-18T09:30:00Z", "confirmed", "odra"), booking("next", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z")];
    expect(nextBookingFor("wisla", bookings, now)?.id).toBe("next");
  });

  it("returns nothing when the room has no upcoming confirmed booking", () => {
    expect(nextBookingFor("wisla", [booking("cancelled", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", "cancelled")], now)).toBeUndefined();
    expect(nextBookingFor("wisla", [], now)).toBeUndefined();
  });
});
