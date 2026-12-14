import { requirePartnerPermission, requirePartnerContext } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { savePartnerPortfolioAction } from "@/server/actions/partner-portfolio";

export const metadata = { title: "Mini-site / portfolio · RentOps" };

const TEMPLATES = [
  { id: "classic", name: "Classic", desc: "Clean hero, trust bar, and property grid. Closest to the main RentOps feel." },
  { id: "editorial", name: "Editorial", desc: "Large storytelling hero with premium typography and spacious layout." },
  { id: "spotlight", name: "Spotlight", desc: "Bold hero with featured property focus and strong call-to-action." },
  { id: "minimal", name: "Minimal", desc: "Simple, calm layout focused on listings and contact details." },
];

export default async function PartnerPortfolioPage() {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const [properties, agents, channels, setting] = await Promise.all([
    prisma.property.findMany({ where: { partnerId: ctx.partner.id } as any, include: { media: { take: 1, orderBy: { sortOrder: "asc" } } as any } as any, orderBy: { updatedAt: "desc" } as any }),
    (prisma as any).agentPartner.findMany({ where: { partnerId: ctx.partner.id } as any, orderBy: { createdAt: "desc" } as any }),
    (prisma as any).channelConnection.findMany({ where: { partnerId: ctx.partner.id } as any } as any),
    (prisma as any).partnerPortfolioSetting.findFirst({ where: { partnerId: ctx.partner.id } as any }),
  ]);
  const connected = (channels as any[]).filter((c) => c.status === "CONNECTED").length;
  const base = `/p/${(ctx.partner as any).slug}`;
  const s: any = setting || {
    template: "classic", brandName: (ctx.partner as any).businessName, logoUrl: "", primaryColor: "#1f6f5c", accentColor: "#eef7f4", fontFamily: "plus-jakarta",
    headline: "Book directly with us.", about: (ctx.partner as any).description || "", contactPhone: (ctx.partner as any).phone || "", whatsapp: (ctx.partner as any).whatsapp || "", email: (ctx.partner as any).email || "",
    address: (ctx.partner as any).addressLine || "", city: (ctx.partner as any).city || "", state: (ctx.partner as any).state || "", ctaLabel: "Book now",
    showWhatsapp: true, showPhone: true, showEmail: true, instagramUrl: "", facebookUrl: "", websiteUrl: "", heroImageUrl: (properties as any[])[0]?.coverImageUrl || (properties as any[])[0]?.media?.[0]?.url || "",
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">Distribution</p>
        <h1 className="mt-2 font-display text-3xl text-ink-900">Branded mini-site / portfolio</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-600">
          Set up your company mini-website. Pick a template, add your brand details, and share a direct-booking link for your properties.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5"><p className="text-[12px] text-ink-500">Portfolio URL</p><a href={base} target="_blank" className="mt-2 block text-[14px] font-semibold text-brand-700 underline underline-offset-4">{base}</a></div>
        <div className="rounded-2xl border border-line bg-white p-5"><p className="text-[12px] text-ink-500">Listed properties</p><p className="mt-2 text-2xl font-semibold text-ink-900">{properties.length}</p></div>
        <div className="rounded-2xl border border-line bg-white p-5"><p className="text-[12px] text-ink-500">Connected channels</p><p className="mt-2 text-2xl font-semibold text-ink-900">{connected}</p><p className="text-[12px] text-ink-500">demo mappings</p></div>
      </div>

      <form action={async (fd) => { "use server"; await savePartnerPortfolioAction(null, fd); }} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-ink-900">Mini-site setup</h2>
            <p className="mt-1 text-[13px] text-ink-500">These settings control how your public portfolio looks.</p>
          </div>
          <button type="submit" className="inline-flex h-10 items-center rounded-md bg-brand-700 px-4 text-[13px] font-semibold text-white hover:bg-brand-800">Save mini-site</button>
        </div>

        <div className="mt-6">
          <p className="text-[13px] font-medium text-ink-800">Template</p>
          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {TEMPLATES.map((t) => (
              <label key={t.id} className={`cursor-pointer rounded-xl border p-4 ${s.template === t.id ? "border-brand-600 bg-brand-50/40 ring-1 ring-brand-600" : "border-line hover:border-ink-300"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-ink-900">{t.name}</span>
                  <input type="radio" name="template" value={t.id} defaultChecked={s.template === t.id} />
                </div>
                <p className="mt-2 text-[12px] leading-5 text-ink-500">{t.desc}</p>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-[14px] font-semibold text-ink-900">Brand & content</h3>
            <label className="block text-[13px] font-medium text-ink-800">Brand / company name<input name="brandName" defaultValue={s.brandName || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <label className="block text-[13px] font-medium text-ink-800">Logo URL<input name="logoUrl" defaultValue={s.logoUrl || ""} placeholder="https://..." className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <label className="block text-[13px] font-medium text-ink-800">Headline<input name="headline" defaultValue={s.headline || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <label className="block text-[13px] font-medium text-ink-800">About / company description<textarea name="about" defaultValue={s.about || ""} rows={4} className="mt-1 w-full rounded-md border border-line-strong px-3 py-2 text-[13px]" /></label>
            <label className="block text-[13px] font-medium text-ink-800">Hero image URL<input name="heroImageUrl" defaultValue={s.heroImageUrl || ""} placeholder="https://..." className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <label className="block text-[13px] font-medium text-ink-800">CTA button label<input name="ctaLabel" defaultValue={s.ctaLabel || "Book now"} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
          </div>

          <div className="space-y-3">
            <h3 className="text-[14px] font-semibold text-ink-900">Contact & socials</h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Phone<input name="contactPhone" defaultValue={s.contactPhone || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">WhatsApp<input name="whatsapp" defaultValue={s.whatsapp || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            </div>
            <label className="block text-[13px] font-medium text-ink-800">Email<input name="email" defaultValue={s.email || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <label className="block text-[13px] font-medium text-ink-800">Address<input name="address" defaultValue={s.address || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">City<input name="city" defaultValue={s.city || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">State<input name="state" defaultValue={s.state || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-[13px] font-medium text-ink-800">Instagram URL<input name="instagramUrl" defaultValue={s.instagramUrl || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Website URL<input name="websiteUrl" defaultValue={s.websiteUrl || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            </div>
            <label className="block text-[13px] font-medium text-ink-800">Facebook URL<input name="facebookUrl" defaultValue={s.facebookUrl || ""} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            <div className="flex flex-wrap gap-4 text-[13px] text-ink-700">
              <label className="flex items-center gap-2"><input type="checkbox" name="showPhone" defaultChecked={s.showPhone !== false} /> Show phone</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="showWhatsapp" defaultChecked={s.showWhatsapp !== false} /> Show WhatsApp</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="showEmail" defaultChecked={s.showEmail !== false} /> Show email</label>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-3">
            <h3 className="text-[14px] font-semibold text-ink-900">Colors & font</h3>
            <label className="block text-[13px] font-medium text-ink-800">Primary color<input name="primaryColor" type="color" defaultValue={s.primaryColor || "#1f6f5c"} className="mt-1 h-10 w-full rounded-md border border-line-strong px-2" /></label>
            <label className="block text-[13px] font-medium text-ink-800">Accent color<input name="accentColor" type="color" defaultValue={s.accentColor || "#eef7f4"} className="mt-1 h-10 w-full rounded-md border border-line-strong px-2" /></label>
            <label className="block text-[13px] font-medium text-ink-800">Font
              <select name="fontFamily" defaultValue={s.fontFamily || "plus-jakarta"} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]">
                <option value="plus-jakarta">Plus Jakarta (clean)</option>
                <option value="dm-serif">DM Serif + Sans (editorial)</option>
                <option value="manrope">Manrope (modern)</option>
              </select>
            </label>
          </div>
          <div className="rounded-xl border border-line bg-ink-50 p-4 lg:col-span-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-500">Quick preview tip</p>
            <p className="mt-2 text-[13px] text-ink-700">After saving, open your mini-site link to see the selected template, colors, fonts, logo, contact details and CTA.</p>
            <a href={base} target="_blank" className="mt-3 inline-flex text-[13px] font-semibold text-brand-700 underline underline-offset-4">Open mini-site preview</a>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="text-[16px] font-semibold text-ink-900">Share links</h2>
        <div className="mt-3 space-y-2 text-[13px]">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-3 py-2"><span className="text-ink-700">Main portfolio</span><a className="font-semibold text-brand-700 underline underline-offset-4" href={base} target="_blank">{base}</a></div>
          {(agents as any[]).map((agent) => (
            <div key={agent.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-3 py-2">
              <span className="text-ink-700">{agent.name} <span className="text-ink-500">(markup {agent.markupPercent}%)</span></span>
              <a className="font-semibold text-brand-700 underline underline-offset-4" href={`${base}?agent=${agent.slug}`} target="_blank">{`${base}?agent=${agent.slug}`}</a>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="text-[16px] font-semibold text-ink-900">Properties in this portfolio</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(properties as any[]).map((p) => {
            const img = p.coverImageUrl || p.media?.[0]?.url;
            return (
              <Link key={p.id} href={`/properties/${p.slug}`} className="group overflow-hidden rounded-xl border border-line">
                <div className="aspect-[4/3] bg-ink-100">{img ? <img src={img} alt={p.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : null}</div>
                <div className="p-4">
                  <p className="font-semibold text-ink-900">{p.name}</p>
                  <p className="mt-1 text-[13px] text-ink-500">{[p.area, p.city].filter(Boolean).join(", ")}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
