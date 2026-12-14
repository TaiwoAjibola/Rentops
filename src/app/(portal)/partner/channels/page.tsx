import { requirePartnerPermission, requirePartnerContext } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { saveChannelConnectionAction } from "@/server/actions/partner-distribution";

export const metadata = { title: "Channels & OTA sync · RentOps" };

const PROVIDERS = [
  { id: "AIRBNB", name: "Airbnb", note: "Sync calendar and rates (demo connector)." },
  { id: "BOOKING_COM", name: "Booking.com", note: "Sync availability and reservations (demo connector)." },
  { id: "CHANNEX", name: "Channex", note: "Channel manager hub for 100+ OTAs (demo connector)." },
];

export default async function PartnerChannelsPage() {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const [properties, connections] = await Promise.all([
    prisma.property.findMany({ where: { partnerId: ctx.partner.id } as any, select: { id: true, name: true } as any, orderBy: { name: "asc" } as any }),
    (prisma as any).channelConnection.findMany({ where: { partnerId: ctx.partner.id } as any, orderBy: { updatedAt: "desc" } as any }),
  ]);

  const byKey = new Map((connections as any[]).map((c) => [`${c.propertyId}:${c.provider}`, c]));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">Distribution</p>
        <h1 className="mt-2 font-display text-3xl text-ink-900">Channels & OTA sync</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-600">
          Connect properties to OTAs/channel managers. This is a <strong>demo-safe workflow</strong>: connection status, mapping IDs, and sync toggles are stored in demo data (no real Airbnb/Booking/Channex API calls).
        </p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
        <strong>Demo mode:</strong> “Connected” means mapped in RentOps demo data. Real sync would use provider APIs/webhooks (e.g. Channex) and conflict-safe reservation ingestion.
      </div>

      <div className="space-y-4">
        {properties.map((property: any) => (
          <div key={property.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h2 className="text-[16px] font-semibold text-ink-900">{property.name}</h2>
            <div className="mt-4 grid gap-3 lg:grid-cols-3">
              {PROVIDERS.map((provider) => {
                const conn: any = byKey.get(`${property.id}:${provider.id}`);
                return (
                  <form key={provider.id} action={async (fd) => { "use server"; await saveChannelConnectionAction(null, fd); }} className="rounded-xl border border-line p-4">
                    <input type="hidden" name="propertyId" value={property.id} />
                    <input type="hidden" name="provider" value={provider.id} />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-semibold text-ink-900">{provider.name}</p>
                        <p className="mt-1 text-[12px] text-ink-500">{provider.note}</p>
                      </div>
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${conn?.status === "CONNECTED" ? "bg-emerald-50 text-emerald-700" : conn?.status === "ERROR" ? "bg-red-50 text-red-700" : "bg-ink-100 text-ink-600"}`}>{conn?.status || "NOT_CONNECTED"}</span>
                    </div>
                    <label className="mt-3 block text-[12px] font-medium text-ink-700">External listing / mapping ID
                      <input name="externalListingId" defaultValue={conn?.externalListingId || ""} placeholder="e.g. airbnb-12345" className="mt-1 h-9 w-full rounded-md border border-line-strong px-3 text-[12px]" />
                    </label>
                    <label className="mt-2 block text-[12px] font-medium text-ink-700">Status
                      <select name="status" defaultValue={conn?.status || "PENDING"} className="mt-1 h-9 w-full rounded-md border border-line-strong px-3 text-[12px]">
                        <option value="PENDING">Pending</option>
                        <option value="CONNECTED">Connected</option>
                        <option value="ERROR">Error</option>
                        <option value="DISCONNECTED">Disconnected</option>
                      </select>
                    </label>
                    <div className="mt-3 flex flex-wrap gap-3 text-[12px] text-ink-700">
                      <label className="flex items-center gap-2"><input type="checkbox" name="syncRates" defaultChecked={conn?.syncRates ?? true} /> Sync rates</label>
                      <label className="flex items-center gap-2"><input type="checkbox" name="syncAvailability" defaultChecked={conn?.syncAvailability ?? true} /> Sync availability</label>
                    </div>
                    {conn?.lastError ? <p className="mt-2 text-[12px] text-red-700">Last error: {conn.lastError}</p> : null}
                    {conn?.lastSyncAt ? <p className="mt-2 text-[12px] text-ink-500">Last sync: {new Date(conn.lastSyncAt).toLocaleString()}</p> : null}
                    <button type="submit" className="mt-3 inline-flex h-9 items-center rounded-md bg-ink-900 px-3 text-[12px] font-semibold text-white hover:bg-ink-800">Save mapping</button>
                  </form>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
