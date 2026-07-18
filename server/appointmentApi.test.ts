import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchAppointmentPids, normalizeAppointmentId } from "./appointmentApi";

describe("appointment API proxy", () => {
  beforeEach(() => {
    process.env.DBKK_APPOINTMENT_PID_CLIENT_ID = "test-client";
    process.env.DBKK_APPOINTMENT_PID_CLIENT_TOKEN = "test-token";
  });

  it("normalizes and validates appointment IDs", () => {
    expect(normalizeAppointmentId(" vl-144 ")).toBe("VL-144");
    expect(() => normalizeAppointmentId("../../secret")).toThrow(
      "Use an appointment ID",
    );
  });

  it("returns a successful upstream response", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          success: true,
          appointment_id: "VL-144",
          pids: ["PID-001"],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const result = await fetchAppointmentPids("VL-144", fetchMock as typeof fetch);

    expect(result.ok).toBe(true);
    expect(result.status).toBe(200);
    expect(result.data.pids).toEqual(["PID-001"]);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/VL-144/pids"),
      expect.objectContaining({
        headers: expect.objectContaining({
          "x-client-id": "test-client",
          Authorization: "Bearer test-token",
        }),
      }),
    );
  });

  it("preserves an upstream error for display", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ error: "Booking not found", booking: null }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const result = await fetchAppointmentPids("FL-999", fetchMock as typeof fetch);

    expect(result.ok).toBe(false);
    expect(result.status).toBe(404);
    expect(result.data.error).toBe("Booking not found");
  });
});
