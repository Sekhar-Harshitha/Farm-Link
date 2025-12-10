import { auth, db } from "./firebase";
import React, { useState, useEffect, useRef, useContext } from 'react';
import { 
  Sprout, ShoppingBasket, BarChart3, MessageCircle, User, 
  Mic, MicOff, Camera, ArrowRight, MapPin, Leaf, CheckCircle, 
  TrendingUp, TrendingDown, Sun, CloudRain, ShieldCheck,
  Package, Calendar, Truck, Award, PlayCircle, X, Moon,
  Droplets, Coins, Menu, Search, Bell, ChevronDown, WifiOff, Globe, Star, StarHalf,
  ClipboardCheck, Store, Filter, ArrowUpDown, BrainCircuit, Loader2, Minus, PieChart, Landmark, Target,
  Edit, FileText, Share2, AlertTriangle, Plus, ClipboardList, Clock, Check, Trash2, ArrowLeft, Save, Upload, Send,
  ChevronRight, LogOut, Phone, Lock, Sparkles, Lightbulb, Image as ImageIcon, Printer, Zap, Wind, QrCode, Box, Layers, Gift, Users,
  ShoppingBag, CreditCard, Tag, HelpCircle, Mail, Wallet, Newspaper, Megaphone, Bot, Link, Facebook, Twitter, Linkedin, Download, Map, Ban,
  ScanLine, History, RotateCcw, Trophy, Heart, Crown, Volume2, VolumeX, AlertCircle, LayoutDashboard
} from 'lucide-react';
import { Product, Role, TraceEvent, FarmerProfile, ChatMessage, FinancingRequest, Language, Review, MarketTrend, Order, OrderStatus, SubscriptionBoxItem, RewardBadge, CartItem } from './types';
import * as Gemini from './services/geminiService';
import { translations, LANGUAGES } from './utils/translations';

// --- CONTEXTS ---
const ThemeContext = React.createContext({ isDark: false, toggle: () => {} });
const LanguageContext = React.createContext({ 
  language: 'EN' as Language, 
  setLanguage: (l: Language) => {},
  t: (key: string): string => key 
});

interface UserData {
  name: string;
  location: string;
  phone: string;
  role: Role;
  avatar?: string;
  points?: number;
}

const AuthContext = React.createContext({ 
  user: null as UserData | null,
  login: (data: UserData) => {},
  logout: () => {}, 
  updateUser: (data: Partial<UserData>) => {}
});

// Cart Context Definition
const CartContext = React.createContext({
  items: [] as CartItem[],
  addToCart: (product: Product) => {},
  removeFromCart: (productId: string) => {},
  updateQuantity: (productId: string, delta: number) => {},
  clearCart: () => {},
  total: 0,
  toggleCart: () => {},
  isCartOpen: false
});

// --- HOOKS ---
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleStatusChange = () => {
      setIsOnline(navigator.onLine);
    };

    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);

    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  return isOnline;
}

function useTranslation() {
  const { language, setLanguage, t } = useContext(LanguageContext);
  return { language, setLanguage, t };
}

// --- MOCK DATA ---
const MOCK_REVIEWS: Review[] = [
  { id: 'r1', consumerName: 'Aditi Sharma', rating: 5, comment: 'Best organic onions I have bought! Very fresh.', date: '2023-10-20' },
  { id: 'r2', consumerName: 'Rahul Verma', rating: 4, comment: 'Great quality, but delivery took an extra day.', date: '2023-10-15' },
  { id: 'r3', consumerName: 'Priya Iyer', rating: 5, comment: 'Truly farm fresh. The taste is authentic.', date: '2023-09-28' },
];

const MOCK_FARMERS: Record<string, FarmerProfile> = {
  'f1': {
    id: 'f1',
    name: 'Ramesh Kumar',
    location: 'Nashik, Maharashtra',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=f1',
    bio: 'Third-generation farmer specializing in organic onions and sustainable irrigation practices.',
    farmStory: 'Our journey began over 50 years ago when my grandfather planted the first seeds on this land. We believe in feeding the soil to feed the people. Transitioning to 100% organic farming in 2018 was challenging but rewarding, ensuring that every harvest is free from harmful chemicals.',
    rating: 4.8,
    reviewCount: 142,
    reviews: MOCK_REVIEWS,
    ecoBadges: ['Water Saver', 'Organic Certified', 'Zero Waste'],
    certifications: ['Organic India', 'Fair Trade Certified', 'Global GAP'],
    joinedDate: '2021',
    fundsRaised: 32000,
    fundingGoal: 50000
  },
  'f2': {
    id: 'f2',
    name: 'Lakshmi Devi',
    location: 'Kolar, Karnataka',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=f2',
    bio: 'Passionate about rain-fed agriculture and heirloom tomato varieties.',
    farmStory: 'Farming is not just a livelihood, it is our heritage. We preserve rare tomato seeds passed down through generations.',
    rating: 4.6,
    reviewCount: 89,
    reviews: [MOCK_REVIEWS[2]],
    ecoBadges: ['Rain-fed', 'Heirloom Preserver'],
    certifications: ['Rainforest Alliance'],
    joinedDate: '2022',
    fundsRaised: 0,
    fundingGoal: 0
  },
  'f3': {
    id: 'f3',
    name: 'Sukhwinder Singh',
    location: 'Punjab',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=f3',
    bio: 'Integrating technology with traditional wheat farming.',
    farmStory: 'Combining the wisdom of the past with the technology of the future to grow the golden grain of Punjab.',
    rating: 4.5,
    reviewCount: 210,
    reviews: [],
    ecoBadges: ['Tech Adopter'],
    certifications: [],
    joinedDate: '2020',
    fundsRaised: 0,
    fundingGoal: 0
  },
  'f4': {
    id: 'f4',
    name: 'Ratnagiri Orchards',
    location: 'Ratnagiri',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=f4',
    bio: 'Premium mango orchard focusing on export quality Alphonso.',
    farmStory: 'For decades, our orchards have produced the finest Alphonso mangoes, kissed by the sea breeze of Ratnagiri.',
    rating: 4.9,
    reviewCount: 350,
    reviews: [MOCK_REVIEWS[0], MOCK_REVIEWS[2]],
    ecoBadges: ['Premium', 'Export Quality'],
    certifications: ['HACCP', 'Organic NPOP'],
    joinedDate: '2019',
    fundsRaised: 0,
    fundingGoal: 0
  }
};

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Organic Red Onions',
    farmerName: 'Ramesh Kumar',
    farmerId: 'f1',
    location: 'Nashik, Maharashtra',
    price: 45,
    unit: 'kg',
    quantity: 500,
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&q=80&w=500',
    category: 'Vegetables',
    carbonScore: 92,
    harvestDate: '2023-10-24T08:00:00',
    description: 'Freshly harvested red onions, naturally dried. Zero chemical pesticides used.',
    badges: ['Organic', 'Locally Grown'],
    traceability: [
      { 
        id: 't1', 
        stage: 'SEEDING', 
        title: 'Sowing', 
        date: '2023-06-15', 
        location: 'Nashik Farm Block A', 
        status: 'COMPLETED', 
        verifiedBy: '0x123...abc',
        description: 'Indigenous red onion seeds sown in organic soil mixture enriched with vermicompost. Watered via drip irrigation.'
      },
      { 
        id: 't2', 
        stage: 'HARVEST', 
        title: 'Manual Harvest', 
        date: '2023-10-24', 
        location: 'Nashik Farm Block A', 
        status: 'COMPLETED', 
        verifiedBy: '0x456...def',
        description: 'Hand-picked at peak maturity to ensure long shelf life. Cured in the sun for 3 days to dry outer layers.'
      },
      { 
        id: 't3', 
        stage: 'QUALITY_CHECK', 
        title: 'Grade A Certified', 
        date: '2023-10-25', 
        location: 'Nashik Co-op', 
        status: 'COMPLETED', 
        verifiedBy: 'AI-Scanner-v2',
        description: 'Passed size and weight automated sorting. 98% of batch meets Grade A export standards.'
      },
      { 
        id: 't4', 
        stage: 'TRANSPORT', 
        title: 'In Transit', 
        date: '2023-10-26', 
        location: 'Mumbai Hwy', 
        status: 'IN_PROGRESS',
        description: 'Currently on electric logistics vehicle #EV-402 to minimize carbon footprint during last-mile delivery.'
      },
    ]
  },
  {
    id: '2',
    name: 'Desi Tomatoes',
    farmerName: 'Lakshmi Devi',
    farmerId: 'f2',
    location: 'Kolar, Karnataka',
    price: 30,
    unit: 'kg',
    quantity: 200,
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=500',
    category: 'Vegetables',
    carbonScore: 88,
    harvestDate: '2023-10-25T06:30:00',
    description: 'Juicy, sour country tomatoes perfect for curries. Rain-fed cultivation.',
    badges: ['Rain-fed', 'Fair Trade'],
    traceability: []
  },
  {
    id: '3',
    name: 'Golden Wheat',
    farmerName: 'Sukhwinder Singh',
    farmerId: 'f3',
    location: 'Punjab',
    price: 42,
    unit: 'kg',
    quantity: 1000,
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=500',
    category: 'Grains',
    carbonScore: 75,
    harvestDate: '2023-10-20',
    description: 'High protein Sharbati wheat. Stone ground processing available.',
    badges: [],
    traceability: []
  },
  {
    id: '4',
    name: 'Alphonso Mangoes',
    farmerName: 'Ratnagiri Orchards',
    farmerId: 'f4',
    location: 'Ratnagiri',
    price: 600,
    unit: 'doz',
    quantity: 50,
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&q=80&w=500',
    category: 'Fruits',
    carbonScore: 85,
    harvestDate: '2023-05-10',
    description: 'Premium export quality mangoes. Carbine-free ripening.',
    badges: ['Premium', 'Export Quality'],
    traceability: []
  },
];

const MOCK_FINANCING: FinancingRequest[] = [
  { id: 'fr1', title: 'Drip Irrigation System', amount: 50000, raised: 32000, description: 'Installing efficient water systems for 2 acres of pomegranate.', daysLeft: 12 },
  { id: 'fr2', title: 'Organic Seeds Batch', amount: 15000, raised: 2000, description: 'Bulk purchase of certified organic cotton seeds.', daysLeft: 25 },
  { id: 'fr3', title: 'Solar Dryer Unit', amount: 25000, raised: 15000, description: 'For drying chillies and turmeric efficiently.', daysLeft: 18 },
  { id: 'fr4', title: 'Compost Pit Construction', amount: 10000, raised: 10000, description: 'Building a vermicompost pit for natural fertilizer production.', daysLeft: 0 },
];

const MOCK_MARKET_TRENDS: MarketTrend[] = [
  { crop: 'Onion (Red)', price: 4500, trend: 'UP', prediction: 'High demand expected due to export ban lifting.', confidence: 85 },
  { crop: 'Tomato (Hybrid)', price: 2800, trend: 'DOWN', prediction: 'Supply surplus from Nashik region.', confidence: 92 },
  { crop: 'Wheat (Sharbati)', price: 2200, trend: 'STABLE', prediction: 'Steady demand from flour mills.', confidence: 78 },
  { crop: 'Cotton', price: 6500, trend: 'UP', prediction: 'Global textile demand rising.', confidence: 80 },
  { crop: 'Soybean', price: 4800, trend: 'DOWN', prediction: 'International oil prices dropping.', confidence: 65 },
];

const MOCK_ORDERS: Order[] = [
  {
    id: 'ord-001',
    buyerName: 'Priya Iyer',
    buyerLocation: 'Mumbai, Andheri West',
    date: '2023-10-26',
    status: 'PENDING',
    paymentStatus: 'PAID',
    items: [
      { productId: '1', productName: 'Organic Red Onions', quantity: 5, unit: 'kg', pricePerUnit: 45 }
    ],
    totalAmount: 225
  },
  {
    id: 'ord-002',
    buyerName: 'Green Basket Retail',
    buyerLocation: 'Pune, Viman Nagar',
    date: '2023-10-25',
    status: 'CONFIRMED',
    paymentStatus: 'PAID',
    items: [
      { productId: '1', productName: 'Organic Red Onions', quantity: 50, unit: 'kg', pricePerUnit: 42 },
      { productId: '2', productName: 'Desi Tomatoes', quantity: 20, unit: 'kg', pricePerUnit: 28 }
    ],
    totalAmount: 2660
  },
  {
    id: 'ord-003',
    buyerName: 'Rahul Verma',
    buyerLocation: 'Nashik City',
    date: '2023-10-24',
    status: 'SHIPPED',
    paymentStatus: 'PAID',
    items: [
      { productId: '1', productName: 'Organic Red Onions', quantity: 2, unit: 'kg', pricePerUnit: 45 }
    ],
    totalAmount: 90
  },
  {
    id: 'ord-004',
    buyerName: 'Anita Desai',
    buyerLocation: 'Mumbai, Bandra',
    date: '2023-10-20',
    status: 'DELIVERED',
    paymentStatus: 'PAID',
    items: [
      { productId: '2', productName: 'Desi Tomatoes', quantity: 5, unit: 'kg', pricePerUnit: 30 }
    ],
    totalAmount: 150
  },
  {
    id: 'ord-005',
    buyerName: 'Zoya H.',
    buyerLocation: 'Mumbai, Colaba',
    date: '2023-10-27',
    status: 'DELAYED',
    paymentStatus: 'UNPAID',
    items: [
       { productId: '3', productName: 'Golden Wheat', quantity: 10, unit: 'kg', pricePerUnit: 42 }
    ],
    totalAmount: 420
  }
];

const MOCK_REWARDS: RewardBadge[] = [
  { id: 'b1', name: 'Seed Starter', icon: 'Sprout', description: 'Bought 5 organic items', unlocked: true },
  { id: 'b2', name: 'Carbon Hero', icon: 'Wind', description: 'Saved 10kg CO2', unlocked: true },
  { id: 'b3', name: 'Local Legend', icon: 'MapPin', description: 'Supported 10 local farmers', unlocked: false },
  { id: 'b4', name: 'Zero Waste', icon: 'Recycle', description: 'Returned 5 packaging boxes', unlocked: false },
];

