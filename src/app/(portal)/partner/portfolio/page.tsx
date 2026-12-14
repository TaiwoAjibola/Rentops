import { requirePartnerPermission, requirePartnerContext } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { savePartnerPortfolioAction } from "@/server/actions/partner-portfolio";
import { PortfolioBuilder } from "@/components/partner/PortfolioBuilder";

export const metadata = { title: "Mini-site / portfolio · RentOps" };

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
    template: "classic",
    brandName: (ctx.partner as any).businessName,
    logoUrl: "",
    primaryColor: "#1f6f5c",
    accentColor: "#eef7f4",
    fontFamily: "plus-jakarta",
    headline: "Book directly with us.",
    about: (ctx.partner as any).description || "",
    contactPhone: (ctx.partner as any).phone || "",
    whatsapp: (ctx.partner as any).whatsapp || "",
    email: (ctx.partner as any).email || "",
    address: (ctx.partner as any).addressLine || "",
    city: (ctx.partner as any).city || "",
    state: (ctx.partner as any).state || "",
    ctaLabel: "Book now",
    showWhatsapp: true,
    showPhone: true,
    showEmail: true,
    instagramUrl: "",
    facebookUrl: "",
    websiteUrl: "",
    heroImageUrl: (properties as any[])[0]?.coverImageUrl || (properties as any[])[0]?.media?.[0]?.url || "",
  };

  async function save(formData: FormData) {
    "use server";
    await savePartnerPortfolioAction(null, formData);
  }

  const previewProperties = (properties as any[]).map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    headline: p.headline,
    description: p.description,
    area: p.area,
    city: p.city,
    coverImageUrl: p.coverImageUrl,
    currency: p.currency,
    baseNightlyRate: p.baseNightlyRate,
    media: p.media || [],
    units: [],
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-700">Distribution</p>
        <h1 className="mt-2 font-display text-3xl text-ink-900">Branded mini-site / portfolio</h1>
        <p className="mt-2 max-w-2xl text-[14px] text-ink-600">
          Build your company mini-website. Choose a template on the left, fill in your details, and see the preview update live on the right.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-[12px] text-ink-500">Portfolio URL</p>
          <a href={base} target="_blank" className="mt-2 block text-[14px] font-semibold text-brand-700 underline underline-offset-4">{base}</a>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-[12px] text-ink-500">Listed properties</p>
          <p className="mt-2 text-2xl font-semibold text-ink-900">{properties.length}</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <p className="text-[12px] text-ink-500">Connected channels</p>
          <p className="mt-2 text-2xl font-semibold text-ink-900">{connected}</p>
          <p className="text-[12px] text-ink-500">demo mappings</p>
        </div>
      </div>

      <PortfolioBuilder
        action={save}
        initial={s}
        partner={ctx.partner as any}
        properties={previewProperties}
        baseUrl={base}
      />

      <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="text-[16px] font-semibold text-ink-900">Share links</h2>
        <div className="mt-3 space-y-2 text-[13px]">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-3 py-2">
            <span className="text-ink-700">Main portfolio</span>
            <a className="font-semibold text-brand-700 underline underline-offset-4" href={base} target="_blank">{base}</a>
          </div>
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
