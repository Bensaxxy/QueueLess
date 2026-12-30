const normalizeId = (id: string): string => id.toLowerCase();

export const realtimeRoomNames = {
  business: (businessId: string): string =>
    `business:${normalizeId(businessId)}`,

  queueManagement: (queueId: string): string =>
    `queue:management:${normalizeId(queueId)}`,

  customerQueue: (queueId: string): string =>
    `customer:queue:${normalizeId(queueId)}`,

  customerTicket: (ticketId: string): string =>
    `customer:ticket:${normalizeId(ticketId)}`,
};
