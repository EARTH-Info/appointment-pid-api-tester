# Appointment PID API Tester

A small full-stack web application for testing the DBKK Appointment PID endpoint. It sends requests through a server-side tRPC proxy, so API credentials remain outside the browser bundle.

## Purpose

The application provides a simple interface for entering an appointment ID, running a live PID lookup, and inspecting both a formatted result and the raw upstream JSON. The included quick-test buttons use the appointment references `VL-144` and `FL-9`.

> **Security model:** The browser never receives the DBKK API client ID or bearer token. The server reads them from its runtime secret store and makes the upstream request on behalf of the UI.

## Required Developer Reference

Before changing the appointment integration, developers **must read** [`docs/AppointmentProfileApiForNotisBantahan.md`](docs/AppointmentProfileApiForNotisBantahan.md). It is the integration guide for the canonical `/profile` API, the backward-compatible `/pids` API, authentication headers, response fields, error payloads, and the Notis Bantahan mapping flow.

The current tester calls `/pids`; the supplied guide confirms that this endpoint returns `pids` and a `booking` object carrying the same complete profile payload as `/profile`. Any change to the endpoint, response mapping, or Notis Bantahan integration must be checked against that guide first.

The guide's response example has been **sanitized for public release**. Developers must use it for the API contract only and must not add live appointment payloads, personal identifiers, or credentials to the repository.

## API Endpoint

The app calls the following upstream endpoint through its backend proxy:

```text
GET https://valuation-app.dbkk.my/api/client/appointments/{appointmentId}/pids
```

Replace `{appointmentId}` with a valid appointment reference, for example `VL-144` or `FL-9`.

| Request element | Value |
| --- | --- |
| Method | `GET` |
| Endpoint | `https://valuation-app.dbkk.my/api/client/appointments/{appointmentId}/pids` |
| Required server-side headers | `x-client-id` and `Authorization: Bearer <token>` |
| Browser exposure | **None** — credentials are used only by the server-side proxy |

## Features

The current implementation offers a responsive API-testing interface, one-click test controls for the two supplied appointment IDs, normalized appointment-ID validation, request duration and HTTP status display, PID and property summaries, a raw JSON viewer, and copy-to-clipboard support.

The backend preserves the upstream response status and payload, including errors, so API failures can be investigated without browser CORS restrictions. The visible summary uses the API's masked identifier field where available.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express, tRPC 11 |
| Validation | Zod |
| Testing | Vitest |
| Package manager | pnpm |

## Local Setup

### Prerequisites

Install Node.js 22 or later and pnpm. You must also have valid DBKK API credentials configured in your local secret manager or deployment environment.

### Install dependencies

```bash
pnpm install
```

### Configure server-side credentials

Set the following environment-variable names in your deployment platform's secret manager or local environment. **Do not commit their values to Git, share them in issues, or place them in client-side variables.**

| Variable name | Purpose |
| --- | --- |
| `DBKK_APPOINTMENT_PID_CLIENT_ID` | Authenticates the server to the DBKK Appointment PID API |
| `DBKK_APPOINTMENT_PID_CLIENT_TOKEN` | Bearer token used by the server to call the DBKK Appointment PID API |

The `.gitignore` file excludes `.env*` files and local project configuration. Keep real values only in a managed secret store or an ignored local environment file.

### Start the development server

```bash
pnpm dev
```

Open the local URL reported by the development server, enter an appointment ID, and select **Test API**. The browser invokes `appointment.fetchPids`; the server then calls the upstream endpoint.

## Quality Checks

Run the following commands before opening a pull request or deploying a change:

```bash
pnpm check
pnpm test
pnpm build
```

The test suite covers appointment ID validation, successful proxy behavior, upstream error forwarding, authentication logout behavior, and a live credential check when the two server-side variables are configured.

## Project Structure

```text
client/src/pages/Home.tsx       # API tester interface
server/appointmentApi.ts        # Secure upstream API adapter
server/routers.ts               # tRPC procedure exposed to the frontend
server/appointmentApi.test.ts   # Unit tests for validation and proxy behavior
server/appointmentApi.credentials.test.ts # Live upstream credential test
docs/AppointmentProfileApiForNotisBantahan.md # Required API-contract guide for developers
```

## Security Notes

The source code intentionally does not contain the real DBKK client ID or token. The server uses `process.env` at runtime and does not return either secret in its tRPC response. Do not move the upstream API request into frontend code, because doing so would expose credentials and may reintroduce browser CORS failures.

Be mindful that an upstream response can contain personal or operational data. Restrict access to the deployed tester as appropriate for your organization, and avoid storing raw live responses in the repository.

## Support and Maintenance

When the upstream API contract changes, update `server/appointmentApi.ts`, extend the matching Vitest coverage, and document the change in this README. Keep all credentials in the deployment secret manager and rotate them immediately if they are ever exposed.
