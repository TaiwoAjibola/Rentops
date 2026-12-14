import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const partner = await prisma.partner.findFirst({ where: { slug } as any });
  return { title: partner ? `${(partner as any).businessName} · RentOps Portfolio` : "Portfolio · RentOps" };
}

export default async function PartnerPortfolioPublicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ agent?: string }>;
}) {
  const { slug } = await params;
  const { agent: agentSlug } = await searchParams;
  const partner = await prisma.partner.findFirst({ where: { slug } as any });
  if (!partner) notFound();

  const [properties, agent] = await Promise.all([
    prisma.property.findMany({
      where: { partnerId: (partner as any).id, status: "APPROVED", isActive: true } as any,
      include: { media: { take: 1, orderBy: { sortOrder: "asc" } } as any, units: { include: { rate: true } as any } as any } as any,
      orderBy: { featured: "desc" } as any,
    }),
    agentSlug
      ? (prisma as any).agentPartner.findFirst({ where: { slug: agentSlug, partnerId: (partner as any).id, status: "ACTIVE" } as any })
      : Promise.resolve(null),
  ]);

  const markup = agent ? Number((agent as any).markupPercent || 0) : 0;
  const listings = agent
    ? await (prisma as any).agentListing.findMany({ where: { agentPartnerId: (agent as any).id, isActive: true } as any })
    : [];
  const listedIds = new Set((listings as any[]).map((l) => l.propertyId));
  const visible = agent ? (properties as any[]).filter((p) => listedIds.size === 0 || listedIds.has(p.id)) : (properties as any[]);

  return (
    <main className="min-h-screen bg-[#fbfaf7]">
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">RentOps direct booking portfolio</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-ink-900">{(partner as any).businessName}</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-ink-600">
            {(partner as any).description || `Explore available stays from ${(partner as any).businessName}. Book directly on RentOps.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[13px] text-ink-500">
            <span>{(partner as any).city}, {(partner as any).state}</span>
            <span>·</span>
            <span>{visible.length} propert{visible.length === 1 ? "y" : "ies"}</span>
            {agent ? (<><span>·</span><span className="font-medium text-brand-700">Listed by {(agent as any).name}</span></>) : null}
          </div>
          {agent ? (
            <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-[13px] text-brand-900">
              <strong>Agent listing:</strong> prices shown include a {markup}% agent markup (demo). The property’s base rate remains unchanged; markup is attribution/distribution margin.
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center text-ink-500">No published properties in this portfolio yet.</div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((p: any) => {
              const img = p.coverImageUrl || p.media?.[0]?.url;
              const baseRate = p.baseNightlyRate || p.units?.[0]?.rate?.nightlyRate || null;
              const shownRate = baseRate ? Math.round(baseRate * (1 + markup / 100)) : null;
              return (
                <Link key={p.id} href={`/properties/${p.slug}${agent ? `?agent=${(agent as any).slug}` : ""}`} className="group overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="aspect-[4/3] bg-ink-100">
                    {img ? <img src={img} alt={p.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : null}
                  </div>
                  <div className="p-5">
                    <p className="text-[12px] font-medium text-brand-700">{[p.area, p.city].filter(Boolean).join(", ")}</p>
                    <h2 className="mt-1 text-[18px] font-semibold text-ink-900">{p.name}</h2>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-ink-600">{p.headline || p.description || ""}</p>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div>
                        {shownRate ? (
                          <>
                            <p className="text-[18px] font-semibold text-ink-900">{formatMoney(shownRate, p.currency, { compact: true })} <span className="text-[12px] font-normal text-ink-500">/ night</span></p>
                            {agent && baseRate ? <p className="text-[11px] text-ink-500">Base {formatMoney(baseRate, p.currency, { compact: true })} + {markup}% markup</p> : null}
                          </>
                        ) : <p className="text-[13px] text-ink-500">View rates</p>}
                      </div>
                      <span className="rounded-md bg-ink-900 px-3 py-2 text-[12px] font-semibold text-white">View</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
