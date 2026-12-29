'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { ConsoleNotification, NotificationAudience } from '@/lib/notifications';
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from '@/app/(admin)/admin/notifications/actions';
import './console-notifications.css';

interface Props {
  initialItems: ConsoleNotification[];
  initialUnreadCount: number;
  audience?: NotificationAudience;
}

export function ConsoleNotificationBell({
  initialItems,
  initialUnreadCount,
  audience = 'admin',
}: Props) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<ConsoleNotification[]>(initialItems);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel('console-notifications-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'console_notifications' },
        (payload) => {
          const incoming = payload.new as ConsoleNotification;
          if (incoming.audience && incoming.audience !== audience) return;
          setItems((prev) => [incoming, ...prev].slice(0, 25));
          if (!incoming.is_read) {
            setUnreadCount((c) => c + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [audience]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  async function handleSelect(item: ConsoleNotification) {
    setOpen(false);
    if (!item.is_read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      await markNotificationReadAction(item.id);
    }
    router.push(item.href);
  }

  async function handleMarkAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    await markAllNotificationsReadAction();
  }

  return (
    <div ref={wrapRef} className="clx-notif-wrap">
      <button
        type="button"
        className="clx-notif-btn"
        aria-label="Console notifications"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="clx-notif-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="clx-notif-menu" role="menu">
          <div className="clx-notif-head">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className="clx-notif-link-btn"
                onClick={handleMarkAllRead}
              >
                Mark all read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="clx-notif-empty">No notifications yet.</div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                data-unread={!item.is_read}
                className="clx-notif-item"
                onClick={() => handleSelect(item)}
              >
                <div className="clx-notif-meta">
                  <span>{item.category.replace('_', ' ')}</span>
                  <span>
                    {new Date(item.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="clx-notif-title">{item.title}</div>
                <div className="clx-notif-body">{item.body}</div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}