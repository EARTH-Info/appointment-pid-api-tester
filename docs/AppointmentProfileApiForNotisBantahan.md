# Appointment Profile API for Notis Bantahan

Last updated: July 17, 2026

This guide is for external and internal developers integrating the DBKK ReVal Pre-Check Appointment Portal with the Notis Bantahan module.

## Purpose

Use the secured client API to retrieve the full appointment profile by booking reference before opening the Notis Bantahan workflow.

## Authentication

All requests must include configured client credentials. Keep the values in server-side environment variables or a managed secret store; never commit them or expose them to browser code.

```http
x-client-id: <DBKK_APPOINTMENT_PID_CLIENT_ID>
Authorization: Bearer <DBKK_APPOINTMENT_PID_CLIENT_TOKEN>
```

The alternative token header is also supported:

```http
x-client-token: <DBKK_APPOINTMENT_PID_CLIENT_TOKEN>
```

## Primary Endpoint

The canonical endpoint for complete profile retrieval is:

```http
GET https://valuation-app.dbkk.my/api/client/appointments/{appointmentId}/profile
```

`{appointmentId}` may be a public appointment reference such as `VL-134` or an internal booking reference such as `RV-2026-000123`. The response includes full booking and profile data, together with all linked property records.

## Backward-Compatible PID Endpoint

The existing endpoint used by this tester remains available:

```http
GET https://valuation-app.dbkk.my/api/client/appointments/{appointmentId}/pids
```

It returns a `pids` list and a `booking` object with the same full profile payload used by the `/profile` endpoint.

## Sample Request

```bash
curl -X GET \
  "https://valuation-app.dbkk.my/api/client/appointments/VL-134/profile" \
  -H "x-client-id: <DBKK_APPOINTMENT_PID_CLIENT_ID>" \
  -H "Authorization: Bearer <DBKK_APPOINTMENT_PID_CLIENT_TOKEN>" \
  -H "Accept: application/json"
```

## Sample Success Response

> **Privacy-safe example:** All names, identifiers, booking references, access tokens, property identifiers, and property details below are illustrative placeholders. Do not commit or publish responses captured from live appointments.

```json
{
  "success": true,
  "appointment_id": "VL-EXAMPLE-001",
  "booking": {
    "id": 128,
    "internal_booking_id": "RV-EXAMPLE-000128",
    "appointment_id": "VL-EXAMPLE-001",
    "lane_type": "VL",
    "applicant_type": "INDIVIDUAL_REPRESENTATIVE",
    "applicant_name": "EXAMPLE APPLICANT",
    "applicant_identifier_masked": "90****-**-1234",
    "applicant_identifier": "<REDACTED-APPLICANT-ID>",
    "applicant_identifier_hash": "sha256:<redacted>",
    "verified_identifier": "",
    "verified_identifier_hash": "",
    "mydigital_id_session_id": "",
    "identity_verification_status": "IDV-MAN",
    "ownership_match_status": "OWN-DECL",
    "appointment_slot_id": 42,
    "appointment_date": "2026-01-01",
    "appointment_time": "08:00 AM - 08:15 AM",
    "status": "MANUAL_VERIFICATION_REQUIRED",
    "qr_token_id": "<REDACTED-QR-TOKEN>",
    "public_access_code_hash": "sha256:<redacted>",
    "created_at": "2026-01-01 08:00:00",
    "updated_at": "",
    "cancelled_at": "",
    "checked_in_at": "",
    "completed_at": "",
    "owner_name": "EXAMPLE OWNER",
    "owner_identifier": "<REDACTED-OWNER-ID>",
    "company_name": "",
    "company_reg_no": "",
    "firm_name": "",
    "remarks_public": "Self-declared property details pending verification.",
    "remarks_internal": "Verification lane case. Physical doc checklist required on arrival.",
    "pids": ["PID-EXAMPLE-001"],
    "properties": [
      {
        "id": 211,
        "property_token": "",
        "pid": "PID-EXAMPLE-001",
        "account_number": "ACCT-EXAMPLE-001",
        "account": "ACCT-EXAMPLE-001",
        "title_number": "TITLE-EXAMPLE-001",
        "location_code": "LOC-EXAMPLE",
        "property_type": "Residential / Terrace",
        "property_details": {
          "buildingName": "Example Housing Area",
          "unitNo": "",
          "blockNo": "EXAMPLE-BLOCK",
          "lotNo": "EXAMPLE-LOT",
          "district": "Example District",
          "mukim": "Example Mukim",
          "premiseName": ""
        },
        "pid_masked": "PID-EXAMPLE-001",
        "account_number_masked": "ACCT-EXAMPLE-001",
        "property_area_hint": "Example location code",
        "property_address_summary": "Example lot and block, Example Housing Area",
        "ownership_relation_type": "Self-Declared INDIVIDUAL_REPRESENTATIVE",
        "source_type": "",
        "is_self_declared": true,
        "is_verified_match": false,
        "created_at": "2026-01-01 08:00:00"
      }
    ]
  }
}
```

## Response Notes

| Field | Meaning |
| --- | --- |
| `appointment_id` | Public booking reference shown on the appointment slip. |
| `internal_booking_id` | Internal DBKK booking reference. |
| `applicant_identifier` | Full applicant NRIC or passport value stored by the portal. |
| `owner_identifier` | Full owner identifier when captured for representative workflows. |
| `pids` | De-duplicated PID list extracted from `properties`. |
| `properties[].property_details` | Decoded JSON object from the self-declared wizard data. |

## Data-Handling Requirement

The API can return personal identifiers, internal booking references, property details, and access-token metadata. Handle this response only in approved server-side systems, apply least-privilege access controls, and avoid logging full identifiers or saving raw API payloads in source control.

## Error Responses

Missing booking reference:

```json
{ "error": "appointment_id is required", "booking": null }
```

Unauthorized:

```json
{ "error": "Unauthorized", "booking": null }
```

Booking not found:

```json
{ "error": "Booking not found", "booking": null }
```

Credentials not configured:

```json
{ "error": "Appointment PID client credentials are not configured", "booking": null }
```

## Notis Bantahan Integration Flow

1. The user enters or scans an appointment reference.
2. The backend calls `GET /api/client/appointments/{appointmentId}/profile`.
3. The integration maps `booking.applicant_*`, `booking.owner_*`, and `booking.properties[]` into the objection case form.
4. Store `appointment_id` and `internal_booking_id` in the objection case for traceability.

## Minimal TypeScript Example

```ts
type AppointmentProfileResponse = {
  success: boolean;
  appointment_id: string;
  booking: {
    appointment_id: string;
    internal_booking_id: string;
    applicant_name: string;
    applicant_identifier: string;
    owner_name: string;
    owner_identifier: string;
    properties: Array<{
      pid: string;
      account_number: string;
      title_number: string;
      property_address_summary: string;
      property_details: unknown;
    }>;
  } | null;
  error?: string;
};

async function fetchAppointmentProfile(
  appointmentId: string,
): Promise<AppointmentProfileResponse> {
  const res = await fetch(
    `https://valuation-app.dbkk.my/api/client/appointments/${encodeURIComponent(appointmentId)}/profile`,
    {
      headers: {
        "x-client-id": process.env.DBKK_APPOINTMENT_PID_CLIENT_ID!,
        Authorization: `Bearer ${process.env.DBKK_APPOINTMENT_PID_CLIENT_TOKEN!}`,
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  const data = (await res.json()) as AppointmentProfileResponse;

  if (!res.ok) {
    throw new Error(data.error || "Failed to fetch appointment profile");
  }

  return data;
}
```
