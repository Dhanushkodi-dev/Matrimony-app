import { useState, useEffect, useCallback, useRef } from 'react';
import { messagesService } from '../api/messagesService';
import { getSocket, initializeSocket } from '@/services/socket';
import type { Conversation, MessageItem } from '../types';

export const useMessages = (initialMatchId?: string | null, targetUserId?: string | null) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loadingChats, setLoadingChats] = useState<boolean>(true);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const activeChatRef = useRef<Conversation | null>(null);
  activeChatRef.current = activeChat;

  // 1. Load all user conversations
  const loadConversations = useCallback(async () => {
    setLoadingChats(true);
    setError(null);
    try {
      const res = await messagesService.getConversations();
      const list = res?.conversations || [];
      setConversations(list);
      return list;
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load conversations');
      return [];
    } finally {
      setLoadingChats(false);
    }
  }, []);

  // 2. Select conversation and load messages
  const selectConversation = useCallback(async (conv: Conversation) => {
    setActiveChat(conv);
    setLoadingMessages(true);
    try {
      const res = await messagesService.getMessages(conv.matchId);
      setMessages(res?.messages || []);
      // Mark as read
      await messagesService.markAsRead(conv.matchId);
      setConversations((prev) =>
        prev.map((c) => (c.matchId === conv.matchId ? { ...c, unreadCount: 0 } : c))
      );
    } catch (err: any) {
      console.error('Failed to load messages', err);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  // 3. Send message
  const sendMessage = async (content: string) => {
    if (!activeChat || !content.trim()) return null;
    const text = content.trim();
    try {
      // Optimistic message
      const tempId = `temp-${Date.now()}`;
      const optimisticMsg: MessageItem = {
        _id: tempId,
        matchId: activeChat.matchId,
        senderId: 'current-user',
        receiverId: activeChat.otherUser.id,
        content: text,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimisticMsg]);

      // Emit via socket if available
      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit('sendMessage', {
          matchId: activeChat.matchId,
          content: text,
        });
      }

      // Persist via HTTP
      const res = await messagesService.sendMessage(activeChat.matchId, text);
      if (res?.message) {
        setMessages((prev) =>
          prev.map((m) => (m._id === tempId ? res.message : m))
        );
      }
      return res;
    } catch (err) {
      console.error('Failed to send message', err);
      throw err;
    }
  };

  // Socket initialization and event listeners
  useEffect(() => {
    const socket = initializeSocket();

    const handleNewMessage = (msg: MessageItem) => {
      if (activeChatRef.current && activeChatRef.current.matchId === msg.matchId) {
        setMessages((prev) => [...prev, msg]);
        messagesService.markAsRead(msg.matchId);
      } else {
        setConversations((prev) =>
          prev.map((c) =>
            c.matchId === msg.matchId
              ? {
                  ...c,
                  unreadCount: (c.unreadCount || 0) + 1,
                  latestMessage: {
                    id: msg._id,
                    content: msg.content,
                    senderId: msg.senderId,
                    isRead: false,
                    createdAt: msg.createdAt,
                  },
                }
              : c
          )
        );
      }
    };

    socket.on('newMessage', handleNewMessage);

    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, []);

  // Initial load
  useEffect(() => {
    loadConversations().then(async (list) => {
      if (initialMatchId) {
        const found = list.find((c) => c.matchId === initialMatchId);
        if (found) {
          selectConversation(found);
          return;
        }
      }
      if (targetUserId) {
        try {
          const res = await messagesService.startConversation(targetUserId);
          if (res?.conversation) {
            setConversations((prev) => [res.conversation, ...prev]);
            selectConversation(res.conversation);
            return;
          }
        } catch (e) {
          console.error(e);
        }
      }
      if (list.length > 0 && !activeChatRef.current) {
        selectConversation(list[0]);
      }
    });
  }, [loadConversations, initialMatchId, targetUserId, selectConversation]);

  return {
    conversations,
    activeChat,
    messages,
    loadingChats,
    loadingMessages,
    error,
    selectConversation,
    sendMessage,
    refetchConversations: loadConversations,
  };
};

export default useMessages;
