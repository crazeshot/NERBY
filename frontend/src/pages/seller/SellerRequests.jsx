import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Clock, Info, MapPin } from 'lucide-react';
import { useNeedItNow } from '../../context/NeedItNowContext';
import { fetchSellerRequests } from '../../services/sellerApi';
import {
  formatRequirementBudget,
  getFulfilmentLabel,
  getUrgencyLabel,
} from '../../lib/needItNowHelpers';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { LoadingState } from '../../components/ui/LoadingState';

function isEligibleForCapabilities(req, profile) {
  if (!profile) return true;
  if (req.type === 'service') return profile.can_offer_services;
  if (req.fulfilmentPreference === 'buy') return profile.can_sell_products;
  if (req.fulfilmentPreference === 'rent') return profile.can_rent_items;
  if (req.fulfilmentPreference === 'either') {
    return profile.can_sell_products || profile.can_rent_items;
  }
  return true;
}

export function SellerRequests() {
  const { sampleRequirements } = useNeedItNow();
  const [backendInfo, setBackendInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await fetchSellerRequests();
        if (active) setBackendInfo(data);
      } catch {
        // Fallback info
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SellerLayout
      title="Need It Now Requests"
      subtitle="Browse neighbourhood requirements aligned with your active seller capabilities."
    >
      {({ profile }) => {
        const eligibleRequests = sampleRequirements.filter((req) =>
          isEligibleForCapabilities(req, profile)
        );

        return loading ? (
          <LoadingState label="Checking Need It Now requests..." />
        ) : (
          <div className="space-y-6">
            <div className="flex items-start gap-3 rounded-xl border border-[#E9E8E3] bg-[#FFFFFF] p-4 text-xs sm:text-sm text-[#777777]">
              <Info
                className="w-4 h-4 text-[#A98750] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                {backendInfo?.message ||
                  'Backend Need It Now offer submission is not implemented yet. Below are Part 5 demonstration requests matching your capabilities; private customer contact details are never exposed.'}
              </p>
            </div>

            {eligibleRequests.length === 0 ? (
              <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-8 text-center space-y-2">
                <BellRing
                  className="w-6 h-6 text-[#A98750] mx-auto"
                  aria-hidden="true"
                />
                <h2 className="text-base font-semibold text-[#202020]">
                  No matching demonstration requests
                </h2>
                <p className="text-sm text-[#777777]">
                  Enable additional capabilities in Profile &amp; Settings to
                  see other request types.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {eligibleRequests.map((req) => (
                  <article
                    key={req.id}
                    className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-5 space-y-4 shadow-[0_1px_2px_rgba(32,32,32,0.03)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-[11px] font-medium text-[#202020]">
                          {req.category}
                        </span>
                        <span className="rounded-md border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-2.5 py-1 text-[11px] font-medium text-[#A98750]">
                          {getFulfilmentLabel(req.fulfilmentPreference)}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium uppercase tracking-wider text-[#777777]">
                        Sample Demo
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-[#202020]">
                        {req.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#777777] line-clamp-2">
                        {req.description}
                      </p>
                    </div>

                    <div className="rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-xs">
                      <span className="text-[#777777]">Budget: </span>
                      <span className="font-semibold text-[#202020]">
                        {formatRequirementBudget(req)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E9E8E3] text-xs text-[#777777]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                        {req.location?.area}, {req.location?.city}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {getUrgencyLabel(req.urgency)}
                      </span>
                    </div>

                    <div className="pt-1">
                      <Link
                        to={`/need-it-now/${req.id}`}
                        className="text-xs font-medium text-[#202020] hover:text-[#A98750] underline underline-offset-4"
                      >
                        View requirement &rarr;
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        );
      }}
    </SellerLayout>
  );
}
