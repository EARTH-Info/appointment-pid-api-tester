export const DBKK_APPOINTMENT_API_BASE_URL =
  "https://valuation-app.dbkk.my/api/client/appointments";

export type AppointmentProperty = {
  pid?: string;
  account_number?: string;
  title_number?: string;
  property_address_summary?: string;
  [key: string]: unknown;
};

export type AppointmentBooking = {
  appointment_id?: string;
  internal_booking_id?: string;
  applicant_name?: string;
  applicant_identifier_masked?: string;
  owner_name?: string;
  properties?: AppointmentProperty[];
  [key: string]: unknown;
};

export type AppointmentPidPayload = {
  success?: boolean;
  appointment_id?: string;
  pids?: string[];
  booking?: AppointmentBooking | null;
  error?: string;
  [key: string]: unknown;
};

export type AppointmentPidResult = {
  ok: boolean;
  status: number;
  durationMs: number;
  endpoint: string;
  data: AppointmentPidPayload;
};

type FetchLike = typeof fetch;

export function normalizeAppointmentId(value: string) {
  const appointmentId = value.trim().toUpperCase();

  if (!/^[A-Z]{2}-[A-Z0-9-]+$/.test(appointmentId)) {
    throw new Error("Use an appointment ID such as VL-144 or FL-9.");
  }

  return appointmentId;
}

function parsePayload(text: string): AppointmentPidPayload {
  if (!text) return {};

  try {
    return JSON.parse(text) as AppointmentPidPayload;
  } catch {
    return { error: text };
  }
}

export async function fetchAppointmentPids(
  rawAppointmentId: string,
  fetchImpl: FetchLike = fetch,
): Promise<AppointmentPidResult> {
  const appointmentId = normalizeAppointmentId(rawAppointmentId);
  const clientId = process.env.DBKK_APPOINTMENT_PID_CLIENT_ID;
  const token = process.env.DBKK_APPOINTMENT_PID_CLIENT_TOKEN;

  if (!clientId || !token) {
    throw new Error("DBKK appointment API credentials are not configured.");
  }

  const endpoint = `${DBKK_APPOINTMENT_API_BASE_URL}/${encodeURIComponent(appointmentId)}/pids`;
  const startedAt = Date.now();

  const response = await fetchImpl(endpoint, {
    method: "GET",
    headers: {
      "x-client-id": clientId,
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(20_000),
  });

  return {
    ok: response.ok,
    status: response.status,
    durationMs: Date.now() - startedAt,
    endpoint,
    data: parsePayload(await response.text()),
  };
}
