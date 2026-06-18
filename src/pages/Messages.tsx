import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageCircle,
  ChevronRight,
  Send,
  ArrowLeft,
  ShoppingBag,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import type { Message } from '../../shared/types';

interface Conversation {
  id: string;
  otherUser: {
    id: number;
    nickname: string;
    avatar: string;
  };
  item?: {
    id: number;
    title: string;
    images: string[];
    price: number;
  };
  lastMessage: {
    content: string;
    type: string;
    createdAt: string;
  };
  unreadCount: number;
}

export default function Messages() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchConversations();
  }, [isAuthenticated]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages();
    }
  }, [selectedConversation]);

  const fetchConversations = async () => {
    try {
      const data = await api.get<Conversation[]>('/messages');
      setConversations(data);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    }
  };

  const fetchMessages = async () => {
    if (!selectedConversation) return;

    setLoading(true);
    try {
      const [otherUserId, itemId] = selectedConversation.id.split('-');
      const data = await api.get<Message[]>('/messages', {
        otherUserId,
        itemId,
      });
      setChatMessages(data);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const [otherUserId, itemId] = selectedConversation.id.split('-');

    try {
      await api.post<Message>('/messages', {
        receiverId: parseInt(otherUserId, 10),
        itemId: parseInt(itemId, 10),
        content: newMessage,
        type: 'text',
      });

      setNewMessage('');
      fetchMessages();
      fetchConversations();
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}小时前`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString();
  };

  if (selectedConversation) {
    return (
      <div className="min-h-screen bg-warm-50 flex flex-col">
        <div className="sticky top-0 z-30 bg-white border-b border-warm-100">
          <div className="container mx-auto px-4">
            <div className="flex items-center h-14 gap-3">
              <button
                onClick={() => setSelectedConversation(null)}
                className="p-2 -ml-2 rounded-full hover:bg-warm-100"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <img
                src={selectedConversation.otherUser.avatar}
                alt=""
                className="w-9 h-9 rounded-full"
              />
              <div className="flex-1 min-w-0">
                <h1 className="font-medium text-gray-800 truncate">
                  {selectedConversation.otherUser.nickname}
                </h1>
                {selectedConversation.item && (
                  <p className="text-xs text-gray-500 truncate">
                    关于：{selectedConversation.item.title}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {selectedConversation.item && (
          <div
            className="bg-white border-b border-warm-100 p-3 flex items-center gap-3 cursor-pointer hover:bg-warm-50"
            onClick={() => navigate(`/item/${selectedConversation.item?.id}`)}
          >
            <ShoppingBag className="w-5 h-5 text-primary-500" />
            <img
              src={selectedConversation.item.images[0]}
              alt=""
              className="w-12 h-12 rounded-lg object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-800 truncate">
                {selectedConversation.item.title}
              </p>
              <p className="text-primary-500 font-medium text-sm">
                ¥{selectedConversation.item.price}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="text-center py-8 text-gray-400">加载中...</div>
          ) : chatMessages.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>还没有消息，打个招呼吧~</p>
            </div>
          ) : (
            chatMessages.map((msg) => {
              const isMe = useAuthStore.getState().user?.id === msg.senderId;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMe && (
                    <img
                      src={msg.sender.avatar}
                      alt=""
                      className="w-8 h-8 rounded-full mr-2 flex-shrink-0"
                    />
                  )}
                  <div
                    className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                      isMe
                        ? 'bg-primary-500 text-white rounded-br-md'
                        : 'bg-white text-gray-700 rounded-bl-md shadow-sm'
                    }`}
                  >
                    {msg.type === 'offer' ? (
                      <div>
                        <p className="text-xs opacity-70 mb-1">
                          {isMe ? '我' : '对方'}出价
                        </p>
                        <p className="font-bold">¥{msg.offerPrice?.toFixed(0)}</p>
                      </div>
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}
                    <p
                      className={`text-[10px] mt-1 ${
                        isMe ? 'text-white/60' : 'text-gray-400'
                      }`}
                    >
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-warm-100 p-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="输入消息..."
              className="flex-1 px-4 py-2.5 bg-warm-50 border border-warm-200 rounded-full text-sm focus:outline-none focus:border-primary-400 focus:bg-white"
            />
            <button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className="p-2.5 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-50 pb-20 md:pb-8">
      <div className="bg-white border-b border-warm-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-14">
            <h1 className="text-lg font-bold text-gray-800">消息中心</h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4">
        {conversations.length > 0 ? (
          <div className="card divide-y divide-warm-100">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setSelectedConversation(conv)}
                className="p-4 flex items-center gap-3 cursor-pointer hover:bg-warm-50 transition-colors"
              >
                <div className="relative">
                  <img
                    src={conv.otherUser.avatar}
                    alt=""
                    className="w-12 h-12 rounded-full"
                  />
                  {conv.unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-xs rounded-full flex items-center justify-center px-1">
                      {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-800">
                      {conv.otherUser.nickname}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatTime(conv.lastMessage.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">
                    {conv.lastMessage.type === 'offer'
                      ? `[出价] ¥${conv.lastMessage.content}`
                      : conv.lastMessage.content}
                  </p>
                </div>

                <ChevronRight className="w-5 h-5 text-gray-300" />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <MessageCircle className="w-16 h-16 text-warm-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">暂无消息</p>
            <p className="text-sm text-gray-400">去逛逛，和卖家聊聊吧~</p>
          </div>
        )}
      </div>
    </div>
  );
}
