import { signOut } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  LayoutGrid,
  Link2,
  LogOut,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  buildWhatsAppUrl,
  CATEGORY_ROLE_DEFAULT,
  compressImageFileToDataUrl,
  HERO_CRICKET_IMAGE,
  PRESET_AVATARS,
  PRESET_BANNERS,
  PRIMARY_ADMIN_EMAIL,
  resolveAvatarSrc,
  resolveBannerSrc,
  THEME_PRESETS,
} from '../data/defaults';
import { auth } from '../lib/firebase';
import {
  deleteAgent,
  deleteBanner,
  deleteComplaint,
  deleteQuiz,
  deleteQuizEntry,
  deleteSiteLink,
  saveSiteSettings,
  updateComplaintStatus,
  upsertAgent,
  upsertBanner,
  upsertQuiz,
  upsertSiteLink,
} from '../lib/siteService';
import type {
  AdminDashboardData,
  Agent,
  AgentCategory,
  Banner,
  Complaint,
  LinkGroup,
  Quiz,
  QuizEntry,
  QuizOptionKey,
  SiteLink,
  SiteSettings,
  SocialPlatform,
} from '../types/site';
import { BrandLogo } from './BrandLogo';
import { WhatsAppSvg } from './ComplaintModal';
import { useToast } from './ToastProvider';

type AdminTab = 'agents' | 'banners' | 'general' | 'cards' | 'links' | 'quiz' | 'complaints';

interface AdminDashboardProps {
  data: AdminDashboardData;
  onRefresh: () => Promise<void>;
  onNavigateHome: () => void;
  onLoggedOut: () => void;
}

const BANNER_LINK_PRESETS = [
  { value: '', label: 'কোথাও যাবে না' },
  { value: '#agent-list', label: 'এজেন্ট তালিকা (#agent-list)' },
  { value: '#free-quiz', label: 'ফ্রী কুইজ (#free-quiz)' },
  { value: '#customer-service', label: 'কাস্টমার সার্ভিস (#customer-service)' },
  { value: '#complaint-section', label: 'অভিযোগ (#complaint-section)' },
  { value: '#social-media', label: 'সোশ্যাল মিডিয়া (#social-media)' },
];

const OPTION_LABELS: Record<QuizOptionKey, string> = {
  a: 'ক',
  b: 'খ',
  c: 'গ',
  d: 'ঘ',
};

