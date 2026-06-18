import { getDb, initDatabase } from './database.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

initDatabase();
const db = getDb();

const categories = [
  { id: 1, name: '家电', icon: 'tv' },
  { id: 2, name: '服装', icon: 'shirt' },
  { id: 3, name: '书籍', icon: 'book-open' },
  { id: 4, name: '玩具', icon: 'gamepad-2' },
  { id: 5, name: '数码', icon: 'smartphone' },
  { id: 6, name: '家居', icon: 'sofa' },
  { id: 7, name: '母婴', icon: 'baby' },
  { id: 8, name: '运动', icon: 'dumbbell' },
];

const users = [
  {
    id: 1,
    username: 'zhangsan',
    password: '123456',
    nickname: '张三',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan',
    phone: '13800138001',
    creditScore: 92,
    tradeCount: 28,
    bio: '热爱生活，喜欢分享闲置物品的邻居~',
    location: '朝阳区望京',
  },
  {
    id: 2,
    username: 'lisi',
    password: '123456',
    nickname: '李四',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi',
    phone: '13800138002',
    creditScore: 85,
    tradeCount: 15,
    bio: '断舍离中，欢迎来逛逛我的小铺',
    location: '海淀区中关村',
  },
  {
    id: 3,
    username: 'wangwu',
    password: '123456',
    nickname: '王五',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu',
    phone: '13800138003',
    creditScore: 78,
    tradeCount: 8,
    bio: '新手卖家，请多关照',
    location: '西城区金融街',
  },
  {
    id: 4,
    username: 'zhaoliu',
    password: '123456',
    nickname: '赵六',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaoliu',
    phone: '13800138004',
    creditScore: 95,
    tradeCount: 42,
    bio: '资深闲置达人，诚信交易~',
    location: '东城区王府井',
  },
  {
    id: 5,
    username: 'test',
    password: '123456',
    nickname: '测试用户',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test',
    phone: '13800138000',
    creditScore: 80,
    tradeCount: 3,
    bio: '这是一个测试账号',
    location: '丰台区丽泽',
  },
];

