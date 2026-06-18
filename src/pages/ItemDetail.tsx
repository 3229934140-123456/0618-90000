import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ChevronLeft,
  Heart,
  Share2,
  Send,
  Handshake,
  Truck,
  MapPin,
  ShoppingCart,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import type { Item, Message, User } from '../../shared/types';
import ItemInfo from '../components/ItemInfo';
import SellerInfo from '../components/SellerInfo';

interface ItemDetail extends Item {
  isFavorited: boolean;
}

export default function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [showOfferInput, setShowOfferInput] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [selectedTradeType, setSelectedTradeType] = useState<'meetup' | 'shipping'>('meetup');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) {
      fetchItem();
    }
  }, [id]);

  useEffect(() => {
    if (item && isAuthenticated && user && item.sellerId !== user.id) {
      fetchMessages();
    }
  }, [item, isAuthenticated, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchItem = async () => {
    setLoading(true);
    try {
      const data = await api.get<ItemDetail>(`/items/${id}`);
      setItem(data);
      if (data.images.length > 0) {
        setOfferPrice(data.price.toString());
      }
    } catch (err) {
      console.error('Failed to fetch item:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!item || !user) return;
    try {
      const data = await api.get<Message[]>('/messages', {
        otherUserId: item.sellerId,
        itemId: item.id,
      });
      setMessages(data);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const data = await api.post<{ isFavorited: boolean }>(`/items/${id}/favorite`);
      if (item) {
        setItem({ ...item, isFavorited: data.isFavorited });
      }
    } catch (err) {
      console.error('Failed to favorite:', err);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !item || !user) return;

    const tempMsg: Message = {
      id: Date.now(),
      senderId: user.id,
      sender: user,
      receiverId: item.sellerId,
      receiver: item.seller,
      itemId: item.id,
      content: newMessage,
      type: 'text',
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setMessages([...messages, tempMsg]);
    setNewMessage('');

    try {
      await api.post<Message>('/messages', {
        receiverId: item.sellerId,
        itemId: item.id,
        content: newMessage,
        type: 'text',
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleSendOffer = async () => {
    if (!offerPrice || !item || !user) return;

    const price = parseFloat(offerPrice);
    if (isNaN(price) || price <= 0) return;

    const content = `我出价 ¥${price}`;
    const tempMsg: Message = {
      id: Date.now(),
      senderId: user.id,
      sender: user,
      receiverId: item.sellerId,
      receiver: item.seller,
      itemId: item.id,
      content,
      type: 'offer',
      offerPrice: price,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    setMessages([...messages, tempMsg]);
    setShowOfferInput(false);

    try {
      await api.post<Message>('/messages', {
        receiverId: item.sellerId,
        itemId: item.id,
        content,
        type: 'offer',
        offerPrice: price,
      });
    } catch (err) {
      console.error('Failed to send offer:', err);
    }
  };

  const handleBuy = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!item) return;

    try {
      const order = await api.post<{ id: number }>('/orders', {
        itemId: item.id,
        price: item.price,
        tradeType: selectedTradeType,
      });
      navigate(`/orders`);
    } catch (err) {
      alert('下单失败，请重试');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">物品不存在或已下架</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-50 pb-32 md:pb-8">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-warm-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-full hover:bg-warm-100 transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="font-medium text-gray-800">物品详情</h1>
            <div className="flex items-center gap-2">
              <button className="p-2 rounded-full hover:bg-warm-100 transition-colors">
                <Share2 className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="card overflow-hidden">
              <div className="relative aspect-square bg-warm-50">
                <img
                  src={item.images[currentImageIndex]}
                  alt={item.title}
                  className="w-full h-full object-contain"
                />
                {item.images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {item.images.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentImageIndex(i)}
                        className={`w-2 h-2 rounded-full transition-all ${
                          i === currentImageIndex ? 'bg-primary-500 w-6' : 'bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              {item.images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {item.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentImageIndex(i)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                        i === currentImageIndex ? 'border-primary-500' : 'border-transparent'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ItemInfo
              title={item.title}
              price={item.price}
              originalPrice={item.originalPrice}
              condition={item.condition}
              tradeType={item.tradeType}
              location={item.location}
              viewCount={item.viewCount}
              createdAt={item.createdAt}
            />

            <div className="card p-5">
              <h3 className="font-bold text-gray-800 mb-3">物品描述</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                {item.description || '卖家没有填写描述~'}
              </p>
            </div>

            {isAuthenticated && user && user.id !== item.sellerId && (
              <div className="card p-5">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-primary-500" />
                  留言议价
                </h3>

                <div className="bg-warm-50 rounded-2xl p-4 mb-4 max-h-64 overflow-y-auto">
                  {messages.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <p>还没有消息，快来和卖家聊聊吧~</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((msg) => {
                        const isMe = msg.senderId === user?.id;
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
                                  <p className="text-sm opacity-80 mb-1">
                                    {isMe ? '我' : '对方'}出价
                                  </p>
                                  <p className="font-bold text-lg">
                                    ¥{msg.offerPrice?.toFixed(0)}
                                  </p>
                                </div>
                              ) : (
                                <p className="text-sm">{msg.content}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                {showOfferInput ? (
                  <div className="flex gap-2 mb-3">
                    <div className="flex-1 relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                        ¥
                      </span>
                      <input
                        type="number"
                        value={offerPrice}
                        onChange={(e) => setOfferPrice(e.target.value)}
                        placeholder="输入出价金额"
                        className="w-full pl-8 pr-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:border-primary-400"
                      />
                    </div>
                    <button onClick={handleSendOffer} className="btn-primary px-4 py-2">
                      发送
                    </button>
                    <button
                      onClick={() => setShowOfferInput(false)}
                      className="btn-ghost px-4 py-2"
                    >
                      取消
                    </button>
                  </div>
                ) : null}

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowOfferInput(!showOfferInput)}
                    className="btn-outline text-sm py-2 px-4"
                  >
                    💰 我要出价
                  </button>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="输入消息..."
                      className="flex-1 px-4 py-2 border border-warm-200 rounded-full text-sm focus:outline-none focus:border-primary-400"
                    />
                    <button
                      onClick={handleSendMessage}
                      className="p-2.5 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <SellerInfo seller={item.seller} />

            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <ShieldCheck className="w-4 h-4 text-secondary-500" />
                <span>平台担保交易，安全有保障</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="w-4 h-4 text-secondary-500" />
                <span>确认收货后再放款给卖家</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-secondary-500" />
                <span>同城面交，当面验货更放心</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-warm-100 p-4 md:hidden z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={handleFavorite}
            className="flex flex-col items-center gap-0.5 p-2"
          >
            <Heart
              className={`w-6 h-6 ${
                item.isFavorited ? 'text-red-500 fill-red-500' : 'text-gray-400'
              }`}
            />
            <span className="text-xs text-gray-500">收藏</span>
          </button>

          <div className="flex-1 flex gap-2">
            {item.tradeType !== 'shipping' && (
              <button
                onClick={() => {
                  setSelectedTradeType('meetup');
                  setShowBuyModal(true);
                }}
                className="flex-1 btn-outline py-3 text-sm flex items-center justify-center gap-1"
              >
                <Handshake className="w-4 h-4" />
                面交
              </button>
            )}
            {item.tradeType !== 'meetup' && (
              <button
                onClick={() => {
                  setSelectedTradeType('shipping');
                  setShowBuyModal(true);
                }}
                className="flex-1 btn-outline py-3 text-sm flex items-center justify-center gap-1"
              >
                <Truck className="w-4 h-4" />
                快递
              </button>
            )}
            <button
              onClick={() => setShowBuyModal(true)}
              className="flex-1 btn-primary py-3 text-sm flex items-center justify-center gap-1"
            >
              <ShoppingCart className="w-4 h-4" />
              立即购买
            </button>
          </div>
        </div>
      </div>

      {showBuyModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center">
          <div className="bg-white w-full md:max-w-md rounded-t-3xl md:rounded-3xl p-6 animate-slide-up">
            <h3 className="text-lg font-bold text-gray-800 mb-4">确认购买</h3>

            <div className="flex gap-3 mb-6 p-3 bg-warm-50 rounded-2xl">
              <img
                src={item.images[0]}
                alt={item.title}
                className="w-20 h-20 rounded-xl object-cover"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-800 line-clamp-2 text-sm">
                  {item.title}
                </h4>
                <p className="text-primary-500 font-bold mt-1">¥{item.price}</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <p className="text-sm text-gray-500 mb-2">交易方式</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setSelectedTradeType('meetup')}
                  disabled={item.tradeType === 'shipping'}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    selectedTradeType === 'meetup'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-warm-200'
                  } ${item.tradeType === 'shipping' ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Handshake className="w-6 h-6 mx-auto mb-2 text-primary-500" />
                  <p className="font-medium text-sm">同城面交</p>
                  <p className="text-xs text-gray-500">当面验货</p>
                </button>
                <button
                  onClick={() => setSelectedTradeType('shipping')}
                  disabled={item.tradeType === 'meetup'}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    selectedTradeType === 'shipping'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-warm-200'
                  } ${item.tradeType === 'meetup' ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Truck className="w-6 h-6 mx-auto mb-2 text-primary-500" />
                  <p className="font-medium text-sm">快递寄送</p>
                  <p className="text-xs text-gray-500">送货上门</p>
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowBuyModal(false)}
                className="flex-1 btn-outline py-3"
              >
                取消
              </button>
              <button onClick={handleBuy} className="flex-1 btn-primary py-3">
                确认下单 ¥{item.price}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MessageCircle({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}
