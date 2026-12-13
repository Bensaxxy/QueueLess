export const getPublicQueueUrl = (
  businessSlug: string,
  queueSlug: string,
): string => {
  const baseUrl = import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin;

  const url = new URL(baseUrl);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Invalid public application URL.");
  }

  url.pathname = `/join/${encodeURIComponent(
    businessSlug,
  )}/${encodeURIComponent(queueSlug)}`;

  url.search = "";
  url.hash = "";

  return url.toString();
};

export const getQueueShareMessage = (
  businessName: string,
  queueName: string,
): string => {
  return (
    `Join ${queueName} at ${businessName} ` +
    "with QueueLess. Skip the waiting, " +
    "not your turn."
  );
};