function AgentsManager({ agents, onChanged }: { agents: Agent[]; onChanged: () => Promise<void> }) {
  const toast = useToast();
  const [filterCat, setFilterCat] = useState<'all' | AgentCategory>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const emptyForm = (nextOrder: number) => ({
    id: undefined as string | undefined,
    agent_code: '',
    name: '',
    category: 'master' as AgentCategory,
    role_label: 'মাস্টার এজেন্ট',
    avatar_url: 'preset:avatar-1',
    whatsapp_number: '8801',
    phone_display: '+880 1',
    complaint_whatsapp: '',
    imo_number: '',
    telegram_number: '',
    is_active: true,
    sort_order: nextOrder,
  });

  const [form, setForm] = useState(() => emptyForm(agents.length + 1));

  const filtered = agents.filter((a) => {
    if (filterCat !== 'all' && a.category !== filterCat) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      a.name.toLowerCase().includes(q) ||
      a.agent_code.toLowerCase().includes(q) ||
      a.phone_display.toLowerCase().includes(q)
    );
  });

  function openNew() {
    setForm(emptyForm(agents.length + 1));
    setModalOpen(true);
  }

  function openEdit(a: Agent) {
    setForm({
      id: a.id,
      agent_code: a.agent_code,
      name: a.name,
      category: a.category,
      role_label: a.role_label,
      avatar_url: a.avatar_url ?? 'preset:avatar-1',
      whatsapp_number: a.whatsapp_number,
      phone_display: a.phone_display,
      complaint_whatsapp: a.complaint_whatsapp ?? '',
      imo_number: a.imo_number ?? '',
      telegram_number: a.telegram_number ?? '',
      is_active: a.is_active,
      sort_order: a.sort_order,
    });
    setModalOpen(true);
  }

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 360, 0.82);
      setForm((prev) => ({ ...prev, avatar_url: dataUrl }));
      toast.success('ছবি আপলোড হয়েছে!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertAgent({
        id: form.id,
        agent_code: form.agent_code,
        name: form.name,
        category: form.category,
        role_label: form.role_label,
        avatar_url: form.avatar_url || null,
        whatsapp_number: form.whatsapp_number,
        phone_display: form.phone_display,
        complaint_whatsapp: form.complaint_whatsapp || null,
        imo_number: form.imo_number.trim() || null,
        telegram_number: form.telegram_number.trim() || null,
        is_active: form.is_active,
        sort_order: Number(form.sort_order) || 0,
      });
      toast.success(form.id ? 'এজেন্ট আপডেট হয়েছে!' : 'নতুন এজেন্ট যোগ করা হয়েছে!');
      setModalOpen(false);
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'এজেন্ট সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(a: Agent) {
    if (!window.confirm(`${a.name} (আইডি: ${a.agent_code})-কে তালিকা থেকে মুছে ফেলবেন?`)) return;
    try {
      await deleteAgent(a.id);
      toast.success('এজেন্ট মুছে ফেলা হয়েছে।');
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ডিলিট করা যায়নি।');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="নাম বা আইডি খুঁজুন..."
              className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value as 'all' | AgentCategory)}
            aria-label="ক্যাটাগরি ফিল্টার"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="all">সকল ক্যাটাগরি</option>
            <option value="master">মাস্টার এজেন্ট</option>
            <option value="super">সুপার এজেন্ট</option>
            <option value="admin_sub">এডমিন ও সাব-এডমিন</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-surface-dark px-5 text-sm font-bold text-surface-dark-foreground hover:bg-surface-dark/90"
        >
          <Plus className="h-4 w-4" />
          নতুন এজেন্ট যোগ করুন
        </button>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">কোনো এজেন্ট পাওয়া যায়নি।</p>
        ) : (
          filtered.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-11 shrink-0 font-display text-sm font-bold text-ink tabular-nums">
                  #{a.agent_code}
                </span>
                <img
                  src={resolveAvatarSrc(a.avatar_url)}
                  alt={a.name}
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-display font-bold text-ink">{a.name}</span>
                    <span
                      className={`text-xs font-semibold ${
                        a.is_active ? 'text-whatsapp' : 'text-muted-foreground'
                      }`}
                    >
                      {a.is_active ? 'সক্রিয়' : 'বন্ধ'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {a.role_label} · {a.phone_display}
                    {a.imo_number ? ' · ইমো' : ''}
                    {a.telegram_number ? ' · টেলিগ্রাম' : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(a)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-ink hover:bg-secondary"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  এডিট
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(a)}
                  aria-label="এজেন্ট মুছুন"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="বন্ধ করুন"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-ink">
              {form.id ? 'এজেন্ট এডিট করুন' : 'নতুন এজেন্ট যোগ করুন'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center gap-4 rounded-xl bg-secondary/60 p-3">
                <img
                  src={resolveAvatarSrc(form.avatar_url)}
                  alt="প্রিভিউ"
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-gold"
                />
                <div className="flex-1 space-y-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    onChange={(e) => void handleAvatarUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-ink hover:bg-secondary"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড করুন'}
                  </button>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_AVATARS.map((av) => (
                      <button
                        key={av.key}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, avatar_url: av.key }))}
                        className={`h-7 w-7 overflow-hidden rounded-full ring-2 ${
                          form.avatar_url === av.key ? 'ring-ink' : 'ring-transparent'
                        }`}
                      >
                        <img src={av.src} alt={av.label} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="ag-code" className="text-xs font-semibold text-ink">
                    এজেন্ট আইডি
                  </label>
                  <input
                    id="ag-code"
                    type="text"
                    value={form.agent_code}
                    onChange={(e) => setForm((p) => ({ ...p, agent_code: e.target.value }))}
                    placeholder="যেমন: 488"
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ag-name" className="text-xs font-semibold text-ink">
                    এজেন্টের নাম
                  </label>
                  <input
                    id="ag-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Sabbir Hossain"
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="ag-cat" className="text-xs font-semibold text-ink">
                    ক্যাটাগরি
                  </label>
                  <select
                    id="ag-cat"
                    value={form.category}
                    onChange={(e) => {
                      const cat = e.target.value as AgentCategory;
                      setForm((p) => ({ ...p, category: cat, role_label: CATEGORY_ROLE_DEFAULT[cat] }));
                    }}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="master">মাস্টার এজেন্ট</option>
                    <option value="super">সুপার এজেন্ট</option>
                    <option value="admin_sub">এডমিন ও সাব-এডমিন</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="ag-role" className="text-xs font-semibold text-ink">
                    পদবি লেবেল
                  </label>
                  <input
                    id="ag-role"
                    type="text"
                    value={form.role_label}
                    onChange={(e) => setForm((p) => ({ ...p, role_label: e.target.value }))}
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="ag-wa" className="text-xs font-semibold text-ink">
                    হোয়াটসঅ্যাপ নাম্বার (ডিজিট)
                  </label>
                  <input
                    id="ag-wa"
                    type="text"
                    value={form.whatsapp_number}
                    onChange={(e) => setForm((p) => ({ ...p, whatsapp_number: e.target.value }))}
                    placeholder="8801700000000"
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ag-disp" className="text-xs font-semibold text-ink">
                    প্রদর্শিত নাম্বার
                  </label>
                  <input
                    id="ag-disp"
                    type="text"
                    value={form.phone_display}
                    onChange={(e) => setForm((p) => ({ ...p, phone_display: e.target.value }))}
                    placeholder="+880 1700-000000"
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="ag-imo" className="text-xs font-semibold text-ink">
                    ইমো নাম্বার (ঐচ্ছিক)
                  </label>
                  <input
                    id="ag-imo"
                    type="text"
                    value={form.imo_number}
                    onChange={(e) => setForm((p) => ({ ...p, imo_number: e.target.value }))}
                    placeholder="+880 1..."
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ag-tg" className="text-xs font-semibold text-ink">
                    টেলিগ্রাম নাম্বার (ঐচ্ছিক)
                  </label>
                  <input
                    id="ag-tg"
                    type="text"
                    value={form.telegram_number}
                    onChange={(e) => setForm((p) => ({ ...p, telegram_number: e.target.value }))}
                    placeholder="@username বা নাম্বার"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="ag-sort" className="text-xs font-semibold text-ink">
                    ক্রম নম্বর
                  </label>
                  <input
                    id="ag-sort"
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                    className="h-4 w-4 accent-surface-dark"
                  />
                  সক্রিয়
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface-dark px-5 text-sm font-bold text-surface-dark-foreground hover:opacity-90 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function BannersManager({ banners, onChanged }: { banners: Banner[]; onChanged: () => Promise<void> }) {
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const emptyForm = (nextOrder: number) => ({
    id: undefined as string | undefined,
    image_url: 'preset:banner-stadium',
    title: '',
    link_url: '#agent-list',
    sort_order: nextOrder,
    is_active: true,
  });

  const [form, setForm] = useState(() => emptyForm(banners.length + 1));

  function openNew() {
    setForm(emptyForm(banners.length + 1));
    setModalOpen(true);
  }

  function openEdit(b: Banner) {
    setForm({
      id: b.id,
      image_url: b.image_url,
      title: b.title,
      link_url: b.link_url,
      sort_order: b.sort_order,
      is_active: b.is_active,
    });
    setModalOpen(true);
  }

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1100, 0.8);
      setForm((p) => ({ ...p, image_url: dataUrl }));
      toast.success('ব্যানারের ছবি আপলোড হয়েছে!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertBanner({
        id: form.id,
        image_url: form.image_url,
        title: form.title,
        link_url: form.link_url,
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      });
      toast.success(form.id ? 'ব্যানার আপডেট হয়েছে!' : 'নতুন ব্যানার যোগ করা হয়েছে!');
      setModalOpen(false);
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ব্যানার সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(b: Banner) {
    if (!window.confirm('এই ব্যানারটি মুছে ফেলবেন?')) return;
    try {
      await deleteBanner(b.id);
      toast.success('ব্যানার মুছে ফেলা হয়েছে।');
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ডিলিট করা যায়নি।');
    }
  }

  const isPresetLink = BANNER_LINK_PRESETS.some((p) => p.value === form.link_url);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div>
          <h3 className="text-base font-bold text-ink">হোমপেজের ব্যানার স্লাইডার</h3>
          <p className="text-xs text-muted-foreground">স্লাইডার হিসেবে দেখাতে সক্রিয় ব্যানার যোগ বা পরিবর্তন করুন</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-surface-dark px-5 text-sm font-bold text-surface-dark-foreground hover:bg-surface-dark/90"
        >
          <Plus className="h-4 w-4" />
          নতুন ব্যানার যোগ করুন
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {banners.length === 0 ? (
          <p className="col-span-full rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            কোনো ব্যানার যোগ করা হয়নি।
          </p>
        ) : (
          banners.map((b) => (
            <div key={b.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="relative aspect-[16/7] bg-surface-dark">
                <img
                  src={resolveBannerSrc(b.image_url) || HERO_CRICKET_IMAGE}
                  alt={b.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute top-2.5 left-2.5 rounded-md px-2 py-0.5 text-xs font-bold ${
                    b.is_active ? 'bg-whatsapp text-white' : 'bg-surface-dark/80 text-white'
                  }`}
                >
                  {b.is_active ? 'সক্রিয়' : 'বন্ধ'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{b.title || '(শিরোনাম নেই)'}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    ক্রম #{b.sort_order} · {b.link_url || 'লিংক নেই'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-semibold hover:bg-secondary"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    এডিট
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(b)}
                    aria-label="ব্যানার মুছুন"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="বন্ধ করুন"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-ink">
              {form.id ? 'ব্যানার এডিট করুন' : 'নতুন ব্যানার যোগ করুন'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="space-y-2.5 rounded-xl bg-secondary/60 p-3">
                <div className="aspect-[16/7] overflow-hidden rounded-xl border border-border bg-surface-dark">
                  <img
                    src={resolveBannerSrc(form.image_url) || HERO_CRICKET_IMAGE}
                    alt="ব্যানার প্রিভিউ"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold hover:bg-secondary"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'আপলোড হচ্ছে...' : 'নিজের ছবি আপলোড করুন'}
                  </button>
                  <span className="text-xs text-muted-foreground">চওড়া ছবি ভালো দেখায় (যেমন ১২৮০×৫৬০)</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {PRESET_BANNERS.map((pb) => (
                    <button
                      key={pb.key}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, image_url: pb.key }))}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        form.image_url === pb.key
                          ? 'border-ink bg-gold text-ink'
                          : 'border-border bg-card text-muted-foreground'
                      }`}
                    >
                      {pb.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="bn-title" className="text-xs font-semibold text-ink">
                  ব্যানার শিরোনাম
                </label>
                <input
                  id="bn-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="যেমন: যাচাইকৃত এজেন্টের সাথেই নিরাপদ লেনদেন"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="bn-link-preset" className="text-xs font-semibold text-ink">
                  ব্যানারের লিংক
                </label>
                <select
                  id="bn-link-preset"
                  value={isPresetLink ? form.link_url : '__custom__'}
                  onChange={(e) => {
                    const v = e.target.value;
                    setForm((p) => ({ ...p, link_url: v === '__custom__' ? 'https://' : v }));
                  }}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {BANNER_LINK_PRESETS.map((opt) => (
                    <option key={opt.value || 'none'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                  <option value="__custom__">অন্য লিংক (নিজে লিখুন)</option>
                </select>
                {!isPresetLink && (
                  <input
                    type="text"
                    value={form.link_url}
                    onChange={(e) => setForm((p) => ({ ...p, link_url: e.target.value }))}
                    placeholder="https://..."
                    className="mt-2 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="bn-sort" className="text-xs font-semibold text-ink">
                    ক্রম নম্বর
                  </label>
                  <input
                    id="bn-sort"
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                    className="h-4 w-4 accent-surface-dark"
                  />
                  সক্রিয়
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface-dark px-5 text-sm font-bold text-surface-dark-foreground hover:opacity-90 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsForm({
  settings,
  section,
  onSaved,
}: {
  settings: SiteSettings;
  section: 'general' | 'cards' | 'social_copy';
  onSaved: () => Promise<void>;
}) {
  const toast = useToast();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const heroInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function updateField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleLogoUpload(file: File | undefined) {
    if (!file) return;
    setUploadingLogo(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 480, 0.85);
      updateField('logo_url', dataUrl);
      toast.success('লোগো আপলোড হয়েছে! এখন সংরক্ষণ বাটনে ক্লিক করুন।');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'লোগো আপলোড করা যায়নি।');
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  }

  async function handleHeroUpload(file: File | undefined) {
    if (!file) return;
    setUploadingHero(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1100, 0.78);
      updateField('hero_banner_url', dataUrl);
      toast.success('ব্যানার ছবি আপলোড হয়েছে! এখন সংরক্ষণ বাটনে ক্লিক করুন।');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ব্যানার ছবি আপলোড করা যায়নি।');
    } finally {
      setUploadingHero(false);
      if (heroInputRef.current) heroInputRef.current.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(form);
      toast.success('পরিবর্তনগুলো সফলভাবে সংরক্ষিত হয়েছে!');
      await onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'সেটিংস সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-card p-5">
      {section === 'general' && (
        <>
          <div className="rounded-xl border border-border bg-gold/25 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-ink">সাইট লোগো প্রিভিউ</p>
                <div className="mt-2 inline-flex rounded-lg bg-gold px-4 py-2.5">
                  <BrandLogo brandName={form.brand_name} logoUrl={form.logo_url} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  onChange={(e) => void handleLogoUpload(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold hover:bg-secondary"
                >
                  <Upload className="h-4 w-4" />
                  {uploadingLogo ? 'আপলোড হচ্ছে...' : 'লোগো ছবি আপলোড'}
                </button>
                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() => updateField('logo_url', null)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-ink hover:bg-card/80"
                  >
                    <RotateCcw className="h-4 w-4" />
                    ডিফল্ট লোগো
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="set-brand" className="text-xs font-semibold text-ink">
                  ব্র্যান্ড নাম
                </label>
                <input
                  id="set-brand"
                  type="text"
                  value={form.brand_name}
                  onChange={(e) => updateField('brand_name', e.target.value)}
                  required
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="set-logo-url" className="text-xs font-semibold text-ink">
                  লোগো ইমেজ URL (ঐচ্ছিক)
                </label>
                <input
                  id="set-logo-url"
                  type="text"
                  value={form.logo_url ?? ''}
                  onChange={(e) => updateField('logo_url', e.target.value || null)}
                  placeholder="ফাঁকা রাখলে ব্র্যান্ড নামের স্টাইলিশ লেখা দেখাবে"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border bg-secondary/45 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Palette className="h-4 w-4" />
              <span>ব্যানার ছবি ও সাইটের মূল রং</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="overflow-hidden rounded-xl border border-border bg-gold">
                <img
                  src={form.hero_banner_url || HERO_CRICKET_IMAGE}
                  alt="হিরো ব্যানার প্রিভিউ"
                  referrerPolicy="no-referrer"
                  className="h-20 w-36 object-cover opacity-80"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={heroInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleHeroUpload(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingHero}
                  onClick={() => heroInputRef.current?.click()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold hover:bg-secondary"
                >
                  <Upload className="h-4 w-4" />
                  {uploadingHero ? 'আপলোড হচ্ছে...' : 'ব্যানার ছবি আপলোড'}
                </button>
                {form.hero_banner_url && (
                  <button
                    type="button"
                    onClick={() => updateField('hero_banner_url', null)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-ink hover:bg-card/80"
                  >
                    <RotateCcw className="h-4 w-4" />
                    ডিফল্ট ব্যানার
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="set-banner-url" className="text-xs font-semibold text-ink">
                ব্যানার ছবির URL (ঐচ্ছিক)
              </label>
              <input
                id="set-banner-url"
                type="text"
                value={form.hero_banner_url ?? ''}
                onChange={(e) => updateField('hero_banner_url', e.target.value || null)}
                placeholder="ফাঁকা রাখলে ডিফল্ট ক্রিকেট ব্যানার দেখাবে"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink">সাইটের মূল রং বাছাই করুন</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {THEME_PRESETS.map((preset) => {
                  const selected = form.theme_preset === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => updateField('theme_preset', preset.key)}
                      className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition-all ${
                        selected
                          ? 'border-ink bg-card text-ink shadow-xs'
                          : 'border-border bg-card/70 text-muted-foreground hover:border-ink/40 hover:text-ink'
                      }`}
                    >
                      <span
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-ink/20"
                        style={{ backgroundColor: preset.swatch }}
                      >
                        {selected && <Check className="h-3 w-3 text-ink" />}
                      </span>
                      <span className="truncate">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="set-admin-label" className="text-xs font-semibold text-ink">
                উপরের এডমিন নাম (লাল টেক্সট)
              </label>
              <input
                id="set-admin-label"
                type="text"
                value={form.admin_label}
                onChange={(e) => updateField('admin_label', e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="set-search-ph" className="text-xs font-semibold text-ink">
                সার্চ বক্স প্লেসহোল্ডার
              </label>
              <input
                id="set-search-ph"
                type="text"
                value={form.search_placeholder}
                onChange={(e) => updateField('search_placeholder', e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="set-ticker" className="text-xs font-semibold text-ink">
              চলমান নোটিশ বার টেক্সট
            </label>
            <input
              id="set-ticker"
              type="text"
              value={form.ticker_text}
              onChange={(e) => updateField('ticker_text', e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="set-hero-title" className="text-xs font-semibold text-ink">
              মূল শিরোনাম (হিরো)
            </label>
            <input
              id="set-hero-title"
              type="text"
              value={form.hero_title}
              onChange={(e) => updateField('hero_title', e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="set-hero-sub" className="text-xs font-semibold text-ink">
              উপ-শিরোনাম (হিরো বিবরণ)
            </label>
            <textarea
              id="set-hero-sub"
              rows={2}
              value={form.hero_subtitle}
              onChange={(e) => updateField('hero_subtitle', e.target.value)}
              required
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label htmlFor="tab-1" className="text-xs font-semibold text-ink">
                ট্যাব ১ নাম
              </label>
              <input
                id="tab-1"
                type="text"
                value={form.tab_master_label}
                onChange={(e) => updateField('tab_master_label', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="tab-2" className="text-xs font-semibold text-ink">
                ট্যাব ২ নাম
              </label>
              <input
                id="tab-2"
                type="text"
                value={form.tab_super_label}
                onChange={(e) => updateField('tab_super_label', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="tab-3" className="text-xs font-semibold text-ink">
                ট্যাব ৩ নাম
              </label>
              <input
                id="tab-3"
                type="text"
                value={form.tab_admin_label}
                onChange={(e) => updateField('tab_admin_label', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="wa-num" className="text-xs font-semibold text-ink">
                ফ্লোটিং হোয়াটসঅ্যাপ নাম্বার (কান্ট্রি কোডসহ)
              </label>
              <input
                id="wa-num"
                type="text"
                value={form.floating_whatsapp_number}
                onChange={(e) => updateField('floating_whatsapp_number', e.target.value)}
                placeholder="8801700000000"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="wa-msg" className="text-xs font-semibold text-ink">
                ফ্লোটিং হোয়াটসঅ্যাপ ডিফল্ট মেসেজ
              </label>
              <input
                id="wa-msg"
                type="text"
                value={form.floating_whatsapp_message}
                onChange={(e) => updateField('floating_whatsapp_message', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
          </div>
        </>
      )}

      {section === 'cards' && (
        <div className="space-y-6">
          <div className="space-y-3 rounded-xl border border-border bg-gold/20 p-4">
            <h3 className="text-base font-bold text-ink">কাস্টমার সার্ভিস কার্ড (হলুদ)</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="cs-title" className="text-xs font-semibold text-ink">
                  শিরোনাম
                </label>
                <input
                  id="cs-title"
                  type="text"
                  value={form.customer_service_title}
                  onChange={(e) => updateField('customer_service_title', e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cs-btn" className="text-xs font-semibold text-ink">
                  বাটন টেক্সট
                </label>
                <input
                  id="cs-btn"
                  type="text"
                  value={form.customer_service_btn_text}
                  onChange={(e) => updateField('customer_service_btn_text', e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="cs-url" className="text-xs font-semibold text-ink">
                বাটন লিংক (হোয়াটসঅ্যাপ বা ওয়েব লিংক)
              </label>
              <input
                id="cs-url"
                type="text"
                value={form.customer_service_btn_url}
                onChange={(e) => updateField('customer_service_btn_url', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="cs-body" className="text-xs font-semibold text-ink">
                বিবরণ টেক্সট
              </label>
              <textarea
                id="cs-body"
                rows={3}
                value={form.customer_service_body}
                onChange={(e) => updateField('customer_service_body', e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-secondary/40 p-4">
            <h3 className="text-base font-bold text-ink">অভিযোগ কার্ড (কালো)</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="cmp-title" className="text-xs font-semibold text-ink">
                  শিরোনাম
                </label>
                <input
                  id="cmp-title"
                  type="text"
                  value={form.complaint_title}
                  onChange={(e) => updateField('complaint_title', e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="cmp-btn" className="text-xs font-semibold text-ink">
                  বাটন টেক্সট
                </label>
                <input
                  id="cmp-btn"
                  type="text"
                  value={form.complaint_btn_text}
                  onChange={(e) => updateField('complaint_btn_text', e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="cmp-url" className="text-xs font-semibold text-ink">
                সরাসরি হোয়াটসঅ্যাপ অভিযোগ লিংক
              </label>
              <input
                id="cmp-url"
                type="text"
                value={form.complaint_btn_url}
                onChange={(e) => updateField('complaint_btn_url', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="cmp-body" className="text-xs font-semibold text-ink">
                বিবরণ টেক্সট
              </label>
              <textarea
                id="cmp-body"
                rows={3}
                value={form.complaint_body}
                onChange={(e) => updateField('complaint_body', e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {section === 'social_copy' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-ink">সোশ্যাল ও ফুটার টেক্সট সেটিংস</h3>
          <div className="space-y-1.5">
            <label htmlFor="soc-head" className="text-xs font-semibold text-ink">
              সোশ্যাল সেকশন শিরোনাম
            </label>
            <input
              id="soc-head"
              type="text"
              value={form.social_heading}
              onChange={(e) => updateField('social_heading', e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="soc-sub" className="text-xs font-semibold text-ink">
              সোশ্যাল উপ-শিরোনাম
            </label>
            <input
              id="soc-sub"
              type="text"
              value={form.social_subheading}
              onChange={(e) => updateField('social_subheading', e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="soc-body" className="text-xs font-semibold text-ink">
              সোশ্যাল বিবরণ
            </label>
            <textarea
              id="soc-body"
              rows={3}
              value={form.social_body}
              onChange={(e) => updateField('social_body', e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="foot-head" className="text-xs font-semibold text-ink">
                ফুটার লিংক শিরোনাম
              </label>
              <input
                id="foot-head"
                type="text"
                value={form.footer_links_heading}
                onChange={(e) => updateField('footer_links_heading', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="foot-note" className="text-xs font-semibold text-ink">
                ফুটার সতর্কতা বার্তা
              </label>
              <input
                id="foot-note"
                type="text"
                value={form.footer_safety_note}
                onChange={(e) => updateField('footer_safety_note', e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-surface-dark px-7 text-sm font-bold text-surface-dark-foreground hover:opacity-90 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
        </button>
      </div>
    </form>
  );
}

function LinksManager({
  links,
  group,
  title,
  onChanged,
}: {
  links: SiteLink[];
  group: LinkGroup;
  title: string;
  onChanged: () => Promise<void>;
}) {
  const toast = useToast();
  const groupLinks = links.filter((l) => l.link_group === group);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const emptyForm = (nextOrder: number) => ({
    id: undefined as string | undefined,
    label: '',
    url: '',
    platform: (group === 'social' ? 'facebook' : 'website') as SocialPlatform,
    sort_order: nextOrder,
    is_active: true,
  });

  const [form, setForm] = useState(() => emptyForm(groupLinks.length + 1));

  function openNew() {
    setForm(emptyForm(groupLinks.length + 1));
    setModalOpen(true);
  }

  function openEdit(item: SiteLink) {
    setForm({
      id: item.id,
      label: item.label,
      url: item.url,
      platform: item.platform,
      sort_order: item.sort_order,
      is_active: item.is_active,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertSiteLink({
        id: form.id,
        link_group: group,
        label: form.label,
        url: form.url,
        platform: group === 'website' ? 'website' : form.platform,
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      });
      toast.success(form.id ? 'লিংক আপডেট হয়েছে!' : 'নতুন লিংক যোগ করা হয়েছে!');
      setModalOpen(false);
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'লিংক সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: SiteLink) {
    if (!window.confirm(`"${item.label}" লিংকটি মুছে ফেলবেন?`)) return;
    try {
      await deleteSiteLink(item.id);
      toast.success('লিংক মুছে ফেলা হয়েছে।');
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ডিলিট করা যায়নি।');
    }
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-ink">{title}</h3>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-dark px-4 text-xs font-bold text-surface-dark-foreground hover:bg-surface-dark/90"
        >
          <Plus className="h-4 w-4" />
          লিংক যোগ করুন
        </button>
      </div>

      <div className="divide-y divide-border rounded-xl border border-border">
        {groupLinks.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">কোনো লিংক যোগ করা হয়নি।</p>
        ) : (
          groupLinks.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-ink">{item.label}</span>
                  <span className="text-xs text-muted-foreground">({item.platform})</span>
                  {!item.is_active && <span className="text-xs font-semibold text-destructive">বন্ধ</span>}
                </div>
                <p className="truncate text-xs text-muted-foreground">{item.url}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-semibold hover:bg-secondary"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  এডিট
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  aria-label="লিংক মুছুন"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="বন্ধ করুন"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-bold text-ink">
              {form.id ? 'লিংক এডিট করুন' : 'নতুন লিংক যোগ করুন'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="space-y-1">
                <label htmlFor="lnk-label" className="text-xs font-semibold text-ink">
                  বাটন / লিংকের নাম
                </label>
                <input
                  id="lnk-label"
                  type="text"
                  value={form.label}
                  onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))}
                  placeholder={group === 'social' ? 'ফেসবুক গ্রুপ' : '9xlive.com'}
                  required
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="lnk-url" className="text-xs font-semibold text-ink">
                  লিংক URL
                </label>
                <input
                  id="lnk-url"
                  type="text"
                  value={form.url}
                  onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                  placeholder="https://..."
                  required
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>

              {group === 'social' && (
                <div className="space-y-1">
                  <label htmlFor="lnk-plat" className="text-xs font-semibold text-ink">
                    প্ল্যাটফর্ম রঙ ও আইকন
                  </label>
                  <select
                    id="lnk-plat"
                    value={form.platform}
                    onChange={(e) => setForm((p) => ({ ...p, platform: e.target.value as SocialPlatform }))}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="facebook">Facebook (নীল)</option>
                    <option value="youtube">YouTube (লাল)</option>
                    <option value="telegram">Telegram (আকাশি)</option>
                    <option value="whatsapp">WhatsApp (সবুজ)</option>
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="lnk-sort" className="text-xs font-semibold text-ink">
                    ক্রম নম্বর
                  </label>
                  <input
                    id="lnk-sort"
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value) }))}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                    className="h-4 w-4 accent-surface-dark"
                  />
                  সক্রিয়
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface-dark px-5 text-sm font-bold text-surface-dark-foreground hover:opacity-90 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function QuizManager({
  quizzes,
  entries,
  onChanged,
}: {
  quizzes: Quiz[];
  entries: QuizEntry[];
  onChanged: () => Promise<void>;
}) {
  const toast = useToast();
  const [onlyWinners, setOnlyWinners] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    id: undefined as string | undefined,
    title: '',
    prize_text: '',
    question: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'a' as QuizOptionKey,
    is_active: true,
  };
  const [form, setForm] = useState(emptyForm);

  const quizMap = new Map(quizzes.map((q) => [q.id, q]));
  const visibleEntries = onlyWinners ? entries.filter((e) => e.is_correct) : entries;

  function openNew() {
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(q: Quiz) {
    setForm({
      id: q.id,
      title: q.title,
      prize_text: q.prize_text,
      question: q.question,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_option: q.correct_option,
      is_active: q.is_active,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertQuiz(form);
      toast.success(form.id ? 'কুইজ আপডেট হয়েছে!' : 'নতুন ফ্রী কুইজ যোগ করা হয়েছে!');
      setModalOpen(false);
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'কুইজ সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteQuiz(q: Quiz) {
    if (!window.confirm(`"${q.title}" কুইজটি মুছে ফেলবেন?`)) return;
    try {
      await deleteQuiz(q.id);
      toast.success('কুইজ মুছে ফেলা হয়েছে।');
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ডিলিট করা যায়নি।');
    }
  }

  async function handleDeleteEntry(id: string) {
    try {
      await deleteQuizEntry(id);
      toast.success('এন্ট্রি মুছে ফেলা হয়েছে।');
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ডিলিট করা যায়নি।');
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink">ফ্রী কুইজ প্রশ্নসমূহ</h3>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-dark px-4 text-xs font-bold text-surface-dark-foreground hover:bg-surface-dark/90"
          >
            <Plus className="h-4 w-4" />
            নতুন কুইজ যোগ করুন
          </button>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border">
          {quizzes.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">কোনো কুইজ তৈরি করা হয়নি।</p>
          ) : (
            quizzes.map((q) => (
              <div key={q.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-sm font-bold text-ink">{q.title}</span>
                    <span className={q.is_active ? 'font-bold text-whatsapp' : 'text-muted-foreground'}>
                      · {q.is_active ? 'চালু' : 'বন্ধ'}
                    </span>
                    <span className="text-muted-foreground">
                      · সঠিক উত্তর: {OPTION_LABELS[q.correct_option]}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-ink">{q.question}</p>
                  <p className="text-xs text-muted-foreground">
                    ক) {q.option_a} · খ) {q.option_b} · গ) {q.option_c} · ঘ) {q.option_d}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(q)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-semibold hover:bg-secondary"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    এডিট
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteQuiz(q)}
                    aria-label="কুইজ মুছুন"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink tabular-nums">
            অংশগ্রহণকারীদের উত্তর ({visibleEntries.length})
          </h3>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={onlyWinners}
              onChange={(e) => setOnlyWinners(e.target.checked)}
              className="h-4 w-4 accent-surface-dark"
            />
            শুধু সঠিক উত্তরদাতা
          </label>
        </div>

        {visibleEntries.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">কোনো উত্তর জমা পড়েনি।</p>
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border">
            {visibleEntries.map((entry) => {
              const q = quizMap.get(entry.quiz_id);
              const waUrl = buildWhatsAppUrl(
                entry.participant_phone,
                `অভিনন্দন ${entry.participant_name}! ফ্রী কুইজে অংশগ্রহণের জন্য ধন্যবাদ।`
              );
              return (
                <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">{entry.participant_name}</span>
                      <span className="font-display text-sm text-muted-foreground tabular-nums">
                        {entry.participant_phone}
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          entry.is_correct ? 'text-whatsapp' : 'text-muted-foreground'
                        }`}
                      >
                        · {entry.is_correct ? 'সঠিক' : 'ভুল'} ({OPTION_LABELS[entry.selected_option]})
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {q?.title ?? 'কুইজ'} · {new Date(entry.created_at).toLocaleString('bn-BD')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {waUrl !== '#' && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-whatsapp px-3 text-xs font-bold text-surface-dark-foreground"
                      >
                        <WhatsAppSvg className="h-3.5 w-3.5" />
                        হোয়াটসঅ্যাপ
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDeleteEntry(entry.id)}
                      aria-label="এন্ট্রি মুছুন"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="বন্ধ করুন"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-bold text-ink">
              {form.id ? 'ফ্রী কুইজ এডিট করুন' : 'নতুন ফ্রী কুইজ তৈরি করুন'}
            </h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="qz-title" className="text-xs font-semibold text-ink">
                    কুইজের শিরোনাম
                  </label>
                  <input
                    id="qz-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="আজকের ফ্রী কুইজ"
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="qz-prize" className="text-xs font-semibold text-ink">
                    পুরস্কার / অফার লেখা
                  </label>
                  <input
                    id="qz-prize"
                    type="text"
                    value={form.prize_text}
                    onChange={(e) => setForm((p) => ({ ...p, prize_text: e.target.value }))}
                    placeholder="৫০০ টাকা ফ্রী বোনাস"
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="qz-question" className="text-xs font-semibold text-ink">
                  প্রশ্ন
                </label>
                <input
                  id="qz-question"
                  type="text"
                  value={form.question}
                  onChange={(e) => setForm((p) => ({ ...p, question: e.target.value }))}
                  placeholder="প্রশ্নটি লিখুন..."
                  required
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="qz-a" className="text-xs font-semibold text-ink">
                    অপশন ক
                  </label>
                  <input
                    id="qz-a"
                    type="text"
                    value={form.option_a}
                    onChange={(e) => setForm((p) => ({ ...p, option_a: e.target.value }))}
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="qz-b" className="text-xs font-semibold text-ink">
                    অপশন খ
                  </label>
                  <input
                    id="qz-b"
                    type="text"
                    value={form.option_b}
                    onChange={(e) => setForm((p) => ({ ...p, option_b: e.target.value }))}
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="qz-c" className="text-xs font-semibold text-ink">
                    অপশন গ
                  </label>
                  <input
                    id="qz-c"
                    type="text"
                    value={form.option_c}
                    onChange={(e) => setForm((p) => ({ ...p, option_c: e.target.value }))}
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="qz-d" className="text-xs font-semibold text-ink">
                    অপশন ঘ
                  </label>
                  <input
                    id="qz-d"
                    type="text"
                    value={form.option_d}
                    onChange={(e) => setForm((p) => ({ ...p, option_d: e.target.value }))}
                    required
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="qz-ans" className="text-xs font-semibold text-ink">
                    সঠিক উত্তর
                  </label>
                  <select
                    id="qz-ans"
                    value={form.correct_option}
                    onChange={(e) => setForm((p) => ({ ...p, correct_option: e.target.value as QuizOptionKey }))}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="a">ক</option>
                    <option value="b">খ</option>
                    <option value="c">গ</option>
                    <option value="d">ঘ</option>
                  </select>
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
                    className="h-4 w-4 accent-surface-dark"
                  />
                  চালু
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface-dark px-5 text-sm font-bold text-surface-dark-foreground hover:opacity-90 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ComplaintsManager({
  complaints,
  onChanged,
}: {
  complaints: Complaint[];
  onChanged: () => Promise<void>;
}) {
  const toast = useToast();

  async function toggleStatus(c: Complaint) {
    const next = c.status === 'pending' ? 'resolved' : 'pending';
    try {
      await updateComplaintStatus(c.id, next);
      toast.success(next === 'resolved' ? 'অভিযোগ সমাধান হিসেবে চিহ্নিত হয়েছে।' : 'অপেক্ষমান করা হয়েছে।');
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
    }
  }

  async function handleDelete(c: Complaint) {
    if (!window.confirm(`${c.reporter_name}-এর অভিযোগটি মুছে ফেলবেন?`)) return;
    try {
      await deleteComplaint(c.id);
      toast.success('অভিযোগ মুছে ফেলা হয়েছে।');
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ডিলিট করা যায়নি।');
    }
  }

  if (complaints.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">
        এখনো কোনো অভিযোগ জমা পড়েনি।
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {complaints.map((c) => {
        const waUrl = buildWhatsAppUrl(
          c.reporter_phone,
          `হ্যালো ${c.reporter_name}, আপনার অভিযোগটি আমরা পেয়েছি।`
        );
        return (
          <div key={c.id} className="rounded-2xl border border-border bg-card p-4 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-ink">{c.reporter_name}</span>
                  <span className="font-display text-sm text-muted-foreground tabular-nums">
                    {c.reporter_phone}
                  </span>
                  {c.agent_code && (
                    <span className="text-xs font-semibold text-ink">
                      · এজেন্ট আইডি: {c.agent_code}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(c.created_at).toLocaleString('bn-BD')}
                </p>
              </div>
              <span
                className={`text-xs font-bold ${
                  c.status === 'resolved' ? 'text-whatsapp' : 'text-destructive'
                }`}
              >
                {c.status === 'resolved' ? 'সমাধান হয়েছে' : 'অপেক্ষমান'}
              </span>
            </div>

            <p className="mt-3 rounded-xl bg-secondary/60 p-3 text-sm leading-relaxed text-ink">
              {c.message}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void toggleStatus(c)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-ink hover:bg-secondary"
              >
                {c.status === 'resolved' ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    পুনরায় অপেক্ষমান করুন
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-whatsapp" />
                    সমাধান হয়েছে চিহ্নিত করুন
                  </>
                )}
              </button>

              {waUrl !== '#' && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-whatsapp px-3 text-xs font-bold text-surface-dark-foreground"
                >
                  <WhatsAppSvg className="h-3.5 w-3.5" />
                  হোয়াটসঅ্যাপে উত্তর দিন
                </a>
              )}

              <button
                type="button"
                onClick={() => void handleDelete(c)}
                aria-label="অভিযোগ মুছুন"
                className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminDashboard({
  data,
  onRefresh,
  onNavigateHome,
  onLoggedOut,
}: AdminDashboardProps) {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>('agents');

  async function handleLogout() {
    await signOut(auth);
    toast.success('লগআউট সফল হয়েছে।');
    onLoggedOut();
  }

  if (!data.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12 text-ink">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center shadow-md">
          <ShieldAlert className="mx-auto h-12 w-12 text-brand-alert" />
          <h1 className="mt-4 text-xl font-bold">এডমিন অনুমতি প্রয়োজন</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            আপনি <span className="font-semibold text-ink">{data.email || 'এই একাউন্ট'}</span> দিয়ে লগইন করেছেন,
            তবে এডমিন প্যানেল ব্যবহারের জন্য অনুমোদিত এডমিন ইমেইল (
            <span className="font-semibold text-ink">{PRIMARY_ADMIN_EMAIL}</span>) দিয়ে লগইন করতে হবে।
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center justify-center rounded-full border border-border bg-secondary px-5 py-2.5 text-sm font-bold text-ink"
            >
              মূল সাইটে ফিরুন
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface-dark px-5 py-2.5 text-sm font-bold text-surface-dark-foreground"
            >
              <LogOut className="h-4 w-4" />
              অন্য একাউন্টে লগইন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingComplaints = data.complaints.filter((c) => c.status === 'pending').length;
  const activeAgents = data.agents.filter((a) => a.is_active).length;

  const tabs: { key: AdminTab; label: string; icon: typeof Users }[] = [
    { key: 'agents', label: `এজেন্ট (${data.agents.length})`, icon: Users },
    { key: 'banners', label: `ব্যানার (${data.banners.length})`, icon: ImageIcon },
    { key: 'general', label: 'সাইট ও লোগো', icon: Settings },
    { key: 'cards', label: 'সার্ভিস ও অভিযোগ কার্ড', icon: LayoutGrid },
    { key: 'links', label: 'সোশ্যাল ও ওয়েবসাইট লিংক', icon: Link2 },
    { key: 'quiz', label: `ফ্রী কুইজ (${data.quizEntries.length})`, icon: Trophy },
    { key: 'complaints', label: `অভিযোগ (${pendingComplaints})`, icon: AlertTriangle },
  ];

  return (
    <div data-site-theme={data.settings.theme_preset} className="min-h-screen bg-cream pb-16 text-ink">
      <header className="sticky top-0 z-30 border-b border-gold-border/60 bg-gold">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <BrandLogo brandName={data.settings.brand_name} logoUrl={data.settings.logo_url} className="h-9" />
            <span className="rounded-md bg-surface-dark px-2.5 py-1 text-xs font-bold text-surface-dark-foreground">
              এডমিন প্যানেল
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/30 bg-cream/90 px-3.5 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-card"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>লাইভ সাইট দেখুন</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1 rounded-full bg-surface-dark px-3.5 py-1.5 text-xs font-bold text-surface-dark-foreground hover:bg-surface-dark/90"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>লগআউট</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {/* KPI Summary */}
        <div className="mb-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground">সক্রিয় এজেন্ট</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
              {activeAgents}{' '}
              <span className="text-sm font-normal text-muted-foreground">/ {data.agents.length}</span>
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground">মোট লিংক</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
              {data.links.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground">অপেক্ষমান অভিযোগ</p>
            <p className="mt-1 font-display text-2xl font-bold text-brand-alert tabular-nums">
              {pendingComplaints}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-5 flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-surface-dark text-gold'
                    : 'text-muted-foreground hover:bg-secondary hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {activeTab === 'agents' && <AgentsManager agents={data.agents} onChanged={onRefresh} />}

        {activeTab === 'banners' && <BannersManager banners={data.banners} onChanged={onRefresh} />}

        {activeTab === 'general' && (
          <SettingsForm settings={data.settings} section="general" onSaved={onRefresh} />
        )}

        {activeTab === 'cards' && (
          <SettingsForm settings={data.settings} section="cards" onSaved={onRefresh} />
        )}

        {activeTab === 'links' && (
          <div className="space-y-5">
            <SettingsForm settings={data.settings} section="social_copy" onSaved={onRefresh} />
            <LinksManager
              links={data.links}
              group="social"
              title="সোশ্যাল মিডিয়া বাটনসমূহ (ফেসবুক, ইউটিউব, টেলিগ্রাম)"
              onChanged={onRefresh}
            />
            <LinksManager
              links={data.links}
              group="website"
              title="ফুটার বেটিং ওয়েবসাইট লিংকসমূহ"
              onChanged={onRefresh}
            />
          </div>
        )}

        {activeTab === 'quiz' && (
          <QuizManager quizzes={data.quizzes} entries={data.quizEntries} onChanged={onRefresh} />
        )}

        {activeTab === 'complaints' && (
          <ComplaintsManager complaints={data.complaints} onChanged={onRefresh} />
        )}
      </main>
    </div>
  );
}
