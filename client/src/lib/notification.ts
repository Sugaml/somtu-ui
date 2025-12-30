export interface NotificationQueryParams {
  page?: number;
  size?: number;
  is_read?: boolean;
  type?: string;
}

export interface NotificationItem {
  id?: string;
  userId?: string | number;
  title: string;
  description?: string | null;
  module?: string | null;
  action?: string | null;
  type?: string | null;
  isRead: boolean;
  createdAt?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;


export const fetchNotifications = async (
  params: NotificationQueryParams,
  token: string
): Promise<{ notifications: NotificationItem[]; total: number }> => {
  const url = new URL(`${API_BASE_URL}/notifications`);

  if (params.page) url.searchParams.append("page", params.page.toString());
  if (params.size) url.searchParams.append("size", params.size.toString());
  if (params.is_read !== undefined) url.searchParams.append("is_read", String(params.is_read));
  if (params.type) url.searchParams.append("type", params.type);

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) throw new Error("Failed to fetch notifications");

  const json = await response.json();

  return {
    notifications: (json.data || []).map((item: any): NotificationItem => ({
      id: item.id,
      userId: item.user_id ?? item.userId,
      title: item.title,
      description: item.description ?? null,
      module: item.module ?? null,
      action: item.action ?? null,
      type: item.type ?? null,
      isRead: item.is_read ?? item.isRead ?? false,
      createdAt: item.created_at ?? item.createdAt,
    })),
    total: json.count ?? (json.data ? json.data.length : 0),
  };
};

export const markAllNotificationsRead = async (token: string): Promise<void> => {
  const url = new URL(`${API_BASE_URL}/notifications/read-all`);
  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) throw new Error("Failed to mark all notifications as read");
};