import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Search,
  CheckCheck,
  MessageSquare,
  Shield,
  RefreshCw,
  Heart,
  ArrowRight,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { messagesService } from '@/features/messages/api/messagesService';
import { getSocket, initializeSocket } from '../services/socket';
import { useAuthStore } from '../store/useAuthStore';

interface Conversation {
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

interface MessageItem {
  _id: string;
  matchId: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export const MessagesPage: React.FC = () => {
  const { user } = useAuthStore();
  const [searchParams] = useSearchParams();
  const matchIdParam = searchParams.get('matchId');
  const userParam = searchParams.get('user');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);

  // Initialize socket and load conversations
  useEffect(() => {
    const socket = initializeSocket();

    const fetchConversations = async () => {
      try {
        setLoadingChats(true);
        let targetMatchId = matchIdParam;

        if (userParam) {
          try {
            const startRes = await messagesService.startConversation(userParam);
            if (startRes?.conversation?.matchId || (startRes as any)?.matchId) {
              targetMatchId = startRes?.conversation?.matchId || (startRes as any)?.matchId;
            }
          } catch (err) {
            console.error('Failed to initialize conversation', err);
          }
        }

        const resData = await messagesService.getConversations();
        const list = resData?.conversations || (resData as any) || [];
        setConversations(list || []);

        if (targetMatchId && list && list.length > 0) {
          const matched = list.find((c: Conversation) => c.matchId === targetMatchId);
          if (matched) {
            setActiveChat(matched);
            return;
          }
        }

        if (list && list.length > 0) {
          setActiveChat(list[0]);
        }
      } catch (err) {
        console.error('Failed to load conversations', err);
      } finally {
        setLoadingChats(false);
      }
    };

    fetchConversations();

    // Listen for global direct messages
    const handleDirectMessage = (msg: MessageItem) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.matchId === msg.matchId
            ? {
              ...c,
              latestMessage: {
                id: msg._id,
                content: msg.content,
                senderId: msg.senderId,
                isRead: msg.isRead,
                createdAt: msg.createdAt,
              },
              unreadCount: c.matchId === activeChat?.matchId ? c.unreadCount : c.unreadCount + 1,
            }
            : c,
        ),
      );
    };

    socket.on('directMessage', handleDirectMessage);

