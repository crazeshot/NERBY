import { HOW_IT_WORKS_STEPS } from '../../data/homeContent';
import { SectionHeading } from '../common/SectionHeading';

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-[#E9E8E3] bg-[#F8F8F6] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How NEARBY Works"
          title="Built for simple local exchange"
          description="Three straightforward steps from search to neighbourhood fulfilment."
        />

        <div className="mt-10 sm:mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="flex flex-col justify-between rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.14em] text-[#A98750]">
                      STEP {step.number}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] text-[#202020]">
                      <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                  </div>

                  <h3 className="mt-6 text-lg font-semibold tracking-tight text-[#202020]">
                    {step.title}
                  </h3>

                  <p className="mt-2.5 text-sm text-[#777777] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