const items = [
  {
    id: 1,
    title: '小米空气净化器Pro H',
    description: '9成新小米空气净化器，用了不到半年，滤芯还很新，除甲醛除PM2.5效果都很好。搬家带不走，低价出。',
    price: 1299,
    originalPrice: 1999,
    condition: 'like-new',
    categoryId: 1,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600',
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600',
    ]),
    sellerId: 1,
    tradeType: 'both',
    location: '朝阳区望京',
    latitude: 39.9908,
    longitude: 116.4734,
    viewCount: 156,
    status: 'active',
  },
  {
    id: 2,
    title: '优衣库羽绒服 男款L码',
    description: '穿过两次的优衣库轻薄羽绒服，黑色L码，保暖性很好，没洗过，几乎全新。去年冬天买的，今年胖了穿不下了。',
    price: 299,
    originalPrice: 599,
    condition: 'like-new',
    categoryId: 2,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600',
    ]),
    sellerId: 2,
    tradeType: 'shipping',
    location: '海淀区中关村',
    latitude: 39.9832,
    longitude: 116.3166,
    viewCount: 89,
    status: 'active',
  },
  {
    id: 3,
    title: '《三体》全集 刘慈欣',
    description: '三体三部曲，科幻神作！书很新，只有第一本看了几遍，后两本几乎没翻过。喜欢科幻的朋友不要错过~',
    price: 68,
    originalPrice: 138,
    condition: 'good',
    categoryId: 3,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600',
    ]),
    sellerId: 1,
    tradeType: 'both',
    location: '朝阳区望京',
    latitude: 39.9908,
    longitude: 116.4734,
    viewCount: 234,
    status: 'active',
  },
  {
    id: 4,
    title: 'Switch OLED 日版 95新',
    description: '去年买的Switch OLED，白色，日版，成色很新，没怎么玩过。带原装充电器和底座，送两个游戏卡带。',
    price: 1899,
    originalPrice: 2599,
    condition: 'like-new',
    categoryId: 4,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=600',
      'https://images.unsplash.com/photo-1612801799890-4ba4760b6590?w=600',
    ]),
    sellerId: 4,
    tradeType: 'both',
    location: '东城区王府井',
    latitude: 39.9151,
    longitude: 116.4039,
    viewCount: 312,
    status: 'active',
  },
  {
    id: 5,
    title: 'iPhone 13 Pro 256G 远峰蓝',
    description: '自用iPhone 13 Pro，256G，远峰蓝色，电池健康度86%。一直戴壳贴膜，屏幕完美。因换手机出，发票配件齐全。',
    price: 3999,
    originalPrice: 8999,
    condition: 'good',
    categoryId: 5,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=600',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600',
    ]),
    sellerId: 3,
    tradeType: 'meetup',
    location: '西城区金融街',
    latitude: 39.9129,
    longitude: 116.3634,
    viewCount: 445,
    status: 'active',
  },
  {
    id: 6,
    title: '北欧风实木餐桌椅套装',
    description: '北欧风格实木餐桌加四把椅子，浅胡桃木色，用了一年多，质量很好。搬家放不下，便宜出。需自提。',
    price: 899,
    originalPrice: 1999,
    condition: 'good',
    categoryId: 6,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600',
    ]),
    sellerId: 2,
    tradeType: 'meetup',
    location: '海淀区中关村',
    latitude: 39.9832,
    longitude: 116.3166,
    viewCount: 67,
    status: 'active',
  },
  {
    id: 7,
    title: '婴儿推车 好孩子品牌',
    description: '好孩子牌婴儿推车，可坐可躺，双向推行，轻便折叠。宝宝大了用不上了，8成新，送蚊帐和雨罩。',
    price: 350,
    originalPrice: 899,
    condition: 'good',
    categoryId: 7,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1544466956-f349ebf5ebf0?w=600',
    ]),
    sellerId: 4,
    tradeType: 'both',
    location: '东城区王府井',
    latitude: 39.9151,
    longitude: 116.4039,
    viewCount: 78,
    status: 'active',
  },
  {
    id: 8,
    title: '迪卡侬山地自行车',
    description: '迪卡侬买的山地车，27.5寸，24速，骑了半年多。因工作调动不怎么骑了，成色很好，送车锁和头盔。',
    price: 699,
    originalPrice: 1299,
    condition: 'like-new',
    categoryId: 8,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=600',
    ]),
    sellerId: 1,
    tradeType: 'meetup',
    location: '朝阳区望京',
    latitude: 39.9908,
    longitude: 116.4734,
    viewCount: 123,
    status: 'active',
  },
  {
    id: 9,
    title: '戴森吸尘器 V8',
    description: '戴森V8无线吸尘器，配吸头齐全，吸力强劲。用了两年多，电池还能用半小时左右。搬家出。',
    price: 899,
    originalPrice: 2990,
    condition: 'fair',
    categoryId: 1,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
    ]),
    sellerId: 5,
    tradeType: 'shipping',
    location: '丰台区丽泽',
    latitude: 39.8561,
    longitude: 116.3357,
    viewCount: 201,
    status: 'active',
  },
  {
    id: 10,
    title: 'Kindle Paperwhite 4',
    description: 'Kindle Paperwhite第4代，8G，黑色，带皮套。阅读神器，墨水屏不伤眼。现在看手机多了很少用。',
    price: 450,
    originalPrice: 998,
    condition: 'good',
    categoryId: 3,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1568667256549-094345857637?w=600',
    ]),
    sellerId: 2,
    tradeType: 'both',
    location: '海淀区中关村',
    latitude: 39.9832,
    longitude: 116.3166,
    viewCount: 167,
    status: 'active',
  },
  {
    id: 11,
    title: 'iPad Air 4 64G 蓝色',
    description: 'iPad Air 4代，64G，天蓝色，10.9寸全面屏。学习画画都很好，配了Apple Pencil二代（单加钱）。',
    price: 2699,
    originalPrice: 4799,
    condition: 'like-new',
    categoryId: 5,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1587033411391-5d9e51cce126?w=600',
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',
    ]),
    sellerId: 4,
    tradeType: 'both',
    location: '东城区王府井',
    latitude: 39.9151,
    longitude: 116.4039,
    viewCount: 289,
    status: 'active',
  },
  {
    id: 12,
    title: '乐高 星球大战系列 千年隼',
    description: '乐高星球大战千年隼，已拼好，成品保存完好，盒子说明书都在。太大了没地方放，忍痛出。',
    price: 999,
    originalPrice: 1599,
    condition: 'good',
    categoryId: 4,
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600',
    ]),
    sellerId: 3,
    tradeType: 'meetup',
    location: '西城区金融街',
    latitude: 39.9129,
    longitude: 116.3634,
    viewCount: 95,
    status: 'active',
  },
];