const MOCK_LEADERBOARD = [
  { id: 1, name: "Priya Iyer", points: 1250, rank: 1, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=pi" },
  { id: 2, name: "Rahul V.", points: 1100, rank: 2, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=rv" },
  { id: 3, name: "Sneha K.", points: 950, rank: 3, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sk" },
  { id: 4, name: "Amit B.", points: 800, rank: 4, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ab" },
  { id: 5, name: "Zoya H.", points: 720, rank: 5, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=zh" },
];

const MOCK_SUBSCRIPTION_ITEMS: SubscriptionBoxItem[] = [
  { id: 's1', name: 'Spinach', quantity: '2 bunches', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=200', price: 60, isCustomizable: true },
  { id: 's2', name: 'Carrots', quantity: '1 kg', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&q=80&w=200', price: 50, isCustomizable: true },
  { id: 's3', name: 'Potatoes', quantity: '1 kg', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=200', price: 40, isCustomizable: false }, // Staple
  { id: 's4', name: 'Cucumber', quantity: '500g', image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&q=80&w=200', price: 30, isCustomizable: true },
];

const NOTIFICATIONS = [
  { id: 1, text: "Heavy rain alert for Nashik district tomorrow.", type: "alert", time: "10m ago" },
  { id: 2, text: "New order received: 50kg Onions", type: "order", time: "1h ago" },
  { id: 3, text: "Market price for Tomato up by 5%", type: "market", time: "3h ago" },
];

// --- COMPONENTS ---
const ThemeToggle = () => {
  const { isDark, toggle } = useContext(ThemeContext);
  return (
    <button 
      onClick={toggle}
      className="p-3 rounded-full bg-black/5 dark:bg-white/10 text-gray-800 dark:text-yellow-400 transition-all hover:bg-black/10 dark:hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-farm-green min-w-[44px] min-h-[44px] flex items-center justify-center"
      aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}

const StarRating = ({ rating, size = 16, interactive = false, onRate }: { rating: number, size?: number, interactive?: boolean, onRate?: (r: number) => void }) => {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`Rating: ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button 
          key={star} 
          disabled={!interactive}
          onClick={() => interactive && onRate && onRate(star)}
          className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 rounded-sm transition-transform p-0.5`}
          aria-label={interactive ? `Rate ${star} stars` : undefined}
        >
          <Star 
            size={size} 
            className={`${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 dark:fill-gray-700 text-gray-200 dark:text-gray-700'}`} 
          />
        </button>
      ))}
    </div>
  );
};

const Button = ({ children, onClick, variant = 'primary', className = '', icon: Icon, disabled, size = 'md' }: any) => {
  const base = "rounded-xl font-medium transition-all transform active:scale-95 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-farm-green disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-normal text-center";
  const sizes = {
    sm: "px-3 py-1.5 text-sm min-h-[32px]",
    md: "px-5 py-3 min-h-[44px]",
  }
  const styles = {
    primary: "bg-farm-green text-white shadow-lg shadow-farm-green/30 hover:bg-farm-dark dark:shadow-none",
    secondary: "bg-white text-farm-dark border border-farm-dark/10 hover:bg-gray-50 dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:hover:bg-gray-700",
    outline: "border-2 border-farm-green text-farm-green hover:bg-farm-green/5 dark:border-farm-light dark:text-farm-light dark:hover:bg-farm-light/10",
    ghost: "text-farm-dark/70 hover:text-farm-green hover:bg-farm-green/5 dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/5",
    farmerPrimary: "bg-farmer-primary text-white shadow-lg shadow-farmer-primary/30 hover:bg-farmer-dark",
    consumerPrimary: "bg-consumer-primary text-white shadow-lg shadow-consumer-primary/30 hover:bg-consumer-dark",
  };
  
  const styleClass = styles[variant as keyof typeof styles] || styles.primary;
  const sizeClass = sizes[size as keyof typeof sizes] || sizes.md;

  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${styleClass} ${sizeClass} ${className}`}>
      {Icon && <Icon size={size === 'sm' ? 16 : 20} className="shrink-0" />}
      <span>{children}</span>
    </button>
  );
};

const Card = ({ children, className = '', onClick }: any) => (
  <div 
    onClick={onClick} 
    onKeyDown={(e) => onClick && (e.key === 'Enter' || e.key === ' ') && onClick()}
    tabIndex={onClick ? 0 : -1}
    className={`rounded-2xl shadow-sm overflow-hidden transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-farm-green ${onClick ? 'cursor-pointer' : ''} ${className}`}
    role={onClick ? 'button' : 'region'}
  >
    {children}
  </div>
);

const Badge = ({ text, type = 'neutral' }: any) => {
  const colors: any = {
    success: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    neutral: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    earth: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200',
    alert: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
  };
  return (
    <span className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${colors[type] || colors.neutral}`}>
      {text}
    </span>
  );
};

const SimpleLineChart = ({ data, color = "#9C6644" }: { data: number[], color?: string }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((d - min) / range) * 80 - 10; // maintain 10% padding
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 100 50" className="w-full h-16 overflow-visible" preserveAspectRatio="none">
       <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          points={points}
          vectorEffect="non-scaling-stroke"
       />
       <circle cx={100} cy={100 - ((data[data.length-1] - min) / range) * 80 - 10} r="2" fill={color} />
    </svg>
  );
};

const DemandWidget = ({ demand, supply }: { demand: number, supply: number }) => {
   return (
      <div className="flex flex-col gap-1 w-full">
         <div className="flex justify-between text-xs opacity-70">
            <span>Demand</span>
            <span>Supply</span>
         </div>
         <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex">
            <div className="bg-red-500 h-full" style={{ width: `${(demand / (demand + supply)) * 100}%` }}></div>
            <div className="bg-green-500 h-full" style={{ width: `${(supply / (demand + supply)) * 100}%` }}></div>
         </div>
      </div>
   );
};

const TextChatWidget = () => {
   const { t, language } = useTranslation();
   const [isOpen, setIsOpen] = useState(false);
   const [messages, setMessages] = useState<ChatMessage[]>([]);
   const [input, setInput] = useState('');
   const [loading, setLoading] = useState(false);
   
   const handleSend = async (text = input) => {
      if (!text.trim()) return;
      setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text, timestamp: Date.now() }]);
      setInput('');
      setLoading(true);
      
      const history = messages.map(m => ({ role: m.sender === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));
      const response = await Gemini.getChatResponse(text, history, language);
      
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'bot', text: response, timestamp: Date.now() }]);
      setLoading(false);
   };

   return (
      <>
         <button onClick={() => setIsOpen(!isOpen)} className="fixed bottom-20 left-4 md:bottom-8 md:left-32 z-40 p-3 bg-blue-600 text-white rounded-full shadow-lg hover:scale-110 transition-transform">
            {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
         </button>
         {isOpen && (
            <div className="fixed bottom-36 left-4 md:bottom-24 md:left-32 w-80 h-96 bg-white dark:bg-gray-900 shadow-2xl rounded-2xl border border-gray-100 dark:border-gray-800 z-50 flex flex-col overflow-hidden animate-in zoom-in-95 origin-bottom-left">
               <div className="p-3 bg-blue-600 text-white font-bold flex justify-between items-center">
                  <span>FarmLink Support</span>
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">Bot</span>
               </div>
               <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50 dark:bg-gray-950">
                  {messages.length === 0 && <p className="text-xs text-center text-gray-400 mt-4">Ask about orders, listing crops, or funding.</p>}
                  {messages.map(msg => (
                     <div key={msg.id} className={`p-2 rounded-xl text-sm max-w-[85%] ${msg.sender === 'user' ? 'ml-auto bg-blue-600 text-white rounded-br-none' : 'bg-white dark:bg-gray-800 shadow-sm rounded-bl-none dark:text-gray-200'}`}>{msg.text}</div>
                  ))}
                  {loading && <div className="flex gap-1 p-2"><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span><span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span></div>}
               </div>
               <div className="p-2 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                     {['My Orders', 'List Crop', 'Funding', 'Price'].map(q => (
                        <button key={q} onClick={() => handleSend(q)} className="whitespace-nowrap px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors dark:text-gray-300">{q}</button>
                     ))}
                  </div>
                  <div className="flex gap-2 mt-1">
                     <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Type..." className="flex-1 text-sm outline-none bg-transparent dark:text-white" />
                     <button onClick={() => handleSend()} disabled={!input.trim()}><Send size={16} className="text-blue-600" /></button>
                  </div>
               </div>
            </div>
         )}
      </>
   );
};

