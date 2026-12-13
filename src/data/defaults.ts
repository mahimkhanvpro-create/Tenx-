import type { Agent, AgentCategory, Banner, SiteLink, SiteSettings, ThemePreset } from '../types/site';

export const PRIMARY_ADMIN_EMAIL = 'mahimkhanvpro@gmail.com';

export const HERO_CRICKET_IMAGE = '/src/assets/images/hero_cricket_1797151264680.jpg';
export const COMPLAINT_BELL_IMAGE = '/src/assets/images/complaint_bell_1797151265118.jpg';

function makeAvatarSvg(bg: string, accent: string, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="${bg}"/><circle cx="64" cy="48" r="24" fill="${accent}" opacity="0.92"/><path d="M24 120c4-24 22-36 40-36s36 12 40 36" fill="${accent}" opacity="0.92"/><text x="64" y="55" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="${bg}">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PRESET_AVATARS = [
  { key: 'preset:avatar-1', label: 'পোর্ট্রেট ১', src: '/src/assets/images/avatar_admin_1797151266011.jpg' },
  { key: 'preset:avatar-2', label: 'পোর্ট্রেট ২', src: makeAvatarSvg('#1b1a17', '#f0be2c', '02') },
  { key: 'preset:avatar-3', label: 'পোর্ট্রেট ৩', src: makeAvatarSvg('#1e3a2f', '#34d399', '03') },
  { key: 'preset:avatar-4', label: 'পোর্ট্রেট ৪', src: makeAvatarSvg('#1e293b', '#38bdf8', '04') },
  { key: 'preset:avatar-5', label: 'পোর্ট্রেট ৫', src: makeAvatarSvg('#3b1f2b', '#fb7185', '05') },
  { key: 'preset:avatar-6', label: 'পোর্ট্রেট ৬', src: makeAvatarSvg('#292524', '#fbbf24', '06') },
];

export const PRESET_BANNERS = [
  {
    key: 'preset:banner-stadium',
    label: 'ক্রিকেট স্টেডিয়াম',
    src: '/src/assets/images/banner_stadium_1797151264770.jpg',
  },
  {
    key: 'preset:banner-trophy',
    label: 'সোনালি ট্রফি',
    src: '/src/assets/images/banner_trophy_1797151265214.jpg',
  },
  {
    key: 'preset:banner-support',
    label: 'কাস্টমার সার্ভিস',
    src: '/src/assets/images/banner_support_1797151265110.jpg',
  },
];

export const THEME_PRESETS: { key: ThemePreset; label: string; swatch: string }[] = [
  { key: 'gold', label: 'সোনালি (ডিফল্ট)', swatch: 'oklch(0.832 0.172 88)' },
  { key: 'amber', label: 'কমলা-সোনালি', swatch: 'oklch(0.805 0.168 68)' },
  { key: 'mint', label: 'সবুজ-সোনালি', swatch: 'oklch(0.835 0.132 152)' },
  { key: 'sky', label: 'আকাশি নীল', swatch: 'oklch(0.838 0.112 232)' },
  { key: 'rose', label: 'কোরাল গোলাপি', swatch: 'oklch(0.838 0.112 16)' },
];

export const CATEGORY_ROLE_DEFAULT: Record<AgentCategory, string> = {
  master: 'মাস্টার এজেন্ট',
  super: 'সুপার এজেন্ট',
  admin_sub: 'এডমিন',
};

export const DEFAULT_SETTINGS: SiteSettings = {
  brand_name: 'Tenx - 9x',
  logo_url: null,
  hero_banner_url: null,
  theme_preset: 'gold',
  admin_label: 'Admin: Emran Khan',
  ticker_text:
    '• এডমিন ইমরান খান পরিচালিত একমাত্র অফিসিয়াল এজেন্ট লিস্ট — যাচাইকৃত এজেন্ট ছাড়া লেনদেন করবেন না • ২৪/৭ কাস্টমার সার্ভিস ও নিরাপদ লেনদেন',
  hero_title: 'মাস্টার এজেন্ট লিস্ট ২০২৬: Tenx - 9x যাচাইকৃত মাস্টার এজেন্ট',
  hero_subtitle:
    'নিচে দেওয়া মাস্টার এজেন্টের সাথে হোয়াটসএপ নাম্বারে লেনদেন করুন এক্ষেত্রে কোম্পানি সকল প্রকার দায়ভার নিবে।',
  search_placeholder: 'Search here..',
  tab_master_label: 'মাস্টার এজেন্ট',
  tab_super_label: 'সুপার এজেন্ট',
  tab_admin_label: 'এডমিন ও সাব-এডমিন',
  customer_service_title: 'কাস্টমার সার্ভিস',
  customer_service_body:
    'কাস্টমার সার্ভিস, নতুন একাউন্ট খোলা ও এডমিনের সাথে যোগাযোগ সহ যেকোনো ধরনের জরুরি প্রয়োজন ও সমস্যা সমাধানের জন্য নিচের বাটনটিতে ক্লিক করে সকল এজেন্টদের থেকে আপনার পছন্দের এজেন্টকে বেছে নিন এবং আপনার সকল জিজ্ঞাসা ও জানার বিষয়ে এজেন্টকে অবিহিত করুন।',
  customer_service_btn_text: 'কাস্টমার সার্ভিস',
  customer_service_btn_url: 'https://wa.me/8801700000000',
  complaint_title: 'অভিযোগ',
  complaint_body:
    'এজেন্ট, আর্থিক লেনদেন, নতুন একাউন্ট সহ আপনার সব ধরনের সমস্যা ও অভিযোগ জানাতে আমাদের অভিযোগ প্যানেল এজেন্টের সাথে যোগাযোগ করুন। নিম্নের বাটনে ক্লিক করে আপনার অভিযোগটি দায়ের করুন।',
  complaint_btn_text: 'অভিযোগ করুন',
  complaint_btn_url: 'https://wa.me/8801700000001',
  social_heading: 'আমাদের অফিসিয়াল সোশ্যাল মিডিয়াতে ( ফেসবুক গ্রুপ, ফেসবুক পেজ এবং ইউটিউব চ্যানেল) যুক্ত হোন',
  social_subheading: 'আমাদের সকল সুপার এজেন্ট, এজেন্ট ও ইউজার আমাদের ফেসবুক গ্রুপে যুক্ত আছে।',
  social_body:
    'Tenx - 9x এর সকল আপডেট পেতে আমাদের অফিসিয়াল সোশ্যাল মিডিয়াতে ( ফেসবুক গ্রুপ, ফেসবুক পেজ এবং ইউটিউব চ্যানেল) সাথে যুক্ত থাকুন। আপনার সকল জিজ্ঞাসা ও জানার বিষয়ে আমাদের ফেসবুক গ্রুপে পোস্ট করুন। সকল এজেন্টদের থেকে আপনার পছন্দের এজেন্টকে বেছে নিন এবং নিরাপদে বেটিং করুন।',
  footer_links_heading: 'আমাদের বেটিং ওয়েবসাইট লিংকসমূহ:',
  footer_safety_note:
    'সতর্কতা: এই তালিকার বাইরের কোনো নাম্বারে লেনদেন করবেন না। যেকোনো সমস্যায় উপরের অভিযোগ বক্সে জানান।',
  floating_whatsapp_number: '8801700000000',
  floating_whatsapp_message: 'হ্যালো, আমি যাচাইকৃত এজেন্ট ও নতুন একাউন্ট সম্পর্কে জানতে চাই।',
};

export const DEFAULT_AGENTS: Agent[] = [
  {
    id: 'agent-emran-01',
    agent_code: '01',
    name: 'Emran khan',
    category: 'admin_sub',
    role_label: 'এডমিন',
    avatar_url: 'preset:avatar-1',
    whatsapp_number: '8801949041825',
    phone_display: '+44 01949041825',
    complaint_whatsapp: '8801700000001',
    imo_number: null,
    telegram_number: null,
    is_active: true,
    sort_order: 1,
  },
];

export const DEFAULT_BANNERS: Banner[] = [
  {
    id: 'banner-1',
    image_url: 'preset:banner-stadium',
    title: 'যাচাইকৃত এজেন্টের সাথেই নিরাপদ লেনদেন',
    link_url: '#agent-list',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'banner-2',
    image_url: 'preset:banner-trophy',
    title: 'ফ্রী কুইজে অংশ নিন, পুরস্কার জিতুন',
    link_url: '#free-quiz',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'banner-3',
    image_url: 'preset:banner-support',
    title: '২৪ ঘণ্টা কাস্টমার সার্ভিস',
    link_url: '#customer-service',
    sort_order: 3,
    is_active: true,
  },
];

export const DEFAULT_LINKS: SiteLink[] = [
  {
    id: 'link-fb-group',
    link_group: 'social',
    label: 'ফেসবুক গ্রুপ',
    url: 'https://facebook.com',
    platform: 'facebook',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'link-fb-page',
    link_group: 'social',
    label: 'ফেসবুক পেজ',
    url: 'https://facebook.com',
    platform: 'facebook',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'link-yt-channel',
    link_group: 'social',
    label: 'ইউটিউব চ্যানেল',
    url: 'https://youtube.com',
    platform: 'youtube',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'link-web-9xlive',
    link_group: 'website',
    label: '9xlive.com',
    url: 'https://9xlive.site',
    platform: 'website',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'link-web-tenx365',
    link_group: 'website',
    label: 'Tenx365x.com',
    url: 'https://Tenx365x.com',
    platform: 'website',
    sort_order: 2,
    is_active: true,
  },
];

export function resolveAvatarSrc(url: string | null | undefined): string {
  const fallback = PRESET_AVATARS[0].src;
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  const preset = PRESET_AVATARS.find((p) => p.key === trimmed);
  if (preset) return preset.src;
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return fallback;
}

export function resolveBannerSrc(url: string | null | undefined): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  const preset = PRESET_BANNERS.find((p) => p.key === trimmed);
  if (preset) return preset.src;
  if (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  ) {
    return trimmed;
  }
  return '';
}

