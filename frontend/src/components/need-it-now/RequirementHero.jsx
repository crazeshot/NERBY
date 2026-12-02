import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Layers,
  Package,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { Button } from '../ui/Button';

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Describe your need.',
    detail: 'Share what you are looking for, your preferred fulfilment, and budget.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Receive local offers.',
    detail: 'Nearby sellers, rental owners, and service providers respond directly.',
    icon: BellRing,
  },
  {
    step: '03',
    title: 'Compare and choose.',
    detail: 'Evaluate purchase prices, rental options, and quotes side by side.',
    icon: CheckCircle2,
  },
];

const FULFILMENT_PATHS = [
  {
    title: 'Buy',
    description: 'Find new or pre-owned products.',
    icon: ShoppingBag,
  },
  {
    title: 'Rent',
    description: 'Access something without purchasing it.',
    icon: Package,
  },
  {
    title: 'Services',
    description: 'Find local professionals who can help.',
    icon: Wrench,
  },
];

export function RequirementHero({ exampleRequirements = [], onExploreRequests }) {
  return (
    <div>
      {/* Hero Banner */}
      <section className="border-b border-[#E9E8E3] bg-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-1.5 text-xs font-medium text-[#A98750]">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Need It Now</span>
            </div>

            <h1 className="mt-6 text-3xl sm:text-5xl font-semibold tracking-tight text-[#202020] leading-[1.1]">
              Tell us what you need. We&apos;ll help you find it nearby.
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-lg text-[#777777] leading-relaxed">
              Describe what you&apos;re looking for, set your budget and explore
              options from people and professionals around your neighbourhood.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button to="/need-it-now/new" variant="primary" size="lg">
                Post a Requirement
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={onExploreRequests}
              >
                Explore Requests
              </Button>
            </div>
          </div>

          {/* 3-Step Process */}
          <div className="mt-14 pt-12 border-t border-[#E9E8E3] grid grid-cols-1 gap-5 md:grid-cols-3">
            {PROCESS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.14em] text-[#A98750]">
                      STEP {item.step}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020]">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-[#202020]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#777777] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Fulfilment Possibilities */}
      <section className="border-b border-[#E9E8E3] bg-[#F8F8F6] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              Flexible Fulfilment
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#202020]">
              One requirement, three ways your neighbourhood can help
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {FULFILMENT_PATHS.map((path) => {
              const Icon = path.icon;
              return (
                <div
                  key={path.title}
                  className="rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_1px_2px_rgba(32,32,32,0.03)]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] text-[#202020]">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#202020]">
                    {path.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#777777] leading-relaxed">
                    {path.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Demonstration Examples */}
          {exampleRequirements.length > 0 && (
            <div className="mt-12 rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
                <div>
                  <h3 className="text-base font-semibold text-[#202020]">
                    Example Requirements
                  </h3>
                  <p className="text-xs text-[#777777]">
                    Demonstration content showing how neighbours describe needs.
                  </p>
                </div>
                <span className="self-start sm:self-auto rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-[11px] font-medium text-[#777777]">
                  Demonstration Examples
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {exampleRequirements.slice(0, 4).map((example) => (
                  <Link
                    key={example.id}
                    to={`/need-it-now/${example.id}`}
                    className="group flex flex-col justify-between rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 transition-colors hover:border-[#C5A46D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
                  >
                    <div>
                      <span className="text-[11px] font-medium text-[#A98750]">
                        {example.category}
                      </span>
                      <p className="mt-1 text-sm font-medium text-[#202020] group-hover:text-[#A98750] transition-colors">
                        {example.title}
                      </p>
                    </div>
                    <span className="mt-3 text-xs text-[#777777]">
                      View demo &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