const GlobalChatbot = ({ role }: { role: Role }) => {
  const { t, language } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const isFarmer = role === 'FARMER';
  const primaryColor = isFarmer ? 'text-farmer-primary' : 'text-consumer-primary';
  const bgColor = isFarmer ? 'bg-farmer-primary' : 'bg-consumer-primary';
  const bubbleUser = isFarmer ? 'bg-farmer-primary text-white' : 'bg-consumer-primary text-white';
  const bubbleBot = 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200';
  const botName = isFarmer ? 'FarmLink Sahayak' : 'FarmLink Guide';

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        sender: 'bot',
        text: isFarmer ? t('chatIntro') : "Hello! I'm your food and nutrition guide. Ask me anything!",
        timestamp: Date.now()
      }]);
    }
  }, [isOpen, isFarmer, t, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // TTS Functionality
  const speakText = (text: string) => {
    if (isMuted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap: Record<string, string> = {
      'EN': 'en-IN', 'HI': 'hi-IN', 'TA': 'ta-IN', 'TE': 'te-IN',
      'ML': 'ml-IN', 'KN': 'kn-IN', 'MR': 'mr-IN', 'BN': 'bn-IN', 'OD': 'or-IN'
    };
    utterance.lang = langMap[language] || 'en-US';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (manualText?: string) => {
    const textToSend = manualText || inputText;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: textToSend, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    const history = messages.map(m => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Gather context data for the AI to provide relevant answers
    const contextData = `
      Active Orders: ${MOCK_ORDERS.map(o => `ID #${o.id} is ${o.status} for ₹${o.totalAmount}`).join('. ')}. 
      Market Trends: ${MOCK_MARKET_TRENDS.map(m => `${m.crop} price is ₹${m.price} and trend is ${m.trend}`).join('. ')}.
      Weather: Nashik, Sunny, 28°C.
      My Location: Nashik, Maharashtra.
      My Role: ${role}
    `;

    const response = await Gemini.getChatResponse(userMsg.text, history, language, role || 'FARMER', contextData);
    
    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'bot',
      text: response || t('voiceError'),
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, botMsg]);
    setLoading(false);

    if (!isMuted) {
      speakText(botMsg.text);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        const langMap: Record<string, string> = {
          'EN': 'en-US', 'HI': 'hi-IN', 'TA': 'ta-IN', 'TE': 'te-IN',
          'ML': 'ml-IN', 'KN': 'kn-IN', 'MR': 'mr-IN', 'BN': 'bn-IN', 'OD': 'or-IN'
        };
        recognition.lang = langMap[language] || 'en-US';
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.onstart = () => {
          setIsListening(true);
          window.speechSynthesis.cancel();
          setIsSpeaking(false);
        };
        recognition.onend = () => setIsListening(false);
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText(transcript);
          handleSendMessage(transcript);
        };
        recognitionRef.current = recognition;
        recognition.start();
      } else {
        alert("Voice input not supported in this browser.");
      }
    }
  };

  if (!role) return null;

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-20 md:bottom-8 right-4 md:right-8 p-4 rounded-full shadow-2xl z-40 transition-transform hover:scale-110 active:scale-95 ${bgColor} text-white shadow-[0_0_15px_rgba(46,133,90,0.5)] ${isSpeaking ? 'animate-pulse ring-4 ring-green-300 dark:ring-green-900' : 'animate-pulse'}`}
        aria-label="Open Voice Assistant"
      >
        {isSpeaking ? <Volume2 size={28} /> : <Mic size={28} />}
      </button>

      {isOpen && (
        <div className="fixed inset-0 md:inset-auto md:bottom-24 md:right-8 md:w-96 md:h-[550px] bg-white dark:bg-gray-900 md:rounded-3xl shadow-2xl z-50 flex flex-col border border-gray-100 dark:border-gray-800 overflow-hidden animate-in zoom-in-95 origin-bottom-right">
          <div className={`p-4 ${bgColor} text-white flex justify-between items-center shadow-md`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm relative">
                <Bot size={24} />
                {isSpeaking && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-bold leading-none">{botName}</h3>
                <span className="text-[10px] opacity-80 flex items-center gap-1">
                  {isSpeaking ? 'Speaking...' : isListening ? 'Listening...' : 'Online • Multilingual'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
               <button onClick={() => { setIsMuted(!isMuted); if(!isMuted) window.speechSynthesis.cancel(); }} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                 {isMuted ? <VolumeX size={20}/> : <Volume2 size={20}/>}
               </button>
               <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20}/></button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-950/50">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3.5 rounded-2xl text-sm shadow-sm ${msg.sender === 'user' ? `${bubbleUser} rounded-br-none` : `${bubbleBot} rounded-bl-none`}`}>
                  {msg.text}
                  {msg.sender === 'bot' && !isMuted && (
                    <button onClick={() => speakText(msg.text)} className="ml-2 inline-block opacity-50 hover:opacity-100 align-middle">
                      <Volume2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className={`${bubbleBot} p-4 rounded-2xl rounded-bl-none flex gap-1 items-center`}>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
             <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-full px-2 py-2">
                <button onClick={toggleListening} className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-lg scale-110' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'}`}>
                   {isListening ? <MicOff size={20}/> : <Mic size={20}/>}
                </button>
                <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} placeholder={t('typeMessage')} className="flex-1 bg-transparent outline-none text-sm text-gray-900 dark:text-white" />
                <button onClick={() => handleSendMessage()} disabled={!inputText.trim() || loading} className={`p-2 rounded-full ${bgColor} text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed`}><Send size={18} /></button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};

const Header = ({ title, subtitle, rightAction, textColor, className = '' }: any) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const { logout } = useContext(AuthContext);
  const { t } = useTranslation();
  const { items, toggleCart } = useContext(CartContext);

  return (
    <header className={`flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-6 md:mb-8 relative ${className}`}>
      <div className="flex-1">
        <h1 className={`text-2xl md:text-3xl font-serif font-bold ${textColor || 'text-gray-900'} dark:text-white transition-colors`}>{title}</h1>
        {subtitle && <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base mt-1">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3 self-end md:self-auto">
        <div className="hidden md:block"><ThemeToggle /></div>
        <button onClick={toggleCart} className="p-3 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-green min-w-[44px] min-h-[44px] flex items-center justify-center relative" aria-label="Cart">
          <ShoppingBag size={20}/>{items.length > 0 && <span className="absolute top-2 right-2 w-4 h-4 bg-consumer-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">{items.length}</span>}
        </button>
        <div className="relative">
          <button onClick={() => setShowNotifications(!showNotifications)} className="p-3 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-green min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Notifications" aria-expanded={showNotifications}>
            <Bell size={20}/><span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 z-50 animate-in fade-in zoom-in-95 origin-top-right">
              <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center"><h4 className="font-bold text-gray-900 dark:text-white">Notifications</h4><button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-500 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Close notifications"><X size={16}/></button></div>
              <div className="max-h-[300px] overflow-y-auto">{NOTIFICATIONS.map(note => (<div key={note.id} className="p-4 border-b border-gray-50 dark:border-gray-800/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer" tabIndex={0}><div className="flex gap-3"><div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${note.type === 'alert' ? 'bg-red-500' : note.type === 'order' ? 'bg-green-500' : 'bg-blue-500'}`}></div><div><p className="text-sm text-gray-800 dark:text-gray-200 leading-snug">{note.text}</p><p className="text-[10px] text-gray-400 mt-1">{note.time}</p></div></div></div>))}</div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 text-center rounded-b-2xl"><button className="text-xs font-bold text-farm-green p-2 w-full">Mark all as read</button></div>
            </div>
          )}
        </div>
        <button onClick={logout} className="p-3 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-green min-w-[44px] min-h-[44px] flex items-center justify-center hover:text-red-500 transition-colors" aria-label={t('signOut')} title={t('signOut')}><LogOut size={20} /></button>
        {rightAction}
      </div>
    </header>
  );
};

const Navigation = ({ role, activeTab, setTab }: any) => {
  const { t } = useTranslation();
  const farmerTabs = [
    { id: 'dash', icon: Sprout, label: t('navFarm') },
    { id: 'orders', icon: ClipboardList, label: t('navOrders') },
    { id: 'market', icon: BarChart3, label: t('navMarket') },
    { id: 'finance', icon: Landmark, label: t('navFunds') },
    { id: 'profile', icon: User, label: t('navProfile') },
  ];
  const consumerTabs = [
    { id: 'home', icon: Store, label: t('navShop') },
    { id: 'trace', icon: QrCode, label: t('navTrace') },
    { id: 'box', icon: Package, label: t('navBasket') },
    { id: 'rewards', icon: Award, label: t('navImpact') },
    { id: 'profile', icon: User, label: t('navProfile') },
  ];
  const tabs = role === 'FARMER' ? farmerTabs : consumerTabs;

  return (
    <>
      <nav className="hidden md:flex flex-col w-24 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 h-full py-8 items-center z-50">
        <div className="mb-8 w-12 h-12 bg-farm-green rounded-xl flex items-center justify-center text-white shadow-lg shadow-farm-green/30"><Leaf size={24} /></div>
        <div className="flex-1 flex flex-col gap-6 w-full px-2">{tabs.map(tab => (<button key={tab.id} onClick={() => setTab(tab.id)} className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all w-full group ${activeTab === tab.id ? 'bg-farm-green/10 text-farm-green dark:bg-farm-green/20' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-300'}`}><tab.icon size={24} className={`mb-1 transition-transform group-hover:scale-110 ${activeTab === tab.id ? 'fill-current' : ''}`} /><span className="text-[10px] font-medium">{tab.label}</span></button>))}</div>
      </nav>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 z-50 pb-safe"><div className="flex justify-around items-center h-16">{tabs.map(tab => (<button key={tab.id} onClick={() => setTab(tab.id)} className={`flex flex-col items-center justify-center w-full h-full ${activeTab === tab.id ? 'text-farm-green' : 'text-gray-400'}`}><tab.icon size={20} className={activeTab === tab.id ? 'fill-current' : ''} /><span className="text-[10px] mt-1">{tab.label}</span></button>))}</div></nav>
    </>
  );
};

const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  const { t } = useTranslation();
  useEffect(() => { const timer = setTimeout(onComplete, 2000); return () => clearTimeout(timer); }, [onComplete]);
  return ( 
    <div className="fixed inset-0 bg-farm-green flex flex-col items-center justify-center text-white z-50"> 
      <Sprout size={64} className="animate-bounce mb-4" /> 
      <h1 className="text-4xl font-serif font-bold">FarmLink</h1> 
      <p className="mt-2 text-farm-light opacity-80">{t('subtitle')}</p> 
    </div> 
  );
};

const OnboardingScreen = ({ onSelectRole }: { onSelectRole: (role: Role) => void }) => {
  const { t, setLanguage, language } = useTranslation();
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col p-6 animate-fade-in relative">
      <div className="absolute top-6 right-6">
        <div className="relative group">
           <button className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 text-sm font-medium dark:text-white"> <Globe size={16} /> {LANGUAGES.find(l => l.code === language)?.nativeName} </button>
           <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 hidden group-hover:block z-50 max-h-60 overflow-y-auto">
             {LANGUAGES.map(lang => ( <button key={lang.code} onClick={() => setLanguage(lang.code)} className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-50 dark:border-gray-800 last:border-0 text-gray-800 dark:text-gray-200"> <span className="font-bold">{lang.nativeName}</span> <span className="text-xs text-gray-500 ml-2">{lang.name}</span> </button> ))}
           </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col justify-center items-center text-center max-w-md mx-auto w-full">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-3xl flex items-center justify-center text-green-600 dark:text-green-400 mb-8 rotate-3 transform hover:rotate-6 transition-transform"> <Leaf size={40} /> </div>
        <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-3">{t('welcome')}</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-12">{t('chooseRole')}</p>
        <div className="grid grid-cols-1 gap-4 w-full">
          <button onClick={() => onSelectRole('FARMER')} className="group relative overflow-hidden p-6 rounded-2xl border-2 border-transparent bg-green-50 hover:bg-green-100 dark:bg-green-900/10 dark:hover:bg-green-900/20 transition-all text-left hover:scale-[1.02] active:scale-[0.98]">
             <div className="flex items-center gap-4 mb-3"> <div className="w-12 h-12 bg-white dark:bg-green-900 rounded-full flex items-center justify-center text-green-600 shadow-sm"> <Sprout size={24} /> </div> <span className="font-bold text-lg text-gray-900 dark:text-white">{t('iAmFarmer')}</span> </div> <p className="text-sm text-gray-600 dark:text-gray-300 pl-16">{t('farmerDesc')}</p>
          </button>
          <button onClick={() => onSelectRole('CONSUMER')} className="group relative overflow-hidden p-6 rounded-2xl border-2 border-transparent bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/10 dark:hover:bg-blue-900/20 transition-all text-left hover:scale-[1.02] active:scale-[0.98]">
             <div className="flex items-center gap-4 mb-3"> <div className="w-12 h-12 bg-white dark:bg-blue-900 rounded-full flex items-center justify-center text-blue-600 shadow-sm"> <ShoppingBasket size={24} /> </div> <span className="font-bold text-lg text-gray-900 dark:text-white">{t('iAmConsumer')}</span> </div> <p className="text-sm text-gray-600 dark:text-gray-300 pl-16">{t('consumerDesc')}</p>
          </button>
        </div>
      </div>
    </div>
  );
};

const LoginScreen = ({ role, onLogin, onBack }: { role: Role, onLogin: (data: UserData) => void, onBack: () => void }) => {
  const { t, language, setLanguage } = useTranslation();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [formData, setFormData] = useState({ phone: '', otp: '', name: '', location: '' });

  const isFarmer = role === 'FARMER';
  const themeColor = isFarmer ? 'text-farmer-primary' : 'text-consumer-primary';
  const themeBg = isFarmer ? 'bg-farmer-primary' : 'bg-consumer-primary';
  const themeLightBg = isFarmer ? 'bg-farmer-primary/10' : 'bg-consumer-primary/10';

  const handleSendOtp = () => {
    if (!formData.phone) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep(2); }, 1500);
  };

  const handleVerify = () => {
    if (!formData.otp) return;
    setLoading(true);
    setTimeout(() => { 
       setLoading(false); 
       if (isEditingProfile) {
          setStep(3); // Go to profile edit
       } else {
          // Default data if no edit
          const finalData: UserData = {
              name: role === 'FARMER' ? 'New Farmer' : 'New Consumer',
              location: role === 'FARMER' ? 'Village' : 'City',
              phone: formData.phone,
              role: role,
              points: 1250
          };
          onLogin(finalData);
       }
    }, 1500);
  };

  const handleSaveProfile = () => {
     setLoading(true);
     const finalData: UserData = {
         name: formData.name || (role === 'FARMER' ? 'New Farmer' : 'New Consumer'),
         location: formData.location || (role === 'FARMER' ? 'Village' : 'City'),
         phone: formData.phone,
         role: role,
         points: 1250
     };
     setTimeout(() => { setLoading(false); onLogin(finalData); }, 1000);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col p-6 animate-fade-in relative">
      <div className="flex justify-between items-center mb-6">
         <button onClick={onBack} className="p-2 -ml-2 text-gray-400 hover:text-gray-900 dark:hover:text-white"><ArrowLeft size={24} /></button>
         
         <div className="relative group">
           <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-sm font-medium dark:text-white"> <Globe size={16} /> {LANGUAGES.find(l => l.code === language)?.nativeName} </button>
           <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 hidden group-hover:block z-50 max-h-60 overflow-y-auto">
             {LANGUAGES.map(lang => ( <button key={lang.code} onClick={() => setLanguage(lang.code)} className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-50 dark:border-gray-800 last:border-0 text-gray-800 dark:text-gray-200"> <span className="font-bold">{lang.nativeName}</span> <span className="text-xs text-gray-500 ml-2">{lang.name}</span> </button> ))}
           </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        {/* Header Section */}
        <div className="text-center mb-10">
           <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${themeLightBg} ${themeColor} font-bold mb-4`}>
              {isFarmer ? <Sprout size={18}/> : <ShoppingBasket size={18}/>}
              {isFarmer ? t('farmerLogin') : t('consumerLogin')}
           </div>
           <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">{t('simpleLoginTitle')}</h1>
           <p className="text-gray-500 dark:text-gray-400">{t('loginToContinue')}</p>
        </div>

        {/* Step 1: Phone Number */}
        {step === 1 && (
          <div className="space-y-6 animate-in slide-in-from-bottom">
            <div> 
               <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">{t('enterPhone')}</label> 
               <div className="flex gap-3"> 
                  <span className="flex items-center justify-center px-4 bg-gray-100 dark:bg-gray-800 rounded-2xl font-bold text-gray-500 text-lg">+91</span> 
                  <input 
                     type="tel" 
                     autoFocus
                     value={formData.phone}
                     onChange={(e) => setFormData({...formData, phone: e.target.value})}
                     placeholder="98765 43210" 
                     className="flex-1 px-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl outline-none focus:ring-2 focus:ring-farm-green text-lg font-bold dark:text-white" 
                  /> 
               </div> 
            </div>
            
            <div className="flex items-center gap-2 mb-4">
               <input 
                  type="checkbox" 
                  id="editProfile" 
                  checked={isEditingProfile} 
                  onChange={(e) => setIsEditingProfile(e.target.checked)} 
                  className="w-5 h-5 rounded border-gray-300 text-farm-green focus:ring-farm-green"
               />
               <label htmlFor="editProfile" className="text-sm text-gray-600 dark:text-gray-400 select-none cursor-pointer">{t('updateDetails')}</label>
            </div>

            <Button className={`w-full py-4 text-lg ${themeBg} hover:opacity-90`} onClick={handleSendOtp} disabled={loading || formData.phone.length < 10}> 
               {loading ? <Loader2 className="animate-spin" /> : t('getOtp')} 
            </Button>
          </div>
        )}

        {/* Step 2: OTP */}
        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right">
             <div> 
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">{t('enterOtp')}</label> 
                <input 
                   type="text" 
                   autoFocus
                   value={formData.otp}
                   onChange={(e) => setFormData({...formData, otp: e.target.value})}
                   placeholder="• • • •" 
                   className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-800 rounded-2xl outline-none focus:ring-2 focus:ring-farm-green text-center text-3xl tracking-[1em] font-bold dark:text-white" 
                /> 
             </div>
            <Button className={`w-full py-4 text-lg ${themeBg} hover:opacity-90`} onClick={handleVerify} disabled={loading || formData.otp.length < 4}> 
               {loading ? <Loader2 className="animate-spin" /> : t('verify')} 
            </Button>
            <button onClick={() => setStep(1)} className="w-full text-center text-sm text-gray-500 mt-4 hover:text-farm-green font-medium">{t('resend')}</button>
          </div>
        )}

        {/* Step 3: Edit Profile (Optional) */}
        {step === 3 && (
           <div className="space-y-6 animate-in slide-in-from-right">
              <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 mb-4">
                 <h3 className="font-bold text-gray-900 dark:text-white mb-4">{t('updateDetails')}</h3>
                 <div className="space-y-4">
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('yourName')}</label>
                       <input 
                          className="w-full p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 dark:text-white" 
                          placeholder="Ram Kumar"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                       />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-500 uppercase mb-1">{t('yourLocation')}</label>
                       <input 
                          className="w-full p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 dark:text-white" 
                          placeholder="Nashik, Maharashtra"
                          value={formData.location}
                          onChange={(e) => setFormData({...formData, location: e.target.value})}
                       />
                    </div>
                 </div>
              </div>
              <Button className={`w-full py-4 text-lg ${themeBg} hover:opacity-90`} onClick={handleSaveProfile} disabled={loading}> 
                 {loading ? <Loader2 className="animate-spin" /> : t('saveAndLogin')} 
              </Button>
           </div>
        )}

        <div className="mt-12 text-center">
           <button className="text-gray-400 text-sm flex items-center justify-center gap-2 mx-auto hover:text-gray-600 dark:hover:text-gray-200">
              <HelpCircle size={16} /> {t('needHelp')}
           </button>
        </div>
      </div>
    </div>
  );
};

const EnhancedOrderDetailsModal = ({ order, onClose }: { order: Order, onClose: () => void }) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  
  const steps: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
  const currentStepIdx = steps.indexOf(status);

  const handleAdvanceStatus = () => {
    if (currentStepIdx < steps.length - 1) {
       setStatus(steps[currentStepIdx + 1]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[70] flex justify-end">
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-900 h-full shadow-2xl animate-in slide-in-from-right flex flex-col">
         {/* Header */}
         <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/30">
            <div>
               <h2 className="text-xl font-bold font-serif dark:text-white flex items-center gap-2">Order #{order.id} <Badge text={status} type={status === 'PENDING' ? 'warning' : status === 'CONFIRMED' ? 'blue' : status === 'SHIPPED' ? 'purple' : status === 'DELIVERED' ? 'success' : 'alert'} /></h2>
               <p className="text-sm text-gray-500 mt-1">{t('orderDate')}: {order.date}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"><X size={20}/></button>
         </div>

         <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* Timeline */}
            <div className="bg-white dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
               <h3 className="font-bold mb-6 dark:text-white flex items-center gap-2"><Clock size={18}/> {t('timeline')}</h3>
               <div className="relative flex justify-between items-center px-2">
                  <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gray-200 dark:bg-gray-700 -z-10"></div>
                  {steps.map((step, idx) => {
                     const isCompleted = idx <= currentStepIdx;
                     const isCurrent = idx === currentStepIdx;
                     return (
                        <div key={step} className="flex flex-col items-center gap-2 bg-white dark:bg-gray-900 p-2 rounded-lg">
                           <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${isCompleted ? 'bg-farmer-primary border-farmer-primary text-white' : 'bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400'}`}>
                              {idx < currentStepIdx ? <Check size={14} strokeWidth={3}/> : <span className="text-xs font-bold">{idx + 1}</span>}
                           </div>
                           <span className={`text-[10px] font-bold uppercase ${isCurrent ? 'text-farmer-primary' : 'text-gray-400'}`}>{step}</span>
                        </div>
                     )
                  })}
               </div>
               {status !== 'DELIVERED' && status !== 'CANCELLED' && (
                  <div className="mt-6 flex justify-center">
                     <Button size="sm" onClick={handleAdvanceStatus} icon={ArrowRight}>
                        {status === 'PENDING' ? t('acceptOrder') : status === 'CONFIRMED' ? 'Mark Shipped' : 'Mark Delivered'}
                     </Button>
                  </div>
               )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {/* Customer Info */}
               <Card className="p-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                  <h3 className="font-bold mb-4 dark:text-white flex items-center gap-2"><User size={18}/> {t('customerInfo')}</h3>
                  <div className="flex items-center gap-4 mb-4">
                     <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-500 font-bold text-lg">
                        {order.buyerName.charAt(0)}
                     </div>
                     <div>
                        <p className="font-bold dark:text-white">{order.buyerName}</p>
                        <p className="text-sm text-gray-500">{order.buyerLocation}</p>
                     </div>
                  </div>
                  <div className="flex gap-2">
                     <Button size="sm" variant="outline" className="flex-1" icon={Phone}>{t('callCustomer')}</Button>
                     <Button size="sm" variant="outline" className="flex-1" icon={Mail}>Email</Button>
                  </div>
               </Card>

               {/* Payment Info */}
               <Card className="p-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                  <h3 className="font-bold mb-4 dark:text-white flex items-center gap-2"><CreditCard size={18}/> {t('paymentStatus')}</h3>
                  <div className="flex justify-between items-center mb-2">
                     <span className="text-sm text-gray-500">Method</span>
                     <span className="font-medium dark:text-white">UPI / Online</span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                     <span className="text-sm text-gray-500">Status</span>
                     <Badge text={order.paymentStatus} type={order.paymentStatus === 'PAID' ? 'success' : 'alert'} />
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-800">
                     <span className="font-bold text-lg dark:text-white">{t('total')}</span>
                     <span className="font-bold text-lg text-farmer-primary">₹{order.totalAmount}</span>
                  </div>
                  <button className="w-full mt-4 flex items-center justify-center gap-2 text-sm text-farmer-primary hover:underline font-medium" onClick={() => alert("Downloading Invoice...")}>
                     <Download size={16}/> {t('downloadInvoice')}
                  </button>
               </Card>
            </div>

            {/* Order Items */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
               <h3 className="font-bold p-5 border-b border-gray-100 dark:border-gray-800 dark:text-white flex items-center gap-2"><Package size={18}/> {t('items')}</h3>
               {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-4 border-b border-gray-50 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-400"><Package size={20}/></div>
                        <div>
                           <p className="font-medium dark:text-white">{item.productName}</p>
                           <p className="text-xs text-gray-500">₹{item.pricePerUnit} / {item.unit}</p>
                        </div>
                     </div>
                     <div className="text-right">
                        <p className="font-bold dark:text-white">x{item.quantity}</p>
                        <p className="text-sm text-gray-500">₹{item.quantity * item.pricePerUnit}</p>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};

const CartSidebar = ({ onClose }: { onClose: () => void }) => {
  const { t } = useTranslation();
  const { items, removeFromCart, updateQuantity } = useContext(CartContext);
  
  const cartTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = 40;
  
  return (
    <div className="fixed inset-0 bg-black/60 z-[60] flex justify-end">
      <div className="absolute inset-0" onClick={onClose}></div>
      <div className="relative w-full max-w-md bg-white dark:bg-gray-900 h-full shadow-2xl animate-in slide-in-from-right flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
           <h2 className="font-bold text-lg dark:text-white">{t('myBasket')} ({items.length})</h2>
           <button onClick={onClose}><X size={20} className="text-gray-400"/></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
           {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                 <ShoppingBag size={48} className="mb-4 opacity-20"/>
                 <p>{t('emptyBasket')}</p>
                 <Button variant="ghost" className="mt-4" onClick={onClose}>{t('startShopping')}</Button>
              </div>
           ) : (
              items.map(item => (
                 <div key={item.id} className="flex gap-3">
                    <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-gray-100"/>
                    <div className="flex-1">
                       <h4 className="font-bold text-sm dark:text-white">{item.name}</h4>
                       <p className="text-xs text-gray-500">₹{item.price}/{item.unit}</p>
                       <div className="flex items-center gap-3 mt-2">
                          <button onClick={() => updateQuantity(item.id, -1)} className="p-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"><Minus size={14}/></button>
                          <span className="text-sm font-medium w-4 text-center dark:text-white">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="p-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"><Plus size={14}/></button>
                       </div>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                       <span className="font-bold text-sm dark:text-white">₹{item.price * item.quantity}</span>
                       <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-500"><Trash2 size={16}/></button>
                    </div>
                 </div>
              ))
           )}
        </div>
        {items.length > 0 && (
           <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
              <div className="space-y-2 mb-4">
                 <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400"><span>{t('subtotal')}</span><span>₹{cartTotal}</span></div>
                 <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400"><span>{t('shipping')}</span><span>₹{shipping}</span></div>
                 <div className="flex justify-between font-bold text-lg dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700"><span>{t('grandTotal')}</span><span>₹{cartTotal + shipping}</span></div>
              </div>
              <Button className="w-full" icon={Check} onClick={() => alert(t('orderPlaced'))}>{t('checkout')}</Button>
           </div>
        )}
      </div>
    </div>
  );
};

const CropListingModal = ({ onClose }: { onClose: () => void }) => {
   const { t, language } = useTranslation();
   const [mode, setMode] = useState<'VOICE' | 'MANUAL'>('VOICE');
   const [isListening, setIsListening] = useState(false);
   const [analyzing, setAnalyzing] = useState(false);
   const [formData, setFormData] = useState({
      cropName: '',
      quantity: '',
      unit: 'kg',
      price: '',
      description: '',
      image: null as string | null
   });
   const fileInputRef = useRef<HTMLInputElement>(null);

   const startListening = () => {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
         alert("Speech recognition not supported");
         return;
      }
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'EN' ? 'en-IN' : 'hi-IN';
      recognition.start();
      setIsListening(true);
      recognition.onresult = async (event: any) => {
         setIsListening(false);
         setAnalyzing(true);
         const transcript = event.results[0][0].transcript;
         const data = await Gemini.getCropAnalysis(transcript, language);
         if (data) {
            setFormData(prev => ({
               ...prev,
               cropName: data.cropName || '',
               quantity: data.quantity?.toString() || '',
               unit: data.unit || 'kg',
               price: data.estimatedPrice?.toString() || '',
               description: data.harvestAdvice || ''
            }));
            setMode('MANUAL'); // Switch to manual for review
         }
         setAnalyzing(false);
      };
      recognition.onerror = () => { setIsListening(false); setAnalyzing(false); };
   };

   const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
         const reader = new FileReader();
         reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result as string }));
         reader.readAsDataURL(file);
      }
   };

   return (
      <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4">
         <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md p-6 animate-in zoom-in-95 relative max-h-[90vh] overflow-y-auto">
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
            <h3 className="text-xl font-bold mb-6 dark:text-white">{t('listNewCrop')}</h3>
            
            <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl mb-6">
               <button onClick={() => setMode('VOICE')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'VOICE' ? 'bg-white dark:bg-gray-700 shadow-sm text-farmer-primary' : 'text-gray-500'}`}>Voice Assistant</button>
               <button onClick={() => setMode('MANUAL')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${mode === 'MANUAL' ? 'bg-white dark:bg-gray-700 shadow-sm text-farmer-primary' : 'text-gray-500'}`}>Manual Entry</button>
            </div>

            {mode === 'VOICE' ? (
               <div className="text-center py-10">
                  <button onClick={startListening} disabled={analyzing} className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 transition-all ${isListening ? 'bg-red-500 animate-pulse' : 'bg-farmer-primary hover:scale-110'}`}>
                     {analyzing ? <Loader2 size={40} className="text-white animate-spin"/> : <Mic size={40} className="text-white"/>}
                  </button>
                  <p className="text-gray-500 dark:text-gray-400 mb-2">{isListening ? "Listening..." : analyzing ? "Analyzing..." : t('tapToSpeak')}</p>
                  <p className="text-xs text-gray-400">"I have 50kg Tomatoes to sell"</p>
               </div>
            ) : (
               <div className="space-y-4">
                  <div className="flex justify-center mb-4">
                     <div onClick={() => fileInputRef.current?.click()} className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors relative overflow-hidden">
                        {formData.image ? (
                           <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                           <>
                              <Camera size={24} className="text-gray-400 mb-2"/>
                              <span className="text-xs text-gray-500">{t('uploadImage')}</span>
                           </>
                        )}
                        <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                     </div>
                  </div>
                  <div><label className="text-xs font-bold text-gray-500 uppercase">Crop Name</label><input value={formData.cropName} onChange={e => setFormData({...formData, cropName: e.target.value})} className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none outline-none focus:ring-2 focus:ring-farmer-primary dark:text-white" /></div>
                  <div className="flex gap-4">
                     <div className="flex-1"><label className="text-xs font-bold text-gray-500 uppercase">Quantity</label><input type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none outline-none focus:ring-2 focus:ring-farmer-primary dark:text-white" /></div>
                     <div className="w-24"><label className="text-xs font-bold text-gray-500 uppercase">Unit</label><select value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none outline-none focus:ring-2 focus:ring-farmer-primary dark:text-white"><option>kg</option><option>quintal</option><option>ton</option><option>box</option></select></div>
                  </div>
                  <div><label className="text-xs font-bold text-gray-500 uppercase">Price per {formData.unit}</label><input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none outline-none focus:ring-2 focus:ring-farmer-primary dark:text-white" /></div>
                  <div><label className="text-xs font-bold text-gray-500 uppercase">Description</label><textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border-none outline-none focus:ring-2 focus:ring-farmer-primary dark:text-white h-20" /></div>
                  <Button onClick={() => { alert(t('listingSuccess')); onClose(); }} variant="farmerPrimary" className="w-full">{t('submitListing')}</Button>
               </div>
            )}
         </div>
      </div>
   );
};

const FarmerAssistant = ({ onClose }: { onClose: () => void }) => {
   const { t, language } = useTranslation();
   const [messages, setMessages] = useState<ChatMessage[]>([]);
   const [input, setInput] = useState('');
   const [loading, setLoading] = useState(false);
   const [isListening, setIsListening] = useState(false);

   useEffect(() => {
      setMessages([{ id: '1', sender: 'bot', text: t('chatIntro'), timestamp: Date.now() }]);
   }, [t]);

   const handleSend = async (text = input) => {
      if (!text.trim()) return;
      const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text, timestamp: Date.now() };
      setMessages(prev => [...prev, userMsg]);
      setInput('');
      setLoading(true);

      const history = messages.map(m => ({ role: m.sender === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));
      const response = await Gemini.getChatResponse(text, history, language, 'FARMER');
      
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), sender: 'bot', text: response, timestamp: Date.now() }]);
      setLoading(false);
   };

   const startListening = () => {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return alert("Not supported");
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'EN' ? 'en-IN' : 'hi-IN';
      recognition.start();
      setIsListening(true);
      recognition.onresult = (e: any) => {
         setIsListening(false);
         handleSend(e.results[0][0].transcript);
      };
   };

   return (
      <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4">
         <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md h-[600px] flex flex-col shadow-2xl animate-in zoom-in-95 relative overflow-hidden">
             <div className="p-4 bg-farmer-primary text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center"><Bot size={24}/></div>
                   <div><h3 className="font-bold">Sahayak AI</h3><span className="text-xs opacity-80">Online</span></div>
                </div>
                <button onClick={onClose}><X size={20}/></button>
             </div>
             <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-950/50">
                {messages.map(msg => (
                   <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender === 'user' ? 'bg-farmer-primary text-white rounded-br-none' : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 shadow-sm rounded-bl-none'}`}>{msg.text}</div>
                   </div>
                ))}
                {loading && <div className="flex justify-start"><div className="bg-white dark:bg-gray-800 p-3 rounded-2xl rounded-bl-none shadow-sm"><Loader2 size={16} className="animate-spin text-gray-400"/></div></div>}
             </div>
             <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 flex gap-2">
                <button onClick={startListening} className={`p-3 rounded-full ${isListening ? 'bg-red-500 animate-pulse text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}><Mic size={20}/></button>
                <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 outline-none text-sm dark:text-white" placeholder={t('typeMessage')}/>
                <button onClick={() => handleSend()} className="p-3 bg-farmer-primary text-white rounded-xl"><Send size={20}/></button>
             </div>
         </div>
      </div>
   );
};

const FarmerDashboard = ({ onTabChange }: { onTabChange: (tab: string) => void }) => {
  const { t, language } = useTranslation();
  const [showListingModal, setShowListingModal] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [showRecs, setShowRecs] = useState(true);

  // Logic to get listings (replicating Profile logic for consistency with mock data)
  const mockProfileId = 'f1'; // Assuming current user is f1 for mock purposes as per Profile screen
  const myListings = MOCK_PRODUCTS.filter(p => p.farmerId === mockProfileId);

  // Mock Weather Data (would come from API)
  const weatherData = {
     temp: "28°C",
     condition: "Sunny",
     humidity: "65%",
     location: "Nashik, Maharashtra"
  };

  const handleGetRecommendations = async () => {
     setLoadingRecs(true);
     const weatherContext = `Temperature: ${weatherData.temp}, Humidity: ${weatherData.humidity}, Forecast: ${weatherData.condition}`;
     const recs = await Gemini.getPlantingRecommendations(weatherData.location, 'Rabi', weatherContext, language);
     setRecommendations(recs);
     setLoadingRecs(false);
  };

  return (
    <div className="p-4 md:p-8 pb-24 md:pb-8 max-w-7xl mx-auto">
       <Header title={t('navFarm')} subtitle={t('welcomeBack')} />
       
       {/* 1. Enhanced Weather Card */}
       <div className="group mb-8 p-6 rounded-[2rem] bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xl shadow-blue-500/30 flex justify-between items-center relative overflow-hidden cursor-pointer transition-transform hover:scale-[1.01]" onClick={() => alert("Weather Details Feature (Coming Soon)")}>
          <div className="relative z-10">
             <div className="flex items-center gap-2 mb-3 opacity-90 font-medium tracking-wide"><MapPin size={18} className="animate-bounce-slow"/> {weatherData.location}</div>
             <div className="text-5xl font-bold mb-3 tracking-tighter">{weatherData.temp}</div>
             <div className="text-sm opacity-90 font-medium bg-white/20 backdrop-blur-md px-3 py-1 rounded-full inline-block">{t('weatherGood')}</div>
          </div>
          <div className="relative z-10 text-right">
             <Sun size={80} className="text-yellow-300 drop-shadow-lg animate-wiggle"/>
             <p className="text-xs mt-2 opacity-80">{weatherData.condition} • Humidity {weatherData.humidity}</p>
          </div>
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full blur-xl -ml-10 -mb-10"></div>
       </div>

       {/* 2 & 3. Hero Action Buttons */}
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* List New Crop */}
          <button onClick={() => setShowListingModal(true)} className="relative group p-6 rounded-[2rem] bg-gradient-to-br from-farmer-primary to-[#8a5a3a] text-white shadow-xl shadow-farmer-primary/25 flex flex-row items-center justify-between overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 active:scale-[0.98]">
             <div className="text-left z-10">
                 <div className="flex items-center gap-2 mb-1">
                    <span className="p-2 bg-white/20 rounded-lg backdrop-blur-sm"><Mic size={20} className="animate-pulse" /></span>
                    <span className="text-xs font-bold uppercase tracking-wider opacity-80">Voice Enabled</span>
                 </div>
                 <h3 className="text-2xl font-bold leading-tight">{t('listNewCrop')}</h3>
                 <p className="text-xs opacity-90 mt-2 max-w-[150px]">{t('tapToSpeak')}</p>
             </div>
             <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
                 <Plus size={40} className="text-white opacity-90"/>
             </div>
          </button>

          {/* Mandi Rates */}
          <button onClick={() => onTabChange('market')} className="group p-6 rounded-[2rem] bg-white dark:bg-gray-800 shadow-lg shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-gray-700 flex flex-col justify-between items-start text-left transition-all duration-300 hover:shadow-xl hover:border-farmer-primary/30 hover:-translate-y-1 relative overflow-hidden">
             <div className="w-full flex justify-between items-start mb-4">
                 <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-2xl group-hover:bg-green-100 transition-colors">
                    <BarChart3 size={28} />
                 </div>
                 <div className="flex gap-1 items-end h-8">
                    {/* Mock animated bars */}
                    <div className="w-1.5 bg-gray-200 dark:bg-gray-700 rounded-t h-3 group-hover:h-6 transition-all duration-300 delay-75"></div>
                    <div className="w-1.5 bg-gray-200 dark:bg-gray-700 rounded-t h-5 group-hover:h-8 transition-all duration-300 delay-100"></div>
                    <div className="w-1.5 bg-farmer-primary rounded-t h-4 group-hover:h-7 transition-all duration-300 delay-150"></div>
                 </div>
             </div>
             <div>
                 <h3 className="text-xl font-bold dark:text-white group-hover:text-farmer-primary transition-colors">{t('mandiRates')}</h3>
                 <p className="text-sm text-gray-400 mt-1 flex items-center gap-1">Live Updates <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span></p>
             </div>
          </button>
       </div>
       
       {/* Ask Sahayak Card & Crop Recommendations */}
       <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-6">
           <div onClick={() => setShowAssistant(true)} className="cursor-pointer p-6 rounded-[2rem] bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-800 dark:to-gray-800 border border-emerald-100 dark:border-gray-700 flex items-center gap-4 hover:shadow-lg transition-all hover:-translate-y-1 group">
               <div className="w-14 h-14 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                   <Bot size={28} className="text-emerald-600 dark:text-emerald-400"/>
               </div>
               <div>
                   <h3 className="font-bold text-lg text-gray-800 dark:text-white">{t('chatHelper')}</h3>
                   <p className="text-sm text-gray-500">{t('askAssistant')}</p>
               </div>
               <div className="ml-auto bg-emerald-100 dark:bg-emerald-900/30 p-2 rounded-full">
                   <ChevronRight size={20} className="text-emerald-600 dark:text-emerald-400"/>
               </div>
           </div>

            {/* Smart Planting Advice */}
            {showRecs && (
             <div className="p-6 rounded-[2rem] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all relative">
                <button onClick={() => setShowRecs(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={16}/></button>
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-xl"><BrainCircuit size={20}/></div>
                        <h3 className="font-bold text-gray-800 dark:text-white">Smart Advice</h3>
                    </div>
                </div>
                {!recommendations.length ? (
                   <>
                      <p className="text-sm text-gray-500 mt-2 mb-4">Get AI-powered crop recommendations based on weather.</p>
                      <button onClick={handleGetRecommendations} className="text-sm font-bold text-purple-600 hover:underline flex items-center gap-1">
                         {loadingRecs ? <Loader2 size={14} className="animate-spin"/> : 'Analyze Now'} <ArrowRight size={14}/>
                      </button>
                   </>
                ) : (
                   <div className="grid grid-cols-1 gap-2 mt-2">
                      {recommendations.slice(0, 2).map((rec, i) => (
                         <div key={i} className="flex justify-between items-center text-sm p-2 bg-purple-50 dark:bg-purple-900/10 rounded-lg">
                            <span className="font-bold text-gray-800 dark:text-white">{rec.cropName}</span>
                            <span className="text-purple-600 text-xs font-bold">{rec.profitability} Profit</span>
                         </div>
                      ))}
                   </div>
                )}
             </div>
            )}
       </div>

       {/* Listed Products Section */}
       <div className="flex justify-between items-center mb-6 px-2">
          <h3 className="font-bold text-xl dark:text-white tracking-tight">Your Listed Products</h3>
          <button onClick={() => onTabChange('profile')} className="text-sm font-bold text-farmer-primary hover:bg-farmer-primary/10 px-3 py-1 rounded-full transition-colors">View All</button>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {myListings.length > 0 ? myListings.slice(0, 2).map(product => (
             <Card key={product.id} className="p-4 bg-white dark:bg-gray-900 flex items-center gap-4 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={() => onTabChange('profile')}>
                <img src={product.image} alt={product.name} className="w-16 h-16 rounded-xl object-cover bg-gray-100"/>
                <div className="flex-1">
                   <h4 className="font-bold text-base dark:text-white line-clamp-1">{product.name}</h4>
                   <p className="text-xs text-gray-500 font-medium mt-0.5">{product.quantity} {product.unit} • <span className="text-green-600">Active</span></p>
                </div>
                <ChevronRight size={18} className="text-gray-300"/>
             </Card>
          )) : (
             <div className="col-span-full py-8 text-center text-gray-400 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                <p className="text-sm">You haven't listed any products yet.</p>
             </div>
          )}
       </div>

       {/* 4. Enhanced Recent Activity List */}
       <div className="flex justify-between items-center mb-6 px-2">
          <h3 className="font-bold text-xl dark:text-white tracking-tight">{t('recentActivity')}</h3>
          <button className="text-sm font-bold text-farmer-primary hover:bg-farmer-primary/10 px-3 py-1 rounded-full transition-colors">View All</button>
       </div>
       <div className="space-y-4">
          <Card className="p-5 bg-white dark:bg-gray-900 flex items-center gap-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group cursor-default">
             <div className="w-12 h-12 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center shadow-sm group-hover:bg-green-500 group-hover:text-white transition-colors"><CheckCircle size={22}/></div>
             <div className="flex-1">
                <h4 className="font-bold text-base dark:text-white group-hover:text-green-600 transition-colors">Sold 50kg Onions</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">To Green Basket Retail</p>
             </div>
             <span className="text-xs font-bold text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all">2h ago</span>
          </Card>
          <Card className="p-5 bg-white dark:bg-gray-900 flex items-center gap-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group cursor-default">
             <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm group-hover:bg-blue-500 group-hover:text-white transition-colors"><TrendingUp size={22}/></div>
             <div className="flex-1">
                <h4 className="font-bold text-base dark:text-white group-hover:text-blue-600 transition-colors">Tomato Price Alert</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Market up by 5%</p>
             </div>
             <span className="text-xs font-bold text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all">5h ago</span>
          </Card>
          <Card className="p-5 bg-white dark:bg-gray-900 flex items-center gap-5 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group cursor-default">
             <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shadow-sm group-hover:bg-orange-500 group-hover:text-white transition-colors"><CloudRain size={22}/></div>
             <div className="flex-1">
                <h4 className="font-bold text-base dark:text-white group-hover:text-orange-600 transition-colors">Rain Alert</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Cover crops tonight</p>
             </div>
             <span className="text-xs font-bold text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all">1d ago</span>
          </Card>
       </div>

       {/* Modals */}
       {showListingModal && <CropListingModal onClose={() => setShowListingModal(false)} />}
       {showAssistant && <FarmerAssistant onClose={() => setShowAssistant(false)} />}
    </div>
  );
};

const FarmerOrdersScreen = () => {
   const { t } = useTranslation();
   const [filterStatus, setFilterStatus] = useState<'ALL' | OrderStatus>('ALL');
   const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

   const filteredOrders = MOCK_ORDERS.filter(o => filterStatus === 'ALL' || o.status === filterStatus);
   
   // Dashboard Analytics
   const totalOrders = MOCK_ORDERS.length;
   const pendingOrders = MOCK_ORDERS.filter(o => o.status === 'PENDING').length;
   const totalRevenue = MOCK_ORDERS.filter(o => o.status !== 'CANCELLED').reduce((acc, o) => acc + o.totalAmount, 0);
   const delayedOrders = MOCK_ORDERS.filter(o => o.status === 'DELAYED').length;

   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8 bg-gray-50 dark:bg-gray-950 min-h-full">
         <Header title={t('navOrders')} subtitle="Manage your fulfillment" />
         
         {/* Top Stats Overview */}
         <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="p-5 bg-white dark:bg-gray-900 border-l-4 border-blue-500 flex flex-col justify-between">
               <div>
                  <p className="text-sm text-gray-500 mb-1">{t('totalOrders')}</p>
                  <h3 className="text-2xl font-bold dark:text-white">{totalOrders}</h3>
               </div>
               <div className="self-end p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-full"><ClipboardList size={20}/></div>
            </Card>
            <Card className="p-5 bg-white dark:bg-gray-900 border-l-4 border-yellow-500 flex flex-col justify-between">
               <div>
                  <p className="text-sm text-gray-500 mb-1">{t('pendingOrders')}</p>
                  <h3 className="text-2xl font-bold dark:text-white">{pendingOrders}</h3>
               </div>
               <div className="self-end p-2 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-500 rounded-full"><Clock size={20}/></div>
            </Card>
            <Card className="p-5 bg-white dark:bg-gray-900 border-l-4 border-green-500 flex flex-col justify-between">
               <div>
                  <p className="text-sm text-gray-500 mb-1">{t('revenue')}</p>
                  <h3 className="text-2xl font-bold dark:text-white">₹{totalRevenue.toLocaleString()}</h3>
               </div>
               <div className="self-end p-2 bg-green-50 dark:bg-green-900/20 text-green-500 rounded-full"><Coins size={20}/></div>
            </Card>
            <Card className="p-5 bg-white dark:bg-gray-900 border-l-4 border-red-500 flex flex-col justify-between">
               <div>
                  <p className="text-sm text-gray-500 mb-1">{t('delayedOrders')}</p>
                  <h3 className="text-2xl font-bold dark:text-white">{delayedOrders}</h3>
               </div>
               <div className="self-end p-2 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full"><AlertCircle size={20}/></div>
            </Card>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Visual Analytics */}
            <div className="lg:col-span-2 space-y-6">
               <Card className="p-6 bg-white dark:bg-gray-900">
                  <div className="flex justify-between items-center mb-6">
                     <h3 className="font-bold text-lg dark:text-white">{t('weeklyVolume')}</h3>
                     <select className="bg-gray-50 dark:bg-gray-800 border-none text-sm rounded-lg p-2 outline-none">
                        <option>This Week</option>
                        <option>Last Week</option>
                     </select>
                  </div>
                  <div className="h-48 flex items-end justify-between gap-2 px-2">
                     {[4, 7, 5, 8, 12, 10, 6].map((h, i) => (
                        <div key={i} className="w-full bg-farmer-primary/20 hover:bg-farmer-primary/40 rounded-t-lg transition-all relative group" style={{ height: `${h * 8}%` }}>
                           <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">{h}</div>
                        </div>
                     ))}
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-2 px-2">
                     <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                  </div>
               </Card>
            </div>
            
            <div className="space-y-6">
               <Card className="p-6 bg-white dark:bg-gray-900">
                  <h3 className="font-bold text-lg mb-4 dark:text-white">{t('orderStatusDist')}</h3>
                  <div className="space-y-4">
                     <div>
                        <div className="flex justify-between text-sm mb-1"><span className="text-gray-500">{t('completed')}</span><span className="font-bold dark:text-white">65%</span></div>
                        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2"><div className="bg-green-500 h-full rounded-full" style={{ width: '65%' }}></div></div>
                     </div>
                     <div>
                        <div className="flex justify-between text-sm mb-1"><span className="text-gray-500">{t('tabPending')}</span><span className="font-bold dark:text-white">25%</span></div>
                        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2"><div className="bg-yellow-500 h-full rounded-full" style={{ width: '25%' }}></div></div>
                     </div>
                     <div>
                        <div className="flex justify-between text-sm mb-1"><span className="text-gray-500">{t('cancelled')}</span><span className="font-bold dark:text-white">10%</span></div>
                        <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2"><div className="bg-red-500 h-full rounded-full" style={{ width: '10%' }}></div></div>
                     </div>
                  </div>
               </Card>
            </div>
         </div>

         {/* Order List Table */}
         <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row gap-4 justify-between items-center">
               <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
                  {['ALL', 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'DELAYED'].map((status) => (
                     <button 
                        key={status}
                        onClick={() => setFilterStatus(status as any)}
                        className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${filterStatus === status ? 'bg-farmer-primary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                     >
                        {status === 'ALL' ? t('all') : status}
                     </button>
                  ))}
               </div>
               <div className="relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input type="text" placeholder={t('searchOrders')} className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-farmer-primary" />
               </div>
            </div>

            <div className="overflow-x-auto">
               <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 text-xs uppercase font-bold">
                     <tr>
                        <th className="p-4">{t('orderId')}</th>
                        <th className="p-4">{t('orderDate')}</th>
                        <th className="p-4">{t('buyer')}</th>
                        <th className="p-4">{t('total')}</th>
                        <th className="p-4">{t('paymentStatus')}</th>
                        <th className="p-4">{t('status')}</th>
                        <th className="p-4 text-right">Actions</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                     {filteredOrders.map(order => (
                        <tr key={order.id} onClick={() => setSelectedOrder(order)} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors group">
                           <td className="p-4 font-bold dark:text-white">#{order.id}</td>
                           <td className="p-4 text-sm text-gray-500">{order.date}</td>
                           <td className="p-4 text-sm font-medium dark:text-gray-200">
                              <div className="flex items-center gap-2">
                                 <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[10px]">{order.buyerName.charAt(0)}</div>
                                 {order.buyerName}
                              </div>
                           </td>
                           <td className="p-4 font-bold dark:text-white">₹{order.totalAmount}</td>
                           <td className="p-4"><Badge text={order.paymentStatus} type={order.paymentStatus === 'PAID' ? 'success' : 'alert'} /></td>
                           <td className="p-4"><Badge text={order.status} type={order.status === 'PENDING' ? 'warning' : order.status === 'DELIVERED' ? 'success' : 'blue'} /></td>
                           <td className="p-4 text-right">
                              <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-gray-400 group-hover:text-farmer-primary transition-colors"><ChevronRight size={18}/></button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
            {filteredOrders.length === 0 && (
               <div className="p-8 text-center text-gray-400">
                  <Package size={48} className="mx-auto mb-4 opacity-20"/>
                  <p>{t('noOrders')}</p>
               </div>
            )}
         </div>

         {selectedOrder && <EnhancedOrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
      </div>
   );
};

const FarmerMarketScreen = () => {
   const { t } = useTranslation();
   
   // Mock additional data for enhancements
   const priceHistory = [4200, 4350, 4300, 4450, 4500, 4600, 4550]; // Example Onion prices
   const topSelling = [
      { name: 'Red Onion', volume: '1200kg', trend: '+12%' },
      { name: 'Potato', volume: '950kg', trend: '+5%' },
      { name: 'Tomato', volume: '800kg', trend: '-2%' },
   ];
   const buyerActivity = [
      { buyer: 'BigBasket Hub', action: 'Looking for 500kg Onion', time: '10m ago' },
      { buyer: 'Reliance Fresh', action: 'Bought 200kg Tomato', time: '1h ago' },
      { buyer: 'Local Mandi Agent', action: 'Inquiry for Wheat', time: '2h ago' },
   ];

   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8">
         <Header title={t('navMarket')} subtitle={t('mandiRates')} />
         
         {/* Daily Insights Panel */}
         <div className="bg-farmer-primary text-white p-4 rounded-2xl mb-6 shadow-lg shadow-farmer-primary/20 flex items-start gap-3">
            <Lightbulb className="shrink-0 mt-0.5" size={20} />
            <div>
               <h3 className="font-bold text-sm uppercase tracking-wide opacity-90">{t('dailyInsights')}</h3>
               <p className="text-sm mt-1">Onion prices are expected to rise by 15% next week due to export demand. Consider holding stock for 2 days.</p>
            </div>
         </div>

         {/* Key Metrics Row */}
         <div className="grid grid-cols-3 gap-3 mb-6">
            <Card className="p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-center">
               <p className="text-xs text-gray-500">{t('marketVolume')}</p>
               <h4 className="font-bold text-lg dark:text-white">High</h4>
            </Card>
            <Card className="p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-center">
               <p className="text-xs text-gray-500">{t('activeBuyers')}</p>
               <h4 className="font-bold text-lg dark:text-white">24</h4>
            </Card>
            <Card className="p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 text-center">
               <p className="text-xs text-gray-500">{t('volatility')}</p>
               <h4 className="font-bold text-lg text-orange-500">Med</h4>
            </Card>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Price Trends Graph */}
            <div className="lg:col-span-2">
               <Card className="p-6 bg-white dark:bg-gray-900 h-full">
                  <div className="flex justify-between items-center mb-6">
                     <h3 className="font-bold text-lg dark:text-white">{t('priceTrends')}</h3>
                     <select className="bg-gray-50 dark:bg-gray-800 border-none text-sm rounded-lg p-2 outline-none">
                        <option>Red Onion</option>
                        <option>Tomato</option>
                        <option>Wheat</option>
                     </select>
                  </div>
                  <div className="h-40 flex items-end mb-2">
                     <SimpleLineChart data={priceHistory} color="#9C6644" />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400">
                     <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                  </div>
               </Card>
            </div>

            {/* Demand vs Supply & Weather */}
            <div className="space-y-6">
               <Card className="p-5 bg-white dark:bg-gray-900">
                  <h3 className="font-bold text-base mb-4 dark:text-white">{t('demandSupply')}</h3>
                  <div className="space-y-4">
                     <DemandWidget demand={80} supply={40} />
                     <p className="text-xs text-gray-500 text-right">{t('highDemand')}</p>
                  </div>
               </Card>
               
               <Card className="p-5 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800">
                   <div className="flex items-center gap-3 mb-2">
                      <CloudRain size={20} className="text-blue-500"/>
                      <h3 className="font-bold text-base text-blue-900 dark:text-blue-100">{t('weatherImpact')}</h3>
                   </div>
                   <p className="text-xs text-blue-800 dark:text-blue-200">Heavy rains in Nashik may disrupt supply, pushing tomato prices up.</p>
               </Card>
            </div>
         </div>

         {/* Top Selling & Buyer Activity */}
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
               <h3 className="font-bold text-lg mb-4 dark:text-white">{t('topSelling')}</h3>
               <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {topSelling.map((crop, i) => (
                     <Card key={i} className="min-w-[140px] p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                        <div className="flex justify-between mb-2">
                           <span className="font-bold text-sm dark:text-white">{crop.name}</span>
                           <span className={`text-xs font-bold ${crop.trend.includes('+') ? 'text-green-500' : 'text-red-500'}`}>{crop.trend}</span>
                        </div>
                        <p className="text-xs text-gray-500">{crop.volume} sold</p>
                     </Card>
                  ))}
               </div>
            </div>
            
            <div>
               <h3 className="font-bold text-lg mb-4 dark:text-white">{t('buyerActivity')}</h3>
               <div className="bg-white dark:bg-gray-900 rounded-2xl p-2 border border-gray-100 dark:border-gray-800">
                  {buyerActivity.map((act, i) => (
                     <div key={i} className="flex items-center gap-3 p-3 border-b border-gray-50 dark:border-gray-800 last:border-0">
                        <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500">
                           <User size={14}/>
                        </div>
                        <div className="flex-1">
                           <p className="text-sm font-bold dark:text-gray-200">{act.buyer}</p>
                           <p className="text-xs text-gray-500">{act.action}</p>
                        </div>
                        <span className="text-[10px] text-gray-400">{act.time}</span>
                     </div>
                  ))}
               </div>
            </div>
         </div>

         {/* Original Mandi Rates Grid */}
         <h3 className="font-bold text-lg mb-4 dark:text-white">Live Mandi Rates</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_MARKET_TRENDS.map((trend, i) => (
               <Card key={i} className="p-6 bg-white dark:bg-gray-900 relative overflow-hidden">
                  <div className="flex justify-between items-start mb-4">
                     <div>
                        <h3 className="font-bold text-lg dark:text-white">{trend.crop}</h3>
                        <p className="text-sm text-gray-500">₹{trend.price} / qtl</p>
                     </div>
                     <div className={`p-2 rounded-full ${trend.trend === 'UP' ? 'bg-green-100 text-green-600' : trend.trend === 'DOWN' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                        {trend.trend === 'UP' ? <TrendingUp size={20}/> : trend.trend === 'DOWN' ? <TrendingDown size={20}/> : <Minus size={20}/>}
                     </div>
                  </div>
                  <div className="mb-4">
                     <p className="text-sm text-gray-600 dark:text-gray-300">{trend.prediction}</p>
                  </div>
                  <div className="flex items-center gap-2">
                     <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-farmer-primary" style={{ width: `${trend.confidence}%` }}></div>
                     </div>
                     <span className="text-xs font-bold text-farmer-primary">{trend.confidence}% Conf.</span>
                  </div>
               </Card>
            ))}
         </div>
      </div>
   );
};

