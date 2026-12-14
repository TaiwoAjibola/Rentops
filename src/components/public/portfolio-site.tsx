import Link from "next/link";
import { formatMoney } from "@/lib/money";

export type PortfolioSettings = {
  template?: string | null;
  brandName?: string | null;
  logoUrl?: string | null;
  primaryColor?: string | null;
  accentColor?: string | null;
  fontFamily?: string | null;
  headline?: string | null;
  about?: string | null;
  contactPhone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  ctaLabel?: string | null;
  showWhatsapp?: boolean | null;
  showPhone?: boolean | null;
  showEmail?: boolean | null;
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  websiteUrl?: string | null;
  heroImageUrl?: string | null;
};

export type PortfolioProperty = {
  id: string;
  slug: string;
  name: string;
  headline?: string | null;
  description?: string | null;
  area?: string | null;
  city?: string | null;
  coverImageUrl?: string | null;
  currency?: string | null;
  baseNightlyRate?: number | null;
  media?: { url: string }[] | null;
  units?: { rate?: { nightlyRate?: number | null } | null }[] | null;
};

export type PortfolioAgent = { name: string; slug: string; markupPercent?: number | null } | null;

function fontFamily(key?: string | null) {
  if (key === "dm-serif") return '"DM Serif Display", Georgia, "Times New Roman", serif';
  if (key === "manrope") return 'Manrope, "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  return '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
}
function bodyFont(key?: string | null) {
  if (key === "dm-serif") return '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  if (key === "manrope") return 'Manrope, "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
  return '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
}

