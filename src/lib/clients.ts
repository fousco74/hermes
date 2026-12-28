import type { Client } from "@prisma/client";
import { formatDateFr } from "./format";
import type { ClientProfileDTO } from "@/types/api";

export function serializeClientProfile(client: Client): ClientProfileDTO {
  return {
    initials: client.initials,
    name: `${client.firstName} ${client.lastName}`,
    phone: client.phone,
    email: client.email,
    address: client.address,
    clientId: client.clientCode,
    profile: client.profile,
    subscriptionDate: formatDateFr(client.subscribedAt),
    type: client.type,
    situation: client.status === "ACTIF" ? "Actif" : "Inactif",
    idDocument: client.idDocument,
  };
}
