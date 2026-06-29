// Notification (Manus-specific feature removed — stub for standalone deployment)
export type NotificationPayload = {
  title: string;
  content: string;
};

export async function notifyOwner(_payload: NotificationPayload): Promise<boolean> {
  console.log("[Notification] notifyOwner is not configured in standalone mode");
  return false;
}
