import { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  StatusBar, SafeAreaView, FlatList, Image, ActivityIndicator,
  ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase.js';

const PRODUCTS = [
  // 🥦 VEGETABLES (15)
  { id: 1,  name: 'Tomato',        price: 30,  unit: 'kg',    tag: 'Vegetables', color: '#fee2e2', accent: '#ef4444', emoji: '🍅', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80' },
  { id: 2,  name: 'Carrot',        price: 40,  unit: 'kg',    tag: 'Vegetables', color: '#ffedd5', accent: '#f97316', emoji: '🥕', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80' },
  { id: 3,  name: 'Onion',         price: 35,  unit: 'kg',    tag: 'Vegetables', color: '#f3e8ff', accent: '#a855f7', emoji: '🧅', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&q=80' },
  { id: 4,  name: 'Spinach',       price: 25,  unit: 'bunch', tag: 'Vegetables', color: '#dcfce7', accent: '#16a34a', emoji: '🥬', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80' },
  { id: 5,  name: 'Potato',        price: 25,  unit: 'kg',    tag: 'Vegetables', color: '#fef9c3', accent: '#a16207', emoji: '🥔', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80' },
  { id: 6,  name: 'Capsicum',      price: 60,  unit: 'kg',    tag: 'Vegetables', color: '#dcfce7', accent: '#15803d', emoji: '🫑', image: 'https://images.unsplash.com/photo-1601648764658-cf37e8c89b70?w=400&q=80' },
  { id: 7,  name: 'Broccoli',      price: 80,  unit: 'kg',    tag: 'Vegetables', color: '#f0fdf4', accent: '#16a34a', emoji: '🥦', image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=400&q=80' },
  { id: 8,  name: 'Cauliflower',   price: 45,  unit: 'pc',    tag: 'Vegetables', color: '#f8fafc', accent: '#64748b', emoji: '🥦', image: 'https://images.unsplash.com/photo-1510627498534-cf7e9002facc?w=400&q=80' },
  { id: 9,  name: 'Cabbage',       price: 30,  unit: 'pc',    tag: 'Vegetables', color: '#dcfce7', accent: '#16a34a', emoji: '🥬', image: 'https://images.unsplash.com/photo-1552033459-9f1f97c80d7e?w=400&q=80' },
  { id: 10, name: 'Beetroot',      price: 45,  unit: 'kg',    tag: 'Vegetables', color: '#fce7f3', accent: '#be185d', emoji: '🟣', image: 'https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?w=400&q=80' },
  { id: 11, name: 'Cucumber',      price: 30,  unit: 'kg',    tag: 'Vegetables', color: '#dcfce7', accent: '#15803d', emoji: '🥒', image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400&q=80' },
  { id: 12, name: 'Bitter Gourd',  price: 40,  unit: 'kg',    tag: 'Vegetables', color: '#f0fdf4', accent: '#16a34a', emoji: '🥬', image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&q=80' },
  { id: 13, name: 'Lady Finger',   price: 45,  unit: 'kg',    tag: 'Vegetables', color: '#f0fdf4', accent: '#16a34a', emoji: '🫘', image: 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?w=400&q=80' },
  { id: 14, name: 'Garlic',        price: 60,  unit: 'kg',    tag: 'Vegetables', color: '#fef9c3', accent: '#a16207', emoji: '🧄', image: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=400&q=80' },
  { id: 15, name: 'Drumstick',     price: 50,  unit: 'bunch', tag: 'Vegetables', color: '#dcfce7', accent: '#15803d', emoji: '🌿', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80' },
  // 🍎 FRUITS (12)
  { id: 16, name: 'Apple',         price: 120, unit: 'kg',    tag: 'Fruits',     color: '#fce7f3', accent: '#ec4899', emoji: '🍎', image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&q=80' },
  { id: 17, name: 'Banana',        price: 60,  unit: 'dozen', tag: 'Fruits',     color: '#fef9c3', accent: '#eab308', emoji: '🍌', image: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=400&q=80' },
  { id: 18, name: 'Mango',         price: 80,  unit: 'kg',    tag: 'Fruits',     color: '#fef3c7', accent: '#f59e0b', emoji: '🥭', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80' },
  { id: 19, name: 'Orange',        price: 60,  unit: 'kg',    tag: 'Fruits',     color: '#ffedd5', accent: '#ea580c', emoji: '🍊', image: 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=400&q=80' },
  { id: 20, name: 'Grapes',        price: 90,  unit: 'kg',    tag: 'Fruits',     color: '#ede9fe', accent: '#7c3aed', emoji: '🍇', image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400&q=80' },
  { id: 21, name: 'Watermelon',    price: 40,  unit: 'pc',    tag: 'Fruits',     color: '#fce7f3', accent: '#e11d48', emoji: '🍉', image: 'https://images.unsplash.com/photo-1563114773-84221bd62daa?w=400&q=80' },
  { id: 22, name: 'Pomegranate',   price: 100, unit: 'pc',    tag: 'Fruits',     color: '#fee2e2', accent: '#dc2626', emoji: '🍎', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80' },
  { id: 23, name: 'Papaya',        price: 50,  unit: 'pc',    tag: 'Fruits',     color: '#fef9c3', accent: '#d97706', emoji: '🍈', image: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=400&q=80' },
  { id: 24, name: 'Pineapple',     price: 60,  unit: 'pc',    tag: 'Fruits',     color: '#fef9c3', accent: '#ca8a04', emoji: '🍍', image: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&q=80' },
  { id: 25, name: 'Guava',         price: 50,  unit: 'kg',    tag: 'Fruits',     color: '#f0fdf4', accent: '#16a34a', emoji: '🍏', image: 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?w=400&q=80' },
  { id: 26, name: 'Kiwi',          price: 150, unit: 'pack',  tag: 'Fruits',     color: '#f0fdf4', accent: '#15803d', emoji: '🥝', image: 'https://images.unsplash.com/photo-1585059895524-72359e06133a?w=400&q=80' },
  { id: 27, name: 'Strawberry',    price: 120, unit: 'pack',  tag: 'Fruits',     color: '#fee2e2', accent: '#ef4444', emoji: '🍓', image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&q=80' },
  // 🥛 DAIRY (10)
  { id: 28, name: 'Milk',          price: 30,  unit: 'litre', tag: 'Dairy',      color: '#dbeafe', accent: '#3b82f6', emoji: '🥛', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80' },
  { id: 29, name: 'Paneer',        price: 100, unit: 'pack',  tag: 'Dairy',      color: '#fef9c3', accent: '#ca8a04', emoji: '🧀', image: 'https://images.unsplash.com/photo-1631452180539-96aca7d48617?w=400&q=80' },
  { id: 30, name: 'Eggs',          price: 70,  unit: 'dozen', tag: 'Dairy',      color: '#fce7f3', accent: '#db2777', emoji: '🥚', image: 'https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=400&q=80' },
  { id: 31, name: 'Butter',        price: 55,  unit: 'pack',  tag: 'Dairy',      color: '#fef9c3', accent: '#ca8a04', emoji: '🧈', image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80' },
  { id: 32, name: 'Curd',          price: 40,  unit: 'pack',  tag: 'Dairy',      color: '#f0f9ff', accent: '#0284c7', emoji: '🥛', image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&q=80' },
  { id: 33, name: 'Cheese',        price: 120, unit: 'pack',  tag: 'Dairy',      color: '#fef9c3', accent: '#f59e0b', emoji: '🧀', image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&q=80' },
  { id: 34, name: 'Cream',         price: 45,  unit: 'pack',  tag: 'Dairy',      color: '#fef9c3', accent: '#ca8a04', emoji: '🥛', image: 'https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=400&q=80' },
  { id: 35, name: 'Ghee',          price: 250, unit: 'pack',  tag: 'Dairy',      color: '#fef3c7', accent: '#d97706', emoji: '🫙', image: 'https://images.unsplash.com/photo-1631452180539-96aca7d48617?w=400&q=80' },
  { id: 36, name: 'Buttermilk',    price: 20,  unit: 'litre', tag: 'Dairy',      color: '#f0f9ff', accent: '#0284c7', emoji: '🥛', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80' },
  { id: 37, name: 'Lassi',         price: 30,  unit: 'pack',  tag: 'Dairy',      color: '#fef9c3', accent: '#ca8a04', emoji: '🥤', image: 'https://images.unsplash.com/photo-1571167530149-c1105da4c2e7?w=400&q=80' },
  // 🍪 SNACKS (8)
  { id: 38, name: 'Biscuits',      price: 20,  unit: 'pack',  tag: 'Snacks',     color: '#fef3c7', accent: '#d97706', emoji: '🍪', image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80' },
  { id: 39, name: 'Chips',         price: 30,  unit: 'pack',  tag: 'Snacks',     color: '#fef9c3', accent: '#b45309', emoji: '🍟', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80' },
  { id: 40, name: 'Popcorn',       price: 25,  unit: 'pack',  tag: 'Snacks',     color: '#fffbeb', accent: '#d97706', emoji: '🍿', image: 'https://images.unsplash.com/photo-1585647347483-22b66260dfff?w=400&q=80' },
  { id: 41, name: 'Namkeen',       price: 35,  unit: 'pack',  tag: 'Snacks',     color: '#ffedd5', accent: '#ea580c', emoji: '🫘', image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=80' },
  { id: 42, name: 'Chocolate',     price: 50,  unit: 'pack',  tag: 'Snacks',     color: '#fef3c7', accent: '#92400e', emoji: '🍫', image: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=400&q=80' },
  { id: 43, name: 'Noodles',       price: 25,  unit: 'pack',  tag: 'Snacks',     color: '#fef9c3', accent: '#d97706', emoji: '🍜', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80' },
  { id: 44, name: 'Bread',         price: 35,  unit: 'pack',  tag: 'Snacks',     color: '#fef9c3', accent: '#a16207', emoji: '🍞', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80' },
  { id: 45, name: 'Cake',          price: 80,  unit: 'pack',  tag: 'Snacks',     color: '#fce7f3', accent: '#ec4899', emoji: '🎂', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80' },
  // 🌾 GRAINS (8)
  { id: 46, name: 'Basmati Rice',  price: 75,  unit: 'kg',    tag: 'Grains',     color: '#f0fdf4', accent: '#16a34a', emoji: '🍚', image: 'https://images.unsplash.com/photo-1536304993881-ff86e0c9b4c6?w=400&q=80' },
  { id: 47, name: 'Wheat Flour',   price: 45,  unit: 'kg',    tag: 'Grains',     color: '#fef9c3', accent: '#a16207', emoji: '🌾', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80' },
  { id: 48, name: 'Oats',          price: 90,  unit: 'pack',  tag: 'Grains',     color: '#f5f5f4', accent: '#78716c', emoji: '🌾', image: 'https://images.unsplash.com/photo-1614961233913-a5113a4a34ed?w=400&q=80' },
  { id: 49, name: 'Toor Dal',      price: 110, unit: 'kg',    tag: 'Grains',     color: '#fef3c7', accent: '#d97706', emoji: '🫘', image: 'https://images.unsplash.com/photo-1609501676725-7186f017a4b7?w=400&q=80' },
  { id: 50, name: 'Chana Dal',     price: 95,  unit: 'kg',    tag: 'Grains',     color: '#fef9c3', accent: '#ca8a04', emoji: '🫘', image: 'https://images.unsplash.com/photo-1515942661900-94b3d1972591?w=400&q=80' },
  { id: 51, name: 'Moong Dal',     price: 100, unit: 'kg',    tag: 'Grains',     color: '#f0fdf4', accent: '#16a34a', emoji: '🫘', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80' },
  { id: 52, name: 'Idli Rice',     price: 65,  unit: 'kg',    tag: 'Grains',     color: '#f0fdf4', accent: '#16a34a', emoji: '🍚', image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80' },
  { id: 53, name: 'Semolina',      price: 40,  unit: 'kg',    tag: 'Grains',     color: '#fef9c3', accent: '#a16207', emoji: '🌾', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80' },
  // 🫙 SPICES (7)
  { id: 54, name: 'Turmeric',      price: 30,  unit: 'pack',  tag: 'Spices',     color: '#fef9c3', accent: '#ca8a04', emoji: '🟡', image: 'https://images.unsplash.com/photo-1600857544200-b2f468e9b2a8?w=400&q=80' },
  { id: 55, name: 'Chilli Powder', price: 35,  unit: 'pack',  tag: 'Spices',     color: '#fee2e2', accent: '#ef4444', emoji: '🌶️', image: 'https://images.unsplash.com/photo-1526346698789-22fd84314424?w=400&q=80' },
  { id: 56, name: 'Coriander',     price: 25,  unit: 'pack',  tag: 'Spices',     color: '#f0fdf4', accent: '#16a34a', emoji: '🌿', image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80' },
  { id: 57, name: 'Cumin Seeds',   price: 40,  unit: 'pack',  tag: 'Spices',     color: '#fef9c3', accent: '#a16207', emoji: '🌰', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80' },
  { id: 58, name: 'Mustard Seeds', price: 30,  unit: 'pack',  tag: 'Spices',     color: '#fef9c3', accent: '#ca8a04', emoji: '🟤', image: 'https://images.unsplash.com/photo-1599789197514-47270e800605?w=400&q=80' },
  { id: 59, name: 'Garam Masala',  price: 55,  unit: 'pack',  tag: 'Spices',     color: '#ffedd5', accent: '#ea580c', emoji: '🫙', image: 'https://images.unsplash.com/photo-1574215111-24e68e851a9d?w=400&q=80' },
  { id: 60, name: 'Salt',          price: 20,  unit: 'pack',  tag: 'Spices',     color: '#f8fafc', accent: '#64748b', emoji: '🧂', image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=400&q=80' },
  // 🛢️ OILS (5)
  { id: 61, name: 'Sunflower Oil', price: 130, unit: 'litre', tag: 'Oils',       color: '#fef9c3', accent: '#ca8a04', emoji: '🌻', image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80' },
  { id: 62, name: 'Coconut Oil',   price: 160, unit: 'litre', tag: 'Oils',       color: '#f0fdf4', accent: '#16a34a', emoji: '🥥', image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400&q=80' },
  { id: 63, name: 'Groundnut Oil', price: 140, unit: 'litre', tag: 'Oils',       color: '#fef9c3', accent: '#d97706', emoji: '🥜', image: 'https://images.unsplash.com/photo-1543362906-acfc16c67564?w=400&q=80' },
  { id: 64, name: 'Sesame Oil',    price: 180, unit: 'litre', tag: 'Oils',       color: '#fef3c7', accent: '#a16207', emoji: '🌾', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80' },
  { id: 65, name: 'Olive Oil',     price: 350, unit: 'litre', tag: 'Oils',       color: '#f0fdf4', accent: '#16a34a', emoji: '🫒', image: 'https://images.unsplash.com/photo-1601046668428-94ea13437736?w=400&q=80' },
];

const CATEGORY_SECTIONS = [
  { title: '🥦 Vegetables', tag: 'Vegetables' },
  { title: '🍎 Fruits',     tag: 'Fruits'     },
  { title: '🥛 Dairy',      tag: 'Dairy'      },
  { title: '🍪 Snacks',     tag: 'Snacks'     },
  { title: '🌾 Grains',     tag: 'Grains'     },
  { title: '🫙 Spices',     tag: 'Spices'     },
  { title: '🛢️ Oils',      tag: 'Oils'       },
];

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Dairy', 'Snacks', 'Grains', 'Spices', 'Oils'];
const CAT_EMOJIS: any = {
  All: '🛍️', Vegetables: '🥦', Fruits: '🍎', Dairy: '🥛',
  Snacks: '🍪', Grains: '🌾', Spices: '🫙', Oils: '🛢️'
};

// ✅ GLOBAL STATE
export const globalCart: any[] = [];
export const globalWishlist: any[] = [];
export const cartListeners: any[] = [];
export const wishlistListeners: any[] = [];

const saveCart = async (cart: any[]) => {
  try { await AsyncStorage.setItem('nestgrocery_cart', JSON.stringify(cart)); } catch (e) {}
};
const saveWishlist = async (wishlist: any[]) => {
  try { await AsyncStorage.setItem('nestgrocery_wishlist', JSON.stringify(wishlist)); } catch (e) {}
};

export function addToCart(product: any) {
  const existing = globalCart.find(p => p.name === product.name);
  if (existing) { existing.qty += 1; }
  else { globalCart.push({ ...product, qty: 1 }); }
  cartListeners.forEach(fn => fn([...globalCart]));
  saveCart([...globalCart]);
}
export function updateQty(name: string, delta: number) {
  const item = globalCart.find(p => p.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) { globalCart.splice(globalCart.indexOf(item), 1); }
  cartListeners.forEach(fn => fn([...globalCart]));
  saveCart([...globalCart]);
}
export function removeFromCart(name: string) {
  const idx = globalCart.findIndex(p => p.name === name);
  if (idx > -1) globalCart.splice(idx, 1);
  cartListeners.forEach(fn => fn([...globalCart]));
  saveCart([...globalCart]);
}
export function toggleGlobalWishlist(product: any) {
  const idx = globalWishlist.findIndex(p => p.name === product.name);
  if (idx > -1) { globalWishlist.splice(idx, 1); }
  else { globalWishlist.push(product); }
  wishlistListeners.forEach(fn => fn([...globalWishlist]));
  saveWishlist([...globalWishlist]);
}

export default function HomeScreen() {
  const router = useRouter();
  const [cart, setCart] = useState<any[]>([...globalCart]);
  const [wishlist, setWishlist] = useState<any[]>([...globalWishlist]);
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [stockData, setStockData] = useState<any>({});
  const [loadingStock, setLoadingStock] = useState(true);
  const [imgErrors, setImgErrors] = useState<any>({});
  const searchRef = useRef<TextInput>(null);

  const suggestions = search.length > 0
    ? PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).slice(0, 6)
    : [];

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const savedCart = await AsyncStorage.getItem('nestgrocery_cart');
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          globalCart.length = 0;
          parsed.forEach((item: any) => globalCart.push(item));
          setCart([...globalCart]);
        }
        const savedWishlist = await AsyncStorage.getItem('nestgrocery_wishlist');
        if (savedWishlist) {
          const parsed = JSON.parse(savedWishlist);
          globalWishlist.length = 0;
          parsed.forEach((item: any) => globalWishlist.push(item));
          setWishlist([...globalWishlist]);
        }
      } catch (e) {}
    };
    loadSaved();
    cartListeners.push(setCart);
    wishlistListeners.push(setWishlist);
    const fetchStock = async () => {
      try {
        const { data } = await supabase.from('StockData').select('Stock_name, Available_quantity');
        if (data) {
          const map: any = {};
          data.forEach((item: any) => { map[item.Stock_name?.toLowerCase()] = item.Available_quantity; });
          setStockData(map);
        }
      } catch (e) {}
      setLoadingStock(false);
    };
    fetchStock();
    return () => {
      const ci = cartListeners.indexOf(setCart);
      if (ci > -1) cartListeners.splice(ci, 1);
      const wi = wishlistListeners.indexOf(setWishlist);
      if (wi > -1) wishlistListeners.splice(wi, 1);
    };
  }, []);

  const getStock = (name: string) => stockData[name.toLowerCase()];
  const getCartQty = (name: string) => cart.find(p => p.name === name)?.qty || 0;
  const isWishlisted = (name: string) => !!wishlist.find(p => p.name === name);
  const cartCount = cart.reduce((s, p) => s + p.qty, 0);

  const openProductDetail = (item: any) => {
    setShowDropdown(false);
    setSearch('');
    router.push({ pathname: '/productdetail', params: { ...item } });
  };

  const selectSuggestion = (item: any) => {
    setSearch(item.name);
    setShowDropdown(false);
    setSelectedCategory('All');
  };

  const buildRows = (): any[] => {
    const rows: any[] = [];
    if (selectedCategory !== 'All' || search.length > 0) {
      const filtered = PRODUCTS.filter(p => {
        const matchCat = selectedCategory === 'All' || p.tag === selectedCategory;
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
        return matchCat && matchSearch;
      });
      rows.push({
        type: 'header',
        title: search.length > 0
          ? `🔍 "${search}" — ${filtered.length} result${filtered.length !== 1 ? 's' : ''}`
          : `${CAT_EMOJIS[selectedCategory]} ${selectedCategory} (${filtered.length})`
      });
      for (let i = 0; i < filtered.length; i += 2) {
        rows.push({ type: 'row', left: filtered[i], right: filtered[i + 1] || null });
      }
      return rows;
    }
    CATEGORY_SECTIONS.forEach(section => {
      const sp = PRODUCTS.filter(p => p.tag === section.tag);
      if (sp.length === 0) return;
      rows.push({ type: 'header', title: `${section.title} (${sp.length})` });
      for (let i = 0; i < sp.length; i += 2) {
        rows.push({ type: 'row', left: sp[i], right: sp[i + 1] || null });
      }
    });
    return rows;
  };

  const renderProductCard = (item: any) => {
    if (!item) return <View style={{ width: '47%' }} />;
    const qty = getCartQty(item.name);
    const wishlisted = isWishlisted(item.name);
    const stock = getStock(item.name);
    const imgFailed = imgErrors[item.id];

    return (
      <View style={[styles.card, { width: '47%' }]}>
        <TouchableOpacity
          style={[styles.cardImageArea, { backgroundColor: item.color }]}
          onPress={() => openProductDetail(item)}
          activeOpacity={0.9}
        >
          <TouchableOpacity style={styles.wishlistBtn} onPress={() => toggleGlobalWishlist(item)} activeOpacity={0.8}>
            <Text style={{ fontSize: 16 }}>{wishlisted ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
          <View style={[styles.categoryTag, { borderColor: item.accent }]}>
            <Text style={[styles.categoryTagText, { color: item.accent }]}>{item.tag}</Text>
          </View>
          {!imgFailed ? (
            <Image
              source={{ uri: item.image }}
              style={styles.productImage}
              resizeMode="cover"
              onError={() => setImgErrors((prev: any) => ({ ...prev, [item.id]: true }))}
            />
          ) : (
            <Text style={{ fontSize: 52 }}>{item.emoji || '🛒'}</Text>
          )}
        </TouchableOpacity>

        <View style={styles.cardInfo}>
          <TouchableOpacity onPress={() => openProductDetail(item)}>
            <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
          </TouchableOpacity>
          <View style={styles.priceRow}>
            <Text style={[styles.productPrice, { color: item.accent }]}>₹{item.price}</Text>
            <Text style={styles.productUnit}>/{item.unit}</Text>
          </View>
          {!loadingStock && stock !== undefined && (
            <Text style={[styles.stockBadge, { color: stock > 5 ? '#16a34a' : stock > 0 ? '#f59e0b' : '#ef4444' }]}>
              {stock > 5 ? '✅ In stock' : stock > 0 ? `⚠️ Only ${stock} left` : '❌ Out of stock'}
            </Text>
          )}
          {loadingStock && <ActivityIndicator size="small" color={item.accent} style={{ marginBottom: 6 }} />}
          {qty > 0 ? (
            <View style={styles.qtyRow}>
              <TouchableOpacity style={[styles.qtyBtn, { backgroundColor: '#fee2e2' }]} onPress={() => updateQty(item.name, -1)}>
                <Text style={{ color: '#ef4444', fontSize: 18, fontWeight: '800' }}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
              <TouchableOpacity style={[styles.qtyBtn, { backgroundColor: item.accent }]} onPress={() => updateQty(item.name, 1)}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800' }}>+</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.addBtn, { borderColor: item.accent }, stock === 0 && { opacity: 0.4 }]}
              onPress={() => stock !== 0 && addToCart(item)}
              disabled={stock === 0}
              activeOpacity={0.7}
            >
              <Text style={[styles.addBtnText, { color: item.accent }]}>
                {stock === 0 ? 'Out of Stock' : '+ Add to Cart'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const rows = buildRows();

  // ✅ ListHeader = search + hero banner (scrolls away)
  // ✅ Category chips are OUTSIDE FlatList = always visible at top
  const ListHeader = () => (
    <View>
      {/* Search with dropdown */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrap}>
          <Text style={{ fontSize: 18, marginRight: 8 }}>🔍</Text>
          <TextInput
            ref={searchRef}
            style={styles.searchInput}
            placeholder="Search 65+ grocery items..."
            placeholderTextColor="#c4b5fd"
            value={search}
            onChangeText={t => { setSearch(t); setShowDropdown(t.length > 0); }}
            onFocus={() => { if (search.length > 0) setShowDropdown(true); }}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(''); setShowDropdown(false); }}>
              <Text style={{ color: '#c4b5fd', fontSize: 18, paddingRight: 12 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        {/* Dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <View style={styles.dropdown}>
            {suggestions.map((item, i) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.dropdownItem, i < suggestions.length - 1 && styles.dropdownDivider]}
                onPress={() => selectSuggestion(item)}
                activeOpacity={0.7}
              >
                <View style={[styles.dropdownIcon, { backgroundColor: item.color, overflow: 'hidden' }]}>
                  <Image
                    source={{ uri: item.image }}
                    style={{ width: 42, height: 42, borderRadius: 10 }}
                    resizeMode="cover"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.dropdownName}>{item.name}</Text>
                  <Text style={styles.dropdownTag}>{item.tag} · ₹{item.price}/{item.unit}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.dropdownAddBtn, { backgroundColor: item.accent }]}
                  onPress={() => { addToCart(item); setSearch(''); setShowDropdown(false); }}
                >
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>+ Add</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
            {PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).length > 6 && (
              <TouchableOpacity style={styles.dropdownMore}
                onPress={() => { setShowDropdown(false); setSelectedCategory('All'); }}>
                <Text style={styles.dropdownMoreText}>
                  See all {PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).length} results →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        {showDropdown && search.length > 0 && suggestions.length === 0 && (
          <View style={styles.dropdown}>
            <View style={{ padding: 16, alignItems: 'center' }}>
              <Text style={{ fontSize: 32 }}>😕</Text>
              <Text style={{ color: '#c4b5fd', marginTop: 8, fontWeight: '600' }}>No results for "{search}"</Text>
            </View>
          </View>
        )}
      </View>

      {/* ✅ Hero Banner — scrolls with content */}
      <View style={styles.heroBanner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroTitle}>Fresh & Organic 🌿</Text>
          <Text style={styles.heroSub}>65+ products · Free delivery above ₹299</Text>
          <TouchableOpacity style={styles.heroBadge} onPress={() => router.push('/cart')}>
            <Text style={styles.heroBadgeText}>Shop Now →</Text>
          </TouchableOpacity>
        </View>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=200&q=80' }}
          style={styles.heroImage}
          resizeMode="cover"
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#9b59b6" />

      {/* ✅ Header — always at top */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>🛒 Nest Mart</Text>
          <Text style={styles.headerSub}>Fresh groceries delivered</Text>
        </View>
        <TouchableOpacity style={styles.cartBadgeWrap} onPress={() => router.push('/cart')} activeOpacity={0.7}>
          <Text style={styles.cartIcon}>🛒</Text>
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ✅ Category chips — sticky just below header, NEVER scrolls */}
      <View style={styles.catWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 10, gap: 8 }}
        >
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.catChip, selectedCategory === cat && styles.catChipActive]}
              onPress={() => { setSelectedCategory(cat); setSearch(''); setShowDropdown(false); }}
            >
              <Text style={{ fontSize: 13, marginRight: 4 }}>{CAT_EMOJIS[cat]}</Text>
              <Text style={[styles.catChipText, selectedCategory === cat && styles.catChipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ✅ FlatList — hero banner inside ListHeaderComponent so it scrolls */}
      <FlatList
        data={rows}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        onScrollBeginDrag={() => setShowDropdown(false)}
        ListHeaderComponent={<ListHeader />}
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{item.title}</Text>
                <View style={styles.sectionLine} />
              </View>
            );
          }
          return (
            <View style={styles.row}>
              {renderProductCard(item.left)}
              {renderProductCard(item.right)}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Text style={{ fontSize: 48 }}>😕</Text>
            <Text style={{ color: '#c4b5fd', marginTop: 8, fontWeight: '600' }}>No products found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:         { flex: 1, backgroundColor: '#faf7ff' },
  // Header
  header:            { backgroundColor: '#9b59b6', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle:       { color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: 0.5 },
  headerSub:         { color: '#f3e8ff', fontSize: 12, marginTop: 2 },
  cartBadgeWrap:     { position: 'relative', padding: 4 },
  cartIcon:          { fontSize: 26 },
  cartBadge:         { position: 'absolute', top: 0, right: 0, backgroundColor: '#e91e8c', borderRadius: 10, width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  cartBadgeText:     { color: '#fff', fontSize: 10, fontWeight: '800' },
  // ✅ Category chips sticky
  catWrap:           { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e8d5f5', elevation: 2, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4 },
  catChip:           { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 50, backgroundColor: '#faf7ff', borderWidth: 2, borderColor: '#e8d5f5' },
  catChipActive:     { backgroundColor: '#9b59b6', borderColor: '#9b59b6' },
  catChipText:       { fontSize: 13, fontWeight: '700', color: '#3b0764' },
  catChipTextActive: { color: '#fff' },
  // Search
  searchContainer:   { zIndex: 100, marginHorizontal: 16, marginTop: 14, marginBottom: 4 },
  searchWrap:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, elevation: 3, borderWidth: 1, borderColor: '#e8d5f5' },
  searchInput:       { flex: 1, paddingVertical: 13, fontSize: 14, color: '#3b0764' },
  dropdown:          { backgroundColor: '#fff', borderRadius: 14, marginTop: 4, elevation: 10, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, overflow: 'hidden' },
  dropdownItem:      { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  dropdownDivider:   { borderBottomWidth: 1, borderBottomColor: '#f5eeff' },
  dropdownIcon:      { width: 42, height: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dropdownName:      { fontSize: 14, fontWeight: '700', color: '#3b0764' },
  dropdownTag:       { fontSize: 11, color: '#c4b5fd', marginTop: 1 },
  dropdownAddBtn:    { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  dropdownMore:      { padding: 12, alignItems: 'center', backgroundColor: '#faf7ff' },
  dropdownMoreText:  { color: '#9b59b6', fontWeight: '700', fontSize: 13 },
  // Hero banner
  heroBanner:        { backgroundColor: '#9b59b6', marginHorizontal: 16, marginTop: 8, marginBottom: 4, borderRadius: 20, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', overflow: 'hidden' },
  heroTitle:         { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 4 },
  heroSub:           { color: '#f3e8ff', fontSize: 12, marginBottom: 12 },
  heroBadge:         { backgroundColor: '#e91e8c', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, alignSelf: 'flex-start' },
  heroBadgeText:     { color: '#fff', fontWeight: '800', fontSize: 13 },
  heroImage:         { width: 90, height: 90, borderRadius: 16, marginLeft: 10 },
  // Sections
  sectionHeader:     { paddingTop: 18, paddingBottom: 8, paddingHorizontal: 4 },
  sectionTitle:      { fontSize: 17, fontWeight: '900', color: '#3b0764', marginBottom: 6 },
  sectionLine:       { height: 2, backgroundColor: '#e8d5f5', borderRadius: 2 },
  row:               { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  // Cards
  card:              { backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', elevation: 3, shadowColor: '#9b59b6', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  cardImageArea:     { height: 140, alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  productImage:      { width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 },
  wishlistBtn:       { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 20, width: 32, height: 32, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  categoryTag:       { position: 'absolute', top: 8, right: 8, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, backgroundColor: 'rgba(255,255,255,0.92)', zIndex: 2 },
  categoryTagText:   { fontSize: 9, fontWeight: '800', letterSpacing: 0.3 },
  cardInfo:          { padding: 12 },
  productName:       { fontSize: 14, fontWeight: '800', color: '#3b0764', marginBottom: 4 },
  priceRow:          { flexDirection: 'row', alignItems: 'baseline', gap: 3, marginBottom: 4 },
  productPrice:      { fontSize: 18, fontWeight: '900' },
  productUnit:       { fontSize: 11, color: '#c4b5fd' },
  stockBadge:        { fontSize: 10, fontWeight: '700', marginBottom: 8 },
  addBtn:            { borderWidth: 2, borderRadius: 10, paddingVertical: 8, alignItems: 'center', marginTop: 2 },
  addBtnText:        { fontSize: 12, fontWeight: '800' },
  qtyRow:            { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, backgroundColor: '#f5eeff', borderRadius: 10, overflow: 'hidden' },
  qtyBtn:            { width: 38, height: 36, alignItems: 'center', justifyContent: 'center' },
  qtyText:           { fontSize: 15, fontWeight: '900', color: '#3b0764' },
});