export function PortfolioSite({
  settings,
  partner,
  properties,
  agent,
  preview = false,
}: {
  settings: PortfolioSettings;
  partner: { businessName: string; slug: string; description?: string | null; phone?: string | null; whatsapp?: string | null; email?: string | null; addressLine?: string | null; city?: string | null; state?: string | null };
  properties: PortfolioProperty[];
  agent?: PortfolioAgent;
  preview?: boolean;
}) {
  const s = settings || {};
  const template = s.template || "classic";
  const primary = s.primaryColor || "#1f6f5c";
  const accent = s.accentColor || "#eef7f4";
  const brandName = s.brandName || partner.businessName;
  const headline = s.headline || "Find your next stay.";
  const about = s.about || partner.description || `Book directly with ${brandName}.`;
  const cta = s.ctaLabel || "Book now";
  const logo = s.logoUrl || null;
  const hero = s.heroImageUrl || properties[0]?.coverImageUrl || properties[0]?.media?.[0]?.url || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80";
  const phone = s.showPhone === false ? null : (s.contactPhone || partner.phone);
  const whatsapp = s.showWhatsapp === false ? null : (s.whatsapp || partner.whatsapp || s.contactPhone);
  const email = s.showEmail === false ? null : (s.email || partner.email);
  const location = [s.address || partner.addressLine, s.city || partner.city, s.state || partner.state].filter(Boolean).join(", ");
  const markup = agent ? Number(agent.markupPercent || 0) : 0;
  const visible = properties;

  const waLink = whatsapp ? `https://wa.me/${String(whatsapp).replace(/[^0-9]/g, "")}` : null;
  const telLink = phone ? `tel:${String(phone).replace(/\s+/g, "")}` : null;
  const mailLink = email ? `mailto:${email}` : null;
  const hrefFor = (p: PortfolioProperty) => preview ? "#" : `/properties/${p.slug}${agent ? `?agent=${agent.slug}` : ""}`;
  const LinkWrap = ({ href, className, children, target, style }: any) => preview
    ? <a href={href} onClick={(e) => e.preventDefault()} className={className} style={style}>{children}</a>
    : <Link href={href} className={className} style={style} target={target}>{children}</Link>;

  const Heading = ({ children, className = "" }: any) => <h1 className={className} style={{ fontFamily: fontFamily(s.fontFamily) }}>{children}</h1>;
  const H2 = ({ children, className = "" }: any) => <h2 className={className} style={{ fontFamily: fontFamily(s.fontFamily) }}>{children}</h2>;

  const PropertyCard = ({ p }: { p: PortfolioProperty }) => {
    const img = p.coverImageUrl || p.media?.[0]?.url;
    const baseRate = p.baseNightlyRate || p.units?.[0]?.rate?.nightlyRate || null;
    const shownRate = baseRate ? Math.round(baseRate * (1 + markup / 100)) : null;
    return (
      <LinkWrap href={hrefFor(p)} className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="aspect-[4/3] bg-black/5">{img ? <img src={img} alt={p.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" /> : <div className="flex h-full items-center justify-center text-[12px] text-[#888]">Property image</div>}</div>
        <div className="p-5">
          <p className="text-[12px] font-medium" style={{ color: primary }}>{[p.area, p.city].filter(Boolean).join(", ") || "Location"}</p>
          <h3 className="mt-1 text-[18px] font-semibold text-[#171717]">{p.name}</h3>
          <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-[#5f5f5a]">{p.headline || p.description || "Comfortable stay with clear pricing and direct booking."}</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              {shownRate ? (
                <>
                  <p className="text-[18px] font-semibold text-[#171717]">{formatMoney(shownRate, p.currency || "NGN", { compact: true })} <span className="text-[12px] font-normal text-[#6b6b66]">/ night</span></p>
                  {agent && baseRate ? <p className="text-[11px] text-[#6b6b66]">Base {formatMoney(baseRate, p.currency || "NGN", { compact: true })} + {markup}% markup</p> : null}
                </>
              ) : <p className="text-[13px] text-[#6b6b66]">View rates</p>}
            </div>
            <span className="rounded-md px-3 py-2 text-[12px] font-semibold text-white" style={{ backgroundColor: primary }}>{cta}</span>
          </div>
        </div>
      </LinkWrap>
    );
  };

  const ContactBar = () => (
    <div className="flex flex-wrap gap-3 text-[13px]">
      {phone ? <a href={telLink!} onClick={preview ? (e) => e.preventDefault() : undefined} className="rounded-full border border-black/10 bg-white px-3 py-2">Call: {phone}</a> : null}
      {whatsapp ? <a href={waLink!} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="rounded-full border border-black/10 bg-white px-3 py-2">WhatsApp</a> : null}
      {email ? <a href={mailLink!} onClick={preview ? (e) => e.preventDefault() : undefined} className="rounded-full border border-black/10 bg-white px-3 py-2">{email}</a> : null}
      {(s.instagramUrl || s.facebookUrl || s.websiteUrl) ? <span className="text-[#666] flex items-center">|</span> : null}
      {s.websiteUrl ? <a href={s.websiteUrl} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="underline underline-offset-4" style={{ color: primary }}>Website</a> : null}
      {s.instagramUrl ? <a href={s.instagramUrl} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="underline underline-offset-4" style={{ color: primary }}>Instagram</a> : null}
      {s.facebookUrl ? <a href={s.facebookUrl} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="underline underline-offset-4" style={{ color: primary }}>Facebook</a> : null}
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
            {phone ? <p>Phone: <a href={telLink!} onClick={preview ? (e) => e.preventDefault() : undefined} className="underline underline-offset-4">{phone}</a></p> : null}
            {whatsapp ? <p>WhatsApp: <a href={waLink!} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="underline underline-offset-4">{whatsapp}</a></p> : null}
            {email ? <p>Email: <a href={mailLink!} onClick={preview ? (e) => e.preventDefault() : undefined} className="underline underline-offset-4">{email}</a></p> : null}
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
          {logo ? <img src={logo} alt={brandName} className="h-10 w-10 rounded-full object-cover border border-black/10 bg-white" /> : <div className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: primary }}>{brandName.slice(0, 1)}</div>}
          <div>
            <p className="text-[15px] font-semibold">{brandName}</p>
            <p className={`text-[11px] ${light ? "text-white/75" : "text-[#666]"}`}>Direct booking portfolio</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {whatsapp ? <a href={waLink!} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="hidden sm:inline-flex rounded-md px-3 py-2 text-[12px] font-semibold text-white" style={{ backgroundColor: primary }}>WhatsApp</a> : null}
          <a href="#properties" onClick={preview ? (e) => e.preventDefault() : undefined} className={`rounded-md px-3 py-2 text-[12px] font-semibold ${light ? "bg-white text-[#171717]" : "text-white"}`} style={light ? {} : { backgroundColor: primary }}>{cta}</a>
        </div>
      </div>
    </div>
  );

  const AgentBanner = () => agent ? (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <div className="rounded-xl border px-4 py-3 text-[13px]" style={{ borderColor: primary + "33", backgroundColor: accent, color: "#1f3a33" }}>
        <strong>Agent listing:</strong> prices shown include a {markup}% agent markup by {agent.name}. The property base rate remains unchanged.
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
          {visible.map((p) => <PropertyCard key={p.id} p={p} />)}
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
                <a href="#properties" onClick={preview ? (e) => e.preventDefault() : undefined} className="rounded-md px-5 py-3 text-[13px] font-semibold text-white" style={{ backgroundColor: primary }}>{cta}</a>
                {whatsapp ? <a href={waLink!} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="rounded-md bg-white px-5 py-3 text-[13px] font-semibold text-[#171717]">Chat on WhatsApp</a> : null}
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
              <a href="#properties" onClick={preview ? (e) => e.preventDefault() : undefined} className="rounded-md px-5 py-3 text-[13px] font-semibold text-white" style={{ backgroundColor: primary }}>{cta}</a>
              {whatsapp ? <a href={waLink!} onClick={preview ? (e) => e.preventDefault() : undefined} target="_blank" className="rounded-md border border-black/10 bg-white px-5 py-3 text-[13px] font-semibold text-[#171717]">WhatsApp us</a> : null}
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
