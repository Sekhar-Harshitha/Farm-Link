
export type Role = 'FARMER' | 'CONSUMER' | null;
export type Language = 'EN' | 'HI' | 'TA' | 'TE' | 'ML' | 'KN' | 'MR' | 'BN' | 'OD';

export interface Review {
  id: string;
  consumerName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  farmerName: string;
  farmerId: string;
  location: string;
  price: number;
  unit: string;
  image: string;
  category: string; // Added category
  quantity: number; // Added quantity
  carbonScore: number; // 0 to 100, 100 being best
  harvestDate: string;
  description: string;
  traceability: TraceEvent[];
  badges: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface TraceEvent {
  id: string;
  stage: 'SEEDING' | 'HARVEST' | 'QUALITY_CHECK' | 'TRANSPORT' | 'RETAIL';
  title: string;
  date: string;
  location: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING';
  description?: string;
  verifiedBy?: string; // Blockchain hash mock
}

export interface FarmerProfile {
  id: string;
  name: string;
  location: string;
  image: string;
  bio: string;
  farmStory: string; // New field for personal touch
  rating: number;
  reviewCount: number;
  reviews: Review[];
  ecoBadges: string[];
  certifications: string[]; // New field for uploaded certs
  joinedDate: string;
  fundsRaised: number;
  fundingGoal: number;
}

export interface MarketTrend {
  crop: string;
  price: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  prediction: string;
  confidence: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: number;
}

export interface FinancingRequest {
  id: string;
  title: string;
  amount: number;
  raised: number;
  description: string;
  daysLeft: number;
}

export interface SubscriptionBoxItem {
  id: string;
  name: string;
  image: string;
  quantity: string;
  price: number;
  isCustomizable: boolean;
}

export interface RewardBadge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

// NEW ORDER TYPES
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'DELAYED';

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
}

export interface Order {
  id: string;
  buyerName: string;
  buyerLocation: string;
  date: string;
  status: OrderStatus;
  paymentStatus: 'PAID' | 'UNPAID';
  items: OrderItem[];
  totalAmount: number;
}