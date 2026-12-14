import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const partner = await prisma.partner.findFirst({ where: { slug } as any });
  const setting = partner ? await (prisma as any).partnerPortfolioSetting.findFirst({ where: { partnerId: (partner as any).id } as any }) : null;
  const name = (setting as any)?.brandName || (partner as any)?.businessName || "Portfolio";
  return { title: `${name} · RentOps Portfolio` };
}

function fontFamily(key?: string) {
  if (key === "dm-serif") return '"DM Serif Display", Georgia, "Times New Roman", serif';
  if (key === "manrope") return 'Manrope, "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  return '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
}
function bodyFont(key?: string) {
  if (key === "dm-serif") return '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  if (key === "manrope") return 'Manrope, "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  return '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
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

  const [properties, setting, agent] = await Promise.all([
    prisma.property.findMany({
      where: { partnerId: (partner as any).id, status: "APPROVED", isActive: true } as any,
      include: { media: { take: 1, orderBy: { sortOrder: "asc" } } as any, units: { include: { rate: true } as any } as any } as any,
      orderBy: { featured: "desc" } as any,
    }),
    (prisma as any).partnerPortfolioSetting.findFirst({ where: { partnerId: (partner as any).id } as any }),
    agentSlug
      ? (prisma as any).agentPartner.findFirst({ where: { slug: agentSlug, partnerId: (partner as any).id, status: "ACTIVE" } as any })
      : Promise.resolve(null),
  ]);

  const s: any = setting || {};
  const template = s.template || "classic";
  const primary = s.primaryColor || "#1f6f5c";
  const accent = s.accentColor || "#eef7f4";
  const brandName = s.brandName || (partner as any).businessName;
  const headline = s.headline || "Find your next stay.";
  const about = s.about || (partner as any).description || `Book directly with ${brandName}.`;
  const cta = s.ctaLabel || "Book now";
  const logo = s.logoUrl || null;
  const hero = s.heroImageUrl || (properties as any[])[0]?.coverImageUrl || (properties as any[])[0]?.media?.[0]?.url || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80";
  const phone = s.showPhone === false ? null : (s.contactPhone || (partner as any).phone);
  const whatsapp = s.showWhatsapp === false ? null : (s.whatsapp || (partner as any).whatsapp || s.contactPhone);
  const email = s.showEmail === false ? null : (s.email || (partner as any).email);
  const location = [s.address || (partner as any).addressLine, s.city || (partner as any).city, s.state || (partner as any).state].filter(Boolean).join(", ");
  const markup = agent ? Number((agent as any).markupPercent || 0) : 0;
  const listings = agent ? await (prisma as any).agentListing.findMany({ where: { agentPartnerId: (agent as any).id, isActive: true } as any }) : [];
  const listedIds = new Set((listings as any[]).map((l) => l.propertyId));
  const visible = agent ? (properties as any[]).filter((p) => listedIds.size === 0 || listedIds.has(p.id)) : (properties as any[]);

  const waLink = whatsapp ? `https://wa.me/${String(whatsapp).replace(/[^0-9]/g, "")}` : null;
  const telLink = phone ? `tel:${String(phone).replace(/\s+/g, "")}` : null;
  const mailLink = email ? `mailto:${email}` : null;

  const Heading = ({ children, className = "" }: any) => <h1 className={className} style={{ fontFamily: fontFamily(s.fontFamily) }}>{children}</h1>;
  const H2 = ({ children, className = "" }: any) => <h2 className={className} style={{ fontFamily: fontFamily(s.fontFamily) }}>{children}</h2>;

  const PropertyCard = ({ p }: { p: any }) => {
    const img = p.coverImageUrl || p.media?.[0]?.url;
    const baseRate = p.baseNightlyRate || p.units?.[0]?.rate?.nightlyRate || null;
    const shownRate = baseRate ? Math.round(baseRate * (1 + markup / 100)) : null;
    return (
      <Link href={`/properties/${p.slug}${agent ? `?agent=${(agent as any).slug}` : ""}`} className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="aspect-[4/3] bg-black/5">{img ? <img src={img} alt={p.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : null}</div>
        <div className="p-5">
          <p className="text-[12px] font-medium" style={{ color: primary }}>{[p.area, p.city].filter(Boolean).join(", ")}</p>
          <h3 className="mt-1 text-[18px] font-semibold text-[#171717]">{p.name}</h3>
          <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-[#5f5f5a]">{p.headline || p.description || ""}</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              {shownRate ? (
                <>
                  <p className="text-[18px] font-semibold text-[#171717]">{formatMoney(shownRate, p.currency, { compact: true })} <span className="text-[12px] font-normal text-[#6b6b66]">/ night</span></p>
                  {agent && baseRate ? <p className="text-[11px] text-[#6b6b66]">Base {formatMoney(baseRate, p.currency, { compact: true })} + {markup}% markup</p> : null}
                </>
              ) : <p className="text-[13px] text-[#6b6b66]">View rates</p>}
            </div>
            <span className="rounded-md px-3 py-2 text-[12px] font-semibold text-white" style={{ backgroundColor: primary }}>{cta}</span>
          </div>
        </div>
      </Link>
    );
  };

  const ContactBar = () => (
    <div className="flex flex-wrap gap-3 text-[13px]">
      {phone ? <a href={telLink!} className="rounded-full border border-black/10 bg-white px-3 py-2">Call: {phone}</a> : null}
      {whatsapp ? <a href={waLink!} target="_blank" className="rounded-full border border-black/10 bg-white px-3 py-2">WhatsApp</a> : null}
      {email ? <a href={mailLink!} className="rounded-full border border-black/10 bg-white px-3 py-2">{email}</a> : null}
      {(s.instagramUrl || s.facebookUrl || s.websiteUrl) ? <span className="text-[#666] flex items-center">|</span> : null}
      {s.websiteUrl ? <a href={s.websiteUrl} target="_blank" className="underline underline-offset-4" style={{ color: primary }}>Website</a> : null}
      {s.instagramUrl ? <a href={s.instagramUrl} target="_blank" className="underline underline-offset-4" style={{ color: primary }}>Instagram</a> : null}
      {s.facebookUrl ? <a href={s.facebookUrl} target="_blank" className="underline underline-offset-4" style={{ color: primary }}>Facebook</a> : null}
    </div>
  );

  const Footer = () => (
    <footer className="border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[18px] font-semibold text-[#171717]">{brandName}</p>
            <p className="mt-2 max-w-xl text-[14px] leading-7 text-[#5f5f5a]">{about}</p>
            {location ? <p className="mt-3 text-[13px] text-[#666]">{location}</p> : null}
          </div>
          <div className="space-y-2 text-[13px] text-[#444]">
            {phone ? <p>Phone: <a href={telLink!} className="underline underline-offset-4">{phone}</a></p> : null}
            {whatsapp ? <p>WhatsApp: <a href={waLink!} target="_blank" className="underline underline-offset-4">{whatsapp}</a></p> : null}
            {email ? <p>Email: <a href={mailLink!} className="underline underline-offset-4">{email}</a></p> : null}
          </div>
        </div>
        <p className="mt-8 text-[12px] text-[#777]">Powered by RentOps · Direct booking portfolio</p>
      </div>
    </footer>
  );

  const Header = ({ light = false }: { light?: boolean }) => (
    <div className={`border-b ${light ? "border-white/20 bg-transparent text-white" : "border-black/10 bg-white/90 text-[#171717]"} backdrop-blur`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          {logo ? <img src={logo} alt={brandName} className="h-10 w-10 rounded-full object-cover border border-black/10 bg-white" /> : <div className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: primary }}>{brandName.slice(0,1)}</div>}
          <div>
            <p className="text-[15px] font-semibold">{brandName}</p>
            <p className={`text-[11px] ${light ? "text-white/75" : "text-[#666]"}`}>Direct booking portfolio</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {whatsapp ? <a href={waLink!} target="_blank" className="hidden sm:inline-flex rounded-md px-3 py-2 text-[12px] font-semibold text-white" style={{ backgroundColor: primary }}>WhatsApp</a> : null}
          <a href="#properties" className={`rounded-md px-3 py-2 text-[12px] font-semibold ${light ? "bg-white text-[#171717]" : "text-white"}`} style={light ? {} : { backgroundColor: primary }}>{cta}</a>
        </div>
      </div>
    </div>
  );

  const AgentBanner = () => agent ? (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <div className="rounded-xl border px-4 py-3 text-[13px]" style={{ borderColor: primary + "33", backgroundColor: accent, color: "#1f3a33" }}>
        <strong>Agent listing:</strong> prices shown include a {markup}% agent markup by {(agent as any).name}. The property base rate remains unchanged.
      </div>
    </div>
  ) : null;

  const Listings = () => (
    <section id="properties" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: primary }}>Available properties</p>
          <H2 className="mt-2 text-3xl tracking-tight text-[#171717]">Find your next stay</H2>
        </div>
        <p className="text-[13px] text-[#666]">{visible.length} propert{visible.length === 1 ? "y" : "ies"}</p>
      </div>
      {visible.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-black/10 bg-white p-8 text-center text-[#666]">No published properties yet.</div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((p: any) => <PropertyCard key={p.id} p={p} />)}
        </div>
      )}
    </section>
  );

  const shellStyle = { fontFamily: bodyFont(s.fontFamily), backgroundColor: "#fbfaf7", color: "#171717" } as const;

  if (template === "editorial") {
    return (
      <main style={shellStyle}>
        <Header />
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: primary }}>{location || "Hospitality portfolio"}</p>
            <Heading className="mt-4 max-w-3xl text-5xl leading-[0.95] tracking-tight text-[#171717] sm:text-6xl">{headline}</Heading>
            <p className="mt-6 max-w-xl text-[16px] leading-8 text-[#5f5f5a]">{about}</p>
            <div className="mt-8"><ContactBar /></div>
          </div>
          <div className="overflow-hidden rounded-[2rem] border border-black/10 bg-[#eee]">
            <img src={hero} alt={brandName} className="h-[420px] w-full object-cover" />
          </div>
        </section>
        <AgentBanner />
        <Listings />
        <Footer />
      </main>
    );
  }

  if (template === "spotlight") {
    return (
      <main style={shellStyle}>
        <section className="relative min-h-[72vh] overflow-hidden">
          <img src={hero} alt={brandName} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/45" />
          <div className="relative">
            <Header light />
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">{brandName}</p>
              <Heading className="mt-4 max-w-3xl text-5xl leading-[0.95] tracking-tight text-white sm:text-6xl">{headline}</Heading>
              <p className="mt-6 max-w-xl text-[16px] leading-8 text-white/82">{about}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#properties" className="rounded-md px-5 py-3 text-[13px] font-semibold text-white" style={{ backgroundColor: primary }}>{cta}</a>
                {whatsapp ? <a href={waLink!} target="_blank" className="rounded-md bg-white px-5 py-3 text-[13px] font-semibold text-[#171717]">Chat on WhatsApp</a> : null}
              </div>
            </div>
          </div>
        </section>
        <AgentBanner />
        <Listings />
        <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6"><ContactBar /></section>
        <Footer />
      </main>
    );
  }

  if (template === "minimal") {
    return (
      <main style={shellStyle}>
        <Header />
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: primary }}>{brandName}</p>
            <Heading className="mt-4 text-4xl tracking-tight text-[#171717] sm:text-5xl">{headline}</Heading>
            <p className="mt-5 text-[15px] leading-8 text-[#5f5f5a]">{about}</p>
            <div className="mt-6 text-[13px] text-[#666]">{location}</div>
          </div>
        </section>
        <AgentBanner />
        <Listings />
        <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <H2 className="text-2xl text-[#171717]">Contact {brandName}</H2>
            <div className="mt-4"><ContactBar /></div>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  // classic
  return (
    <main style={shellStyle}>
      <Header />
      <section style={{ background: `linear-gradient(180deg, ${accent} 0%, #fbfaf7 100%)` }}>
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: primary }}>Book direct & save hassle</p>
            <Heading className="mt-4 text-4xl leading-tight tracking-tight text-[#171717] sm:text-5xl">{headline}</Heading>
            <p className="mt-5 max-w-xl text-[15px] leading-8 text-[#5f5f5a]">{about}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#properties" className="rounded-md px-5 py-3 text-[13px] font-semibold text-white" style={{ backgroundColor: primary }}>{cta}</a>
              {whatsapp ? <a href={waLink!} target="_blank" className="rounded-md border border-black/10 bg-white px-5 py-3 text-[13px] font-semibold text-[#171717]">WhatsApp us</a> : null}
            </div>
            <div className="mt-6"><ContactBar /></div>
          </div>
          <div className="overflow-hidden rounded-[1.5rem] border border-black/10 bg-[#eee] shadow-sm">
            <img src={hero} alt={brandName} className="h-[420px] w-full object-cover" />
          </div>
        </div>
      </section>
      <AgentBanner />
      <Listings />
      <Footer />
    </main>
  );
}
