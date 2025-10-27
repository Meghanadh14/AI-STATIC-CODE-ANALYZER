import React, { useState, useEffect } from 'react';
import {
  Bell,
  X,
  CheckCircle,
  AlertTriangle,
  Info,
  AlertCircle,
  Download,
  Upload,
  Loader2,
  Clock,
  Settings,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
  progress?: number;
  persistent?: boolean;
}

interface NotificationCenterProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
  maxVisible?: number;
}

interface ToastNotificationProps {
  notification: Notification;
  onDismiss: (id: string) => void;
  onMarkAsRead: (id: string) => void;
}

const ToastNotification: React.FC<ToastNotificationProps> = ({
  notification,
  onDismiss,
  onMarkAsRead
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!notification.persistent) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onDismiss(notification.id), 300);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification.id, notification.persistent, onDismiss]);

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info': return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getBackgroundColor = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200';
      case 'error': return 'bg-red-50 border-red-200';
      case 'warning': return 'bg-yellow-50 border-yellow-200';
      case 'info': return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <div
      className={cn(
        'transition-all duration-300 transform',
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      )}
    >
      <div
        className={cn(
          'border rounded-lg p-3 shadow-lg max-w-sm',
          getBackgroundColor(notification.type)
        )}
        onClick={() => !notification.read && onMarkAsRead(notification.id)}
      >
        <div className="flex items-start space-x-2">
          {getIcon(notification.type)}
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm">{notification.title}</div>
            <div className="text-xs text-muted-foreground mt-1">
              {notification.message}
            </div>
            {notification.progress !== undefined && (
              <div className="mt-2">
                <Progress value={notification.progress} className="h-1" />
                <div className="text-xs text-muted-foreground mt-1">
                  {notification.progress}% complete
                </div>
              </div>
            )}
            {notification.action && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2 h-6 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  notification.action!.onClick();
                }}
              >
                {notification.action.label}
              </Button>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-5 h-5 p-0"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss(notification.id);
            }}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDismiss,
  onClearAll,
  maxVisible = 5
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;
  const visibleToasts = notifications
    .filter(n => !n.read)
    .slice(0, maxVisible);

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-3 w-3 text-green-500" />;
      case 'error': return <AlertCircle className="h-3 w-3 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-3 w-3 text-yellow-500" />;
      case 'info': return <Info className="h-3 w-3 text-blue-500" />;
    }
  };

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1 min ago';
    if (minutes < 60) return `${minutes} mins ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return '1 hour ago';
    if (hours < 24) return `${hours} hours ago`;
    
    return date.toLocaleDateString();
  };

  const groupedNotifications = notifications.reduce((groups, notification) => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const notificationDate = notification.timestamp.toDateString();
    
    let group = '';
    if (notificationDate === today) group = 'Today';
    else if (notificationDate === yesterday) group = 'Yesterday';
    else group = 'Earlier';
    
    if (!groups[group]) groups[group] = [];
    groups[group].push(notification);
    return groups;
  }, {} as Record<string, Notification[]>);

  return (
    <>
      {/* Toast notifications */}
      <div className="fixed top-4 right-4 space-y-2 z-50">
        {visibleToasts.map((notification) => (
          <ToastNotification
            key={notification.id}
            notification={notification}
            onDismiss={onDismiss}
            onMarkAsRead={onMarkAsRead}
          />
        ))}
      </div>

      {/* Notification center popover */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs flex items-center justify-center"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-80 p-0" align="end">
          <div className="p-3 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Notifications</h3>
              <div className="flex items-center space-x-1">
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-6"
                    onClick={onMarkAllAsRead}
                  >
                    Mark all read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-6 h-6 p-0"
                  onClick={onClearAll}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-6 h-6 p-0"
                >
                  <Settings className="h-3 w-3" />
                </Button>
              </div>
            </div>
            {unreadCount > 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
              </div>
            )}
          </div>

          <ScrollArea className="h-96">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No notifications</p>
              </div>
            ) : (
              <div className="p-0">
                {Object.entries(groupedNotifications).map(([group, groupNotifications]) => (
                  <div key={group}>
                    <div className="px-3 py-2 bg-muted/50 text-xs font-medium text-muted-foreground">
                      {group}
                    </div>
                    {groupNotifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={cn(
                          'px-3 py-2 hover:bg-accent/50 cursor-pointer border-l-2',
                          notification.read ? 'border-transparent' : 'border-blue-500 bg-blue-50/50'
                        )}
                        onClick={() => !notification.read && onMarkAsRead(notification.id)}
                      >
                        <div className="flex items-start space-x-2">
                          {getIcon(notification.type)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <div className={cn(
                                'text-sm',
                                notification.read ? 'text-muted-foreground' : 'font-medium'
                              )}>
                                {notification.title}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {formatTime(notification.timestamp)}
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {notification.message}
                            </div>
                            {notification.progress !== undefined && (
                              <div className="mt-2">
                                <Progress value={notification.progress} className="h-1" />
                                <div className="text-xs text-muted-foreground mt-1">
                                  {notification.progress}% complete
                                </div>
                              </div>
                            )}
                            {notification.action && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="mt-2 h-6 text-xs"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  notification.action!.onClick();
                                }}
                              >
                                {notification.action.label}
                              </Button>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-5 h-5 p-0 opacity-60 hover:opacity-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDismiss(notification.id);
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </PopoverContent>
      </Popover>
    </>
  );
};

// Hook for managing notifications
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
    return newNotification.id;
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const dismiss = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const updateProgress = (id: string, progress: number) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, progress } : n
    ));
  };

  return {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    dismiss,
    clearAll,
    updateProgress
  };
};