export function sanitizeExternalUrl(url: string | null | undefined): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('#')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) return `https://${trimmed}`;
  return '#';
}

export function parseBannerLink(linkUrl: string | null | undefined):
  | { kind: 'section'; id: string }
  | { kind: 'external'; url: string }
  | null {
  const trimmed = (linkUrl ?? '').trim();
  if (!trimmed || trimmed === '#') return null;
  if (trimmed.startsWith('#')) {
    const id = trimmed.slice(1).trim();
    return id ? { kind: 'section', id } : null;
  }
  const safe = sanitizeExternalUrl(trimmed);
  if (safe === '#') return null;
  return { kind: 'external', url: safe };
}

export function buildWhatsAppUrl(phoneDigits: string | null | undefined, message?: string): string {
  const clean = (phoneDigits ?? '').replace(/[^\d]/g, '');
  if (!clean || clean.length < 6) return '#';
  const msg = (message ?? '').trim();
  if (!msg) return `https://wa.me/${clean}`;
  return `https://wa.me/${clean}?text=${encodeURIComponent(msg)}`;
}

export function filterAgents(agents: Agent[], category: AgentCategory, searchQuery: string): Agent[] {
  const q = searchQuery.trim().toLowerCase();
  if (q.length > 0) {
    return agents.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.agent_code.toLowerCase().includes(q) ||
        a.phone_display.toLowerCase().includes(q) ||
        a.role_label.toLowerCase().includes(q)
    );
  }
  return agents.filter((a) => a.category === category);
}

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.82
): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('শুধুমাত্র JPG, PNG, WEBP বা SVG ছবি আপলোড করা যাবে।');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('ছবির সাইজ ৫ এমবি-এর কম হতে হবে।');
  }

  if (file.type === 'image/svg+xml') {
    const text = await file.text();
    if (text.length > 180000) {
      throw new Error('SVG ফাইলের সাইজ অনেক বড়। অনুগ্রহ করে ছোট ফাইল দিন।');
    }
    return `data:image/svg+xml;utf8,${encodeURIComponent(text)}`;
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('ছবি পড়া যায়নি।'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('ছবি প্রসেস করা যায়নি।'));
    image.src = dataUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);

  const outputType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
  let result = canvas.toDataURL(outputType, quality);
  if (result.length > 220000) {
    result = canvas.toDataURL('image/jpeg', 0.65);
  }
  if (result.length > 240000) {
    throw new Error('ছবির সাইজ অনুমোদিত সীমার চেয়ে বড়। অনুগ্রহ করে ছোট ছবি ব্যবহার করুন।');
  }
  return result;
}
