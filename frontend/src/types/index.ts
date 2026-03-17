export interface User {
  id: string;
  email: string;
  password_hash?: string;
  first_name: string;
  last_name: string;
  phone?: string;
  avatar_url?: string;
  role: 'customer' | 'freelancer' | 'curator' | 'admin';
  status: 'active' | 'inactive' | 'suspended' | 'pending_verification';
  email_verified: boolean;
  phone_verified: boolean;
  two_factor_enabled: boolean;
  two_factor_secret?: string;
  preferences: Record<string, any>;
  last_login_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  bio?: string;
  company_name?: string;
  position?: string;
  website?: string;
  location?: string;
  social_links: Record<string, string>;
  skills: string[];
  experience_level?: string;
  hourly_rate?: number;
  currency: string;
  portfolio: any[];
  certifications: any[];
  education: any[];
  completed_orders: number;
  total_earned: number;
  rating: number;
  review_count: number;
  verified: boolean;
  verification_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  parent_id?: string;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_id: string;
  freelancer_id?: string;
  curator_id?: string;
  category_id?: string;
  title: string;
  description: string;
  requirements: Record<string, any>;
  attachments: any[];
  status: 'draft' | 'published' | 'bidding' | 'in_progress' | 'review' | 'completed' | 'cancelled' | 'disputed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  budget_min?: number;
  budget_max?: number;
  final_price?: number;
  currency: string;
  deadline?: string;
  started_at?: string;
  completed_at?: string;
  bids_count: number;
  customer_review?: string;
  customer_rating?: number;
  freelancer_review?: string;
  freelancer_rating?: number;
  platform_fee?: number;
  curator_fee?: number;
  dispute_reason?: string;
  dispute_details: Record<string, any>;
  created_at: string;
  updated_at: string;
  customer_first_name?: string;
  customer_last_name?: string;
  customer_avatar?: string;
  freelancer_first_name?: string;
  freelancer_last_name?: string;
  freelancer_avatar?: string;
  category_name?: string;
  bids?: Bid[];
}

export interface Bid {
  id: string;
  order_id: string;
  freelancer_id: string;
  price: number;
  currency: string;
  proposal?: string;
  estimated_days?: number;
  attachments: any[];
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  created_at: string;
  updated_at: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  rating?: number;
  completed_orders?: number;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  type: 'basic' | 'specialized';
  category_id?: string;
  price: number;
  currency: string;
  duration_hours?: number;
  lessons: Lesson[];
  quiz_questions: QuizQuestion[];
  passing_score: number;
  required: boolean;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category_name?: string;
  enrollment?: Enrollment;
  isEnrolled?: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'video' | 'quiz';
  duration?: number;
  order: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation?: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'enrolled' | 'in_progress' | 'completed' | 'failed';
  progress: number;
  completed_lessons: string[];
  quiz_results: Record<string, any>;
  final_score?: number;
  started_at: string;
  completed_at?: string;
  last_accessed_at: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  order_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  type: 'text' | 'file' | 'image' | 'system';
  attachments: any[];
  read: boolean;
  read_at?: string;
  edited: boolean;
  edited_at?: string;
  created_at: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  order_id?: string;
  stripe_payment_intent_id?: string;
  type: 'deposit' | 'withdrawal' | 'payment' | 'refund' | 'fee' | 'bonus';
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  description?: string;
  metadata: Record<string, any>;
  processed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message?: string;
  type: 'order' | 'message' | 'payment' | 'course' | 'system' | 'marketing';
  data: Record<string, any>;
  read: boolean;
  read_at?: string;
  email_sent: boolean;
  push_sent: boolean;
  created_at: string;
}

export interface AuthTokens {
  user: Omit<User, 'password_hash'>;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: 'customer' | 'freelancer';
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  skills?: string[];
  experienceLevel?: string;
  hourlyRate?: number;
}

export interface CreateOrderData {
  title: string;
  description: string;
  categoryId: string;
  budgetMin?: number;
  budgetMax?: number;
  deadline?: string;
  requirements?: Record<string, any>;
}

export interface PlaceBidData {
  price: number;
  proposal?: string;
  estimatedDays?: number;
}

export interface SendMessageData {
  content: string;
  type?: 'text' | 'file' | 'image';
}

export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
  details?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface OrderFilters extends PaginationParams {
  status?: string;
  category?: string;
  minBudget?: number;
  maxBudget?: number;
}

export interface UserFilters extends PaginationParams {
  role?: string;
  status?: string;
  skills?: string | string[];
  minRating?: number;
}

export interface RootState {
  auth: AuthState;
  orders: OrdersState;
  chat: ChatState;
  courses: CoursesState;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

export interface OrdersState {
  orders: Order[];
  currentOrder: Order | null;
  loading: boolean;
  error: string | null;
  creating: boolean;
}

export interface ChatState {
  messages: Message[];
  loading: boolean;
  sending: boolean;
  error: string | null;
}

export interface CoursesState {
  courses: Course[];
  currentCourse: Course | null;
  loading: boolean;
  error: string | null;
}