const wantedItems = [
  {
    id: 1,
    userId: 5,
    title: '求购一台二手空气净化器',
    description: '最近雾霾严重，求购一台二手空气净化器，品牌不限，效果好就行，价格好商量。',
    categoryId: 1,
    budget: 500,
    location: '丰台区丽泽',
    status: 'active',
  },
  {
    id: 2,
    userId: 3,
    title: '收一台Switch OLED',
    description: '想收一台Switch OLED，要求成色好，没拆过机，最好带游戏。面交优先，快递也行。',
    categoryId: 4,
    budget: 1700,
    location: '西城区金融街',
    status: 'active',
  },
  {
    id: 3,
    userId: 2,
    title: '求购儿童绘本 0-3岁',
    description: '宝宝马上一岁了，想收一些儿童绘本，0-3岁的，比较新的那种。有的邻居麻烦联系我~',
    categoryId: 3,
    budget: 100,
    location: '海淀区中关村',
    status: 'active',
  },
  {
    id: 4,
    userId: 1,
    title: '收一个瑜伽垫',
    description: '想收个瑜伽垫，TPE材质的，最好厚一点的，颜色不限。望京附近可以面交。',
    categoryId: 8,
    budget: 50,
    location: '朝阳区望京',
    status: 'active',
  },
];

const messages = [
  {
    id: 1,
    senderId: 5,
    receiverId: 1,
    itemId: 1,
    content: '你好，净化器还在吗？',
    type: 'text',
    isRead: true,
    createdAt: '2024-01-15 10:30:00',
  },
  {
    id: 2,
    senderId: 1,
    receiverId: 5,
    itemId: 1,
    content: '在的，还没出掉呢',
    type: 'text',
    isRead: true,
    createdAt: '2024-01-15 10:32:00',
  },
  {
    id: 3,
    senderId: 5,
    receiverId: 1,
    itemId: 1,
    content: '能便宜点吗？1100自提',
    type: 'offer',
    offerPrice: 1100,
    isRead: true,
    createdAt: '2024-01-15 10:35:00',
  },
  {
    id: 4,
    senderId: 1,
    receiverId: 5,
    itemId: 1,
    content: '1100太低了，最低1200吧，滤芯才换没多久',
    type: 'text',
    isRead: false,
    createdAt: '2024-01-15 10:40:00',
  },
];

const orders = [
  {
    id: 1,
    itemId: 2,
    buyerId: 1,
    sellerId: 2,
    price: 299,
    tradeType: 'shipping',
    status: 'shipped',
    trackingNumber: 'SF1234567890',
    address: '北京市朝阳区望京SOHO T1 1001',
    createdAt: '2024-01-14 15:30:00',
    paidAt: '2024-01-14 15:32:00',
    shippedAt: '2024-01-15 09:00:00',
  },
  {
    id: 2,
    itemId: 3,
    buyerId: 4,
    sellerId: 1,
    price: 68,
    tradeType: 'meetup',
    status: 'completed',
    meetupLocation: '望京地铁站C口',
    meetupTime: '2024-01-13 18:00:00',
    createdAt: '2024-01-12 10:00:00',
    paidAt: '2024-01-12 10:05:00',
    completedAt: '2024-01-13 18:30:00',
  },
];

