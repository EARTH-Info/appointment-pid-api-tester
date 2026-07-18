import { describe, expect, it } from "vitest";

const API_BASE_URL = "https://valuation-app.dbkk.my/api/client/appointments";

describe("DBKK appointment API credentials", () => {
  it(
    "authenticates and reaches the PID endpoint for VL-144",
    async () => {
      const clientId = process.env.DBKK_APPOINTMENT_PID_CLIENT_ID;
      const token = process.env.DBKK_APPOINTMENT_PID_CLIENT_TOKEN;

      expect(clientId).toBeTruthy();
      expect(token).toBeTruthy();

      const response = await fetch(`${API_BASE_URL}/VL-144/pids`, {
        headers: {
          "x-client-id": clientId!,
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const body = (await response.json()) as { error?: string };

      expect(response.status, body.error ?? "Unexpected upstream response").toBe(200);
      expect(body.error).toBeUndefined();
    },
    20_000,
  );
});