const RequestFundsModal = ({ onClose, onSave, initialData }: { onClose: () => void, onSave: (data: Partial<FinancingRequest>) => void, initialData?: FinancingRequest }) => {
   const { t } = useTranslation();
   const [formData, setFormData] = useState({
      title: initialData?.title || '',
      amount: initialData?.amount || 0,
      description: initialData?.description || ''
   });

   return (
      <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4">
         <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md p-6 animate-in zoom-in-95 relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
            <h3 className="text-xl font-bold mb-6 dark:text-white">{initialData ? 'Edit Request' : 'New Funding Request'}</h3>
            <div className="space-y-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                  <input className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-farmer-primary dark:text-white" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. New Irrigation System" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount (₹)</label>
                  <input type="number" className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-farmer-primary dark:text-white" value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} placeholder="50000" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                  <textarea className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-farmer-primary dark:text-white h-24" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Explain why you need funds..." />
               </div>
            </div>
            <div className="mt-6 flex gap-3">
               <Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
               <Button variant="farmerPrimary" className="flex-1" onClick={() => { onSave(formData); onClose(); }}>Save Request</Button>
            </div>
         </div>
      </div>
   );
};

const ShareModal = ({ request, onClose }: { request: FinancingRequest, onClose: () => void }) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const shareUrl = `https://farmlink.app/fund/${request.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4">
       <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-sm p-6 animate-in zoom-in-95 relative shadow-2xl">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400"><X size={24}/></button>
          <h3 className="text-xl font-bold mb-4 dark:text-white">{t('shareCampaign')}</h3>
          <p className="text-sm text-gray-500 mb-6">{request.title}</p>
          
          <div className="grid grid-cols-4 gap-4 mb-6">
             <button className="flex flex-col items-center gap-2" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(shareUrl)}`)}>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600"><MessageCircle size={24}/></div>
                <span className="text-xs">WhatsApp</span>
             </button>
             <button className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600"><Facebook size={24}/></div>
                <span className="text-xs">Facebook</span>
             </button>
             <button className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-sky-100 rounded-full flex items-center justify-center text-sky-500"><Twitter size={24}/></div>
                <span className="text-xs">Twitter</span>
             </button>
             <button className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-700"><Linkedin size={24}/></div>
                <span className="text-xs">LinkedIn</span>
             </button>
          </div>

          <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
             <Link size={16} className="text-gray-400"/>
             <input readOnly value={shareUrl} className="flex-1 bg-transparent text-sm outline-none text-gray-600 dark:text-gray-300"/>
             <button onClick={handleCopy} className="text-xs font-bold text-farmer-primary">
                {copied ? t('linkCopied') : t('copyLink')}
             </button>
          </div>
       </div>
    </div>
  );
};