    return () => {
      socket.off('directMessage', handleDirectMessage);
    };
  }, []);

  // When activeChat changes, join room, load history from MongoDB, mark as read
  useEffect(() => {
    if (!activeChat) return;

    const socket = getSocket();
    socket?.emit('joinMatch', { matchId: activeChat.matchId });

    const loadHistory = async () => {
      try {
        setLoadingMessages(true);
        const data = await messagesService.getMessages(activeChat.matchId);
        setMessages(data?.messages || []);

        // Mark read in DB
        await messagesService.markAsRead(activeChat.matchId);
        socket?.emit('markRead', { matchId: activeChat.matchId });

        // Update local unread counter
        setConversations((prev) =>
          prev.map((c) => (c.matchId === activeChat.matchId ? { ...c, unreadCount: 0 } : c)),
        );
      } catch (err) {
        console.error('Failed to load message history from DB', err);
      } finally {
        setLoadingMessages(false);
      }
    };

    loadHistory();

    // Socket listener for new messages in this match room
    const handleNewMessage = (msg: MessageItem) => {
      if (msg.matchId === activeChat.matchId) {
        setMessages((prev) => [...prev, msg]);
        // Auto mark as read if currently in this chat
        if (msg.senderId !== user?.id) {
          messagesService.markAsRead(activeChat.matchId);
          socket?.emit('markRead', { matchId: activeChat.matchId });
        }
      }
    };

    const handleMessagesRead = (payload: { matchId: string; readerId: string }) => {
      if (payload.matchId === activeChat.matchId) {
        setMessages((prev) =>
          prev.map((m) => (m.senderId === user?.id ? { ...m, isRead: true } : m)),
        );
      }
    };

    const handleUserTyping = (payload: { matchId: string; userId: string; isTyping: boolean }) => {
      if (payload.matchId === activeChat.matchId && payload.userId !== user?.id) {
        setIsOtherTyping(payload.isTyping);
      }
    };

    socket?.on('newMessage', handleNewMessage);
    socket?.on('messagesRead', handleMessagesRead);
    socket?.on('userTyping', handleUserTyping);

    return () => {
      socket?.emit('leaveMatch', { matchId: activeChat.matchId });
      socket?.off('newMessage', handleNewMessage);
      socket?.off('messagesRead', handleMessagesRead);
      socket?.off('userTyping', handleUserTyping);
    };
  }, [activeChat?.matchId, user?.id]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOtherTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeChat) return;

    const content = messageText.trim();
    setMessageText('');

    const socket = getSocket();

    // Send via WebSocket
    if (socket && socket.connected) {
      socket.emit('sendMessage', {
        matchId: activeChat.matchId,
        content,
        senderId: user?.id,
      });
    } else {
      // HTTP fallback
      try {
        const saved = await messagesService.sendMessage(activeChat.matchId, content);
        setMessages((prev) => [...prev, (saved as any)?.message || saved]);
      } catch (err) {
        console.error('Failed to send message', err);
      }
    }

    // Stop typing
    socket?.emit('typing', { matchId: activeChat.matchId, isTyping: false });
  };

  const handleTypingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);
    if (!activeChat) return;

    const socket = getSocket();
    socket?.emit('typing', { matchId: activeChat.matchId, isTyping: true });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket?.emit('typing', { matchId: activeChat.matchId, isTyping: false });
    }, 1500);
  };

  const filteredConversations = conversations.filter((c) =>
    c.otherUser.fullName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-red-800" />
            Messages & Communication
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time chat secured with WebSocket and verified matrimonial matches.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden h-[75vh] flex flex-col md:flex-row">
        {/* Sidebar */}
        <div className="w-full md:w-80 border-r border-slate-100 flex flex-col bg-slate-50/40">
          <div className="p-4 border-b border-slate-100 bg-white">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-red-600"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingChats ? (
              <div className="flex justify-center py-12">
                <RefreshCw className="w-6 h-6 animate-spin text-red-800" />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-xs">
                <Heart className="w-8 h-8 text-amber-400 mx-auto mb-2 opacity-70" />
                <p className="font-semibold text-slate-700">No conversations yet</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  When you send or accept an interest, mutual chat is unlocked here.
                </p>
                <Link
                  to="/interests"
                  className="mt-3 inline-flex items-center gap-1 text-red-800 font-bold hover:underline"
                >
                  View Interests <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              filteredConversations.map((chat) => {
                const photo =
                  chat.otherUser.photos && chat.otherUser.photos.length > 0
                    ? chat.otherUser.photos[0]
                    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100';

                const isSelected = activeChat?.matchId === chat.matchId;

                return (
                  <div
                    key={chat.matchId}
                    onClick={() => setActiveChat(chat)}
                    className={`p-3.5 flex items-center gap-3 cursor-pointer transition ${isSelected
                      ? 'bg-red-50/80 border-r-4 border-red-800'
                      : 'hover:bg-slate-100/60'
                      }`}
                  >
                    <div className="relative">
                      <img
                        src={photo}
                        alt={chat.otherUser.fullName}
                        className="w-11 h-11 rounded-full object-cover border border-amber-200"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <h2 className="text-xs font-bold text-slate-800 truncate">
                          {chat.otherUser.fullName}
                        </h2>
                        {chat.latestMessage && (
                          <span className="text-[10px] text-slate-400">
                            {new Date(chat.latestMessage.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {chat.latestMessage?.content || 'Match connection established'}
                      </p>
                    </div>
                    {chat.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-red-800 text-white rounded-full text-[10px] font-bold flex items-center justify-center shrink-0">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white">
          {activeChat ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <img
                    src={
                      activeChat.otherUser.photos?.[0] ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                    }
                    alt={activeChat.otherUser.fullName}
                    className="w-10 h-10 rounded-full object-cover border border-amber-200"
                  />
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">
                      {activeChat.otherUser.fullName}
                    </h2>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2">
                      <span>{activeChat.otherUser.city || 'Verified Member'}</span>
                      {isOtherTyping && (
                        <span className="text-emerald-600 font-semibold italic animate-pulse">
                          typing...
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    <Shield className="w-3 h-3 text-emerald-600" />
                    Mutual Match Verified
                  </div>
                </div>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FCFBF8]">
                {loadingMessages ? (
                  <div className="flex justify-center py-12">
                    <RefreshCw className="w-6 h-6 animate-spin text-red-800" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    <p>Start conversation with {activeChat.otherUser.fullName}.</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Traditional greetings like "Vanakkam" or "Namaste" are great ice-breakers!
                    </p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === user?.id;
                    return (
                      <div
                        key={m._id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-xs sm:text-sm shadow-xs ${isMe
                            ? 'bg-red-800 text-white rounded-br-xs'
                            : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                            }`}
                        >
                          <p className="break-words">{m.content}</p>
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 px-1">
                          <span>
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {isMe && (
                            <CheckCheck
                              className={`w-3.5 h-3.5 ${m.isRead ? 'text-sky-500' : 'text-slate-400'
                                }`}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                {/* <div ref={messagesEndRef} /> */}
              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-slate-100 flex items-center gap-2 bg-white"
              >
                <input
                  type="text"
                  placeholder="Type a respectful message..."
                  value={messageText}
                  onChange={handleTypingChange}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-red-700"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="p-2.5 bg-red-800 text-white rounded-xl hover:bg-red-900 disabled:opacity-40 transition shadow-xs"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <MessageSquare className="w-12 h-12 text-amber-300 mb-2" />
              <h3 className="text-sm font-bold text-slate-700">No Conversation Selected</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Select a match from the left sidebar to start chatting.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
