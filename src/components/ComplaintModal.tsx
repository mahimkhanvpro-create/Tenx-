import { Send, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { sanitizeExternalUrl } from '../data/defaults';
import { submitComplaint } from '../lib/siteService';
import { useToast } from './ToastProvider';

interface ComplaintModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialAgentCode?: string;
  directUrl?: string;
}

export function WhatsAppSvg({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0 fill-current`} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 19.05 4.9 9.84 9.84 0 0 0 12.04 2Zm5.8 14.07c-.24.69-1.42 1.32-1.97 1.4-.51.07-1.15.1-1.85-.12a16.8 16.8 0 0 1-1.69-.62c-2.97-1.28-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.33.02.53-.1.2-.15.32-.3.49-.15.18-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.47.12.64-.08.17-.2.74-.86.94-1.16.2-.3.39-.25.67-.15.27.1 1.73.82 2.02.97.3.15.49.22.56.34.08.13.08.73-.17 1.42Z" />
    </svg>
  );
}

export function ComplaintModal({
  open,
  onOpenChange,
  initialAgentCode = '',
  directUrl = '',
}: ComplaintModalProps) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [agentCode, setAgentCode] = useState(initialAgentCode);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setAgentCode(initialAgentCode);
    }
  }, [open, initialAgentCode]);

  if (!open) return null;

  const safeDirectUrl = sanitizeExternalUrl(directUrl);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }
    if (phone.trim().length < 6) {
      toast.error('সঠিক হোয়াটসঅ্যাপ বা ফোন নাম্বার লিখুন।');
      return;
    }
    if (message.trim().length < 5) {
      toast.error('আপনার অভিযোগটি বিস্তারিত লিখুন।');
      return;
    }
    setSubmitting(true);
    try {
      await submitComplaint({
        reporter_name: name.trim(),
        reporter_phone: phone.trim(),
        agent_code: agentCode.trim() || undefined,
        message: message.trim(),
      });
      toast.success('আপনার অভিযোগটি সফলভাবে জমা হয়েছে। এডমিন শীঘ্রই যোগাযোগ করবেন।');
      setName('');
      setPhone('');
      setAgentCode('');
      setMessage('');
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'অভিযোগ জমা দেওয়া যায়নি।');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complaint-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="বন্ধ করুন"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="complaint-modal-title" className="text-xl font-bold text-ink">
          অভিযোগ দায়ের করুন
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          এজেন্ট বা লেনদেন সংক্রান্ত যেকোনো সমস্যা নিচে লিখে জমা দিন।
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="space-y-1.5">
            <label htmlFor="complaint-name" className="block text-sm font-semibold text-ink">
              আপনার নাম
            </label>
            <input
              id="complaint-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="আপনার পূর্ণ নাম লিখুন"
              required
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="complaint-phone" className="block text-sm font-semibold text-ink">
                হোয়াটসঅ্যাপ / ফোন নাম্বার
              </label>
              <input
                id="complaint-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                required
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="complaint-agent" className="block text-sm font-semibold text-ink">
                এজেন্ট আইডি (ঐচ্ছিক)
              </label>
              <input
                id="complaint-agent"
                type="text"
                value={agentCode}
                onChange={(e) => setAgentCode(e.target.value)}
                placeholder="যেমন: 488"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="complaint-msg" className="block text-sm font-semibold text-ink">
              অভিযোগের বিবরণ
            </label>
            <textarea
              id="complaint-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="আপনার সমস্যার বিস্তারিত লিখুন..."
              required
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface-dark px-5 text-sm font-bold text-surface-dark-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'জমা হচ্ছে...' : 'অভিযোগ জমা দিন'}
            </button>

            {safeDirectUrl !== '#' && (
              <a
                href={safeDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-2.5 text-sm font-semibold text-surface-dark-foreground transition-opacity hover:opacity-90"
              >
                <WhatsAppSvg className="h-4 w-4" />
                সরাসরি হোয়াটসঅ্যাপে অভিযোগ করুন
              </a>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
