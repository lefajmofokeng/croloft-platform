import { getConsoleNotifications } from '@/lib/notifications';
import { ConsoleNotificationBell } from './console-notification-bell';

export async function ConsoleHeaderNotifications() {
  const { items, unreadCount } = await getConsoleNotifications(25);
  return (
    <ConsoleNotificationBell
      initialItems={items}
      initialUnreadCount={unreadCount}
    />
  );
}