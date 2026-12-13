export type ThemePreset = 'gold' | 'amber' | 'mint' | 'sky' | 'rose';
export type AgentCategory = 'master' | 'super' | 'admin_sub';
export type LinkGroup = 'social' | 'website';
export type SocialPlatform = 'facebook' | 'youtube' | 'telegram' | 'whatsapp' | 'website';
export type QuizOptionKey = 'a' | 'b' | 'c' | 'd';
export type ComplaintStatus = 'pending' | 'resolved';

export interface SiteSettings {
  brand_name: string;
  logo_url: string | null;
  hero_banner_url: string | null;
  theme_preset: ThemePreset;
  admin_label: string;
  ticker_text: string;
  hero_title: string;
  hero_subtitle: string;
  search_placeholder: string;
  tab_master_label: string;
  tab_super_label: string;
  tab_admin_label: string;
  customer_service_title: string;
  customer_service_body: string;
  customer_service_btn_text: string;
  customer_service_btn_url: string;
  complaint_title: string;
  complaint_body: string;
  complaint_btn_text: string;
  complaint_btn_url: string;
  social_heading: string;
  social_subheading: string;
  social_body: string;
  footer_links_heading: string;
  footer_safety_note: string;
  floating_whatsapp_number: string;
  floating_whatsapp_message: string;
  updated_at?: string;
}

export interface Agent {
  id: string;
  agent_code: string;
  name: string;
  category: AgentCategory;
  role_label: string;
  avatar_url: string | null;
  whatsapp_number: string;
  phone_display: string;
  complaint_whatsapp: string | null;
  imo_number: string | null;
  telegram_number: string | null;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}

export interface Banner {
  id: string;
  image_url: string;
  title: string;
  link_url: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface SiteLink {
  id: string;
  link_group: LinkGroup;
  label: string;
  url: string;
  platform: SocialPlatform;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface Quiz {
  id: string;
  title: string;
  prize_text: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: QuizOptionKey;
  is_active: boolean;
  created_at?: string;
}

export interface QuizEntry {
  id: string;
  quiz_id: string;
  participant_name: string;
  participant_phone: string;
  selected_option: QuizOptionKey;
  is_correct: boolean;
  created_at: string;
}

export interface Complaint {
  id: string;
  reporter_name: string;
  reporter_phone: string;
  agent_code: string | null;
  message: string;
  status: ComplaintStatus;
  created_at: string;
}

export interface PublicSiteData {
  settings: SiteSettings;
  agents: Agent[];
  banners: Banner[];
  links: SiteLink[];
  quizzes: Quiz[];
}

export interface AdminDashboardData extends PublicSiteData {
  isAdmin: boolean;
  email: string | null;
  complaints: Complaint[];
  quizEntries: QuizEntry[];
}
