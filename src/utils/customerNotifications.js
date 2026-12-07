import { getCustomerWorkspace, updateCustomerWorkspace } from "./customerWorkspace";

export function getCustomerNotifications() {
  return getCustomerWorkspace().notifications;
}

export function saveCustomerNotifications(notifications) {
  updateCustomerWorkspace({ notifications });
}

export function getCustomerUnreadNotificationCount(notifications = getCustomerNotifications()) {
  return notifications.filter((notification) => notification.unread).length;
}

export { customerWorkspaceChangeEvent as customerNotificationsChangeEvent } from "./customerWorkspace";
