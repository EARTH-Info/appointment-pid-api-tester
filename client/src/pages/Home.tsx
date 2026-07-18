import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import {
  Activity,
  Check,
  Clock3,
  Copy,
  Database,
  Loader2,
  Search,
  Server,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const samples = ["VL-144", "FL-9"] as const;

export default function Home() {
  const [appointmentId, setAppointmentId] = useState("VL-144");
  const [copied, setCopied] = useState(false);

  const lookup = trpc.appointment.fetchPids.useMutation({
    onSuccess: result => {
      if (result.ok) {
        toast.success(`${result.data.appointment_id ?? appointmentId} returned successfully`);
      } else {
        toast.error(result.data.error ?? `The API returned HTTP ${result.status}`);
      }
    },
    onError: error => toast.error(error.message),
  });

  const runTest = (id: string) => {
    const normalized = id.trim().toUpperCase();
    if (!normalized) {
      toast.error("Enter an appointment ID first");
      return;
    }

    setAppointmentId(normalized);
    lookup.mutate({ appointmentId: normalized });
  };

  const result = lookup.data;
  const booking = result?.data.booking;
  const properties = booking?.properties ?? [];
  const pids = result?.data.pids ?? properties.flatMap(property =>
    property.pid ? [property.pid] : [],
  );

  const copyResponse = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(JSON.stringify(result.data, null, 2));
    setCopied(true);
    toast.success("Response JSON copied");
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#f4f7f6] text-slate-950">
      <header className="border-b border-emerald-950/10 bg-[#0f2f27] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-emerald-300 text-emerald-950 shadow-lg shadow-black/10">
              <Activity className="size-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200">
                DBKK Integration Utility
              </p>
              <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
                Appointment PID API Tester
              </h1>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-emerald-100 sm:flex">
            <ShieldCheck className="size-4 text-emerald-300" />
            Credentials secured server-side
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.45fr]">
          <div className="space-y-5">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <Server className="size-3.5" />
                Live endpoint test
              </p>
              <h2 className="max-w-xl text-3xl font-bold tracking-[-0.035em] text-slate-950 sm:text-4xl">
                Check appointment data without exposing the API token.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
                Requests are sent through this app&apos;s backend to the canonical
                appointment PID endpoint. Choose a sample or enter another reference.
              </p>
            </div>

            <Card className="border-0 bg-white p-5 shadow-[0_18px_50px_-28px_rgba(15,47,39,0.45)]">
              <form
                className="space-y-4"
                onSubmit={event => {
                  event.preventDefault();
                  runTest(appointmentId);
                }}
              >
                <label htmlFor="appointment-id" className="block text-sm font-semibold text-slate-800">
                  Appointment ID
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input
                    id="appointment-id"
                    value={appointmentId}
                    onChange={event => setAppointmentId(event.target.value)}
                    placeholder="VL-144"
                    autoComplete="off"
                    className="h-11 border-slate-200 bg-slate-50 font-mono uppercase shadow-none focus-visible:ring-emerald-700"
                    disabled={lookup.isPending}
                  />
                  <Button
                    type="submit"
                    className="h-11 bg-emerald-700 px-5 text-white hover:bg-emerald-800 active:scale-[0.97]"
                    disabled={lookup.isPending}
                  >
                    {lookup.isPending ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Search className="size-4" />
                    )}
                    {lookup.isPending ? "Testing" : "Test API"}
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {samples.map(sample => (
                    <Button
                      key={sample}
                      type="button"
                      size="sm"
                      variant="outline"
                      className="bg-white font-mono text-xs hover:border-emerald-300 hover:bg-emerald-50"
                      onClick={() => runTest(sample)}
                      disabled={lookup.isPending}
                    >
                      Test {sample}
                    </Button>
                  ))}
                </div>
              </form>
            </Card>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#e1eee9] p-4">
                <ShieldCheck className="mb-3 size-5 text-emerald-800" />
                <p className="text-xs font-semibold text-emerald-950">Server-side authentication</p>
                <p className="mt-1 text-xs leading-5 text-emerald-900/70">No client token is sent to the browser.</p>
              </div>
              <div className="rounded-2xl bg-[#ece9dc] p-4">
                <Database className="mb-3 size-5 text-amber-800" />
                <p className="text-xs font-semibold text-amber-950">PID endpoint</p>
                <p className="mt-1 text-xs leading-5 text-amber-900/70">Tests the requested /pids response.</p>
              </div>
            </div>
          </div>

          <Card className="min-h-[480px] overflow-hidden border-0 bg-white shadow-[0_24px_70px_-36px_rgba(15,23,42,0.45)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">API response</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-900">
                  {result ? `Appointment ${result.data.appointment_id ?? appointmentId}` : "Ready to test"}
                </h3>
              </div>
              {result && (
                <Button type="button" variant="ghost" size="sm" onClick={copyResponse}>
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copied ? "Copied" : "Copy JSON"}
                </Button>
              )}
            </div>

            {!result && !lookup.isPending && !lookup.error && (
              <div className="grid min-h-[400px] place-items-center px-6 text-center">
                <div className="max-w-xs">
                  <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                    <Search className="size-6" />
                  </div>
                  <p className="font-semibold text-slate-800">No request sent yet</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Select VL-144 or FL-9 to run the first live API test.</p>
                </div>
              </div>
            )}

            {lookup.isPending && (
              <div className="grid min-h-[400px] place-items-center text-center">
                <div>
                  <Loader2 className="mx-auto mb-4 size-7 animate-spin text-emerald-700" />
                  <p className="font-semibold text-slate-800">Contacting DBKK API</p>
                  <p className="mt-1 text-sm text-slate-500">Sending a secure server-side request...</p>
                </div>
              </div>
            )}

            {lookup.error && (
              <div className="m-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
                <p className="font-semibold">Request could not be completed</p>
                <p className="mt-2 text-sm">{lookup.error.message}</p>
              </div>
            )}

            {result && !lookup.isPending && (
              <div className="space-y-5 p-5 sm:p-6">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Status</p>
                    <p className={`mt-1 text-sm font-bold ${result.ok ? "text-emerald-700" : "text-red-700"}`}>
                      HTTP {result.status}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Duration</p>
                    <p className="mt-1 flex items-center gap-1 text-sm font-bold text-slate-800">
                      <Clock3 className="size-3.5" /> {result.durationMs} ms
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">PIDs</p>
                    <p className="mt-1 text-sm font-bold text-slate-800">{pids.length}</p>
                  </div>
                </div>

                {!result.ok && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                    <p className="font-semibold">{result.data.error ?? "Upstream API error"}</p>
                  </div>
                )}

                {result.ok && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <DataField label="Internal booking" value={booking?.internal_booking_id} />
                    <DataField label="Applicant" value={booking?.applicant_name} />
                    <DataField label="Applicant ID" value={booking?.applicant_identifier_masked} />
                    <DataField label="Owner" value={booking?.owner_name} />
                  </div>
                )}

                {pids.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Property IDs</p>
                    <div className="flex flex-wrap gap-2">
                      {pids.map(pid => (
                        <span key={pid} className="rounded-lg bg-emerald-50 px-3 py-2 font-mono text-xs font-semibold text-emerald-900">
                          {pid}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {properties.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Properties</p>
                    {properties.map((property, index) => (
                      <div key={`${property.pid ?? "property"}-${index}`} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="font-mono text-xs font-bold text-slate-900">{property.pid ?? `Property ${index + 1}`}</p>
                        <p className="mt-2 text-sm text-slate-600">{property.property_address_summary ?? "No address supplied"}</p>
                      </div>
                    ))}
                  </div>
                )}

                <details className="group rounded-xl border border-slate-200 bg-slate-950 text-slate-100">
                  <summary className="cursor-pointer list-none px-4 py-3 text-xs font-semibold text-slate-300">Raw JSON response</summary>
                  <pre className="max-h-80 overflow-auto border-t border-white/10 p-4 text-xs leading-5">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </details>
              </div>
            )}
          </Card>
        </section>
      </main>
    </div>
  );
}

function DataField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-xl border border-slate-100 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-slate-800" title={value ?? "Not supplied"}>
        {value || "Not supplied"}
      </p>
    </div>
  );
}
