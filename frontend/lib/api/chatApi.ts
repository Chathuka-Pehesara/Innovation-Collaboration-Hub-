import { api } from '@/lib/api';
import { Message, Notification } from '../../types/chat';

// GET /chats/team/:teamId/messages
export const getTeamMessages = async (teamId: string, _userId: string, before?: string): Promise<Message[]> => {
  const response = await api.get(`/chats/team/${teamId}/messages`, {
    params: { before },
  });
  return response.data;
};

// POST /chats/team/:teamId/messages
export const sendTeamMessage = async (teamId: string, _userId: string, content: string): Promise<Message> => {
  const response = await api.post(`/chats/team/${teamId}/messages`, { content });
  return response.data;
};

// GET /chats/dm/:userId/messages
export const getDMMessages = async (_activeUserId: string, targetUserId: string, before?: string): Promise<Message[]> => {
  const response = await api.get(`/chats/dm/${targetUserId}/messages`, {
    params: { before },
  });
  return response.data;
};

// POST /chats/dm/:userId/messages
export const sendDMMessage = async (_activeUserId: string, targetUserId: string, content: string): Promise<Message> => {
  const response = await api.post(`/chats/dm/${targetUserId}/messages`, { content });
  return response.data;
};

// POST /chats/:chatId/files
export const uploadChatFile = async (chatId: string, _userId: string, file: File): Promise<Message> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post(`/chats/${chatId}/files`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// GET /notifications/:userId
export const getNotifications = async (userId: string): Promise<Notification[]> => {
  const response = await api.get(`/notifications/${userId}`);
  return response.data;
};

// PUT /notifications/:userId/:notifId/read
export const markNotificationRead = async (userId: string, notifId: string): Promise<Notification> => {
  const response = await api.put(`/notifications/${userId}/${notifId}/read`);
  return response.data;
};

// PUT /notifications/:userId/read-all
export const markNotificationsAllRead = async (userId: string): Promise<void> => {
  await api.put(`/notifications/${userId}/read-all`);
};
