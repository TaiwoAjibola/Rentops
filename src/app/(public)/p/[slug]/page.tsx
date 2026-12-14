import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PortfolioSite } from "@/components/public/portfolio-site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const partner = await prisma.partner.findFirst({ where: { slug } as any });
  const setting = partner ? await (prisma as any).partnerPortfolioSetting.findFirst({ where: { partnerId: (partner as any).id } as any }) : null;
  const name = (setting as any)?.brandName || (partner as any)?.businessName || "Portfolio";
  return { title: `${name} · RentOps Portfolio` };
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

  const listings = agent ? await (prisma as any).agentListing.findMany({ where: { agentPartnerId: (agent as any).id, isActive: true } as any }) : [];
  const listedIds = new Set((listings as any[]).map((l) => l.propertyId));
  const visible = agent ? (properties as any[]).filter((p) => listedIds.size === 0 || listedIds.has(p.id)) : (properties as any[]);

  return (
    <PortfolioSite
      settings={(setting as any) || {}}
      partner={partner as any}
      properties={visible as any}
      agent={agent as any}
    />
  );
}
