"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePartnerContext, requirePartnerPermission } from "@/lib/auth/session";

export type ActionState = { ok?: boolean; error?: string; success?: string } | null;

const TEMPLATES = new Set(["classic", "editorial", "spotlight", "minimal"]);
const FONTS = new Set(["plus-jakarta", "dm-serif", "manrope"]);

export async function savePartnerPortfolioAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requirePartnerPermission("settings.manage" as any);
  const ctx = await requirePartnerContext();
  const template = String(formData.get("template") ?? "classic");
  const fontFamily = String(formData.get("fontFamily") ?? "plus-jakarta");
  const data: any = {
    partnerId: ctx.partner.id,
    template: TEMPLATES.has(template) ? template : "classic",
    brandName: String(formData.get("brandName") ?? "").trim() || (ctx.partner as any).businessName,
    logoUrl: String(formData.get("logoUrl") ?? "").trim() || null,
    primaryColor: String(formData.get("primaryColor") ?? "#1f6f5c").trim() || "#1f6f5c",
    accentColor: String(formData.get("accentColor") ?? "#eef7f4").trim() || "#eef7f4",
    fontFamily: FONTS.has(fontFamily) ? fontFamily : "plus-jakarta",
    headline: String(formData.get("headline") ?? "").trim() || null,
    about: String(formData.get("about") ?? "").trim() || null,
    contactPhone: String(formData.get("contactPhone") ?? "").trim() || null,
    whatsapp: String(formData.get("whatsapp") ?? "").trim() || null,
    email: String(formData.get("email") ?? "").trim() || null,
    address: String(formData.get("address") ?? "").trim() || null,
    city: String(formData.get("city") ?? "").trim() || null,
    state: String(formData.get("state") ?? "").trim() || null,
    ctaLabel: String(formData.get("ctaLabel") ?? "").trim() || "Book now",
    showWhatsapp: formData.get("showWhatsapp") === "on",
    showPhone: formData.get("showPhone") === "on",
    showEmail: formData.get("showEmail") === "on",
    instagramUrl: String(formData.get("instagramUrl") ?? "").trim() || null,
    facebookUrl: String(formData.get("facebookUrl") ?? "").trim() || null,
    websiteUrl: String(formData.get("websiteUrl") ?? "").trim() || null,
    heroImageUrl: String(formData.get("heroImageUrl") ?? "").trim() || null,
  };
  const existing = await (prisma as any).partnerPortfolioSetting.findFirst({ where: { partnerId: ctx.partner.id } });
  if (existing) await (prisma as any).partnerPortfolioSetting.update({ where: { id: existing.id }, data });
  else await (prisma as any).partnerPortfolioSetting.create({ data });
  revalidatePath("/partner/portfolio");
  revalidatePath(`/p/${(ctx.partner as any).slug}`);
  return { ok: true, success: "Mini-site settings saved." };
}
