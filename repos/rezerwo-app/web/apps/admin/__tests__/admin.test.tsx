import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sampleRooms, type Booking } from "@rezerwo/api-client";
import AdminPage from "../components/AdminPage";

const booking = (id: string, roomId: string, startsAt: string, endsAt: string, status: Booking["status"] = "confirmed"): Booking =>
  ({ id, roomId, roomName: roomId, office: "", startsAt, endsAt, title: id, attendees: 2, status });

const bookings: Booking[] = [
  booking("wisla-later", "wisla", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z"),
  booking("wisla-cancelled", "wisla", "2026-12-18T08:00:00Z", "2026-12-18T09:00:00Z", "cancelled"),
  booking("wisla-next", "wisla", "2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z"),
  booking("odra-ended", "odra", "2026-12-17T07:00:00Z", "2026-12-17T08:00:00Z"),
  booking("warta-ongoing", "warta", "2026-12-17T07:30:00Z", "2026-12-17T08:30:00Z"),
  booking("tejo-next", "tejo", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
];

vi.mock("@rezerwo/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@rezerwo/api-client")>()),
  getRooms: async () => sampleRooms,
  getBookings: async () => bookings,
}));

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-17T08:00:00Z")); });
afterEach(() => { vi.useRealTimers(); });

const roomsTable = () => within(screen.getByRole("heading", { name: "Sale biura" }).closest("section")!).getByRole("table");
async function nextBookingOf(room: string) {
  const row = await within(roomsTable()).findByRole("row", { name: new RegExp(room) });
  return within(row).getAllByRole("cell").at(-1)!;
}

describe("admin page", () => {
  it("shows the two manager screens", () => { render(<AdminPage />); expect(screen.getByRole("heading", { name: "Sale biura" })).toBeInTheDocument(); expect(screen.getByRole("heading", { name: "Rezerwacje biura" })).toBeInTheDocument(); });

  it("adds the next booking as the last rooms column", () => {
    render(<AdminPage />);
    expect(within(roomsTable()).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
  });

  it("shows the earliest confirmed, unfinished booking in the office time", async () => {
    render(<AdminPage />);
    expect(await nextBookingOf("Wisła")).toHaveTextContent("18 gru, 12:00–13:00");
    expect(await nextBookingOf("Warta")).toHaveTextContent("17 gru, 08:30–09:30");
    expect(await nextBookingOf("Odra")).toHaveTextContent("brak");
    expect(await nextBookingOf("Pilica")).toHaveTextContent("brak");

    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(await nextBookingOf("Tejo")).toHaveTextContent("18 gru, 09:00–10:00");
    expect(await nextBookingOf("Douro")).toHaveTextContent("brak");
    expect(within(roomsTable()).queryByRole("row", { name: /Wisła/ })).not.toBeInTheDocument();
  });
});
