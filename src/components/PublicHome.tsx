import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Gift,
  Headphones,
  Menu,
  Pause,
  Play,
  Search,
  Send,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  buildWhatsAppUrl,
  COMPLAINT_BELL_IMAGE,
  filterAgents,
  HERO_CRICKET_IMAGE,
  parseBannerLink,
  resolveAvatarSrc,
  resolveBannerSrc,
  sanitizeExternalUrl,
} from '../data/defaults';
import { submitQuizEntry } from '../lib/siteService';
import type {
  Agent,
  AgentCategory,
  Banner,
  PublicSiteData,
  Quiz,
  QuizOptionKey,
  SiteSettings,
  SocialPlatform,
} from '../types/site';
import { BrandLogo } from './BrandLogo';
import { ComplaintModal, WhatsAppSvg } from './ComplaintModal';
import { useToast } from './ToastProvider';

interface PublicHomeProps {
  data: PublicSiteData;
  onNavigate: (path: '/admin' | '/auth') => void;
}

function SocialPlatformIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    );
  }
  if (platform === 'telegram') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current" aria-hidden="true">
        <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0Zm5.56 8.16-1.88 8.85c-.14.63-.51.78-1.03.49l-2.85-2.1-1.37 1.32c-.15.15-.28.28-.57.28l.2-2.9 5.29-4.78c.23-.2-.05-.32-.36-.12l-6.54 4.12-2.82-.88c-.61-.19-.62-.61.13-.9l11.02-4.25c.51-.19.96.12.78.87Z" />
      </svg>
    );
  }
  if (platform === 'whatsapp') {
    return <WhatsAppSvg className="h-5 w-5" />;
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94C22 6.5 17.52 2 12 2Z" />
    </svg>
  );
}

function getSocialButtonClass(platform: SocialPlatform): string {
  if (platform === 'youtube') return 'bg-youtube text-surface-dark-foreground';
  if (platform === 'telegram') return 'bg-telegram text-surface-dark-foreground';
  if (platform === 'whatsapp') return 'bg-whatsapp text-surface-dark-foreground';
  return 'bg-facebook text-surface-dark-foreground';
}

