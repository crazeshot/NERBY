import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useNeedItNow } from '../context/NeedItNowContext';
import { filterAndSortRequirements } from '../lib/needItNowHelpers';
import { RequirementHero } from '../components/need-it-now/RequirementHero';
import { RequirementFilters } from '../components/need-it-now/RequirementFilters';
import { RequirementCard } from '../components/need-it-now/RequirementCard';
import { EmptyState } from '../components/marketplace/EmptyState';
import { Button } from '../components/ui/Button';

export function NeedItNow() {
  const { sampleRequirements, allRequirements, getOffersForRequirement } =
    useNeedItNow();

  const [category, setCategory] = useState('All');
  const [fulfilment, setFulfilment] = useState('all');
  const [budget, setBudget] = useState('all');
  const [urgency, setUrgency] = useState('all');
  const [area, setArea] = useState('All');
  const [sortBy, setSortBy] = useState('recent');

  const areaOptions = useMemo(() => {
    const areas = allRequirements
      .map((req) => req.location?.area)
      .filter(Boolean);
    return Array.from(new Set(areas));
  }, [allRequirements]);

  const filteredRequirements = useMemo(() => {
    return filterAndSortRequirements(allRequirements, {
      category,
      fulfilment,
      budget,
      urgency,
      area,
      sortBy,
    });
  }, [allRequirements, category, fulfilment, budget, urgency, area, sortBy]);

  const hasActiveFilters =
    category !== 'All' ||
    fulfilment !== 'all' ||
    budget !== 'all' ||
    urgency !== 'all' ||
    area !== 'All' ||
    sortBy !== 'recent';

  const handleClearFilters = () => {
    setCategory('All');
    setFulfilment('all');
    setBudget('all');
    setUrgency('all');
    setArea('All');
    setSortBy('recent');
  };

  const scrollToDiscovery = () => {
    document
      .getElementById('open-requests')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F8F8F6] min-h-screen">
      <RequirementHero
        exampleRequirements={sampleRequirements}
        onExploreRequests={scrollToDiscovery}
      />

      {/* Open Requests Discovery Interface */}
      <section
        id="open-requests"
        className="scroll-mt-20 py-14 sm:py-20 bg-[#F8F8F6]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
                Request Discovery
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
                Open Neighbourhood Requirements
              </h2>
              <p className="mt-1.5 text-sm text-[#777777]">
                Sample requests and your local browser demo submissions. Providers
                can browse requirements and test submitting demonstration offers.
              </p>
            </div>

            <Button to="/need-it-now/new" variant="primary" size="md" className="self-start sm:self-auto">
              Post a Requirement
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>

          <RequirementFilters
            category={category}
            onCategoryChange={setCategory}
            fulfilment={fulfilment}
            onFulfilmentChange={setFulfilment}
            budget={budget}
            onBudgetChange={setBudget}
            urgency={urgency}
            onUrgencyChange={setUrgency}
            area={area}
            onAreaChange={setArea}
            areaOptions={areaOptions}
            sortBy={sortBy}
            onSortChange={setSortBy}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            resultCount={filteredRequirements.length}
          />

          {filteredRequirements.length === 0 ? (
            <EmptyState
              title="No matching requirements found"
              description="Try adjusting your category, budget, urgency, or area filters."
              onClearFilters={handleClearFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredRequirements.map((req) => {
                const offersForReq = getOffersForRequirement(req.id);
                return (
                  <RequirementCard
                    key={req.id}
                    requirement={req}
                    offerCount={offersForReq.length}
                  />
                );
              })}
            </div>
          )}

          <p className="pt-2 text-xs text-[#777777]">
            Need something specific?{' '}
            <Link
              to="/need-it-now/new"
              className="font-medium text-[#202020] underline underline-offset-4 hover:text-[#A98750]"
            >
              Post a demonstration requirement
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