const EnhancedFundingCard: React.FC<{ request: FinancingRequest, onEdit: () => void, onDelete: () => void, onShare: () => void }> = ({ request, onEdit, onDelete, onShare }) => {
   const percent = Math.min((request.raised / request.amount) * 100, 100);
   
   return (
      <Card className="flex flex-col bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:shadow-lg hover:border-farmer-primary/30 dark:hover:border-farmer-primary/30 transition-all duration-300 overflow-hidden group">
         <div className="h-2 bg-gradient-to-r from-farmer-secondary to-farmer-primary w-full"></div>
         <div className="p-5 flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-2">
               <h4 className="font-bold text-lg dark:text-white group-hover:text-farmer-primary transition-colors line-clamp-1">{request.title}</h4>
               {request.daysLeft < 5 && (
                  <span className="bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                     <Clock size={10} /> {request.daysLeft}d left
                  </span>
               )}
            </div>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 line-clamp-2">{request.description}</p>
            
            <div className="mt-auto">
               <div className="flex justify-between items-end mb-2">
                  <div>
                     <span className="text-xs text-gray-400 uppercase tracking-wide block mb-0.5">Raised</span>
                     <span className="font-bold text-farmer-primary text-lg">₹{request.raised.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                     <span className="text-xs text-gray-400 uppercase tracking-wide block mb-0.5">Goal</span>
                     <span className="font-medium text-gray-700 dark:text-gray-300 text-sm">₹{request.amount.toLocaleString()}</span>
                  </div>
               </div>
               
               <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-3 overflow-hidden mb-6">
                  <div className="bg-gradient-to-r from-farmer-secondary to-farmer-primary h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${percent}%` }}></div>
               </div>
               
               <div className="flex items-center gap-2 pt-4 border-t border-gray-50 dark:border-gray-800">
                  <button onClick={onEdit} className="p-2 text-gray-400 hover:text-farmer-primary hover:bg-farmer-primary/5 rounded-full transition-colors" title="Edit">
                     <Edit size={18}/>
                  </button>
                  <button onClick={onDelete} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors" title="Withdraw">
                     <Trash2 size={18}/>
                  </button>
                  <button onClick={onShare} className="ml-auto flex items-center gap-2 px-4 py-2 bg-farmer-primary/10 hover:bg-farmer-primary/20 text-farmer-primary text-sm font-bold rounded-full transition-colors">
                     <Share2 size={16} /> Share
                  </button>
               </div>
            </div>
         </div>
      </Card>
   );
};

const StatsCard = ({ label, value, icon: Icon, color }: any) => (
   <Card className="p-5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center gap-4 hover:shadow-md transition-all">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
         <Icon size={24} />
      </div>
      <div>
         <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-0.5">{label}</p>
         <h3 className="text-2xl font-bold dark:text-white">{value}</h3>
      </div>
   </Card>
);

const FarmerFinanceScreen = () => {
   const { t } = useTranslation();
   const [requests, setRequests] = useState<FinancingRequest[]>(MOCK_FINANCING);
   const [showRequestModal, setShowRequestModal] = useState(false);
   const [editingRequest, setEditingRequest] = useState<FinancingRequest | undefined>(undefined);
   const [activeShareRequest, setActiveShareRequest] = useState<FinancingRequest | null>(null);

   const totalRaised = requests.reduce((sum, r) => sum + r.raised, 0);
   const fundingGoal = requests.reduce((sum, r) => sum + r.amount, 0);

   const handleCreateRequest = (data: Partial<FinancingRequest>) => {
      const newRequest: FinancingRequest = {
         id: `fr-${Date.now()}`,
         title: data.title || 'New Request',
         amount: data.amount || 0,
         raised: 0,
         description: data.description || '',
         daysLeft: 30
      };
      setRequests([newRequest, ...requests]);
   };

   const handleEditRequest = (data: Partial<FinancingRequest>) => {
      if (!editingRequest) return;
      setRequests(requests.map(r => r.id === editingRequest.id ? { ...r, ...data } : r));
      setEditingRequest(undefined);
   };

   const handleDeleteRequest = (id: string) => {
      if (confirm("Are you sure you want to withdraw this request?")) {
         setRequests(requests.filter(r => r.id !== id));
      }
   };

   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8 bg-gray-50 dark:bg-gray-950 min-h-full">
         <Header title={t('navFunds')} subtitle={t('myFunding')} />
         
         {/* ENHANCED OVERVIEW CARDS */}
         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatsCard 
               label={t('totalRaised')} 
               value={`₹${totalRaised.toLocaleString()}`} 
               icon={TrendingUp} 
               color="text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" 
            />
            <StatsCard 
               label={t('fundingGoal')} 
               value={`₹${fundingGoal.toLocaleString()}`} 
               icon={Target} 
               color="text-blue-600 bg-blue-50 dark:bg-blue-900/20" 
            />
            <StatsCard 
               label={t('activeCampaigns')} 
               value={requests.length} 
               icon={Layers} 
               color="text-amber-600 bg-amber-50 dark:bg-amber-900/20" 
            />
            <StatsCard 
               label={t('successRate')} 
               value="85%" 
               icon={Award} 
               color="text-purple-600 bg-purple-50 dark:bg-purple-900/20" 
            />
         </div>
         
         <div className="flex justify-between items-end mb-6">
            <div>
               <h3 className="text-xl font-bold dark:text-white flex items-center gap-2">
                  {t('activeCampaigns')}
                  <span className="px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-400">{requests.length}</span>
               </h3>
               <p className="text-sm text-gray-500 mt-1">Manage and share your funding needs to reach more donors.</p>
            </div>
            <Button size="sm" icon={Plus} variant="farmerPrimary" onClick={() => { setEditingRequest(undefined); setShowRequestModal(true); }}>
               New Request
            </Button>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {requests.map(req => (
               <EnhancedFundingCard 
                  key={req.id} 
                  request={req} 
                  onEdit={() => { setEditingRequest(req); setShowRequestModal(true); }}
                  onDelete={() => handleDeleteRequest(req.id)}
                  onShare={() => setActiveShareRequest(req)}
               />
            ))}
            {requests.length === 0 && (
               <div className="col-span-full text-center py-16 text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl">
                  <Coins size={48} className="mx-auto mb-4 opacity-20"/>
                  <p className="mb-4">No active funding requests.</p>
                  <Button variant="outline" onClick={() => { setEditingRequest(undefined); setShowRequestModal(true); }}>Create Your First Request</Button>
               </div>
            )}
         </div>

         {showRequestModal && (
            <RequestFundsModal 
               onClose={() => setShowRequestModal(false)} 
               onSave={editingRequest ? handleEditRequest : handleCreateRequest}
               initialData={editingRequest}
            />
         )}

         {activeShareRequest && (
            <ShareModal 
               request={activeShareRequest} 
               onClose={() => setActiveShareRequest(null)} 
            />
         )}
      </div>
   );
};

