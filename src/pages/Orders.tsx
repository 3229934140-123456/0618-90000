import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  MapPin,
  Handshake,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import { orderStatusLabels } from '../../shared/types';
import type { Order, OrderStatus } from '../../shared/types';

export default function Orders() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'buyer' | 'seller'>('buyer');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [activeTab, statusFilter, isAuthenticated]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = {
        role: activeTab,
      };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }

      const data = await api.get<Order[]>('/orders', params);
      setOrders(data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: number, status: string, extra?: Record<string, unknown>) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status, ...extra });
      fetchOrders();
    } catch (err: unknown) {
      const error = err as { message?: string };
      alert(error.message || '操作失败');
    }
  };

  const handleRefund = async (orderId: number) => {
    if (!confirm('确定要申请退款吗？')) return;
    try {
      await api.post(`/orders/${orderId}/refund`);
      fetchOrders();
    } catch (err: unknown) {
      const error = err as { message?: string };
      alert(error.message || '申请失败');
    }
  };

  const statusTabs: { label: string; value: OrderStatus | 'all' }[] = [
    { label: '全部', value: 'all' },
    { label: '待付款', value: 'pending' },
    { label: '待发货', value: 'paid' },
    { label: '待收货', value: 'shipped' },
    { label: '已完成', value: 'completed' },
    { label: '退款', value: 'refunding' },
  ];

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'paid':
        return <Package className="w-4 h-4" />;
      case 'shipped':
        return <Truck className="w-4 h-4" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'refunding':
        return <RefreshCw className="w-4 h-4" />;
      case 'refunded':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'paid':
        return 'text-blue-600 bg-blue-100';
      case 'shipped':
        return 'text-purple-600 bg-purple-100';
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'refunding':
        return 'text-orange-600 bg-orange-100';
      case 'refunded':
        return 'text-gray-600 bg-gray-100';
      case 'cancelled':
        return 'text-gray-600 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const renderActions = (order: Order) => {
    const isBuyer = activeTab === 'buyer';

    if (isBuyer) {
      switch (order.status) {
        case 'pending':
          return (
            <>
              <button
                onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                className="btn-ghost text-sm py-1.5 px-3"
              >
                取消订单
              </button>
              <button
                onClick={() => handleUpdateStatus(order.id, 'paid')}
                className="btn-primary text-sm py-1.5 px-4"
              >
                立即付款
              </button>
            </>
          );
        case 'paid':
          return (
            <button
              onClick={() => handleRefund(order.id)}
              className="btn-outline text-sm py-1.5 px-3"
            >
              申请退款
            </button>
          );
        case 'shipped':
          return (
            <>
              <button
                onClick={() => handleRefund(order.id)}
                className="btn-outline text-sm py-1.5 px-3"
              >
                申请退款
              </button>
              <button
                onClick={() => handleUpdateStatus(order.id, 'delivered')}
                className="btn-primary text-sm py-1.5 px-4"
              >
                确认收货
              </button>
            </>
          );
        case 'delivered':
          return (
            <>
              <button
                onClick={() => handleRefund(order.id)}
                className="btn-outline text-sm py-1.5 px-3"
              >
                申请退款
              </button>
              <button
                onClick={() => handleUpdateStatus(order.id, 'completed')}
                className="btn-primary text-sm py-1.5 px-4"
              >
                完成交易
              </button>
            </>
          );
        case 'completed':
          return (
            <button
              onClick={() => navigate(`/item/${order.itemId}`)}
              className="btn-outline text-sm py-1.5 px-3"
            >
              再次购买
            </button>
          );
        default:
          return null;
      }
    } else {
      switch (order.status) {
        case 'paid':
          return (
            <button
              onClick={() => handleUpdateStatus(order.id, 'shipped', { trackingNumber: 'SF' + Date.now() })}
              className="btn-primary text-sm py-1.5 px-4"
            >
              {order.tradeType === 'meetup' ? '确认赴约' : '确认发货'}
            </button>
          );
        case 'refunding':
          return (
            <>
              <button
                onClick={() => handleUpdateStatus(order.id, 'refunded')}
                className="btn-outline text-sm py-1.5 px-3"
              >
                同意退款
              </button>
              <button
                onClick={() => handleUpdateStatus(order.id, 'paid')}
                className="btn-primary text-sm py-1.5 px-4"
              >
                拒绝退款
              </button>
            </>
          );
        default:
          return null;
      }
    }
  };

  return (
    <div className="min-h-screen bg-warm-50 pb-20 md:pb-8">
      <div className="bg-white border-b border-warm-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-14">
            <h1 className="text-lg font-bold text-gray-800">我的交易</h1>
          </div>

          <div className="flex border-b border-warm-100">
            <button
              onClick={() => setActiveTab('buyer')}
              className={`flex-1 py-3 text-sm font-medium relative ${
                activeTab === 'buyer' ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              买入的
              {activeTab === 'buyer' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-primary-500 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('seller')}
              className={`flex-1 py-3 text-sm font-medium relative ${
                activeTab === 'seller' ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              卖出的
              {activeTab === 'seller' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-primary-500 rounded-full" />
              )}
            </button>
          </div>

          <div className="flex gap-1 py-3 overflow-x-auto">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-all ${
                  statusFilter === tab.value
                    ? 'bg-primary-500 text-white'
                    : 'bg-warm-100 text-gray-600 hover:bg-warm-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-4">
                <div className="flex gap-3">
                  <div className="w-20 h-20 rounded-xl img-placeholder" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-warm-100 rounded w-3/4" />
                    <div className="h-4 bg-warm-100 rounded w-1/2" />
                    <div className="h-6 bg-warm-100 rounded w-16 ml-auto" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="card overflow-hidden">
                <div className="px-4 py-3 border-b border-warm-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {order.tradeType === 'meetup' ? (
                      <Handshake className="w-4 h-4 text-primary-500" />
                    ) : (
                      <Truck className="w-4 h-4 text-secondary-500" />
                    )}
                    <span className="text-sm text-gray-500">
                      {order.tradeType === 'meetup' ? '同城面交' : '快递寄送'}
                    </span>
                  </div>
                  <span
                    className={`badge flex items-center gap-1 ${getStatusColor(order.status)}`}
                  >
                    {getStatusIcon(order.status)}
                    {orderStatusLabels[order.status]}
                  </span>
                </div>

                <div
                  className="p-4 flex gap-3 cursor-pointer hover:bg-warm-50 transition-colors"
                  onClick={() => navigate(`/item/${order.itemId}`)}
                >
                  <img
                    src={order.item.images[0]}
                    alt={order.item.title}
                    className="w-20 h-20 rounded-xl object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-1">
                      {order.item.title}
                    </h3>
                    <p className="text-primary-500 font-bold">¥{order.price.toFixed(0)}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 self-center" />
                </div>

                {order.meetupLocation && (
                  <div className="px-4 pb-3 flex items-center gap-2 text-sm text-gray-500">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{order.meetupLocation}</span>
                  </div>
                )}

                {order.trackingNumber && (
                  <div className="px-4 pb-3 flex items-center gap-2 text-sm text-gray-500">
                    <Truck className="w-4 h-4" />
                    <span>运单号：{order.trackingNumber}</span>
                  </div>
                )}

                <div className="px-4 py-3 bg-warm-50 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    下单时间：{new Date(order.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex gap-2">
                    {renderActions(order)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-warm-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">暂无订单</p>
            <button
              onClick={() => navigate('/')}
              className="text-primary-500 text-sm hover:underline"
            >
              去逛逛 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
