import React from 'react';
import { Bell, Check, Trash2, X, AlertCircle } from 'lucide-react';
import { PushNotification } from '../types';

interface NotificationCenterProps {
  notifications: PushNotification[];
  onRead: (id: string) => void;
  onReadAll: () => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onRead,
  onReadAll,
  onDelete,
  onClearAll,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div id="notification-sidebar" className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-[#1a0f2b] border-l border-purple-950/50 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-purple-950/40 flex items-center justify-between bg-[#23153c]">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-5 h-5 text-[#ea5b0c]" />
            {notifications.some(n => !n.read) && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
            )}
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">Thông báo hệ thống</h2>
          <span className="text-xs bg-purple-950 px-2 py-0.5 rounded-full text-purple-300 font-medium">
            {notifications.filter(n => !n.read).length} mới
          </span>
        </div>
        <button
          id="close-notifications-btn"
          onClick={onClose}
          className="p-1.5 hover:bg-purple-900/30 rounded-full transition-colors text-purple-300 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Control Actions */}
      {notifications.length > 0 && (
        <div className="px-4 py-2 bg-[#130922] border-b border-purple-950/20 flex justify-between text-xs text-purple-300">
          <button
            id="mark-all-read-btn"
            onClick={onReadAll}
            className="hover:text-white flex items-center gap-1 transition-colors"
          >
            <Check className="w-3.5 h-3.5 text-green-400" /> Đánh dấu đã đọc
          </button>
          <button
            id="clear-all-notifications-btn"
            onClick={onClearAll}
            className="hover:text-red-400 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Xóa tất cả
          </button>
        </div>
      )}

      {/* Notification List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {notifications.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-purple-400/60 py-12">
            <Bell className="w-12 h-12 mb-3 stroke-[1.5] text-purple-900/50" />
            <p className="text-sm">Không có thông báo nào mới</p>
            <p className="text-xs mt-1">Các giao dịch hoặc tin tức mới nhất sẽ hiển thị ở đây</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              id={`notification-item-${notification.id}`}
              key={notification.id}
              onClick={() => onRead(notification.id)}
              className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer relative group ${
                notification.read
                  ? 'bg-purple-950/20 border-purple-950/30 opacity-75'
                  : 'bg-purple-900/20 border-purple-500/30 shadow-md shadow-purple-500/5'
              }`}
            >
              {/* Unread Indicator Dot */}
              {!notification.read && (
                <span className="absolute top-4 left-3 w-2 h-2 bg-[#ea5b0c] rounded-full" />
              )}

              <div className={`pl-4 flex flex-col justify-between ${!notification.read ? 'border-l-2 border-[#ea5b0c]' : ''}`}>
                <div className="flex justify-between items-start gap-2">
                  <span className={`text-xs font-semibold uppercase tracking-wider ${
                    notification.type === 'transaction' ? 'text-green-400' :
                    notification.type === 'booking' ? 'text-blue-400' : 'text-purple-300'
                  }`}>
                    {notification.type === 'transaction' ? 'Giao dịch' :
                     notification.type === 'booking' ? 'Dịch vụ' : 'Hệ thống'}
                  </span>
                  <span className="text-[10px] text-purple-400/80 font-mono">
                    {notification.timestamp}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-white mt-1 group-hover:text-[#ea5b0c] transition-colors">
                  {notification.title}
                </h4>
                <p className="text-xs text-purple-200/80 mt-1 leading-relaxed">
                  {notification.message}
                </p>

                {/* Delete button (visible on hover) */}
                <button
                  id={`delete-notification-${notification.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(notification.id);
                  }}
                  className="absolute bottom-2 right-2 p-1 bg-purple-950 hover:bg-red-950 text-purple-400 hover:text-red-400 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                  title="Xóa thông báo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Branding */}
      <div className="p-4 border-t border-purple-950/40 bg-[#130922] text-center text-[10px] text-purple-500 font-medium">
        TPBank Digital Banking • Bảo mật & Tin cậy
      </div>
    </div>
  );
};

// Toast Notifications Component
interface ToastListProps {
  toasts: Array<{ id: string; title: string; message: string; type: 'success' | 'info' | 'warning' }>;
  onCloseToast: (id: string) => void;
}

export const ToastList: React.FC<ToastListProps> = ({ toasts, onCloseToast }) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          id={`toast-${toast.id}`}
          key={toast.id}
          className="pointer-events-auto bg-[#1b0a2f]/95 border-l-4 border-l-[#ea5b0c] border border-purple-500/20 text-white p-4 rounded-xl shadow-2xl flex items-start gap-3 backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300"
        >
          <div className="bg-[#ea5b0c]/10 p-1.5 rounded-lg text-[#ea5b0c] mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="text-sm font-bold text-white tracking-tight">{toast.title}</h5>
            <p className="text-xs text-purple-200/90 mt-1 leading-relaxed">{toast.message}</p>
          </div>
          <button
            id={`close-toast-${toast.id}`}
            onClick={() => onCloseToast(toast.id)}
            className="p-1 hover:bg-purple-900/30 rounded-full transition-colors text-purple-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