const ConsumerShopScreen = () => {
  const { t } = useTranslation();
  const { addToCart } = useContext(CartContext);
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredProducts = MOCK_PRODUCTS.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-4 md:p-8 pb-24 md:pb-8">
       <Header title={t('navShop')} subtitle={t('freshFromFarm')} />
       
       <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
          <input 
            type="text" 
            placeholder={t('searchItems')} 
            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 outline-none focus:ring-2 focus:ring-consumer-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
       </div>
       
       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map(product => (
             <Card key={product.id} className="bg-white dark:bg-gray-900 flex flex-col h-full group">
                <div className="relative h-40 overflow-hidden">
                   <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                   {product.badges.includes('Organic') && <div className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1"><Leaf size={8}/> Organic</div>}
                </div>
                <div className="p-4 flex flex-col flex-1">
                   <div className="flex justify-between items-start mb-2">
                      <div>
                         <h3 className="font-bold text-gray-900 dark:text-white leading-tight">{product.name}</h3>
                         <p className="text-xs text-gray-500 mt-1">{product.farmerName}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                         <Star size={8} className="fill-yellow-400 text-yellow-400"/> 4.8
                      </div>
                   </div>
                   <div className="flex items-center gap-2 mb-4">
                      <div className="text-xs px-2 py-0.5 bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded border border-green-100 dark:border-green-800">CO2 Score: {product.carbonScore}</div>
                   </div>
                   <div className="mt-auto flex items-center justify-between">
                      <span className="font-bold text-lg text-gray-900 dark:text-white">₹{product.price}<span className="text-xs font-normal text-gray-400">/{product.unit}</span></span>
                      <button onClick={() => addToCart(product)} className="w-8 h-8 rounded-full bg-consumer-primary text-white flex items-center justify-center hover:bg-consumer-dark shadow-lg shadow-consumer-primary/30 transition-transform active:scale-95"><Plus size={18}/></button>
                   </div>
                </div>
             </Card>
          ))}
       </div>
    </div>
  );
};

