import React, { useEffect, useState } from 'react';
import { getNotifications, markNotificationRead } from '../services/api';
import './Notifications.css';

export default function Notifications() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getNotifications()
      .then((d) => setItems(d.notifications || []))
      .catch(() => setError('Could not load notifications.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleRead(id) {
    try {
      await markNotificationRead(id);
      setItems((prev) =>
        prev.map((n) => n.notification_id === id ? { ...n, status: 'Read' } : n)
      );
    } catch (_) {}
  }

  async function markAllRead() {
    const unread = items.filter((n) => n.status === 'Unread');
    await Promise.all(unread.map((n) => markNotificationRead(n.notification_id)));
    setItems((prev) => prev.map((n) => ({ ...n, status: 'Read' })));
  }

  const unreadCount = items.filter((n) => n.status === 'Unread').length;

  return (
    <div className="notif-page">
      <div className="notif-page-header">
        <div>
          <h1>Notifications</h1>
          {unreadCount > 0 && (
            <p className="notif-count">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button className="btn-ghost" onClick={markAllRead}>
            Mark all as read
          </button>
        )}
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading && (
        <div className="notif-loading">
          <span className="spinner" />
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="card notif-empty">
          <p>No notifications yet.</p>
          <p className="notif-empty-sub">
            Notifications appear here when your burnout risk reaches Moderate or High.
          </p>
        </div>
      )}

      <div className="notif-list">
        {items.map((n) => (
          <div
            key={n.notification_id}
            className={`notif-card card ${n.status === 'Unread' ? 'unread' : 'read'}`}
          >
            <div className="notif-card-body">
              {n.status === 'Unread' && <span className="notif-dot" />}
              <div>
                <p className="notif-msg">{n.message}</p>
                <p className="notif-time">{formatTime(n.created_at)}</p>
              </div>
            </div>
            {n.status === 'Unread' && (
              <button
                className="notif-read-btn"
                onClick={() => handleRead(n.notification_id)}
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function formatTime(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString('en-KE', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch (_) {
    return ts;
  }
}
