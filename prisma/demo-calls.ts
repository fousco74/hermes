import { InteractionChannel, PrismaClient, QueueStatus } from "@prisma/client";
import { QUEUE, REPEAT_TODAY } from "./demo-queue";

/**
 * Remet des appels entrants d'exemple dans la file d'attente, sans rien supprimer.
 * Les clients déjà en attente ou en ligne ne sont pas touchés ; la commande peut être relancée.
 */
const prisma = new PrismaClient();
const MINUTE = 60_000;

async function main() {
  const clients = await prisma.client.findMany({
    where: { clientCode: { in: QUEUE.map((q) => q.code) } },
    include: { queueEntry: true },
  });
  const byCode = new Map(clients.map((c) => [c.clientCode, c]));
  const last = await prisma.queueEntry.aggregate({ where: { status: QueueStatus.WAITING }, _max: { position: true } });
  let position = last._max.position ?? 0;
  let added = 0;

  for (const { code, channel, reason, waitTime } of QUEUE) {
    const client = byCode.get(code);
    if (!client || (client.queueEntry && client.queueEntry.status !== QueueStatus.DONE)) continue;
    const entry = { channel, reason, waitTime, position: ++position, status: QueueStatus.WAITING, startedAt: null, createdAt: new Date() };
    await prisma.queueEntry.upsert({ where: { clientId: client.id }, create: { clientId: client.id, ...entry }, update: entry });
    added++;
  }

  // Appels répétés du jour, une seule fois par jour et par client.
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const oldest = Math.max(...REPEAT_TODAY.flatMap((r) => r.minutesAgo)) + 1;
  // En début de journée, les horaires sont resserrés pour rester après minuit.
  const scale = Math.min(1, (now.getTime() - startOfDay.getTime()) / (oldest * MINUTE));
  for (const { code, reason, minutesAgo } of REPEAT_TODAY) {
    const client = byCode.get(code);
    if (!client) continue;
    const alreadyCalled = await prisma.interaction.count({ where: { clientId: client.id, title: "Appel entrant", occurredAt: { gte: startOfDay } } });
    if (alreadyCalled > 0) continue;
    await prisma.interaction.createMany({
      data: minutesAgo.map((m) => ({
        clientId: client.id,
        channel: InteractionChannel.APPEL_ENTRANT,
        title: "Appel entrant",
        subtitle: reason,
        occurredAt: new Date(now.getTime() - m * scale * MINUTE),
      })),
    });
  }

  console.log(`📞 ${added} client(s) ajouté(s) à la file d'attente.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