const ConsumerTraceScreen = () => {
   const { t } = useTranslation();
   const { user, updateUser } = useContext(AuthContext);
   const [traceId, setTraceId] = useState('');
   const [traceData, setTraceData] = useState<TraceEvent[] | null>(null);
   const [showFunding, setShowFunding] = useState(false);
   const [donationRequest, setDonationRequest] = useState<FinancingRequest | null>(null);

   const handleTrace = () => {
      if (traceId === '123') { // Mock ID
         setTraceData(MOCK_PRODUCTS[0].traceability);
      } else {
         alert("Product not found. Try ID '123'");
      }
   };

   const handleDonate = (amount: number) => {
      if (!user) return;
      const newPoints = (user.points || 0) + amount; // 1 point per Rupee for simplicity
      updateUser({ points: newPoints });
      alert(`Successfully donated ₹${amount}! You earned ${amount} points.`);
      setDonationRequest(null);
      setShowFunding(false);
   };

   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8">
         <Header title={t('navTrace')} subtitle={t('seedToTable')} />
         
         <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 mb-8 text-center">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-consumer-primary mx-auto mb-4">
               <QrCode size={32}/>
            </div>
            <h3 className="font-bold text-lg mb-2 dark:text-white">{t('scanToTrace')}</h3>
            <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">Verify authenticity, origin, and carbon footprint of your food.</p>
            
            <div className="flex gap-2 max-w-md mx-auto">
               <input 
                  type="text" 
                  placeholder="Enter Product ID (Try '123')" 
                  className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-consumer-primary"
                  value={traceId}
                  onChange={(e) => setTraceId(e.target.value)}
               />
               <Button onClick={handleTrace} variant="consumerPrimary">{t('navTrace')}</Button>
            </div>
         </div>

         {/* Help a Farmer (Funding Feature) */}
         <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 mb-8 text-center animate-in slide-in-from-bottom delay-100">
             <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center text-green-600 mx-auto mb-4">
                <Heart size={32} className="fill-green-600"/>
             </div>
             <h3 className="font-bold text-lg mb-2 dark:text-white">Help a Farmer (Earn Points)</h3>
             <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">Donate to farmers in need and earn credit points for future purchases.</p>
             <div className="flex justify-center">
                <Button onClick={() => setShowFunding(true)} variant="consumerPrimary" icon={Heart}>View Campaigns</Button>
             </div>
         </div>

         {traceData && (
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 animate-in slide-in-from-bottom">
               <h3 className="font-bold text-xl mb-6 dark:text-white flex items-center gap-2"><ShieldCheck className="text-green-500"/> {t('blockchainVerified')}</h3>
               <div className="relative pl-4 space-y-8 before:absolute before:left-[27px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200 dark:before:bg-gray-800">
                  {traceData.map((event, i) => (
                     <div key={i} className="relative flex gap-4">
                        <div className={`relative z-10 w-6 h-6 rounded-full border-2 border-white dark:border-gray-900 flex items-center justify-center shrink-0 ${event.status === 'COMPLETED' ? 'bg-green-500' : 'bg-gray-300'}`}>
                           {event.status === 'COMPLETED' && <Check size={12} className="text-white"/>}
                        </div>
                        <div className="flex-1 pb-4">
                           <div className="flex justify-between items-start mb-1">
                              <h4 className="font-bold text-sm dark:text-white">{event.title}</h4>
                              <span className="text-[10px] text-gray-400">{event.date}</span>
                           </div>
                           <p className="text-xs text-gray-500 mb-2">{event.location}</p>
                           <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-3 rounded-xl">{event.description}</p>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         )}

         {/* Funding List Modal */}
         {showFunding && (
             <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4">
                  <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-2xl p-6 animate-in zoom-in-95 relative max-h-[80vh] overflow-y-auto">
                     <button onClick={() => setShowFunding(false)} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
                     <h3 className="text-xl font-bold mb-6 dark:text-white flex items-center gap-2"><Heart className="text-red-500 fill-red-500"/> Support Farmers</h3>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {MOCK_FINANCING.map(req => (
                             <Card key={req.id} className="p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex flex-col">
                                <div className="mb-2">
                                    <h4 className="font-bold dark:text-white line-clamp-1">{req.title}</h4>
                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 h-8">{req.description}</p>
                                </div>
                                <div className="mt-auto">
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="text-gray-500">Raised: ₹{req.raised}</span>
                                        <span className="text-gray-500">Goal: ₹{req.amount}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
                                       <div className="bg-green-500 h-full rounded-full" style={{ width: `${Math.min((req.raised/req.amount)*100, 100)}%` }}></div>
                                    </div>
                                    <Button size="sm" className="w-full" onClick={() => setDonationRequest(req)}>Donate Now</Button>
                                </div>
                             </Card>
                         ))}
                     </div>
                  </div>
             </div>
         )}

         {/* Donation Input Modal */}
         {donationRequest && (
             <div className="fixed inset-0 bg-black/70 z-[80] flex items-center justify-center p-4">
                 <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-sm p-6 animate-in zoom-in-95 relative">
                     <button onClick={() => setDonationRequest(null)} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
                     <div className="text-center mb-6">
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 mx-auto mb-3">
                           <Heart size={24} className="fill-green-600"/>
                        </div>
                        <h3 className="font-bold text-lg dark:text-white">Donate to {donationRequest.title}</h3>
                        <p className="text-sm text-gray-500">Earn points for your generosity</p>
                     </div>
                     
                     <div className="space-y-4">
                         <div>
                             <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Amount (₹)</label>
                             <input id="donationAmount" type="number" defaultValue="500" className="w-full p-4 bg-gray-50 dark:bg-gray-800 rounded-xl font-bold text-lg outline-none focus:ring-2 focus:ring-green-500 dark:text-white" />
                         </div>
                         <Button className="w-full" onClick={() => {
                             const val = (document.getElementById('donationAmount') as HTMLInputElement).value;
                             handleDonate(Number(val));
                         }}>Confirm Donation</Button>
                     </div>
                 </div>
             </div>
         )}
      </div>
   );
};

const ConsumerBoxScreen = () => {
   const { t } = useTranslation();
   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8">
         <Header title={t('navBasket')} subtitle={t('weeklyBox')} />
         
         <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-8 text-white mb-8 relative overflow-hidden">
            <div className="relative z-10">
               <h2 className="text-3xl font-serif font-bold mb-2">{t('customizeBox')}</h2>
               <p className="opacity-90 max-w-sm mb-6">{t('weeklyBoxDesc')}</p>
               <Button variant="secondary" size="sm" icon={Calendar}>{t('deliverySchedule')}: Mon, 30 Oct</Button>
            </div>
            <Package size={140} className="absolute -right-6 -bottom-6 text-white/20 rotate-12"/>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MOCK_SUBSCRIPTION_ITEMS.map(item => (
               <Card key={item.id} className="p-4 flex items-center gap-4 bg-white dark:bg-gray-900">
                  <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover"/>
                  <div className="flex-1">
                     <h4 className="font-bold dark:text-white">{item.name}</h4>
                     <p className="text-sm text-gray-500">{item.quantity} • ₹{item.price}</p>
                  </div>
                  {item.isCustomizable ? (
                     <div className="flex gap-2">
                         <button className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500"><Minus size={16}/></button>
                         <button className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500"><Plus size={16}/></button>
                     </div>
                  ) : <span className="text-xs font-bold text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">Staple</span>}
               </Card>
            ))}
         </div>
      </div>
   );
};

const ConsumerRewardsScreen = () => {
   const { t } = useTranslation();
   const { user } = useContext(AuthContext);

   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8">
         <Header title={t('navImpact')} subtitle={t('greenPoints')} />
         
         <div className="grid grid-cols-2 gap-4 mb-8">
            <Card className="p-6 bg-consumer-primary text-white flex flex-col items-center text-center">
               <h2 className="text-4xl font-bold mb-1">{user?.points?.toLocaleString() ?? 1250}</h2>
               <p className="opacity-80 text-sm uppercase tracking-wider">{t('availablePoints')}</p>
            </Card>
            <Card className="p-6 bg-white dark:bg-gray-900 flex flex-col items-center text-center justify-center border border-gray-100 dark:border-gray-800">
               <h2 className="text-4xl font-bold mb-1 text-green-600">45kg</h2>
               <p className="text-gray-500 text-sm uppercase tracking-wider">{t('co2Saved')}</p>
            </Card>
         </div>

         <h3 className="font-bold text-xl mb-4 dark:text-white">{t('yourBadges')}</h3>
         <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {MOCK_REWARDS.map(badge => (
               <Card key={badge.id} className={`p-4 flex flex-col items-center text-center ${badge.unlocked ? 'bg-white dark:bg-gray-900' : 'bg-gray-50 dark:bg-gray-800/50 opacity-60'}`}>
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 ${badge.unlocked ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-200 text-gray-400'}`}>
                     <Award size={28}/>
                  </div>
                  <h4 className="font-bold text-sm dark:text-white mb-1">{badge.name}</h4>
                  <p className="text-[10px] text-gray-500">{badge.description}</p>
               </Card>
            ))}
         </div>
      </div>
   );
};

const EditProfileModal = ({ onClose, onSave, initialData }: { onClose: () => void, onSave: (data: Partial<UserData>) => void, initialData: UserData }) => {
   const { t } = useTranslation();
   const [formData, setFormData] = useState({
      name: initialData.name || '',
      location: initialData.location || '',
      phone: initialData.phone || ''
   });

   return (
      <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4">
         <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md p-6 animate-in zoom-in-95 relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-gray-400"><X size={20}/></button>
            <h3 className="text-xl font-bold mb-6 dark:text-white">{t('editProfile')}</h3>
            <div className="space-y-4">
               <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('yourName')}</label>
                  <input className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-farmer-primary dark:text-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('yourLocation')}</label>
                  <input className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:border-farmer-primary dark:text-white" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('mobileNumber')}</label>
                  <input disabled className="w-full p-3 bg-gray-100 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 outline-none text-gray-500" value={formData.phone} />
               </div>
            </div>
            <div className="mt-6 flex gap-3">
               <Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button>
               <Button variant="primary" className="flex-1" onClick={() => { onSave(formData); onClose(); }}>Save Profile</Button>
            </div>
         </div>
      </div>
   );
};

