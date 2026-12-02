import { ArrowRight, Clock, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

const REQUIREMENT_HIGHLIGHTS = [
  {
    icon: Layers,
    title: 'One request, multiple paths',
    detail: 'Receive offers to buy, rent, or book a local professional.',
  },
  {
    icon: Clock,
    title: 'Faster neighbourhood discovery',
    detail: 'Skip endless scrolling when you need something specific today.',
  },
  {
    icon: ShieldCheck,
    title: 'Compare options side by side',
    detail: 'Review local availability and responses before deciding.',
  },
];

export function NeedItNowSection() {
  return (
    <section className="py-6 sm:py-10 bg-[#F8F8F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#202020] bg-[#202020] px-6 py-12 text-[#FFFFFF] sm:px-12 sm:py-16 lg:px-16 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#C5A46D]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Need It Now</span>
              </div>

              <h2 className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#FFFFFF] leading-[1.14]">
                Can&apos;t find what you&apos;re looking for?
              </h2>

              <p className="mt-4 max-w-xl text-sm sm:text-base text-white/75 leading-relaxed">
                Tell your neighbourhood what you need. Explore local offers,
                rentals, and services that match your requirement.
              </p>

              <div className="mt-8">
                <Button to="/need-it-now" variant="accent" size="lg">
                  Post a Requirement
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-3.5">
                {REQUIREMENT_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-lg border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#C5A46D] shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-[#FFFFFF]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-white/65 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
