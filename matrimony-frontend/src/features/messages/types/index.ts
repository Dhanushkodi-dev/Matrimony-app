export interface Conversation {
  matchId: string;
  matchedAt: string;
  otherUser: {
    id: string;
    fullName: string;
    photos: string[];
    city?: string;
    occupation?: string;
  };
  latestMessage: {
    id: string;
    content: string;
    senderId: string;
    isRead: boolean;
    createdAt: string;
  } | null;
  unreadCount: number;
}

export interface MessageItem {
  _id: string;
  matchId: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}
