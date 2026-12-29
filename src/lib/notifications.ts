import { createAdminClient } from '@/lib/supabase/admin';

export type NotificationAudience = 'admin' | 'client';

export type NotificationCategory =
  | 'application'
  | 'career_job'
  | 'faq'
  | 'contact'
  | 'system';

export interface ConsoleNotification {
  id: string;
  audience?: NotificationAudience;
  category: NotificationCategory;
  title: string;
  body: string;
  href: string;
  is_read: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
}

export async function getConsoleNotifications(
  limit = 25,
  audience: NotificationAudience = 'admin'
): Promise<{
  items: ConsoleNotification[];
  unreadCount: number;
}> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from('console_notifications')
    .select('*')
    .eq('audience', audience)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('getConsoleNotifications error:', error.message);
    return { items: [], unreadCount: 0 };
  }

  const items = (data ?? []) as ConsoleNotification[];
  const unreadCount = items.filter((n) => !n.is_read).length;
  return { items, unreadCount };
}

export async function emitConsoleNotification(input: {
  audience?: NotificationAudience;
  category: NotificationCategory;
  title: string;
  body: string;
  href: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const admin = createAdminClient();
  const { error } = await admin.from('console_notifications').insert({
    audience: input.audience ?? 'admin',
    category: input.category,
    title: input.title,
    body: input.body,
    href: input.href,
    metadata: input.metadata ?? {},
  });

  if (error) {
    console.error('emitConsoleNotification error:', error.message);
  }
}