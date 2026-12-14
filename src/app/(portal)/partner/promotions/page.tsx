import { requirePartnerPermission, requirePartnerContext } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { upsertPartnerPromotionAction, togglePartnerPromotionAction } from "@/server/actions/promotions";
import { formatMoney } from "@/lib/money";
import { formatDate } from "@/lib/dates";

export const metadata = { title: "Promotions · RentOps" };

export default async function PartnerPromotionsPage() {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const [promotions, properties] = await Promise.all([
    prisma.promotion.findMany({ where: { partnerId: ctx.partner.id } as any, orderBy: { createdAt: "desc" } as any }),
    prisma.property.findMany({ where: { partnerId: ctx.partner.id } as any, select: { id: true, name: true } as any, orderBy: { name: "asc" } as any }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">Distribution</p>
        <h1 className="mt-2 font-display text-3xl text-ink-900">Promotions & discount codes</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-600">
          Create promo codes for your own properties. Discounts reduce the guest price at checkout; your settlement math remains transparent in the ledger.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        <form action={async (fd) => { "use server"; await upsertPartnerPromotionAction(null, fd); }} className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h2 className="text-[16px] font-semibold text-ink-900">Create promo code</h2>
          <div className="mt-4 grid gap-3">
            <label className="block text-[13px] font-medium text-ink-800">Code
              <input name="code" required placeholder="E.G. LEKKI10" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px] uppercase" />
            </label>
            <label className="block text-[13px] font-medium text-ink-800">Description
              <input name="description" placeholder="10% off weekend stays" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Type
                <select name="type" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]">
                  <option value="PERCENTAGE">Percentage</option>
                  <option value="FIXED_AMOUNT">Fixed amount (₦)</option>
                </select>
              </label>
              <label className="block text-[13px] font-medium text-ink-800">Value
                <input name="value" type="number" min="1" step="0.01" required placeholder="10" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Scope
                <select name="scope" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]">
                  <option value="PARTNER">All my properties</option>
                  <option value="PROPERTY">Specific property</option>
                </select>
              </label>
              <label className="block text-[13px] font-medium text-ink-800">Property (optional)
                <select name="propertyId" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]">
                  <option value="">All my properties</option>
                  {properties.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Starts
                <input name="startsAt" type="date" required className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
              </label>
              <label className="block text-[13px] font-medium text-ink-800">Ends
                <input name="endsAt" type="date" required className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Min booking (₦)
                <input name="minAmount" type="number" min="0" step="0.01" placeholder="0" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
              </label>
              <label className="block text-[13px] font-medium text-ink-800">Usage limit
                <input name="usageLimit" type="number" min="1" placeholder="Unlimited" className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" />
              </label>
            </div>
            <label className="flex items-center gap-2 text-[13px] text-ink-700"><input type="checkbox" name="isActive" value="true" defaultChecked /> Active</label>
            <button type="submit" className="mt-2 inline-flex h-10 items-center justify-center rounded-md bg-brand-700 px-4 text-[13px] font-semibold text-white hover:bg-brand-800">Create promotion</button>
          </div>
        </form>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <h2 className="text-[16px] font-semibold text-ink-900">Your promo codes</h2>
          {promotions.length === 0 ? (
            <p className="mt-4 text-[14px] text-ink-500">No promo codes yet. Create one to offer discounts at checkout.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead><tr className="border-b border-line text-ink-500"><th className="py-2 pr-3">Code</th><th className="py-2 pr-3">Value</th><th className="py-2 pr-3">Window</th><th className="py-2 pr-3">Uses</th><th className="py-2 pr-3">Status</th><th className="py-2">Action</th></tr></thead>
                <tbody>
                  {promotions.map((p: any) => (
                    <tr key={p.id} className="border-b border-line/70">
                      <td className="py-3 pr-3"><div className="font-semibold text-ink-900">{p.code}</div><div className="text-[12px] text-ink-500">{p.description || p.scope}</div></td>
                      <td className="py-3 pr-3">{p.type === "PERCENTAGE" ? `${p.value}%` : formatMoney(p.value)}</td>
                      <td className="py-3 pr-3 text-ink-600">{formatDate(p.startsAt)} → {formatDate(p.endsAt)}</td>
                      <td className="py-3 pr-3">{p.usedCount}{p.usageLimit ? ` / ${p.usageLimit}` : ""}</td>
                      <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${p.isActive ? "bg-emerald-50 text-emerald-700" : "bg-ink-100 text-ink-600"}`}>{p.isActive ? "Active" : "Inactive"}</span></td>
                      <td className="py-3">
                        <form action={async (fd) => { "use server"; await togglePartnerPromotionAction(fd); }}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="text-[12px] font-semibold text-brand-700 underline underline-offset-4">{p.isActive ? "Disable" : "Enable"}</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
