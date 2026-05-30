import React, { useState } from "react";
import { Bell, Trash2, CheckCircle, AlertCircle, Info } from "lucide-react";

interface Notification {
  id: number;
  type: "INFO" | "ALERT" | "SUCCESS" | "WARNING";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const demoNotifications: Notification[] = [
  {
    id: 1,
    type: "SUCCESS",
    title: "Loan Approved",
    message: "Your car loan application has been approved. Amount: $38,500",
    timestamp: "2026-05-06T14:30:00",
    read: false
  },
  {
    id: 2,
    type: "INFO",
    title: "Monthly Statement",
    message: "Your May 2026 account statement is ready for review",
    timestamp: "2026-05-05T09:00:00",
    read: false
  },
  {
    id: 3,
    type: "ALERT",
    title: "Security Alert",
    message: "Login detected from new device. Verify this was you.",
    timestamp: "2026-05-04T18:15:00",
    read: true
  },
  {
    id: 4,
    type: "WARNING",
    title: "Document Verification Pending",
    message: "Please submit missing documents for your loan application",
    timestamp: "2026-05-03T10:45:00",
    read: true
  },
  {
    id: 5,
    type: "INFO",
    title: "New Offer Available",
    message: "You're eligible for a special investment account with higher rates",
    timestamp: "2026-05-02T11:20:00",
    read: true
  }
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(demoNotifications);
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");

  const handleDelete = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const handleMarkAsRead = (id: number) => {
    setNotifications(
      notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "SUCCESS":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "ALERT":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "WARNING":
        return <AlertCircle className="w-5 h-5 text-amber-500" />;
      default:
        return <Info className="w-5 h-5 text-sky-500" />;
    }
  };

  const getNotificationBorder = (type: string) => {
    switch (type) {
      case "SUCCESS": return "border-l-4 border-l-green-400";
      case "ALERT":   return "border-l-4 border-l-red-400";
      case "WARNING": return "border-l-4 border-l-amber-400";
      default:        return "border-l-4 border-l-sky-400";
    }
  };

  const filteredNotifications = filter === "UNREAD"
    ? notifications.filter(n => !n.read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <main className="page-shell bank-page" style={{
      background: `
        radial-gradient(circle at 0% 0%, rgba(59, 130, 246, 0.12), transparent 26%),
        radial-gradient(circle at 100% 0%, rgba(56, 189, 248, 0.1), transparent 24%),
        linear-gradient(180deg, #f8fbff 0%, #eef4fb 100%)
      `
    }}>
      {/* Header */}
      <section className="bank-card p-8" style={{
        background: `
          radial-gradient(circle at 10% 20%, rgba(147, 197, 253, 0.28), transparent 32%),
          linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(241, 247, 255, 0.95) 100%)
        `,
        border: "1px solid rgba(59, 130, 246, 0.2)",
        boxShadow: "0 12px 30px rgba(15, 23, 42, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9)"
      }}>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Bell className="w-7 h-7 text-sky-600" />
              <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
            </div>
            <p className="text-slate-500 text-sm">
              {unreadCount > 0
                ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                : "All caught up — no unread notifications"}
            </p>
          </div>
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-4 py-2 rounded-lg border border-red-200 bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors"
            >
              Clear All
            </button>
          )}
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(["ALL", "UNREAD"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              filter === f
                ? "bg-sky-600 text-white shadow-sm"
                : "bank-card text-slate-500 hover:text-slate-700"
            }`}
          >
            {f}
            {f === "UNREAD" && unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/30 text-xs">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="bank-card p-12 text-center" style={{
            background: "linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 250, 255, 0.95) 100%)",
            border: "1px solid rgba(59, 130, 246, 0.16)",
            boxShadow: "0 10px 22px rgba(3, 18, 37, 0.24)"
          }}>
            <Bell className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 text-lg font-medium">No notifications</p>
            <p className="text-slate-400 text-sm mt-1">
              {filter === "UNREAD" ? "You have no unread notifications." : "Your notification inbox is empty."}
            </p>
          </div>
        ) : (
          filteredNotifications.map(notification => (
            <div
              key={notification.id}
              onClick={() => handleMarkAsRead(notification.id)}
              className={`bank-card p-4 cursor-pointer transition-all hover:shadow-md ${getNotificationBorder(notification.type)}`}
              style={{
                background: "linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 250, 255, 0.95) 100%)",
                border: "1px solid rgba(59, 130, 246, 0.16)",
                opacity: !notification.read ? 1 : 0.75
              }}
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex-shrink-0">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className={`font-semibold text-sm ${notification.read ? "text-slate-500" : "text-slate-900"}`}>
                      {notification.title}
                    </h3>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!notification.read && (
                        <span className="w-2 h-2 rounded-full bg-sky-500 flex-shrink-0" />
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 mb-2 leading-relaxed">{notification.message}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(notification.timestamp).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(notification.id);
                  }}
                  className="p-2 rounded-lg hover:bg-red-50 transition-colors flex-shrink-0 group"
                  aria-label="Delete notification"
                >
                  <Trash2 className="w-4 h-4 text-slate-400 group-hover:text-red-500 transition-colors" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
