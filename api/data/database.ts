import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  User,
  Category,
  Dish,
  SoldOutRecord,
  TimedSlot,
  SaleRecord,
  Ingredient,
  CostCard,
  CostCardIngredient,
} from '../../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface Database {
  users: User[];
  categories: Category[];
  dishes: Dish[];
  soldOutRecords: SoldOutRecord[];
  timedSlots: TimedSlot[];
  saleRecords: SaleRecord[];
  ingredients: Ingredient[];
  costCards: CostCard[];
  costCardIngredients: CostCardIngredient[];
}

let db: Database | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadDatabase(): Database {
  ensureDataDir();
  
  if (!fs.existsSync(DB_FILE)) {
    const initialData = getInitialData();
    db = initialData;
    saveDatabase();
    return db;
  }
  
  if (!db) {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    db = JSON.parse(data);
  }
  
  return db as Database;
}

function saveDatabase() {
  ensureDataDir();
  if (db) {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  }
}

function getInitialData(): Database {
  const now = new Date().toISOString();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const categories: Category[] = [
    { id: 1, name: '热菜', type: 'hot', sortOrder: 1 },
    { id: 2, name: '凉菜', type: 'cold', sortOrder: 2 },
    { id: 3, name: '主食', type: 'staple', sortOrder: 3 },
    { id: 4, name: '饮品', type: 'drink', sortOrder: 4 },
  ];

  const dishes: Dish[] = [
    {
      id: 1,
      name: '宫保鸡丁',
      categoryId: 1,
      price: 38,
      image: 'https://images.unsplash.com/photo-1525755662778-982d2e6bfc3b?w=400&h=300&fit=crop',
      description: '经典川菜，鸡肉鲜嫩，花生酥脆',
      status: 'on',
      isSoldOut: false,
      isRecommended: true,
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      name: '麻婆豆腐',
      categoryId: 1,
      price: 28,
      image: 'https://images.unsplash.com/photo-1582452919619-56e0fbdf31b1?w=400&h=300&fit=crop',
      description: '麻辣鲜香，豆腐嫩滑',
      status: 'on',
      isSoldOut: false,
      isRecommended: false,
      sortOrder: 2,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3,
      name: '红烧肉',
      categoryId: 1,
      price: 58,
      image: 'https://images.unsplash.com/photo-1544025162-d7669426123a?w=400&h=300&fit=crop',
      description: '肥而不腻，入口即化',
      status: 'on',
      isSoldOut: false,
      isRecommended: true,
      sortOrder: 3,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 4,
      name: '凉拌黄瓜',
      categoryId: 2,
      price: 18,
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2e7b0?w=400&h=300&fit=crop',
      description: '清爽开胃，酸辣可口',
      status: 'on',
      isSoldOut: false,
      isRecommended: false,
      sortOrder: 4,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 5,
      name: '皮蛋豆腐',
      categoryId: 2,
      price: 22,
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
      description: '嫩滑豆腐配皮蛋，风味独特',
      status: 'on',
      isSoldOut: true,
      isRecommended: false,
      sortOrder: 5,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 6,
      name: '扬州炒饭',
      categoryId: 3,
      price: 25,
      image: 'https://images.unsplash.com/photo-1603133872878-66738808920e?w=400&h=300&fit=crop',
      description: '粒粒分明，配料丰富',
      status: 'on',
      isSoldOut: false,
      isRecommended: false,
      sortOrder: 6,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 7,
      name: '牛肉面',
      categoryId: 3,
      price: 32,
      image: 'https://images.unsplash.com/photo-1569718212165-dc1610898738?w=400&h=300&fit=crop',
      description: '汤浓肉烂，面条劲道',
      status: 'on',
      isSoldOut: false,
      isRecommended: true,
      sortOrder: 7,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 8,
      name: '鲜榨橙汁',
      categoryId: 4,
      price: 18,
      image: 'https://images.unsplash.com/photo-1621506289930-a8944459c972?w=400&h=300&fit=crop',
      description: '新鲜橙子现榨',
      status: 'on',
      isSoldOut: false,
      isRecommended: false,
      sortOrder: 8,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 9,
      name: '柠檬茶',
      categoryId: 4,
      price: 15,
      image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop',
      description: '清爽解腻，酸甜可口',
      status: 'off',
      isSoldOut: false,
      isRecommended: false,
      sortOrder: 9,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 10,
      name: '鱼香肉丝',
      categoryId: 1,
      price: 35,
      image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&h=300&fit=crop',
      description: '酸甜微辣，下饭神器',
      status: 'on',
      isSoldOut: false,
      isRecommended: false,
      sortOrder: 10,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const users: User[] = [
    { id: 1, username: 'chef', name: '张师傅', role: 'chef' },
    { id: 2, username: 'manager', name: '李经理', role: 'manager' },
  ];

  const soldOutRecords: SoldOutRecord[] = [
    {
      id: 1,
      dishId: 5,
      dishName: '皮蛋豆腐',
      reason: '原材料不足',
      soldOutAt: new Date(today.getTime() + 11 * 60 * 60 * 1000).toISOString(),
      operatorId: 1,
      operatorName: '张师傅',
      status: 'active',
    },
  ];

  const timedSlots: TimedSlot[] = [
    {
      id: 1,
      name: '早餐时段',
      startTime: '06:00',
      endTime: '10:00',
      enabled: true,
      dishIds: [6, 7],
      createdAt: now,
    },
    {
      id: 2,
      name: '午餐时段',
      startTime: '11:00',
      endTime: '14:00',
      enabled: true,
      dishIds: [1, 2, 3, 10],
      createdAt: now,
    },
    {
      id: 3,
      name: '晚餐时段',
      startTime: '17:00',
      endTime: '21:00',
      enabled: false,
      dishIds: [1, 2, 3, 4],
      createdAt: now,
    },
  ];

  const saleRecords: SaleRecord[] = [];
  for (let i = 0; i < 20; i++) {
    const hour = 10 + Math.floor(Math.random() * 10);
    const dish = dishes[Math.floor(Math.random() * dishes.length)];
    const qty = 1 + Math.floor(Math.random() * 3);
    saleRecords.push({
      id: i + 1,
      dishId: dish.id,
      dishName: dish.name,
      quantity: qty,
      amount: dish.price * qty,
      saleTime: new Date(today.getTime() + hour * 60 * 60 * 1000 + Math.random() * 3600000).toISOString(),
      orderNo: `ORD${String(i + 1).padStart(6, '0')}`,
    });
  }

  const ingredients: Ingredient[] = [
    { id: 1, name: '鸡胸肉', unit: '500g', price: 15, createdAt: now },
    { id: 2, name: '豆腐', unit: '块', price: 3, createdAt: now },
    { id: 3, name: '五花肉', unit: '500g', price: 25, createdAt: now },
    { id: 4, name: '黄瓜', unit: '根', price: 2, createdAt: now },
    { id: 5, name: '大米', unit: '500g', price: 4, createdAt: now },
    { id: 6, name: '面条', unit: '份', price: 3, createdAt: now },
    { id: 7, name: '牛肉', unit: '500g', price: 35, createdAt: now },
    { id: 8, name: '橙子', unit: '个', price: 3, createdAt: now },
    { id: 9, name: '花生米', unit: '100g', price: 2, createdAt: now },
    { id: 10, name: '青椒', unit: '个', price: 1.5, createdAt: now },
  ];

  const costCards: CostCard[] = [
    {
      id: 1,
      dishId: 1,
      dishName: '宫保鸡丁',
      dishPrice: 38,
      totalCost: 12,
      grossProfit: 26,
      grossMargin: 68.4,
      ingredients: [],
      updatedAt: now,
    },
    {
      id: 2,
      dishId: 3,
      dishName: '红烧肉',
      dishPrice: 58,
      totalCost: 20,
      grossProfit: 38,
      grossMargin: 65.5,
      ingredients: [],
      updatedAt: now,
    },
  ];

  const costCardIngredients: CostCardIngredient[] = [
    { id: 1, costCardId: 1, ingredientId: 1, ingredientName: '鸡胸肉', quantity: 0.6, unit: '500g', subtotal: 9 },
    { id: 2, costCardId: 1, ingredientId: 9, ingredientName: '花生米', quantity: 1, unit: '100g', subtotal: 2 },
    { id: 3, costCardId: 1, ingredientId: 10, ingredientName: '青椒', quantity: 1, unit: '个', subtotal: 1.5 },
    { id: 4, costCardId: 2, ingredientId: 3, ingredientName: '五花肉', quantity: 1.5, unit: '500g', subtotal: 37.5 },
  ];

  db = {
    users,
    categories,
    dishes,
    soldOutRecords,
    timedSlots,
    saleRecords,
    ingredients,
    costCards,
    costCardIngredients,
  };

  return db;
}

export function getDb(): Database {
  return loadDatabase();
}

export function saveDb() {
  saveDatabase();
}

export function resetDb() {
  db = null;
  if (fs.existsSync(DB_FILE)) {
    fs.unlinkSync(DB_FILE);
  }
  loadDatabase();
}

export function generateId(collection: Array<{ id: number }>): number {
  if (collection.length === 0) return 1;
  return Math.max(...collection.map(item => item.id)) + 1;
}
