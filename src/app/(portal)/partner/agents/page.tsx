import { requirePartnerPermission, requirePartnerContext } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { upsertAgentPartnerAction, toggleAgentListingAction } from "@/server/actions/partner-distribution";
import { formatMoney } from "@/lib/money";

export const metadata = { title: "Agent network · RentOps" };

export default async function PartnerAgentsPage() {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const [agents, properties, listings] = await Promise.all([
    (prisma as any).agentPartner.findMany({ where: { partnerId: ctx.partner.id } as any, orderBy: { createdAt: "desc" } as any }),
    prisma.property.findMany({ where: { partnerId: ctx.partner.id } as any, select: { id: true, name: true, slug: true } as any, orderBy: { name: "asc" } as any }),
    (prisma as any).agentListing.findMany({ where: { agentPartner: { is: { partnerId: ctx.partner.id } } } as any } as any).catch(async () => {
      // fallback for mock relation filter differences
      const all = await (prisma as any).agentListing.findMany({} as any);
      const agentIds = new Set((await (prisma as any).agentPartner.findMany({ where: { partnerId: ctx.partner.id } as any } as any)).map((a: any) => a.id));
      return (all as any[]).filter((l) => agentIds.has(l.agentPartnerId));
    }),
  ]);
  const listingSet = new Set((listings as any[]).filter((l) => l.isActive).map((l) => `${l.agentPartnerId}:${l.propertyId}`));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">Distribution</p>
        <h1 className="mt-2 font-display text-3xl text-ink-900">Agent listing network</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-600">
          Give external agents a branded listing link and a controlled markup. Guests see the marked-up rate; you keep your base rate and track attributed demand. (Demo workflow — no live external agent checkout yet.)
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        <form action={async (fd) => { "use server"; await upsertAgentPartnerAction(null, fd); }} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h2 className="text-[16px] font-semibold text-ink-900">Add agent partner</h2>
          <div className="mt-4 grid gap-3">
            <label className="block text-[13px] font-medium text-ink-800">Agent name<input name="name" required className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Email<input name="email" type="email" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Phone<input name="phone" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Commission type
                <select name="commissionType" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]">
                  <option value="PERCENTAGE">Percentage of booking</option>
                  <option value="FIXED_PER_BOOKING">Fixed amount per booking</option>
                </select>
              </label>
              <label className="block text-[13px] font-medium text-ink-800">Commission value
                <input name="commissionValue" type="number" min="0" step="0.01" defaultValue="10" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Lead fee (₦, optional)
                <input name="leadFee" type="number" min="0" step="0.01" defaultValue="0" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
              </label>
              <label className="block text-[13px] font-medium text-ink-800">Payout trigger
                <select name="payoutTrigger" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]">
                  <option value="ON_PAYMENT">When booking is paid</option>
                  <option value="ON_CHECKIN">After guest check-in</option>
                  <option value="ON_CHECKOUT">After checkout</option>
                </select>
              </label>
            </div>
            <label className="block text-[13px] font-medium text-ink-800">Markup % on listing (0–10)
              <input name="markupPercent" type="number" min="0" max="10" step="0.5" defaultValue="0" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
            </label>
            <label className="block text-[13px] font-medium text-ink-800">Notes / payout terms
              <textarea name="notes" rows={2} className="mt-1 w-full rounded-md border border-line-strong px-3 py-2 text-[13px]" placeholder="e.g. 10% after check-in, paid monthly" />
            </label>
            <p className="text-[12px] text-ink-500">Commission is what the agent earns. Markup is an optional listing-price uplift on their share link. You can use one or both.</p>
            <button type="submit" className="mt-2 inline-flex h-10 items-center justify-center rounded-md bg-brand-700 px-4 text-[13px] font-semibold text-white hover:bg-brand-800">Add agent</button>
          </div>
        </form>

        <div className="space-y-4">
          {agents.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white p-5 text-[14px] text-ink-500">No agents yet.</div>
          ) : (agents as any[]).map((agent) => (
            <div key={agent.id} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-ink-900">{agent.name}</h2>
                  <p className="mt-1 text-[13px] text-ink-600">{agent.email || "No email"} · {agent.phone || "No phone"}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded-full bg-brand-50 px-2 py-1 font-semibold text-brand-700">{agent.commissionType === 'FIXED_PER_BOOKING' ? `${formatMoney(agent.commissionValue || 0)} per booking` : `${agent.commissionValue || 0}% commission`}</span>
                    {agent.leadFee ? <span className="rounded-full bg-amber-50 px-2 py-1 font-semibold text-amber-700">{formatMoney(agent.leadFee)} lead fee</span> : null}
                    {agent.markupPercent ? <span className="rounded-full bg-ink-100 px-2 py-1 font-semibold text-ink-700">{agent.markupPercent}% listing markup</span> : null}
                    <span className="rounded-full bg-ink-100 px-2 py-1 font-semibold text-ink-700">Payout: {(agent.payoutTrigger || 'ON_CHECKIN').replaceAll('_',' ').toLowerCase()}</span>
                  </div>
                  {agent.notes ? <p className="mt-2 text-[12px] text-ink-500">{agent.notes}</p> : null}
                  <p className="mt-2 text-[12px] text-ink-500">Portfolio code: <span className="font-medium text-ink-700">{agent.portfolioCode}</span> · Public mini-site: <span className="font-medium text-brand-700">/p/{ctx.partner.slug}?agent={agent.slug}</span></p>
                </div>
                <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${agent.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-ink-100 text-ink-600"}`}>{agent.status}</span>
              </div>
              <div className="mt-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-500">Property listings for this agent</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {properties.map((prop: any) => {
                    const active = listingSet.has(`${agent.id}:${prop.id}`);
                    return (
                      <form key={prop.id} action={async (fd) => { "use server"; await toggleAgentListingAction(fd); }} className="flex items-center justify-between rounded-lg border border-line px-3 py-2">
                        <input type="hidden" name="agentPartnerId" value={agent.id} />
                        <input type="hidden" name="propertyId" value={prop.id} />
                        <span className="text-[13px] text-ink-800">{prop.name}</span>
                        <button className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${active ? "bg-brand-50 text-brand-700" : "bg-ink-100 text-ink-700"}`}>{active ? "Listed" : "Add"}</button>
                      </form>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