function seedDatabase() {
  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  if (categoryCount.count > 0) {
    console.log('Database already seeded, skipping...');
    return;
  }

  const insertCategory = db.prepare(
    'INSERT INTO categories (id, name, icon, parent_id) VALUES (?, ?, ?, ?)'
  );

  const insertUser = db.prepare(
    `INSERT INTO users (id, username, password, nickname, avatar, phone, credit_score, trade_count, bio, location) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const insertItem = db.prepare(
    `INSERT INTO items (id, title, description, price, original_price, condition, category_id, images, seller_id, 
     trade_type, location, latitude, longitude, view_count, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const insertWanted = db.prepare(
    `INSERT INTO wanted (id, user_id, title, description, category_id, budget, location, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const insertMessage = db.prepare(
    `INSERT INTO messages (id, sender_id, receiver_id, item_id, content, type, offer_price, is_read, created_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const insertOrder = db.prepare(
    `INSERT INTO orders (id, item_id, buyer_id, seller_id, price, trade_type, status, meetup_location, 
     meetup_time, tracking_number, address, created_at, paid_at, shipped_at, completed_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const insertFavorite = db.prepare(
    'INSERT INTO favorites (user_id, item_id) VALUES (?, ?)'
  );

  const insertReview = db.prepare(
    `INSERT INTO reviews (order_id, from_user_id, to_user_id, rating, content) 
     VALUES (?, ?, ?, ?, ?)`
  );

  const transaction = db.transaction(() => {
    for (const cat of categories) {
      insertCategory.run(cat.id, cat.name, cat.icon, null);
    }

    for (const user of users) {
      const hashedPassword = bcrypt.hashSync(user.password, 10);
      insertUser.run(
        user.id,
        user.username,
        hashedPassword,
        user.nickname,
        user.avatar,
        user.phone,
        user.creditScore,
        user.tradeCount,
        user.bio,
        user.location
      );
    }

    for (const item of items) {
      insertItem.run(
        item.id,
        item.title,
        item.description,
        item.price,
        item.originalPrice,
        item.condition,
        item.categoryId,
        item.images,
        item.sellerId,
        item.tradeType,
        item.location,
        item.latitude,
        item.longitude,
        item.viewCount,
        item.status
      );
    }

    for (const w of wantedItems) {
      insertWanted.run(
        w.id,
        w.userId,
        w.title,
        w.description,
        w.categoryId,
        w.budget,
        w.location,
        w.status
      );
    }

    for (const msg of messages) {
      insertMessage.run(
        msg.id,
        msg.senderId,
        msg.receiverId,
        msg.itemId,
        msg.content,
        msg.type,
        msg.offerPrice ?? null,
        msg.isRead ? 1 : 0,
        msg.createdAt
      );
    }

    for (const order of orders) {
      insertOrder.run(
        order.id,
        order.itemId,
        order.buyerId,
        order.sellerId,
        order.price,
        order.tradeType,
        order.status,
        order.meetupLocation ?? null,
        order.meetupTime ?? null,
        order.trackingNumber ?? null,
        order.address ?? null,
        order.createdAt,
        order.paidAt ?? null,
        order.shippedAt ?? null,
        order.completedAt ?? null
      );
    }

    insertFavorite.run(1, 4);
    insertFavorite.run(1, 5);
    insertFavorite.run(2, 1);
    insertFavorite.run(5, 1);

    insertReview.run(2, 4, 1, 5, '书很新，卖家很nice，面交很顺利！');
  });

  transaction();
  console.log('Database seeded successfully!');
}

seedDatabase();

export { seedDatabase };
