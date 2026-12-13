import { signInWithPopup } from 'firebase/auth';
import { ArrowLeft, LogIn, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_SETTINGS, PRIMARY_ADMIN_EMAIL } from '../data/defaults';
import { auth, googleProvider } from '../lib/firebase';
import { BrandLogo } from './BrandLogo';
import { useToast } from './ToastProvider';

interface AdminAuthProps {
  onSuccess: () => void;
  onBackHome: () => void;
}

export function AdminAuth({ onSuccess, onBackHome }: AdminAuthProps) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function handleGoogleLogin() {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success('সফলভাবে লগইন হয়েছে!');
      onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'লগইন করা যায়নি।';
      if (msg.includes('popup-closed-by-user')) {
        toast.error('লগইন পপআপ বন্ধ করা হয়েছে। আবার চেষ্টা করুন।');
      } else {
        toast.error('লগইন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12 text-ink">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-gold-border/60 bg-card shadow-xl">
        <div className="hero-gold-surface border-b border-gold-border/50 px-6 py-7 text-center">
          <div className="flex justify-center">
            <BrandLogo brandName={DEFAULT_SETTINGS.brand_name} />
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-dark px-3.5 py-1 text-xs font-bold text-gold">
            <ShieldCheck className="h-3.5 w-3.5 text-whatsapp" />
            এডমিন কন্ট্রোল প্যানেল
          </p>
        </div>

        <div className="p-7 text-center">
          <h1 className="text-xl font-bold text-ink">এডমিন প্যানেলে লগইন করুন</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            সাইটের লোগো, ব্যানার, এজেন্ট তালিকা, ফ্রী কুইজ, লিংক এবং সব টেক্সট পরিবর্তন করতে অনুমোদিত Google একাউন্ট (
            <span className="font-semibold text-ink">{PRIMARY_ADMIN_EMAIL}</span>) দিয়ে লগইন করুন।
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGoogleLogin()}
            className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-surface-dark px-6 text-sm font-bold text-surface-dark-foreground shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4 text-gold" />
            <span>{loading ? 'লগইন হচ্ছে...' : 'Google দিয়ে এডমিন লগইন করুন'}</span>
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border bg-secondary/50 px-5 text-sm font-semibold text-ink transition-colors hover:bg-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>মূল সাইটে ফিরে যান</span>
          </button>
        </div>
      </div>
    </div>
  );
}
