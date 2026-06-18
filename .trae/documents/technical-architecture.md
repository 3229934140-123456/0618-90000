## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层 (Frontend)"
        A["React 18 + TypeScript"]
        B["Vite 构建工具"]
        C["TailwindCSS 样式"]
        D["Zustand 状态管理"]
        E["React Router 路由"]
        F["Lucide React 图标"]
    end

    subgraph "后端层 (Backend)"
        G["Express.js 4"]
        H["RESTful API"]
        I["JWT 认证"]
    end

    subgraph "数据层 (Data)"
        J["SQLite 数据库"]
        K["Mock 数据脚本"]
    end

    A --> G
    G --> J
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite
- **状态管理**：Zustand
- **路由**：React Router DOM@6
- **图标**：Lucide React
- **后端**：Express@4 + TypeScript
- **数据库**：SQLite（轻量级，便于本地开发演示）
- **认证**：JWT Token
- **初始化工具**：vite-init

## 3. 路由定义

### 前端路由

| 路由路径 | 页面名称 | 说明 |
|----------|----------|------|
| `/` | 首页 | 物品列表、分类导航、搜索筛选 |
| `/item/:id` | 物品详情页 | 物品信息、图片轮播、议价聊天、购买 |
| `/publish` | 发布物品页 | 上传图片、填写信息、发布物品 |
| `/shop/:id` | 闲置小铺页 | 卖家店铺、所有在售物品 |
| `/wanted` | 求购广场 | 求购列表、发布求购 |
| `/orders` | 交易管理页 | 买入/卖出订单、订单详情 |
| `/messages` | 消息中心 | 议价消息、系统通知 |
| `/profile` | 个人中心 | 个人资料、信用评分、收藏 |
| `/login` | 登录页 | 用户登录 |
| `/register` | 注册页 | 用户注册 |

### 后端 API 路由

| 方法 | 路径 | 功能 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/items` | 获取物品列表（支持筛选、分页） |
| GET | `/api/items/:id` | 获取物品详情 |
| POST | `/api/items` | 发布物品 |
| PUT | `/api/items/:id` | 更新物品信息 |
| DELETE | `/api/items/:id` | 删除物品 |
| GET | `/api/categories` | 获取分类列表 |
| GET | `/api/shops/:id` | 获取店铺信息 |
| GET | `/api/shops/:id/items` | 获取店铺物品列表 |
| GET | `/api/wanted` | 获取求购列表 |
| POST | `/api/wanted` | 发布求购需求 |
| GET | `/api/orders` | 获取订单列表 |
| GET | `/api/orders/:id` | 获取订单详情 |
| POST | `/api/orders` | 创建订单 |
| PUT | `/api/orders/:id/status` | 更新订单状态 |
| POST | `/api/orders/:id/refund` | 申请退款 |
| GET | `/api/messages` | 获取消息列表 |
| POST | `/api/messages` | 发送消息 |
| GET | `/api/users/:id` | 获取用户信息 |
| GET | `/api/users/:id/credit` | 获取用户信用评分 |
| PUT | `/api/users/profile` | 更新个人资料 |
| POST | `/api/items/:id/favorite` | 收藏/取消收藏物品 |

## 4. API 定义

### 类型定义

```typescript
// 用户
interface User {
  id: number;
  username: string;
  nickname: string;
  avatar: string;
  phone: string;
  creditScore: number;
  tradeCount: number;
  bio: string;
  location: string;
  createdAt: string;
}

// 物品
interface Item {
  id: number;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  conditionText: string;
  categoryId: number;
  categoryName: string;
  images: string[];
  sellerId: number;
  seller: User;
  tradeType: 'meetup' | 'shipping' | 'both';
  location: string;
  latitude?: number;
  longitude?: number;
  distance?: number;
  viewCount: number;
  status: 'active' | 'sold' | 'offline';
  createdAt: string;
}

// 分类
interface Category {
  id: number;
  name: string;
  icon: string;
  parentId?: number;
}

// 订单
interface Order {
  id: number;
  itemId: number;
  item: Item;
  buyerId: number;
  buyer: User;
  sellerId: number;
  seller: User;
  price: number;
  tradeType: 'meetup' | 'shipping';
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'refunding' | 'refunded';
  statusText: string;
  meetupLocation?: string;
  meetupTime?: string;
  trackingNumber?: string;
  address?: string;
  createdAt: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  completedAt?: string;
}

// 消息
interface Message {
  id: number;
  senderId: number;
  sender: User;
  receiverId: number;
  receiver: User;
  itemId?: number;
  content: string;
  type: 'text' | 'offer' | 'system';
  offerPrice?: number;
  isRead: boolean;
  createdAt: string;
}

// 求购
interface Wanted {
  id: number;
  userId: number;
  user: User;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  budget: number;
  location: string;
  status: 'active' | 'closed';
  createdAt: string;
}

