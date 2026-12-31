const normalizeId = (id: string): string => id.toLowerCase();

export const realtimeRoomNames = {
  business: (businessId: string): string =>
    `business:${normalizeId(businessId)}`,

  notificationUser: (userId: string): string =>
    `notification:user:${normalizeId(userId)}`,

  queueManagement: (queueId: string): string =>
    `queue:management:${normalizeId(queueId)}`,

  customerQueue: (queueId: string): string =>
    `customer:queue:${normalizeId(queueId)}`,

  customerTicket: (ticketId: string): string =>
    `customer:ticket:${normalizeId(ticketId)}`,
};
