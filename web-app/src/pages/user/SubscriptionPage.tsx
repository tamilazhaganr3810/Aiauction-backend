import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingCart } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const FEATURES = ['Unlimited Auctions', 'AI Visual Search', 'No Ads'];

export function SubscriptionPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  return (
    <div className="min-h-screen bg-[#0E0E10] text-white flex flex-col justify-center px-6 py-10 sm:px-10">
      <div className="w-full max-w-5xl mx-auto">
        {/* Top Bar */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2.5 text-sm font-semibold text-neutral-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to AI Auction</span>
          </button>
        </div>

        {/* 2-Column Desktop Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Overview & Benefits */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center shadow-lg">
              <ShoppingCart className="w-9 h-9 text-[#D4AF37]" strokeWidth={1.8} />
            </div>

            <h1 className="mt-6 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              AI Auction Premium
            </h1>

            <p className="mt-3 text-base sm:text-lg text-[#9E9EA7] max-w-xl leading-relaxed">
              Unlock verified auctions, AI visual search and premium access
            </p>

            <ul className="mt-8 space-y-4">
              {FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-3.5">
                  <span className="w-6 h-6 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-[#D4AF37]" strokeWidth={2.8} />
                  </span>
                  <span className="text-base font-semibold text-white">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Pricing & Action Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#16161A] border border-[#D4AF37]/30 p-8 sm:p-10 shadow-2xl flex flex-col items-center text-center">
              <span className="px-3.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold tracking-wider uppercase">
                Monthly Plan
              </span>

              <div className="mt-6 text-3xl sm:text-4xl font-bold text-[#D4AF37]">
                ₹100 / Month
              </div>

              <p className="mt-2 text-sm text-[#9E9EA7]">
                Cancel anytime. Instant access to all premium tools.
              </p>

              <button
                type="button"
                onClick={() => showToast('Premium subscription selected (₹100/Month)', 'success')}
                className="mt-8 w-full h-14 rounded-full bg-white text-black font-bold text-base hover:bg-white/90 transition-colors"
              >
                Start Premium
              </button>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="mt-4 py-2 px-4 text-xs font-bold tracking-widest uppercase text-[#8E8E93] hover:text-white transition-colors"
              >
                MAYBE LATER
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
