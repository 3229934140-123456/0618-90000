import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ImagePlus,
  X,
  MapPin,
  Handshake,
  Truck,
  Check,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuthStore } from '../store/authStore';
import { conditionLabels } from '../../shared/types';
import type { Category, ItemCondition, TradeType } from '../../shared/types';

export default function Publish() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [condition, setCondition] = useState<ItemCondition>('good');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [tradeType, setTradeType] = useState<TradeType>('both');
  const [location, setLocation] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCategories();
    if (user?.location) {
      setLocation(user.location);
    }
  }, [isAuthenticated, user]);

  const fetchCategories = async () => {
    try {
      const data = await api.get<Category[]>('/categories');
      setCategories(data);
      if (data.length > 0) {
        setCategoryId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && images.length < 9) {
          setImages((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      alert('请填写物品标题');
      return;
    }
    if (!price || parseFloat(price) <= 0) {
      alert('请输入正确的价格');
      return;
    }
    if (!categoryId) {
      alert('请选择分类');
      return;
    }
    if (images.length === 0) {
      alert('请至少上传一张图片');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/items', {
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        condition,
        categoryId,
        images,
        tradeType,
        location: location.trim(),
      });
      alert('发布成功！');
      navigate('/');
    } catch (err: unknown) {
      const error = err as { message?: string };
      alert(error.message || '发布失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const conditionOptions: { value: ItemCondition; label: string; desc: string }[] = [
    { value: 'new', label: '全新', desc: '未拆封或几乎未使用' },
    { value: 'like-new', label: '几乎全新', desc: '使用次数极少' },
    { value: 'good', label: '成色良好', desc: '正常使用痕迹' },
    { value: 'fair', label: '有使用痕迹', desc: '明显使用痕迹但功能完好' },
    { value: 'poor', label: '成色较差', desc: '有磨损或小瑕疵' },
  ];

  return (
    <div className="min-h-screen bg-warm-50 pb-24">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-warm-100">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 rounded-full hover:bg-warm-100 transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="font-medium text-gray-800">发布闲置</h1>
            <div className="w-10" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 max-w-2xl">
        <div className="card p-5 mb-4">
          <h3 className="font-bold text-gray-800 mb-4">物品图片</h3>
          <div className="grid grid-cols-3 gap-3">
            {images.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
                {i === 0 && (
                  <div className="absolute bottom-1 left-1 badge bg-primary-500 text-white">
                    主图
                  </div>
                )}
              </div>
            ))}
            {images.length < 9 && (
              <label className="aspect-square rounded-xl border-2 border-dashed border-warm-300 flex flex-col items-center justify-center text-warm-400 cursor-pointer hover:border-primary-400 hover:text-primary-400 transition-colors">
                <ImagePlus className="w-8 h-8 mb-1" />
                <span className="text-xs">添加图片</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-2">
            最多上传 9 张图片，第一张为主图
          </p>
        </div>

        <div className="card p-5 mb-4">
          <h3 className="font-bold text-gray-800 mb-4">基本信息</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">物品标题 *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={50}
                placeholder="请输入物品名称，描述越清晰越容易卖出哦"
                className="input-base"
              />
              <p className="text-xs text-gray-400 mt-1 text-right">{title.length}/50</p>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1.5">物品描述</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
                placeholder="详细描述物品的使用情况、购买时间、转手原因等"
                rows={4}
                className="input-base resize-none"
              />
              <p className="text-xs text-gray-400 mt-1 text-right">
                {description.length}/500
              </p>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1.5">分类 *</label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategoryId(cat.id)}
                    className={`px-4 py-2 rounded-full text-sm transition-all ${
                      categoryId === cat.id
                        ? 'bg-primary-500 text-white'
                        : 'bg-warm-100 text-gray-600 hover:bg-warm-200'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1.5">成色 *</label>
              <div className="space-y-2">
                {conditionOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setCondition(opt.value)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                      condition === opt.value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-warm-200 hover:border-warm-300'
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-medium text-gray-800">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </div>
                    {condition === opt.value && (
                      <div className="w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5 mb-4">
          <h3 className="font-bold text-gray-800 mb-4">价格设置</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">期望售价 *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  ¥
                </span>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="input-base pl-8"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1.5">原价（选填）</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                  ¥
                </span>
                <input
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="0.00"
                  className="input-base pl-8"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5 mb-4">
          <h3 className="font-bold text-gray-800 mb-4">交易方式</h3>

          <div className="space-y-3">
            <button
              onClick={() => setTradeType('meetup')}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                tradeType === 'meetup'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-warm-200 hover:border-warm-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                tradeType === 'meetup' ? 'bg-primary-500 text-white' : 'bg-warm-100 text-gray-500'
              }`}>
                <Handshake className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-gray-800">同城面交</p>
                <p className="text-xs text-gray-500">当面验货，一手交钱一手交货</p>
              </div>
              {tradeType === 'meetup' && (
                <Check className="w-5 h-5 text-primary-500" />
              )}
            </button>

            <button
              onClick={() => setTradeType('shipping')}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                tradeType === 'shipping'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-warm-200 hover:border-warm-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                tradeType === 'shipping' ? 'bg-primary-500 text-white' : 'bg-warm-100 text-gray-500'
              }`}>
                <Truck className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-gray-800">快递寄送</p>
                <p className="text-xs text-gray-500">快递发货，平台担保交易</p>
              </div>
              {tradeType === 'shipping' && (
                <Check className="w-5 h-5 text-primary-500" />
              )}
            </button>

            <button
              onClick={() => setTradeType('both')}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                tradeType === 'both'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-warm-200 hover:border-warm-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                tradeType === 'both' ? 'bg-primary-500 text-white' : 'bg-warm-100 text-gray-500'
              }`}>
                <Check className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-gray-800">两种都可以</p>
                <p className="text-xs text-gray-500">让买家选择交易方式</p>
              </div>
              {tradeType === 'both' && (
                <Check className="w-5 h-5 text-primary-500" />
              )}
            </button>
          </div>
        </div>

        <div className="card p-5 mb-4">
          <h3 className="font-bold text-gray-800 mb-4">所在地区</h3>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="例如：北京市朝阳区望京"
              className="input-base pl-10"
            />
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-warm-100 md:relative md:mt-6 md:p-0 md:bg-transparent md:border-0">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full btn-primary py-3.5 text-base disabled:opacity-50"
          >
            {submitting ? '发布中...' : '立即发布'}
          </button>
        </div>
      </div>
    </div>
  );
}
