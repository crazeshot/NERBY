import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useNeedItNow } from '../context/NeedItNowContext';
import { REGULATED_SERVICE_CATEGORIES } from '../data/needItNowConfig';
import {
  formatRequirementBudget,
  getFulfilmentLabel,
  getUrgencyLabel,
} from '../lib/needItNowHelpers';
import { Button } from '../components/ui/Button';
import { OfferComparison } from '../components/need-it-now/OfferComparison';
import { OfferForm } from '../components/need-it-now/OfferForm';
import { RequirementNotFound } from '../components/need-it-now/RequirementNotFound';

export function RequirementDetails() {
  const { id } = useParams();
  const { getRequirementById, getOffersForRequirement, addDemoOffer } =
    useNeedItNow();
  const [offerModalOpen, setOfferModalOpen] = useState(false);

  const requirement = getRequirementById(id);

  if (!requirement) {
    return <RequirementNotFound requirementId={id} />;
  }

  const offers = getOffersForRequirement(requirement.id);
  const isRegulatedService =
    requirement.type === 'service' &&
    REGULATED_SERVICE_CATEGORIES.has(requirement.category);

  return (
    <div className="bg-[#F8F8F6] min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#777777]">
            <li>
              <Link to="/" className="hover:text-[#202020] transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li>
              <Link
                to="/need-it-now"
                className="hover:text-[#202020] transition-colors"
              >
                Need It Now
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li
              aria-current="page"
              className="font-medium text-[#202020] truncate max-w-[240px] sm:max-w-md"
            >
              {requirement.title}
            </li>
          </ol>
        </nav>

        {/* Requirement Header & Summary Card */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-xs font-medium text-[#202020]">
                    {requirement.category}
                  </span>
                  <span className="rounded-md border border-[#C5A46D]/40 bg-[#C5A46D]/10 px-2.5 py-1 text-xs font-medium text-[#A98750]">
                    {getFulfilmentLabel(requirement.fulfilmentPreference)}
                  </span>
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 uppercase">
                    {requirement.status || 'open'}
                  </span>
                </div>

                <span className="rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-[11px] font-medium text-[#777777]">
                  {requirement.isLocalDemo ? 'Local Demo' : 'Sample Requirement'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
                {requirement.title}
              </h1>

              <p className="text-sm sm:text-base text-[#777777] leading-relaxed">
                {requirement.description}
              </p>

              {requirement.image && (
                <div className="pt-2">
                  <img
                    src={requirement.image}
                    alt={requirement.title}
                    className="max-h-72 w-full sm:w-auto rounded-xl object-cover border border-[#E9E8E3]"
                  />
                </div>
              )}

              {isRegulatedService && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-4 text-xs text-[#777777]">
                  <ShieldAlert
                    className="w-4 h-4 text-[#A98750] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">
                    Safety note: Credential and licensing verification checks
                    for {requirement.category} providers are not active in this
                    frontend demonstration.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Right sidebar: Key specs + Send an Offer CTA */}
          <div className="lg:col-span-4 space-y-5">
            <aside className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 shadow-[0_2px_12px_rgba(32,32,32,0.03)] space-y-5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                  Budget
                </p>
                <p className="mt-1 text-xl font-semibold text-[#202020]">
                  {formatRequirementBudget(requirement)}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#E9E8E3] text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs text-[#777777]">Neighbourhood</p>
                    <p className="font-medium text-[#202020]">
                      {requirement.location?.area}, {requirement.location?.city}
                    </p>
                    {requirement.location?.radius && (
                      <p className="text-xs text-[#777777] mt-0.5">
                        Radius preference: {requirement.location.radius}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock
                    className="w-4 h-4 text-[#777777] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs text-[#777777]">Urgency</p>
                    <p className="font-medium text-[#202020]">
                      {getUrgencyLabel(requirement.urgency)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setOfferModalOpen(true)}
                  className="w-full"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Send an Offer
                </Button>

                <Button
                  to="/need-it-now"
                  variant="secondary"
                  size="md"
                  className="w-full"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  All Requests
                </Button>
              </div>

              <div className="flex items-start gap-2 pt-3 border-t border-[#E9E8E3] text-[11px] text-[#777777]">
                <Lock className="w-3.5 h-3.5 text-[#A98750] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  Exact street address and personal contact details are never
                  displayed publicly.
                </p>
              </div>
            </aside>
          </div>
        </div>

        {/* Offer Comparison */}
        <OfferComparison offers={offers} requirement={requirement} />
      </div>

      <OfferForm
        requirement={requirement}
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        onSubmitOffer={addDemoOffer}
      />
    </div>
  );
}