const ConsumerProfileScreen = () => {
   const { t } = useTranslation() as any;
   const { user, logout: contextLogout, updateUser } = useContext(AuthContext); 
   const [showEdit, setShowEdit] = useState(false);
   
   if (!user) return null;

   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8">
         <Header title={t('navProfile')} />
         
         <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 flex items-center gap-4 mb-6 border border-gray-100 dark:border-gray-800 relative">
            <button onClick={() => setShowEdit(true)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"><Edit size={18}/></button>
            <div className="w-16 h-16 rounded-full bg-consumer-primary flex items-center justify-center text-white text-2xl font-bold">{user.name.charAt(0)}</div>
            <div>
               <h2 className="font-bold text-xl dark:text-white">{user.name}</h2>
               <p className="text-sm text-gray-500">{user.location}</p>
            </div>
         </div>
         
         <div className="space-y-3">
             <button className="w-full flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <MapPin className="text-gray-400"/>
                <span className="flex-1 text-left font-medium dark:text-white">{t('savedAddresses')}</span>
                <ChevronRight size={16} className="text-gray-400"/>
             </button>
             <button className="w-full flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <CreditCard className="text-gray-400"/>
                <span className="flex-1 text-left font-medium dark:text-white">{t('paymentMethods')}</span>
                <ChevronRight size={16} className="text-gray-400"/>
             </button>
             <button onClick={contextLogout} className="w-full flex items-center gap-4 p-4 bg-red-50 dark:bg-red-900/10 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors text-red-600">
                <LogOut size={20}/>
                <span className="flex-1 text-left font-bold">{t('signOut')}</span>
             </button>
         </div>

         {showEdit && <EditProfileModal onClose={() => setShowEdit(false)} onSave={updateUser} initialData={user} />}
      </div>
   );
};

const FarmerProfileScreen = () => {
   const { t } = useTranslation();
   const { user, updateUser } = useContext(AuthContext);
   const [showEdit, setShowEdit] = useState(false);
   const [reviewsExpanded, setReviewsExpanded] = useState(false);
   
   // Merge stored user data with mock profile structure for display
   const mockProfile = MOCK_FARMERS['f1'];
   const profile = user ? { ...mockProfile, name: user.name, location: user.location } : mockProfile;

   // Dynamic Stats Calculation
   const totalListings = MOCK_PRODUCTS.filter(p => p.farmerId === profile.id).length;
   const ordersCompleted = MOCK_ORDERS.filter(o => o.status === 'DELIVERED').length; // Mock logic
   const totalEarnings = MOCK_ORDERS.filter(o => o.status === 'DELIVERED').reduce((sum, o) => sum + o.totalAmount, 0); // Mock logic
   const activeListings = MOCK_PRODUCTS.filter(p => p.farmerId === profile.id); // Assuming all products are active

   const handleViewReviews = () => {
      setReviewsExpanded(!reviewsExpanded);
   };
   
   // Enhanced Farmer Profile Design
   return (
      <div className="p-4 md:p-8 pb-24 md:pb-8 bg-gray-50 dark:bg-gray-950 min-h-full">
         <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 dark:text-white">{t('navProfile')}</h1>
            <button onClick={() => setShowEdit(true)} className="p-2 rounded-xl bg-farmer-primary/10 text-farmer-primary hover:bg-farmer-primary hover:text-white transition-all">
               <Edit size={20} />
            </button>
         </div>

         {/* 1. Immersive Header Area */}
         <div className="bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-lg shadow-farmer-primary/10 border border-gray-100 dark:border-gray-800 mb-8">
            <div className="h-32 bg-gradient-to-r from-farmer-primary to-farmer-secondary relative">
               <div className="absolute inset-0 bg-black/10"></div>
            </div>
            <div className="px-6 pb-6 relative flex flex-col md:flex-row items-end md:items-end gap-4 -mt-12">
               <div className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-900 bg-gray-200 overflow-hidden shadow-md">
                  <img src={profile.image} alt={profile.name} className="w-full h-full object-cover" />
               </div>
               <div className="flex-1 pt-2 md:pt-0 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-2">
                     <h2 className="text-2xl font-bold dark:text-white">{profile.name}</h2>
                     <CheckCircle size={20} className="text-blue-500 fill-white dark:fill-gray-900" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start gap-1 text-sm font-medium">
                     <MapPin size={14}/> {profile.location}
                  </p>
               </div>
               <div className="flex gap-2 mb-1">
                   {profile.ecoBadges.slice(0, 2).map(b => (
                      <span key={b} className="px-3 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-[10px] font-bold uppercase tracking-wide border border-green-100 dark:border-green-800">{b}</span>
                   ))}
               </div>
            </div>
         </div>

         {/* 2. Visual Stats Grid (Local Styling) */}
         <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center hover:shadow-md transition-all group cursor-default">
               <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-600 mb-2 flex items-center justify-center group-hover:scale-110 transition-transform"><Package size={20}/></div>
               <div className="text-2xl font-bold dark:text-white">{totalListings}</div>
               <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{t('totalListings')}</div>
            </div>
            <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center hover:shadow-md transition-all group cursor-default">
               <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/20 text-blue-600 mb-2 flex items-center justify-center group-hover:scale-110 transition-transform"><CheckCircle size={20}/></div>
               <div className="text-2xl font-bold dark:text-white">{ordersCompleted}</div>
               <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{t('ordersCompleted')}</div>
            </div>
            <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center hover:shadow-md transition-all group cursor-default">
               <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 mb-2 flex items-center justify-center group-hover:scale-110 transition-transform"><Coins size={20}/></div>
               <div className="text-2xl font-bold dark:text-white">₹{(totalEarnings / 1000).toFixed(1)}k</div>
               <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{t('totalEarnings')}</div>
            </div>
            <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center hover:shadow-md transition-all group cursor-default">
               <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/20 text-green-600 mb-2 flex items-center justify-center group-hover:scale-110 transition-transform"><Leaf size={20}/></div>
               <div className="text-2xl font-bold dark:text-white">92</div>
               <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">{t('ecoScore')}</div>
            </div>
         </div>

         {/* 3. Two-Column Layout */}
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
               <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                  <h3 className="font-bold text-lg mb-4 dark:text-white flex items-center gap-2">
                     <BookIcon /> {t('farmStory')}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm md:text-base">{profile.farmStory}</p>
               </div>

               <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                  <h3 className="font-bold text-lg mb-4 dark:text-white flex items-center gap-2">
                     <AwardIcon /> {t('certifications')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     {profile.certifications.map(cert => (
                        <div key={cert} onClick={() => alert("Simulating document download...")} className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-gray-600">
                           <div className="w-10 h-10 rounded-full bg-farmer-primary/10 text-farmer-primary flex items-center justify-center"><Award size={20} /></div>
                           <span className="font-medium dark:text-white text-sm">{cert}</span>
                           <Download size={16} className="text-gray-400 ml-auto" />
                        </div>
                     ))}
                     <button onClick={() => alert("Upload Document Feature")} className="flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 text-gray-400 hover:text-farmer-primary hover:border-farmer-primary transition-all">
                        <Plus size={20} /> <span className="text-sm font-bold">{t('addCert')}</span>
                     </button>
                  </div>
               </div>
            </div>

            {/* 4. Crop Summary / Recent Activity */}
            <div className="space-y-6">
               <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-lg shadow-gray-100 dark:shadow-none border border-gray-100 dark:border-gray-800 h-full">
                  <h3 className="font-bold text-lg mb-6 dark:text-white">{t('productsListed') || 'Products Listed'}</h3>
                  <div className="space-y-4">
                     {activeListings.length > 0 ? activeListings.map((item, i) => (
                        <div key={i} onClick={() => alert("Opening listing details...")} className="flex items-center gap-3 pb-4 border-b border-gray-50 dark:border-gray-800 last:border-0 last:pb-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer p-2 -mx-2 rounded-xl transition-colors">
                           <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
                              <Sprout size={18} />
                           </div>
                           <div className="flex-1">
                              <h4 className="font-bold text-sm dark:text-white line-clamp-1">{item.name}</h4>
                              <p className="text-xs text-gray-500">{item.category} • {item.harvestDate.split('T')[0]}</p>
                           </div>
                           <div className="text-right">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-600">Active</span>
                              <div className="font-bold text-sm mt-0.5 dark:text-gray-200">₹{item.price}</div>
                           </div>
                        </div>
                     )) : (
                        <p className="text-gray-400 text-sm text-center py-4">No active listings.</p>
                     )}
                  </div>
                  <button onClick={() => alert("Navigating to full crop list...")} className="w-full mt-6 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-500 text-sm font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                     {t('viewAll')}
                  </button>
               </div>
               
               <div className="bg-gradient-to-br from-farmer-primary to-farmer-secondary rounded-3xl p-6 text-white shadow-lg shadow-farmer-primary/30 relative overflow-hidden">
                  <div className="relative z-10">
                     <h3 className="font-bold text-lg mb-1">Reputation</h3>
                     <div className="flex items-center gap-2 mb-4">
                        <span className="text-3xl font-bold">{profile.rating}</span>
                        <div className="flex text-yellow-300"><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><Star size={16} fill="currentColor"/><StarHalf size={16} fill="currentColor"/></div>
                     </div>
                     <p className="text-xs opacity-90 mb-4">Based on {profile.reviewCount} verified reviews from buyers.</p>
                     <button onClick={handleViewReviews} className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg text-sm font-bold transition-colors w-full">
                        {reviewsExpanded ? t('hideDetails') : t('reviews')}
                     </button>
                     
                     {reviewsExpanded && (
                        <div className="mt-4 pt-4 border-t border-white/20 space-y-3 animate-in fade-in slide-in-from-bottom-2">
                           {profile.reviews.length > 0 ? profile.reviews.slice(0, 2).map(r => (
                              <div key={r.id} className="text-xs">
                                 <div className="font-bold mb-0.5">{r.consumerName}</div>
                                 <p className="opacity-80 line-clamp-2">"{r.comment}"</p>
                              </div>
                           )) : <p className="text-xs opacity-70">No reviews yet.</p>}
                        </div>
                     )}
                  </div>
                  <Award size={100} className="absolute -bottom-4 -right-4 text-white/10 rotate-12" />
               </div>
            </div>
         </div>
         {showEdit && user && <EditProfileModal onClose={() => setShowEdit(false)} onSave={updateUser} initialData={user} />}
      </div>
   );
};

// Helper Icons for Profile
const BookIcon = () => <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600"><FileText size={16}/></div>;
const AwardIcon = () => <div className="p-1.5 rounded-lg bg-purple-100 text-purple-600"><Award size={16}/></div>;

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [language, setLanguage] = useState<Language>('EN');
  const [userRole, setUserRole] = useState<Role>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dash');
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
     const storedUser = localStorage.getItem('farmLink_user');
     if (storedUser) {
        try {
           const parsed = JSON.parse(storedUser);
           setUser(parsed);
           setUserRole(parsed.role);
           setIsLoggedIn(true);
           setActiveTab(parsed.role === 'FARMER' ? 'dash' : 'home');
        } catch (e) {
           console.error("Failed to parse user data", e);
        }
     }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (!isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const t = (key: string) => translations[language]?.[key] || key;

  const login = (data: UserData) => {
     setUser(data);
     setUserRole(data.role);
     setIsLoggedIn(true);
     setActiveTab(data.role === 'FARMER' ? 'dash' : 'home');
     localStorage.setItem('farmLink_user', JSON.stringify(data));
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUserRole(null);
    setUser(null);
    setActiveTab('dash');
    localStorage.removeItem('farmLink_user');
  };

  const updateUser = (data: Partial<UserData>) => {
     if (user) {
        const updated = { ...user, ...data };
        setUser(updated);
        localStorage.setItem('farmLink_user', JSON.stringify(updated));
     }
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };
  
  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(p => p.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
     setCart(prev => prev.map(item => {
        if(item.id === id) {
           const newQty = Math.max(0, item.quantity + delta);
           return { ...item, quantity: newQty };
        }
        return item;
     }).filter(i => i.quantity > 0));
  };

  const renderContent = () => {
    if (loading) return <SplashScreen onComplete={() => setLoading(false)} />;
    if (!userRole) return <OnboardingScreen onSelectRole={(r) => { setUserRole(r); setActiveTab(r === 'FARMER' ? 'dash' : 'home'); }} />;
    if (!isLoggedIn) return <LoginScreen role={userRole} onLogin={login} onBack={() => setUserRole(null)} />;
    
    return (
       <div className={`flex h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors overflow-hidden font-sans ${isDark ? 'dark' : ''}`}>
          <Navigation role={userRole} activeTab={activeTab} setTab={setActiveTab} />
          <main className="flex-1 overflow-y-auto h-full relative">
             {userRole === 'FARMER' && (
                <>
                   {activeTab === 'dash' && <FarmerDashboard onTabChange={setActiveTab} />}
                   {activeTab === 'orders' && <FarmerOrdersScreen />}
                   {activeTab === 'market' && <FarmerMarketScreen />}
                   {activeTab === 'finance' && <FarmerFinanceScreen />} 
                   {activeTab === 'profile' && <FarmerProfileScreen />}
                </>
             )}
             {userRole === 'CONSUMER' && (
                <>
                   {activeTab === 'home' && <ConsumerShopScreen />}
                   {activeTab === 'trace' && <ConsumerTraceScreen />}
                   {activeTab === 'box' && <ConsumerBoxScreen />}
                   {activeTab === 'rewards' && <ConsumerRewardsScreen />}
                   {activeTab === 'profile' && <ConsumerProfileScreen />} 
                </>
             )}
          </main>
          
          {userRole === 'CONSUMER' && isCartOpen && <CartSidebar onClose={() => setIsCartOpen(false)} />}
          <TextChatWidget />
          <GlobalChatbot role={userRole} />
       </div>
    );
  };

  return (
     <ThemeContext.Provider value={{ isDark, toggle: toggleTheme }}>
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
           <AuthContext.Provider value={{ user, login, logout, updateUser }}>
              <CartContext.Provider value={{ items: cart, addToCart, removeFromCart, updateQuantity, clearCart: () => setCart([]), total: 0, toggleCart: () => setIsCartOpen(!isCartOpen), isCartOpen }}>
                 {renderContent()}
              </CartContext.Provider>
           </AuthContext.Provider>
        </LanguageContext.Provider>
     </ThemeContext.Provider>
  );
}