import { useEffect, useState } from 'react';
import { APIProvider, Map, useMap } from '@vis.gl/react-google-maps';
import { MapPinOff } from 'lucide-react';
import { DEFAULT_MAP_CENTER } from '../../lib/locationUtils';

function ViewportFitter({ fitPoints }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !window.google?.maps || !fitPoints || fitPoints.length === 0) {
      return;
    }

    if (fitPoints.length === 1) {
      map.panTo(fitPoints[0]);
      if ((map.getZoom() || 0) < 13) {
        map.setZoom(13);
      }
      return;
    }

    const bounds = new window.google.maps.LatLngBounds();
    fitPoints.forEach((pt) => bounds.extend(pt));
    map.fitBounds(bounds, { top: 48, right: 48, bottom: 48, left: 48 });
  }, [map, fitPoints]);

  return null;
}

export function GoogleMap({
  center = DEFAULT_MAP_CENTER,
  zoom = 12,
  fitPoints = [],
  onMapClick,
  className = 'h-[420px] w-full',
  children,
}) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    const previousHandler = window.gm_authFailure;
    window.gm_authFailure = () => {
      setAuthError(true);
    };
    return () => {
      window.gm_authFailure = previousHandler;
    };
  }, []);

  if (!apiKey || authError) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] px-6 py-12 text-center ${className}`}
        role="status"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] text-[#A98750]">
          <MapPinOff className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-[#202020]">
          {authError
            ? 'Google Maps authentication failed'
            : 'Google Maps API key not configured'}
        </h3>
        <p className="mt-2 max-w-md text-xs sm:text-sm text-[#777777] leading-relaxed">
          {authError
            ? 'Verify that Maps JavaScript API is enabled and your HTTP referrer restrictions allow this origin.'
            : 'Set VITE_GOOGLE_MAPS_API_KEY in frontend/.env to load the interactive Google Map. List filtering and manual location selection continue to work.'}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] ${className}`}
    >
      <APIProvider
        apiKey={apiKey}
        onError={() => setAuthError(true)}
      >
        <Map
          defaultCenter={center}
          defaultZoom={zoom}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={true}
          onClick={onMapClick}
          style={{ width: '100%', height: '100%' }}
        >
          <ViewportFitter fitPoints={fitPoints} />
          {children}
        </Map>
      </APIProvider>
    </div>
  );
}
