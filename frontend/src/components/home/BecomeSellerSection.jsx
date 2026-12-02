import { ArrowRight, Store } from 'lucide-react';
import { SELLER_PILLARS } from '../../data/homeContent';
import { Button } from '../ui/Button';

export function BecomeSellerSection() {
  return (
    <section className="py-16 sm:py-24 bg-[#F8F8F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-10 lg:p-14 shadow-[0_4px_24px_rgba(32,32,32,0.03)]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-1 text-xs font-medium text-[#A98750]">
                <Store className="w-3.5 h-3.5" aria-hidden="true" />
                <span>For Sellers, Hosts &amp; Professionals</span>
              </div>

              <h2 className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#202020] leading-tight">
                Have something to sell, rent, or offer?
              </h2>

              <p className="mt-4 text-sm sm:text-base text-[#777777] leading-relaxed">
                Turn your products, useful items, or skills into opportunities.
                Reach people in your neighbourhood with NEARBY.
              </p>

              <div className="mt-8">
                <Button to="/become-seller" variant="primary" size="lg">
                  Become a Seller
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3.5">
              {SELLER_PILLARS.map((pillar) => (
                <div
                  key={pillar.label}
                  className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-5 transition-colors duration-150 hover:border-[#C5A46D]/60"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A98750]">
                    {pillar.label}
                  </p>
                  <h3 className="mt-1.5 text-sm sm:text-base font-semibold text-[#202020]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#777777] leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
