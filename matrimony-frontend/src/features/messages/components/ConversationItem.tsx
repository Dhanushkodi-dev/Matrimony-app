import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Conversation } from '../types';

export interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive,
  onClick,
}) => {
  const photo =
    conversation.otherUser.photos && conversation.otherUser.photos.length > 0
      ? conversation.otherUser.photos[0]
      : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full p-3.5 flex items-center gap-3 text-left transition-colors border-b border-slate-100/80 cursor-pointer ${
        isActive ? 'bg-red-50/70 border-l-4 border-l-[#B22222]' : 'hover:bg-slate-50'
      }`}
    >
      <div className="relative">
        <Avatar className="w-12 h-12 rounded-full border border-slate-200">
          <AvatarImage src={photo} alt={conversation.otherUser.fullName} className="object-cover" />
          <AvatarFallback>
            {conversation.otherUser.fullName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="w-3 h-3 bg-emerald-500 border-2 border-white rounded-full absolute bottom-0 right-0" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <h4 className="font-bold text-xs text-slate-900 truncate">
            {conversation.otherUser.fullName}
          </h4>
          {conversation.latestMessage && (
            <span className="text-[10px] text-slate-400 shrink-0">
              {new Date(conversation.latestMessage.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-slate-500 truncate">
            {conversation.latestMessage?.content || 'Started conversation'}
          </p>
          {conversation.unreadCount > 0 && (
            <Badge variant="royal" className="text-[10px] h-4.5 px-1.5 rounded-full font-bold">
              {conversation.unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </button>
  );
};

export default ConversationItem;