function BannerCarousel({ banners }: { banners: Banner[] }) {
  const slides = banners
    .map((banner) => ({ banner, src: resolveBannerSrc(banner.image_url) }))
    .filter((item) => item.src.length > 0);

  const count = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused || count < 2) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;

  const current = activeIndex % count;

  function step(delta: number) {
    setActiveIndex((prev) => ((prev + delta) % count + count) % count);
  }

  return (
    <section aria-label="ব্যানার" className="mx-auto w-full max-w-xl px-4 pt-5">
      <div
        className="card-soft-shadow relative aspect-[16/7] overflow-hidden rounded-2xl border border-gold-border/50 bg-surface-dark"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          const end = e.changedTouches[0]?.clientX;
          touchStartX.current = null;
          if (start === null || end === undefined || count < 2) return;
          if (Math.abs(end - start) > 40) {
            step(end < start ? 1 : -1);
          }
        }}
      >
        {slides.map(({ banner, src }, idx) => {
          const isCurrent = idx === current;
          const parsedLink = parseBannerLink(banner.link_url);
          const inner = (
            <>
              <img
                src={src}
                alt={banner.title}
                width={1280}
                height={560}
                loading={idx === 0 ? undefined : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />
              {banner.title.trim().length > 0 && (
                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-surface-dark via-surface-dark/70 to-transparent px-4 pt-10 pb-3.5">
                  <p className="max-w-[80%] text-[15px] font-bold leading-snug text-surface-dark-foreground">
                    {banner.title}
                  </p>
                </div>
              )}
            </>
          );

          const baseClass = `absolute inset-0 block transition-opacity duration-500 ${
            isCurrent ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`;

          if (parsedLink?.kind === 'external') {
            return (
              <a
                key={banner.id}
                href={parsedLink.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-hidden={!isCurrent}
                tabIndex={isCurrent ? 0 : -1}
                className={baseClass}
              >
                {inner}
              </a>
            );
          }

          if (parsedLink?.kind === 'section') {
            return (
              <a
                key={banner.id}
                href={`#${parsedLink.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(parsedLink.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                aria-hidden={!isCurrent}
                tabIndex={isCurrent ? 0 : -1}
                className={baseClass}
              >
                {inner}
              </a>
            );
          }

          return (
            <div key={banner.id} aria-hidden={!isCurrent} className={baseClass}>
              {inner}
            </div>
          );
        })}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'ব্যানার চালু করুন' : 'ব্যানার থামান'}
              className="absolute top-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface-dark/70 text-surface-dark-foreground transition-colors hover:bg-surface-dark"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
              {slides.map(({ banner }, idx) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`ব্যানার ${(idx + 1).toLocaleString('bn-BD')}`}
                  aria-current={idx === current}
                  className={`h-2 rounded-full transition-all ${
                    idx === current ? 'w-5 bg-gold' : 'w-2 bg-surface-dark-foreground/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function AgentDirectory({
  agents,
  settings,
  searchQuery,
  activeCategory,
  onCategoryChange,
  onReportAgent,
}: {
  agents: Agent[];
  settings: SiteSettings;
  searchQuery: string;
  activeCategory: AgentCategory;
  onCategoryChange: (cat: AgentCategory) => void;
  onReportAgent: (agentCode: string) => void;
}) {
  const toast = useToast();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const tabs: { key: AgentCategory; label: string }[] = [
    { key: 'master', label: settings.tab_master_label },
    { key: 'super', label: settings.tab_super_label },
    { key: 'admin_sub', label: settings.tab_admin_label },
  ];

  const counts: Record<AgentCategory, number> = {
    master: agents.filter((a) => a.category === 'master').length,
    super: agents.filter((a) => a.category === 'super').length,
    admin_sub: agents.filter((a) => a.category === 'admin_sub').length,
  };

  const filtered = filterAgents(agents, activeCategory, searchQuery);

  async function copyNumber(agent: Agent) {
    try {
      await navigator.clipboard.writeText(agent.phone_display);
      setCopiedId(agent.id);
      toast.success(`${agent.name}-এর নাম্বার কপি হয়েছে`);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === agent.id ? null : prev));
      }, 2000);
    } catch {
      toast.error('নাম্বার কপি করা যায়নি');
    }
  }

  return (
    <section id="agent-list" className="mx-auto w-full max-w-xl px-4 pt-5 pb-8">
      <div
        role="tablist"
        aria-label="এজেন্ট ক্যাটাগরি"
        className="mb-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5"
      >
        {tabs.map((tab) => {
          const isSelected = activeCategory === tab.key && !searchQuery.trim();
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                onCategoryChange(tab.key);
                setExpandedId(null);
              }}
              className={`relative inline-flex items-center gap-1.5 pb-2 text-[18px] font-bold transition-colors ${
                isSelected ? 'text-ink' : 'text-muted-foreground hover:text-ink'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-display text-xs font-bold tabular-nums ${
                  isSelected ? 'bg-surface-dark text-gold' : 'bg-secondary text-muted-foreground'
                }`}
              >
                {counts[tab.key]}
              </span>
              {isSelected && (
                <span className="absolute right-0 bottom-0 left-0 h-[3.5px] rounded-full bg-gold" />
              )}
            </button>
          );
        })}
      </div>

      {searchQuery.trim() && (
        <p className="mb-3 text-center text-sm font-medium text-muted-foreground">
          “{searchQuery.trim()}” এর জন্য <span className="tabular-nums">{filtered.length}</span> জন এজেন্ট পাওয়া গেছে
        </p>
      )}

      <div>
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center text-ink/80">
            <p className="text-base font-semibold">কোনো এজেন্ট পাওয়া যায়নি</p>
            <p className="mt-1 text-sm">অন্য নাম বা আইডি দিয়ে আবার খুঁজে দেখুন।</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((agent) => {
              const isExpanded = expandedId === agent.id;
              const waHref = buildWhatsAppUrl(
                agent.whatsapp_number,
                `হ্যালো ${agent.name} (আইডি: ${agent.agent_code}), আমি নতুন একাউন্ট ও লেনদেন সম্পর্কে জানতে চাই।`
              );

              return (
                <article
                  key={agent.id}
                  className="card-soft-shadow overflow-hidden rounded-lg border border-gold-border/45 bg-card"
                >
                  <div className="h-1 bg-gold" />
                  <div className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-5">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedId(isExpanded ? null : agent.id)}
                      className="flex h-auto min-w-0 flex-1 items-center justify-start gap-3 rounded-none p-0 text-left hover:bg-transparent sm:gap-4"
                    >
                      <img
                        src={resolveAvatarSrc(agent.avatar_url)}
                        alt={agent.name}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-gold ring-offset-2 ring-offset-card sm:h-14 sm:w-14"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="break-words text-[16px] font-bold leading-snug text-ink sm:text-[17px]">
                            {agent.name}
                          </span>
                          <span
                            aria-label="যাচাইকৃত"
                            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-whatsapp text-surface-dark-foreground"
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                        </div>
                        <div className="mt-0.5 break-words text-[13.5px] font-medium text-muted-foreground">
                          {agent.role_label}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12.5px] font-semibold text-ink">
                          <span>আইডি:</span>
                          <span className="font-display tabular-nums">{agent.agent_code}</span>
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 flex-col items-center gap-1">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${agent.name} হোয়াটসঅ্যাপ`}
                        title={`${agent.name} হোয়াটসঅ্যাপ`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-whatsapp text-surface-dark-foreground shadow-xs transition-opacity hover:opacity-90"
                      >
                        <WhatsAppSvg className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        aria-label={isExpanded ? 'বিস্তারিত বন্ধ করুন' : 'বিস্তারিত দেখুন'}
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedId(isExpanded ? null : agent.id)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink transition-colors hover:bg-secondary"
                      >
                        <ChevronDown
                          className={`h-5 w-5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          strokeWidth={2.5}
                        />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-gold-border/40 bg-cream px-4 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                          <ShieldCheck className="h-4 w-4 text-whatsapp" />
                          <span>যাচাইকৃত অফিসিয়াল এজেন্ট</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void copyNumber(agent)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-display text-xs font-semibold text-ink tabular-nums transition-colors hover:bg-secondary"
                        >
                          {copiedId === agent.id ? (
                            <Check className="h-3.5 w-3.5 text-whatsapp" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{agent.phone_display}</span>
                        </button>
                      </div>

                      {(agent.imo_number || agent.telegram_number) && (
                        <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-semibold text-ink">
                          {agent.imo_number && (
                            <span className="rounded-full border border-border bg-card px-3 py-1">
                              ইমো: {agent.imo_number}
                            </span>
                          )}
                          {agent.telegram_number && (
                            <span className="rounded-full border border-border bg-card px-3 py-1">
                              টেলিগ্রাম: {agent.telegram_number}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-2.5 text-sm font-bold text-surface-dark-foreground shadow-sm transition-opacity hover:opacity-90"
                        >
                          <WhatsAppSvg className="h-4 w-4" />
                          <span>হোয়াটসঅ্যাপে যোগাযোগ</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onReportAgent(agent.agent_code)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/25 bg-card px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-secondary"
                        >
                          <AlertTriangle className="h-4 w-4 text-brand-alert" />
                          <span>এজেন্টের বিরুদ্ধে অভিযোগ</span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

const QUIZ_OPTIONS: { key: QuizOptionKey; badge: string; field: keyof Quiz }[] = [
  { key: 'a', badge: 'ক', field: 'option_a' },
  { key: 'b', badge: 'খ', field: 'option_b' },
  { key: 'c', badge: 'গ', field: 'option_c' },
  { key: 'd', badge: 'ঘ', field: 'option_d' },
];

function FreeQuizSection({ quizzes }: { quizzes: Quiz[] }) {
  const toast = useToast();
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<QuizOptionKey | null>(null);
  const [participantName, setParticipantName] = useState('');
  const [participantPhone, setParticipantPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<Record<string, { isCorrect: boolean }>>({});

  if (quizzes.length === 0) {
    return (
      <section
        id="free-quiz"
        aria-labelledby="free-quiz-heading"
        className="mx-auto w-full max-w-xl scroll-mt-6 px-4 pb-10"
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-dark text-gold">
            <Trophy className="size-5" aria-hidden="true" />
          </span>
          <h2 id="free-quiz-heading" className="text-2xl font-bold text-foreground">
            ফ্রী কুইজ
          </h2>
          <span className="ml-auto text-sm font-semibold text-muted-foreground">শীঘ্রই আসছে</span>
        </div>

        <article
          role="status"
          className="card-soft-shadow overflow-hidden rounded-lg border border-gold-border/60 bg-card text-card-foreground"
        >
          <div className="bg-gold px-5 py-5 text-ink sm:px-7">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-dark text-gold">
                <Clock className="size-5" aria-hidden="true" />
              </span>
              <p className="min-w-0 flex-1 break-words text-lg font-bold leading-snug">
                এখন কোনো ফ্রী কুইজ চালু নেই
              </p>
            </div>
          </div>
          <div className="px-5 py-6 sm:px-7 sm:py-7">
            <p className="break-words text-[16px] leading-[1.75] text-ink">
              নতুন কুইজ চালু করলেই এখানে দেখা যাবে। ততক্ষণ নীচের বোতাম দুটো ব্যবহার করুন।
            </p>
            <p className="mt-6 text-sm font-semibold text-muted-foreground">পরবর্তী পদক্ষেপ</p>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href="#customer-service"
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-surface-dark px-4 py-2 text-base font-bold text-surface-dark-foreground shadow transition-colors hover:bg-surface-dark/90"
              >
                <Headphones className="size-4" aria-hidden="true" />
                কাস্টমার সার্ভিসে যোগাযোগ
                <ArrowRight className="ml-auto size-4" aria-hidden="true" />
              </a>
              <a
                href="#agent-list"
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg border-2 border-gold-border bg-card px-4 py-2 text-base font-bold text-card-foreground transition-colors hover:bg-gold/10"
              >
                <Users className="size-4" aria-hidden="true" />
                এজেন্ট তালিকা দেখুন
              </a>
            </div>
          </div>
        </article>
      </section>
    );
  }

  const currentQuiz = quizzes[activeIdx] ?? quizzes[0];
  const submittedResult = results[currentQuiz.id];

  async function handleQuizSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedOption) {
      toast.error('অনুগ্রহ করে একটি উত্তর বেছে নিন।');
      return;
    }
    if (participantName.trim().length < 2) {
      toast.error('আপনার নাম লিখুন।');
      return;
    }
    if (participantPhone.trim().length < 6) {
      toast.error('সঠিক হোয়াটসঅ্যাপ বা ফোন নাম্বার দিন।');
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitQuizEntry({
        quiz: currentQuiz,
        participant_name: participantName.trim(),
        participant_phone: participantPhone.trim(),
        selected_option: selectedOption,
      });
      setResults((prev) => ({ ...prev, [currentQuiz.id]: { isCorrect: res.isCorrect } }));
      toast.success(
        res.isCorrect
          ? 'অভিনন্দন! আপনার উত্তর সঠিক হয়েছে!'
          : 'আপনার উত্তর জমা হয়েছে। অংশগ্রহণের জন্য ধন্যবাদ!'
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'উত্তর জমা দেওয়া যায়নি।');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="free-quiz"
      aria-labelledby="free-quiz-heading"
      className="mx-auto w-full max-w-xl scroll-mt-6 px-4 pb-10"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-dark text-gold">
          <Trophy className="size-5" aria-hidden="true" />
        </span>
        <h2 id="free-quiz-heading" className="text-2xl font-bold text-foreground">
          ফ্রী কুইজ
        </h2>
        <span className="ml-auto text-sm font-semibold text-muted-foreground">বিনামূল্যে অংশগ্রহণ</span>
      </div>

      <article className="card-soft-shadow overflow-hidden rounded-lg border border-gold-border/60 bg-card text-card-foreground">
        <div className="bg-gold px-5 py-6 text-ink sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Gift className="size-4" aria-hidden="true" />
              পুরস্কার
            </span>
            {quizzes.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5" aria-label="কুইজ নির্বাচন">
                {quizzes.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`কুইজ ${(idx + 1).toLocaleString('bn-BD')}: ${q.title}`}
                    aria-pressed={idx === activeIdx}
                    onClick={() => {
                      setActiveIdx(idx);
                      setSelectedOption(null);
                    }}
                    className={`size-8 rounded-md text-xs font-bold transition-colors ${
                      idx === activeIdx
                        ? 'bg-surface-dark text-gold'
                        : 'bg-cream/70 text-ink hover:bg-cream'
                    }`}
                  >
                    {(idx + 1).toLocaleString('bn-BD')}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="min-w-0 flex-1 break-words text-xl font-bold leading-snug sm:text-2xl">
              {currentQuiz.prize_text}
            </p>
            <Trophy className="size-12 shrink-0 stroke-[1.4] text-ink/70 sm:size-14" aria-hidden="true" />
          </div>
        </div>

        <div className="px-5 py-6 sm:px-7 sm:py-7">
          <p className="break-words text-sm font-semibold text-muted-foreground">{currentQuiz.title}</p>
          <h3 id="quiz-question" className="mt-2 break-words text-lg font-bold leading-relaxed text-card-foreground sm:text-xl">
            {currentQuiz.question}
          </h3>

          {submittedResult ? (
            <div role="status" className="mt-5 border-t border-border pt-6 text-center">
              <CheckCircle2
                className={`mx-auto h-9 w-9 ${submittedResult.isCorrect ? 'text-whatsapp' : 'text-ink'}`}
              />
              <p className="mt-2 text-base font-bold text-card-foreground">
                {submittedResult.isCorrect
                  ? 'অভিনন্দন! আপনার উত্তরটি সঠিক হয়েছে!'
                  : 'আপনার উত্তর সফলভাবে জমা হয়েছে!'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {submittedResult.isCorrect
                  ? 'বিজয়ীদের সাথে এডমিন সরাসরি হোয়াটসঅ্যাপে যোগাযোগ করবেন।'
                  : 'অংশগ্রহণের জন্য ধন্যবাদ! পরবর্তী ফ্রী কুইজে আবার চেষ্টা করুন।'}
              </p>
            </div>
          ) : (
            <form onSubmit={handleQuizSubmit} className="mt-5">
              <div role="group" aria-labelledby="quiz-question" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {QUIZ_OPTIONS.map((opt) => {
                  const text = String(currentQuiz[opt.field] ?? '');
                  const selected = selectedOption === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedOption(opt.key)}
                      className={`flex h-auto min-h-16 items-center justify-start gap-3 whitespace-normal rounded-lg border-2 px-3.5 py-3 text-left text-base font-semibold transition-colors ${
                        selected
                          ? 'border-gold-border bg-gold/20 text-card-foreground'
                          : 'border-border bg-card text-card-foreground hover:border-gold-border hover:bg-gold/10'
                      }`}
                    >
                      <span
                        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-bold ${
                          selected ? 'bg-surface-dark text-gold' : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {selected ? <Check className="h-3.5 w-3.5" /> : opt.badge}
                      </span>
                      <span className="min-w-0 flex-1 break-words leading-relaxed">{text}</span>
                      <span
                        aria-hidden="true"
                        className={`size-4 shrink-0 rounded-full border-2 ${
                          selected ? 'border-gold-border bg-gold' : 'border-border'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-semibold text-card-foreground">
                  <span>আপনার নাম</span>
                  <input
                    type="text"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="আপনার নাম"
                    aria-label="আপনার নাম"
                    autoComplete="name"
                    required
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 font-normal text-ink focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-semibold text-card-foreground">
                  <span>হোয়াটসঅ্যাপ নাম্বার</span>
                  <input
                    type="tel"
                    value={participantPhone}
                    onChange={(e) => setParticipantPhone(e.target.value)}
                    placeholder="হোয়াটসঅ্যাপ নাম্বার"
                    aria-label="হোয়াটসঅ্যাপ নাম্বার"
                    autoComplete="tel"
                    required
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 font-normal text-ink focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-surface-dark px-5 text-base font-bold text-surface-dark-foreground transition-opacity hover:bg-surface-dark/90 disabled:opacity-60"
              >
                <Send className="size-4" aria-hidden="true" />
                {submitting ? 'জমা হচ্ছে...' : 'উত্তর জমা দিন'}
                <ArrowRight className="ml-auto size-4" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </article>
    </section>
  );
}

export function PublicHome({ data, onNavigate }: PublicHomeProps) {
  const { settings, agents, banners, links, quizzes } = data;
  const [activeCategory, setActiveCategory] = useState<AgentCategory>('master');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [complaintAgentCode, setComplaintAgentCode] = useState('');
  const tapState = useRef({ count: 0, lastTap: 0 });

  function scrollToSection(id: string) {
    setMenuOpen(false);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 140);
  }

  function handleLogoTap() {
    const now = Date.now();
    const count = now - tapState.current.lastTap < 2500 ? tapState.current.count + 1 : 1;
    tapState.current = { count, lastTap: now };
    if (count >= 5) {
      tapState.current = { count: 0, lastTap: 0 };
      onNavigate('/admin');
    }
  }

  function openComplaint(agentCode = '') {
    setComplaintAgentCode(agentCode);
    setComplaintOpen(true);
  }

  const socialLinks = links.filter((l) => l.link_group === 'social');
  const websiteLinks = links.filter((l) => l.link_group === 'website');
  const fabWaUrl = buildWhatsAppUrl(
    settings.floating_whatsapp_number,
    settings.floating_whatsapp_message
  );

  const rawHeroBanner = settings.hero_banner_url?.trim() ?? '';
  const heroBgUrl =
    rawHeroBanner.startsWith('/') || rawHeroBanner.startsWith('data:image/')
      ? rawHeroBanner
      : rawHeroBanner
        ? sanitizeExternalUrl(rawHeroBanner)
        : '';
  const resolvedHeroImg = heroBgUrl && heroBgUrl !== '#' ? heroBgUrl : HERO_CRICKET_IMAGE;

  return (
    <div data-site-theme={settings.theme_preset} className="min-h-screen overflow-x-hidden bg-cream text-ink">
      {/* Running Marquee Ticker */}
      <div className="overflow-hidden border-b border-gold-border/60 bg-gold-deep py-2.5 text-[15px] font-medium text-ink">
        <div className="ticker-track">
          <span className="whitespace-nowrap px-8">{settings.ticker_text}</span>
          <span className="whitespace-nowrap px-8" aria-hidden="true">
            {settings.ticker_text}
          </span>
        </div>
      </div>

      {/* Hero Header */}
      <header className="hero-gold-surface relative overflow-hidden border-b border-gold-border/50 pt-4 pb-9">
        <img
          src={resolvedHeroImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10 mix-blend-multiply"
        />

        <div className="relative mx-auto w-full max-w-xl px-4">
          <p className="text-center font-display text-[22px] font-bold text-brand-alert">
            {settings.admin_label}
          </p>

          <div className="mt-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleLogoTap}
              aria-label={settings.brand_name}
              className="inline-flex cursor-default items-center bg-transparent p-0 focus:outline-none"
            >
              <BrandLogo brandName={settings.brand_name} logoUrl={settings.logo_url} />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="মেনু খুলুন"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-gold-deep/40"
            >
              <Menu className="h-8 w-8" strokeWidth={2.1} />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mt-5 flex items-center rounded-full bg-card/95 px-4 py-2.5 shadow-sm ring-1 ring-ink/12 transition-shadow focus-within:ring-2 focus-within:ring-ink/45">
            <Search className="pointer-events-none mr-2.5 h-5 w-5 shrink-0 text-ink/70" strokeWidth={2.2} />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={settings.search_placeholder}
              aria-label="এজেন্ট খুঁজুন"
              className="w-full bg-transparent pr-7 text-[15.5px] font-medium text-ink placeholder:text-muted-foreground focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="সার্চ মুছুন"
                className="absolute right-3 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Hero Title & Badge */}
          <div className="mt-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-dark/90 px-3.5 py-1 text-xs font-bold text-gold shadow-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-whatsapp" />
              <span>যাচাইকৃত অফিসিয়াল তালিকা</span>
            </span>

            <h1 className="mt-3.5 text-[26px] font-bold leading-[1.32] text-ink sm:text-[31px]">
              {settings.hero_title}
            </h1>

            <p className="mx-auto mt-3.5 max-w-md text-[15px] font-semibold leading-relaxed text-ink">
              {settings.hero_subtitle}
            </p>
          </div>
        </div>
      </header>

      {/* Slide-out Navigation Drawer */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="সাইট মেনু"
          className="fixed inset-0 z-50 flex justify-end bg-black/70"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="h-full w-[290px] bg-cream p-6 text-ink shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <BrandLogo brandName={settings.brand_name} logoUrl={settings.logo_url} className="h-9" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="বন্ধ করুন"
                className="rounded-lg p-1.5 text-ink/70 hover:bg-gold/40 hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-6 flex flex-col gap-2 text-base font-semibold">
              <a
                href="#agent-list"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('agent-list');
                }}
                className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-gold/40"
              >
                এজেন্ট তালিকা
              </a>
              <a
                href="#free-quiz"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('free-quiz');
                }}
                className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-gold/40"
              >
                ফ্রী কুইজ
              </a>
              <a
                href="#customer-service"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('customer-service');
                }}
                className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-gold/40"
              >
                {settings.customer_service_title}
              </a>
              <a
                href="#complaint-section"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('complaint-section');
                }}
                className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-gold/40"
              >
                {settings.complaint_title}
              </a>
              <a
                href="#social-media"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('social-media');
                }}
                className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-gold/40"
              >
                অফিসিয়াল সোশ্যাল মিডিয়া
              </a>
              <a
                href="#website-links"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('website-links');
                }}
                className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-gold/40"
              >
                ওয়েবসাইট লিংকসমূহ
              </a>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main>
        <BannerCarousel banners={banners} />

        <AgentDirectory
          agents={agents}
          settings={settings}
          searchQuery={searchQuery}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onReportAgent={(code) => openComplaint(code)}
        />

        <FreeQuizSection quizzes={quizzes} />

        {/* Customer Service & Complaint Cards */}
        <section className="mx-auto w-full max-w-xl space-y-6 px-4 pb-12">
          <div
            id="customer-service"
            className="card-soft-shadow rounded-[28px] border border-gold-border/65 bg-gold p-7 sm:p-9"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-dark text-gold shadow-xs">
                <Headphones className="h-5 w-5" />
              </span>
              <h2 className="text-[24px] font-bold leading-snug text-ink sm:text-[26px]">
                {settings.customer_service_title}
              </h2>
            </div>
            <p className="mt-4 text-[16px] leading-[1.75] text-ink">{settings.customer_service_body}</p>
            <div className="mt-7">
              <a
                href={sanitizeExternalUrl(settings.customer_service_btn_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-[190px] items-center justify-center gap-2 rounded-full bg-surface-dark px-8 py-3.5 text-[16px] font-bold text-surface-dark-foreground shadow-sm transition-all hover:opacity-92 active:scale-[0.98]"
              >
                <span>{settings.customer_service_btn_text}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div
            id="complaint-section"
            className="card-dark-shadow relative overflow-hidden rounded-[28px] border border-surface-dark-foreground/10 bg-surface-dark p-7 text-surface-dark-foreground sm:p-9"
          >
            <img
              src={COMPLAINT_BELL_IMAGE}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/4 object-cover object-right opacity-35"
            />
            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold/18 text-gold ring-1 ring-gold/35">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <h2 className="text-[24px] font-bold leading-snug text-surface-dark-foreground sm:text-[26px]">
                  {settings.complaint_title}
                </h2>
              </div>
              <p className="mt-4 max-w-md text-[16px] leading-[1.75] text-surface-dark-foreground">
                {settings.complaint_body}
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => openComplaint('')}
                  className="inline-flex min-w-[185px] items-center justify-center rounded-full bg-gold px-8 py-3.5 text-[16px] font-bold text-ink shadow-sm transition-all hover:opacity-92 active:scale-[0.98]"
                >
                  {settings.complaint_btn_text}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Official Social Media Section */}
        <section id="social-media" className="mx-auto w-full max-w-xl px-5 pt-2 pb-14 text-center">
          <h2 className="text-[26px] font-bold leading-[1.35] text-ink sm:text-[30px]">
            {settings.social_heading}
          </h2>
          <p className="mt-5 text-[16px] font-bold leading-relaxed text-ink">
            {settings.social_subheading}
          </p>
          <p className="mt-5 text-[15.5px] leading-[1.85] text-ink">{settings.social_body}</p>

          <div className="mx-auto mt-8 flex max-w-[260px] flex-col gap-3.5">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={sanitizeExternalUrl(link.url)}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-[16px] font-bold shadow-sm transition-opacity hover:opacity-90 ${getSocialButtonClass(
                  link.platform
                )}`}
              >
                <SocialPlatformIcon platform={link.platform} />
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="website-links"
        className="border-t border-gold-border/60 bg-gold px-4 pt-10 pb-10 text-center"
      >
        <div className="mx-auto w-full max-w-md">
          <div className="mb-5 flex justify-center">
            <BrandLogo brandName={settings.brand_name} logoUrl={settings.logo_url} className="h-10" />
          </div>

          <h2 className="text-[21px] font-bold text-ink">{settings.footer_links_heading}</h2>

          <div className="mx-auto mt-6 flex max-w-[310px] flex-col gap-4">
            {websiteLinks.map((link) => (
              <a
                key={link.id}
                href={sanitizeExternalUrl(link.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink px-6 py-3.5 font-display text-[17px] font-semibold text-ink transition-colors hover:bg-ink hover:text-gold"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-5 w-5 shrink-0" strokeWidth={2.2} />
              </a>
            ))}
          </div>

          {settings.footer_safety_note.trim().length > 0 && (
            <div className="mx-auto mt-7 flex items-start gap-2.5 rounded-2xl border border-ink/15 bg-cream/65 px-4 py-3 text-left text-[13.5px] font-medium leading-relaxed text-ink">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-whatsapp" />
              <p>{settings.footer_safety_note}</p>
            </div>
          )}

          <div className="mt-7 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="উপরে যান"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink/55 text-ink transition-colors hover:bg-ink hover:text-gold"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp FAB */}
      {fabWaUrl !== '#' && (
        <a
          href={fabWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="হোয়াটসঅ্যাপ সাপোর্ট"
          className="whatsapp-fab fixed right-4 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-surface-dark-foreground transition-transform hover:scale-105"
        >
          <WhatsAppSvg className="h-6 w-6" />
        </a>
      )}

      <ComplaintModal
        open={complaintOpen}
        onOpenChange={setComplaintOpen}
        initialAgentCode={complaintAgentCode}
        directUrl={settings.complaint_btn_url}
      />
    </div>
  );
}
