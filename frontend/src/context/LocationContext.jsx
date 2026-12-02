import { createContext, useContext, useState } from 'react';

export const DEFAULT_LOCATION_PLACEHOLDER = 'Select location';

export const PREVIEW_LOCATION_OPTIONS = [
  { id: 'downtown', label: 'Central District (Preview)' },
  { id: 'northside', label: 'North Neighbourhood (Preview)' },
  { id: 'westend', label: 'Westside Quarter (Preview)' },
];

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  // Defaults to an explicit placeholder; never fabricates user location or auto-requests geolocation.
  const [selectedLocation, setSelectedLocation] = useState('');

  const displayLocation = selectedLocation || DEFAULT_LOCATION_PLACEHOLDER;

  return (
    <LocationContext.Provider
      value={{
        selectedLocation,
        displayLocation,
        setSelectedLocation,
        clearLocation: () => setSelectedLocation(''),
        options: PREVIEW_LOCATION_OPTIONS,
        isPlaceholder: !selectedLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationContext must be used within LocationProvider');
  }
  return context;
}
