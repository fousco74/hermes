import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { ClientSummaryDTO } from "@/types/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  // Les numéros sont stockés par paires (« 07 07 88… ») : accepter aussi la saisie sans espaces.
  const digits = q.replaceAll(/\s/g, "");
  const phone = /^\d+$/.test(digits) ? (digits.match(/.{1,2}/g) ?? []).join(" ") : q;

  const clients = await prisma.client.findMany({
    where: q
      ? {
          OR: [
            { firstName: { contains: q } },
            { lastName: { contains: q } },
            { phone: { contains: phone } },
            { email: { contains: q } },
            { clientCode: { contains: q } },
          ],
        }
      : {},
    take: 8,
    orderBy: { lastName: "asc" },
  });

  const data: ClientSummaryDTO[] = clients.map((c) => ({
    id: c.id,
    name: `${c.firstName} ${c.lastName}`,
    initials: c.initials,
    phone: c.phone,
    email: c.email,
    clientCode: c.clientCode,
  }));

  return NextResponse.json(data);
}
