import { createContext, useContext, useMemo, useState } from 'react';
import { SAMPLE_REQUIREMENTS } from '../data/requirements';
import { SAMPLE_OFFERS } from '../data/offers';
import {
  loadLocalDemoOffers,
  loadLocalDemoRequirements,
  saveLocalDemoOffers,
  saveLocalDemoRequirements,
} from '../lib/needItNowStorage';

const NeedItNowContext = createContext(null);

export function NeedItNowProvider({ children }) {
  // Keep user-created local demonstration records cleanly separated from static sample records.
  const [localRequirements, setLocalRequirements] = useState(() =>
    loadLocalDemoRequirements()
  );
  const [localOffers, setLocalOffers] = useState(() => loadLocalDemoOffers());

  const allRequirements = useMemo(
    () => [...localRequirements, ...SAMPLE_REQUIREMENTS],
    [localRequirements]
  );

  const allOffers = useMemo(
    () => [...localOffers, ...SAMPLE_OFFERS],
    [localOffers]
  );

  const addDemoRequirement = (payload) => {
    const newRequirement = {
      ...payload,
      id: `demo-need-${Date.now()}`,
      status: 'open',
      postedAt: 'Just now (Local demo)',
      isLocalDemo: true,
      addedOrder: Date.now(),
    };

    const updated = [newRequirement, ...localRequirements];
    setLocalRequirements(updated);
    saveLocalDemoRequirements(updated);
    return newRequirement;
  };

  const addDemoOffer = (payload) => {
    const newOffer = {
      ...payload,
      id: `demo-offer-${Date.now()}`,
      providerName: payload.providerName?.trim() || 'Demo Provider (Local)',
      isLocalDemo: true,
    };

    const updated = [newOffer, ...localOffers];
    setLocalOffers(updated);
    saveLocalDemoOffers(updated);
    return newOffer;
  };

  const getRequirementById = (id) =>
    allRequirements.find((req) => req.id === id) || null;

  const getOffersForRequirement = (requirementId) =>
    allOffers.filter((offer) => offer.requirementId === requirementId);

  return (
    <NeedItNowContext.Provider
      value={{
        sampleRequirements: SAMPLE_REQUIREMENTS,
        localRequirements,
        allRequirements,
        allOffers,
        addDemoRequirement,
        addDemoOffer,
        getRequirementById,
        getOffersForRequirement,
      }}
    >
      {children}
    </NeedItNowContext.Provider>
  );
}

export function useNeedItNow() {
  const context = useContext(NeedItNowContext);
  if (!context) {
    throw new Error('useNeedItNow must be used within NeedItNowProvider');
  }
  return context;
}
