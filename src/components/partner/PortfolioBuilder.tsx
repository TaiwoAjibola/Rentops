"use client";

import { useMemo, useState } from "react";
import { PortfolioSite, type PortfolioProperty, type PortfolioSettings } from "@/components/public/portfolio-site";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  initial: PortfolioSettings;
  partner: { businessName: string; slug: string; description?: string | null; phone?: string | null; whatsapp?: string | null; email?: string | null; addressLine?: string | null; city?: string | null; state?: string | null };
  properties: PortfolioProperty[];
  baseUrl: string;
};

const TEMPLATES = [
  { id: "classic", name: "Classic", desc: "Clean hero, trust bar, and property grid." },
  { id: "editorial", name: "Editorial", desc: "Large storytelling hero with premium typography." },
  { id: "spotlight", name: "Spotlight", desc: "Bold image hero with strong call-to-action." },
  { id: "minimal", name: "Minimal", desc: "Simple, calm layout focused on listings." },
] as const;

const SECTIONS = [
  { id: "template", label: "Template" },
  { id: "brand", label: "Brand & content" },
  { id: "contact", label: "Contact & location" },
  { id: "social", label: "Social & visibility" },
  { id: "design", label: "Colors & font" },
];

export function PortfolioBuilder({ action, initial, partner, properties, baseUrl }: Props) {
  const [s, setS] = useState<PortfolioSettings>({
    template: initial.template || "classic",
    brandName: initial.brandName || partner.businessName,
    logoUrl: initial.logoUrl || "",
    primaryColor: initial.primaryColor || "#1f6f5c",
    accentColor: initial.accentColor || "#eef7f4",
    fontFamily: initial.fontFamily || "plus-jakarta",
    headline: initial.headline || "Find your next stay.",
    about: initial.about || partner.description || "",
    contactPhone: initial.contactPhone || partner.phone || "",
    whatsapp: initial.whatsapp || partner.whatsapp || "",
    email: initial.email || partner.email || "",
    address: initial.address || partner.addressLine || "",
    city: initial.city || partner.city || "",
    state: initial.state || partner.state || "",
    ctaLabel: initial.ctaLabel || "Book now",
    showWhatsapp: initial.showWhatsapp ?? true,
    showPhone: initial.showPhone ?? true,
    showEmail: initial.showEmail ?? true,
    instagramUrl: initial.instagramUrl || "",
    facebookUrl: initial.facebookUrl || "",
    websiteUrl: initial.websiteUrl || "",
    heroImageUrl: initial.heroImageUrl || properties[0]?.coverImageUrl || properties[0]?.media?.[0]?.url || "",
  });
  const [active, setActive] = useState("template");

  const set = (k: keyof PortfolioSettings, v: any) => setS((p) => ({ ...p, [k]: v }));

  const checklist = useMemo(() => ([
    { label: "Choose a template", ok: !!s.template, section: "template" },
    { label: "Brand/company name", ok: !!String(s.brandName || "").trim(), section: "brand" },
    { label: "Headline", ok: !!String(s.headline || "").trim(), section: "brand" },
    { label: "About / description", ok: !!String(s.about || "").trim(), section: "brand" },
    { label: "Hero image", ok: !!String(s.heroImageUrl || "").trim(), section: "brand" },
    { label: "Phone or WhatsApp", ok: !!String(s.contactPhone || "").trim() || !!String(s.whatsapp || "").trim(), section: "contact" },
    { label: "Email", ok: !!String(s.email || "").trim(), section: "contact" },
    { label: "City / location", ok: !!String(s.city || "").trim() || !!String(s.address || "").trim(), section: "contact" },
    { label: "CTA button label", ok: !!String(s.ctaLabel || "").trim(), section: "brand" },
  ]), [s]);

  const doneCount = checklist.filter((c) => c.ok).length;
  const previewProps = useMemo(() => ({
    settings: s,
    partner,
    properties: properties.slice(0, 3),
    agent: null,
    preview: true as const,
  }), [s, partner, properties]);

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
      {/* LEFT: config */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-ink-900">Setup checklist</h2>
              <p className="mt-1 text-[13px] text-ink-500">Fill these in and watch the preview update on the right.</p>
            </div>
            <div className="rounded-full bg-brand-50 px-3 py-1 text-[12px] font-semibold text-brand-700">{doneCount}/{checklist.length} ready</div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {checklist.map((item) => (
              <button type="button" key={item.label} onClick={() => setActive(item.section)} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-left text-[12px] hover:bg-ink-50">
                <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${item.ok ? "bg-emerald-100 text-emerald-700" : "bg-ink-100 text-ink-400"}`}>{item.ok ? "✓" : "•"}</span>
                <span className={item.ok ? "text-ink-700" : "text-ink-500"}>{item.label}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button type="submit" className="inline-flex h-10 items-center rounded-md bg-brand-700 px-4 text-[13px] font-semibold text-white hover:bg-brand-800">Save mini-site</button>
            <a href={baseUrl} target="_blank" className="text-[13px] font-semibold text-brand-700 underline underline-offset-4">Open live mini-site</a>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {SECTIONS.map((sec) => (
              <button key={sec.id} type="button" onClick={() => setActive(sec.id)} className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${active === sec.id ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-700 hover:bg-ink-200"}`}>{sec.label}</button>
            ))}
          </div>

          {active === "template" && (
            <div className="mt-5">
              <p className="text-[13px] font-medium text-ink-800">Choose a template</p>
              <p className="mt-1 text-[12px] text-ink-500">Select one — the preview on the right updates instantly.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {TEMPLATES.map((t) => (
                  <label key={t.id} className={`cursor-pointer rounded-xl border p-4 transition ${s.template === t.id ? "border-brand-600 bg-brand-50/40 ring-1 ring-brand-600" : "border-line hover:border-ink-300"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-ink-900">{t.name}</span>
                      <input type="radio" name="template" value={t.id} checked={s.template === t.id} onChange={() => set("template", t.id)} />
                    </div>
                    <p className="mt-2 text-[12px] leading-5 text-ink-500">{t.desc}</p>
                  </label>
                ))}
              </div>
            </div>
          )}

          {active === "brand" && (
            <div className="mt-5 grid gap-3">
              <p className="text-[13px] font-medium text-ink-800">Brand & content</p>
              <label className="block text-[13px] font-medium text-ink-800">Brand / company name<input name="brandName" value={s.brandName || ""} onChange={(e) => set("brandName", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Logo URL<input name="logoUrl" value={s.logoUrl || ""} onChange={(e) => set("logoUrl", e.target.value)} placeholder="https://..." className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Headline<input name="headline" value={s.headline || ""} onChange={(e) => set("headline", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">About / company description<textarea name="about" value={s.about || ""} onChange={(e) => set("about", e.target.value)} rows={4} className="mt-1 w-full rounded-md border border-line-strong px-3 py-2 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Hero image URL<input name="heroImageUrl" value={s.heroImageUrl || ""} onChange={(e) => set("heroImageUrl", e.target.value)} placeholder="https://..." className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">CTA button label<input name="ctaLabel" value={s.ctaLabel || ""} onChange={(e) => set("ctaLabel", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
            </div>
          )}

          {active === "contact" && (
            <div className="mt-5 grid gap-3">
              <p className="text-[13px] font-medium text-ink-800">Contact & location</p>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-[13px] font-medium text-ink-800">Phone<input name="contactPhone" value={s.contactPhone || ""} onChange={(e) => set("contactPhone", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
                <label className="block text-[13px] font-medium text-ink-800">WhatsApp<input name="whatsapp" value={s.whatsapp || ""} onChange={(e) => set("whatsapp", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              </div>
              <label className="block text-[13px] font-medium text-ink-800">Email<input name="email" value={s.email || ""} onChange={(e) => set("email", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Address<input name="address" value={s.address || ""} onChange={(e) => set("address", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-[13px] font-medium text-ink-800">City<input name="city" value={s.city || ""} onChange={(e) => set("city", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
                <label className="block text-[13px] font-medium text-ink-800">State<input name="state" value={s.state || ""} onChange={(e) => set("state", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              </div>
            </div>
          )}

          {active === "social" && (
            <div className="mt-5 grid gap-3">
              <p className="text-[13px] font-medium text-ink-800">Social links & visibility</p>
              <label className="block text-[13px] font-medium text-ink-800">Website URL<input name="websiteUrl" value={s.websiteUrl || ""} onChange={(e) => set("websiteUrl", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Instagram URL<input name="instagramUrl" value={s.instagramUrl || ""} onChange={(e) => set("instagramUrl", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <label className="block text-[13px] font-medium text-ink-800">Facebook URL<input name="facebookUrl" value={s.facebookUrl || ""} onChange={(e) => set("facebookUrl", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]" /></label>
              <div className="mt-2 flex flex-wrap gap-4 text-[13px] text-ink-700">
                <label className="flex items-center gap-2"><input type="checkbox" name="showPhone" checked={s.showPhone !== false} onChange={(e) => set("showPhone", e.target.checked)} /> Show phone</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="showWhatsapp" checked={s.showWhatsapp !== false} onChange={(e) => set("showWhatsapp", e.target.checked)} /> Show WhatsApp</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="showEmail" checked={s.showEmail !== false} onChange={(e) => set("showEmail", e.target.checked)} /> Show email</label>
              </div>
              <p className="text-[12px] text-ink-500">Hidden contact fields won’t appear on the public mini-site.</p>
            </div>
          )}

          {active === "design" && (
            <div className="mt-5 grid gap-3">
              <p className="text-[13px] font-medium text-ink-800">Colors & font</p>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-[13px] font-medium text-ink-800">Primary color<input name="primaryColor" type="color" value={s.primaryColor || "#1f6f5c"} onChange={(e) => set("primaryColor", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-2" /></label>
                <label className="block text-[13px] font-medium text-ink-800">Accent color<input name="accentColor" type="color" value={s.accentColor || "#eef7f4"} onChange={(e) => set("accentColor", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-2" /></label>
              </div>
              <label className="block text-[13px] font-medium text-ink-800">Font
                <select name="fontFamily" value={s.fontFamily || "plus-jakarta"} onChange={(e) => set("fontFamily", e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong px-3 text-[13px]">
                  <option value="plus-jakarta">Plus Jakarta (clean)</option>
                  <option value="dm-serif">DM Serif + Sans (editorial)</option>
                  <option value="manrope">Manrope (modern)</option>
                </select>
              </label>
              <div className="mt-2 rounded-xl border border-line bg-ink-50 p-4 text-[12px] text-ink-600">
                <p><span className="font-semibold text-ink-800">Tip:</span> Primary color controls buttons/accents. Accent color controls soft backgrounds.</p>
              </div>
            </div>
          )}

          {/* Hidden inputs so all values submit regardless of active tab */}
          <div className="hidden" aria-hidden="true">
            {active !== "template" && TEMPLATES.map((t) => <input key={t.id} type="radio" name="template" value={t.id} checked={s.template === t.id} readOnly />)}
            {active !== "brand" && (<>
              <input name="brandName" value={s.brandName || ""} readOnly />
              <input name="logoUrl" value={s.logoUrl || ""} readOnly />
              <input name="headline" value={s.headline || ""} readOnly />
              <textarea name="about" value={s.about || ""} readOnly />
              <input name="heroImageUrl" value={s.heroImageUrl || ""} readOnly />
              <input name="ctaLabel" value={s.ctaLabel || ""} readOnly />
            </>)}
            {active !== "contact" && (<>
              <input name="contactPhone" value={s.contactPhone || ""} readOnly />
              <input name="whatsapp" value={s.whatsapp || ""} readOnly />
              <input name="email" value={s.email || ""} readOnly />
              <input name="address" value={s.address || ""} readOnly />
              <input name="city" value={s.city || ""} readOnly />
              <input name="state" value={s.state || ""} readOnly />
            </>)}
            {active !== "social" && (<>
              <input name="websiteUrl" value={s.websiteUrl || ""} readOnly />
              <input name="instagramUrl" value={s.instagramUrl || ""} readOnly />
              <input name="facebookUrl" value={s.facebookUrl || ""} readOnly />
              <input type="checkbox" name="showPhone" checked={s.showPhone !== false} readOnly />
              <input type="checkbox" name="showWhatsapp" checked={s.showWhatsapp !== false} readOnly />
              <input type="checkbox" name="showEmail" checked={s.showEmail !== false} readOnly />
            </>)}
            {active !== "design" && (<>
              <input name="primaryColor" value={s.primaryColor || "#1f6f5c"} readOnly />
              <input name="accentColor" value={s.accentColor || "#eef7f4"} readOnly />
              <input name="fontFamily" value={s.fontFamily || "plus-jakarta"} readOnly />
            </>)}
          </div>
        </div>
      </div>

      {/* RIGHT: live preview */}
      <div className="xl:sticky xl:top-6 xl:self-start">
        <div className="rounded-2xl border border-line bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <p className="text-[13px] font-semibold text-ink-900">Live preview</p>
              <p className="text-[12px] text-ink-500">Updates as you pick a template or edit details.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-medium text-ink-700">{TEMPLATES.find((t) => t.id === s.template)?.name || "Classic"}</span>
              <a href={baseUrl} target="_blank" className="text-[12px] font-semibold text-brand-700 underline underline-offset-4">Open real page</a>
            </div>
          </div>
          <div className="bg-ink-100 p-3">
            <div className="mx-auto overflow-hidden rounded-xl border border-black/10 bg-[#fbfaf7] shadow-sm">
              <div className="max-h-[78vh] overflow-y-auto overflow-x-hidden">
                <div className="origin-top">
                  <PortfolioSite {...previewProps} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[12px] text-ink-500">Preview shows a sample of your published properties. Save to apply changes to the live mini-site.</p>
      </div>
    </form>
  );
}