// 评价
interface Review {
  id: number;
  orderId: number;
  fromUserId: number;
  toUserId: number;
  rating: number;
  content: string;
  createdAt: string;
}
```

## 5. 服务端架构图

```mermaid
graph LR
    subgraph "Express.js 应用"
        A["路由层 (Routes)"] --> B["中间件层 (Middleware)"]
        B --> C["控制层 (Controllers)"]
        C --> D["服务层 (Services)"]
        D --> E["数据访问层 (Repositories)"]
        E --> F["SQLite 数据库"]
    end
```

## 6. 数据模型

### 6.1 数据模型 ER 图

```mermaid
erDiagram
    USER ||--o{ ITEM : "发布"
    USER ||--o{ ORDER : "买入"
    USER ||--o{ ORDER : "卖出"
    USER ||--o{ MESSAGE : "发送"
    USER ||--o{ MESSAGE : "接收"
    USER ||--o{ WANTED : "发布"
    USER ||--o{ REVIEW : "评价"
    USER ||--o{ REVIEW : "被评价"
    CATEGORY ||--o{ ITEM : "包含"
    CATEGORY ||--o{ WANTED : "包含"
    ITEM ||--o{ ORDER : "生成"
    ITEM ||--o{ MESSAGE : "关联"
    ORDER ||--o{ REVIEW : "产生"

    USER {
        int id PK
        string username
        string password
        string nickname
        string avatar
        string phone
        int credit_score
        int trade_count
        string bio
        string location
        datetime created_at
    }

    CATEGORY {
        int id PK
        string name
        string icon
        int parent_id FK
    }

    ITEM {
        int id PK
        string title
        text description
        decimal price
        decimal original_price
        string condition
        int category_id FK
        text images
        int seller_id FK
        string trade_type
        string location
        float latitude
        float longitude
        int view_count
        string status
        datetime created_at
    }

    ORDER {
        int id PK
        int item_id FK
        int buyer_id FK
        int seller_id FK
        decimal price
        string trade_type
        string status
        string meetup_location
        datetime meetup_time
        string tracking_number
        text address
        datetime created_at
        datetime paid_at
        datetime shipped_at
        datetime delivered_at
        datetime completed_at
    }

    MESSAGE {
        int id PK
        int sender_id FK
        int receiver_id FK
        int item_id FK
        text content
        string type
        decimal offer_price
        boolean is_read
        datetime created_at
    }

    WANTED {
        int id PK
        int user_id FK
        string title
        text description
        int category_id FK
        decimal budget
        string location
        string status
        datetime created_at
    }

    REVIEW {
        int id PK
        int order_id FK
        int from_user_id FK
        int to_user_id FK
        int rating
        text content
        datetime created_at
    }
```

### 6.2 数据定义语言 (DDL)

```sql
-- 用户表
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  avatar VARCHAR(255),
  phone VARCHAR(20),
  credit_score INTEGER DEFAULT 80,
  trade_count INTEGER DEFAULT 0,
  bio TEXT,
  location VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 分类表
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(50) NOT NULL,
  icon VARCHAR(50),
  parent_id INTEGER,
  FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- 物品表
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  condition VARCHAR(20) NOT NULL,
  category_id INTEGER NOT NULL,
  images TEXT NOT NULL,
  seller_id INTEGER NOT NULL,
  trade_type VARCHAR(20) NOT NULL,
  location VARCHAR(255),
  latitude REAL,
  longitude REAL,
  view_count INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (seller_id) REFERENCES users(id)
);

-- 订单表
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  buyer_id INTEGER NOT NULL,
  seller_id INTEGER NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  trade_type VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  meetup_location VARCHAR(255),
  meetup_time DATETIME,
  tracking_number VARCHAR(50),
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  paid_at DATETIME,
  shipped_at DATETIME,
  delivered_at DATETIME,
  completed_at DATETIME,
  FOREIGN KEY (item_id) REFERENCES items(id),
  FOREIGN KEY (buyer_id) REFERENCES users(id),
  FOREIGN KEY (seller_id) REFERENCES users(id)
);

-- 消息表
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_id INTEGER NOT NULL,
  receiver_id INTEGER NOT NULL,
  item_id INTEGER,
  content TEXT NOT NULL,
  type VARCHAR(20) DEFAULT 'text',
  offer_price DECIMAL(10,2),
  is_read BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id),
  FOREIGN KEY (receiver_id) REFERENCES users(id),
  FOREIGN KEY (item_id) REFERENCES items(id)
);

-- 求购表
CREATE TABLE wanted (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category_id INTEGER,
  budget DECIMAL(10,2),
  location VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 评价表
CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  from_user_id INTEGER NOT NULL,
  to_user_id INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  content TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (from_user_id) REFERENCES users(id),
  FOREIGN KEY (to_user_id) REFERENCES users(id)
);

-- 收藏表
CREATE TABLE favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  item_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (item_id) REFERENCES items(id),
  UNIQUE(user_id, item_id)
);

-- 索引
CREATE INDEX idx_items_category ON items(category_id);
CREATE INDEX idx_items_seller ON items(seller_id);
CREATE INDEX idx_items_status ON items(status);
CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_orders_seller ON orders(seller_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_item ON messages(item_id);
```
