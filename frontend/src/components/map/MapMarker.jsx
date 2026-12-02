import { Marker } from '@vis.gl/react-google-maps';

function buildPinSvgDataUri(fillColor, innerDotColor, isSelected) {
  const scale = isSelected ? 1.18 : 1;
  const width = Math.round(32 * scale);
  const height = Math.round(42 * scale);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 32 42" fill="none">
      <path d="M16 1C7.716 1 1 7.716 1 16C1 26.8 16 40.5 16 40.5C16 40.5 31 26.8 31 16C31 7.716 24.284 1 16 1Z" fill="${fillColor}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="16" cy="16" r="5.5" fill="${innerDotColor}"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const PIN_STYLES = {
  sale: { fill: '#202020', dot: '#C5A46D' },
  rental: { fill: '#C5A46D', dot: '#202020' },
  service: { fill: '#2F5D50', dot: '#FFFFFF' },
};

export function MapMarker({ listing, isSelected, onClick }) {
  const lat = Number(listing.approximate_latitude);
  const lng = Number(listing.approximate_longitude);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

  const listingType = listing.listing_type || listing.type || 'sale';
  const style = PIN_STYLES[listingType] || PIN_STYLES.sale;
  const iconUrl = buildPinSvgDataUri(style.fill, style.dot, isSelected);

  return (
    <Marker
      position={{ lat, lng }}
      title={`${listing.title} (${listing.public_location || listing.location || ''})`}
      icon={iconUrl}
      zIndex={isSelected ? 100 : 10}
      onClick={() => onClick?.(listing)}
    />
  );
}

export function UserLocationMarker({ coordinates }) {
  if (!coordinates) return null;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" fill="#C5A46D" fill-opacity="0.28"/>
      <circle cx="12" cy="12" r="6" fill="#202020" stroke="#FFFFFF" stroke-width="2"/>
    </svg>
  `.trim();

  return (
    <Marker
      position={{ lat: Number(coordinates.lat), lng: Number(coordinates.lng) }}
      title="Your current area"
      icon={`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`}
      zIndex={50}
    />
  );
}
