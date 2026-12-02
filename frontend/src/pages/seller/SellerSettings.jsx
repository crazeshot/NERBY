import { useEffect, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, ImagePlus, Plus, User, X } from 'lucide-react';
import { extractApiErrorMessage } from '../../lib/api';
import {
  fetchSellerProfile,
  updateSellerProfile,
} from '../../services/sellerApi';
import { SellerLayout } from '../../components/seller/SellerLayout';
import { LocationPicker } from '../../components/map/LocationPicker';
import { LoadingState } from '../../components/ui/LoadingState';
import { Button } from '../../components/ui/Button';

const CAPABILITY_LABELS = [
  { key: 'can_sell_products', label: 'Sell Products' },
  { key: 'can_rent_items', label: 'Rent Out Items' },
  { key: 'can_offer_services', label: 'Offer Services' },
];

export function SellerSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');
  const [structuredLocation, setStructuredLocation] = useState({
    address: '',
    locality: '',
    city: '',
    state: '',
    postal_code: '',
    latitude: '',
    longitude: '',
    service_radius_km: '',
  });
  const [serviceAreas, setServiceAreas] = useState([]);
  const [serviceAreaInput, setServiceAreaInput] = useState('');
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [newProfileImage, setNewProfileImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [capabilities, setCapabilities] = useState({
    can_sell_products: false,
    can_rent_items: false,
    can_offer_services: false,
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await fetchSellerProfile();
        if (!active || !data.profile) return;
        const p = data.profile;
        setDisplayName(p.display_name || '');
        setDescription(p.description || '');
        setPhoneNumber(p.phone_number || '');
        setLocation(p.location || '');
        setStructuredLocation({
          address: p.address || '',
          locality: p.locality || '',
          city: p.city || '',
          state: p.state || '',
          postal_code: p.postal_code || '',
          latitude:
            p.latitude !== null && p.latitude !== undefined
              ? String(p.latitude)
              : '',
          longitude:
            p.longitude !== null && p.longitude !== undefined
              ? String(p.longitude)
              : '',
          service_radius_km:
            p.service_radius_km !== null && p.service_radius_km !== undefined
              ? String(p.service_radius_km)
              : '',
        });
        setServiceAreas(Array.isArray(p.service_areas) ? p.service_areas : []);
        setCurrentImageUrl(p.profile_image || '');
        setCapabilities({
          can_sell_products: Boolean(p.can_sell_products),
          can_rent_items: Boolean(p.can_rent_items),
          can_offer_services: Boolean(p.can_offer_services),
        });
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load settings.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!newProfileImage) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(newProfileImage);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [newProfileImage]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;

    if (
      !capabilities.can_sell_products &&
      !capabilities.can_rent_items &&
      !capabilities.can_offer_services
    ) {
      setError('Keep at least one seller or provider capability active.');
      setSuccess('');
      return;
    }

    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      setSuccess('');
      return;
    }

    const structuredSummary = [
      structuredLocation.locality.trim(),
      structuredLocation.city.trim(),
    ]
      .filter(Boolean)
      .join(', ');
    const effectiveLocation = location.trim() || structuredSummary;

    if (effectiveLocation.length < 2) {
      setError('Operating location (or locality & city) is required.');
      setSuccess('');
      return;
    }

    const hasLat = String(structuredLocation.latitude).trim() !== '';
    const hasLng = String(structuredLocation.longitude).trim() !== '';
    if (hasLat !== hasLng) {
      setError('Please provide both latitude and longitude, or clear both.');
      setSuccess('');
      return;
    }

    // Merge any unsubmitted comma-separated text from serviceAreaInput
    const pendingAreas = serviceAreaInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const mergedServiceAreas = Array.from(
      new Set([...serviceAreas, ...pendingAreas])
    ).slice(0, 15);

    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append('display_name', displayName.trim());
      formData.append('description', description.trim());
      formData.append('phone_number', phoneNumber.trim());
      formData.append('location', effectiveLocation);
      formData.append('address', structuredLocation.address.trim());
      formData.append('locality', structuredLocation.locality.trim());
      formData.append('city', structuredLocation.city.trim());
      formData.append('state', structuredLocation.state.trim());
      formData.append('postal_code', structuredLocation.postal_code.trim());
      formData.append(
        'latitude',
        hasLat ? String(structuredLocation.latitude).trim() : ''
      );
      formData.append(
        'longitude',
        hasLng ? String(structuredLocation.longitude).trim() : ''
      );
      formData.append(
        'service_radius_km',
        structuredLocation.service_radius_km !== ''
          ? String(structuredLocation.service_radius_km)
          : ''
      );
      formData.append('service_areas', JSON.stringify(mergedServiceAreas));
      formData.append('can_sell_products', String(capabilities.can_sell_products));
      formData.append('can_rent_items', String(capabilities.can_rent_items));
      formData.append('can_offer_services', String(capabilities.can_offer_services));
      if (newProfileImage) {
        formData.append('profile_image', newProfileImage);
      }

      const res = await updateSellerProfile(formData);
      setServiceAreas(mergedServiceAreas);
      setServiceAreaInput('');
      setLocation(res.profile?.location || effectiveLocation);
      setCurrentImageUrl(res.profile?.profile_image || currentImageUrl);
      setNewProfileImage(null);
      setSuccess('Seller profile, location, and capabilities updated.');
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to update seller settings.')
      );
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = previewUrl || currentImageUrl;

  return (
    <SellerLayout
      title="Profile & Settings"
      subtitle="Update your seller display details, service area, and active capabilities."
    >
      {loading ? (
        <LoadingState label="Loading seller settings..." />
      ) : (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-6 max-w-3xl"
          noValidate
        >
          {error && (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          {/* Profile Image */}
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-full border border-[#E9E8E3] bg-[#F8F8F6] flex items-center justify-center shrink-0">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt="Seller profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="w-6 h-6 text-[#777777]" aria-hidden="true" />
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2 text-xs font-medium text-[#202020] hover:border-[#C5A46D]">
              <ImagePlus className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
              <span>Upload profile image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setNewProfileImage(e.target.files?.[0] || null)}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="set-display-name"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Display / business name <span className="text-[#A98750]">*</span>
              </label>
              <input
                id="set-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={saving}
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-phone"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Contact phone
              </label>
              <input
                id="set-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={saving}
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="set-location"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              Business / service location label <span className="text-[#A98750]">*</span>
            </label>
            <input
              id="set-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={saving}
              placeholder="e.g. Model Town, Panipat"
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6]/60 p-4 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
                Structured Location &amp; Map Pin
              </p>
              <p className="text-xs text-[#777777] mt-0.5">
                Used as the default base location for your new listings and service coverage.
              </p>
            </div>
            <LocationPicker
              value={structuredLocation}
              onChange={(nextLoc) => {
                const autoSummary = [
                  nextLoc.locality?.trim(),
                  nextLoc.city?.trim(),
                ]
                  .filter(Boolean)
                  .join(', ');
                const prevAutoSummary = [
                  structuredLocation.locality?.trim(),
                  structuredLocation.city?.trim(),
                ]
                  .filter(Boolean)
                  .join(', ');
                if (!location.trim() || location.trim() === prevAutoSummary) {
                  setLocation(autoSummary);
                }
                setStructuredLocation(nextLoc);
              }}
              showAddressFields={true}
              showServiceRadius={true}
            />
          </div>

          <div>
            <label
              htmlFor="set-service-areas"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              Additional service areas / neighbourhoods covered (optional, up to 15)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="set-service-areas"
                type="text"
                value={serviceAreaInput}
                onChange={(e) => setServiceAreaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const additions = serviceAreaInput
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    if (additions.length > 0) {
                      setServiceAreas((prev) =>
                        Array.from(new Set([...prev, ...additions])).slice(0, 15)
                      );
                      setServiceAreaInput('');
                    }
                  }
                }}
                disabled={saving}
                placeholder="Type neighbourhoods (comma-separated) e.g. Sector 11, Sector 12, HUDA"
                className="flex-1 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={saving || !serviceAreaInput.trim()}
                onClick={() => {
                  const additions = serviceAreaInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  if (additions.length > 0) {
                    setServiceAreas((prev) =>
                      Array.from(new Set([...prev, ...additions])).slice(0, 15)
                    );
                    setServiceAreaInput('');
                  }
                }}
              >
                <Plus className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                Add Area
              </Button>
            </div>
            {serviceAreas.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {serviceAreas.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E8E3] bg-[#F8F8F6] px-3 py-1 text-xs font-medium text-[#202020]"
                  >
                    <span>{area}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setServiceAreas((prev) => prev.filter((a) => a !== area))
                      }
                      aria-label={`Remove ${area}`}
                      className="text-[#777777] hover:text-[#202020] cursor-pointer"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="set-description"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="set-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={saving}
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-[#202020] mb-2.5">
              Active capabilities
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {CAPABILITY_LABELS.map((item) => {
                const active = capabilities[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setCapabilities((prev) => ({
                        ...prev,
                        [item.key]: !prev[item.key],
                      }))
                    }
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#202020] bg-[#F8F8F6] text-[#202020]'
                        : 'border-[#E9E8E3] bg-[#FFFFFF] text-[#777777]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <Check className="w-3.5 h-3.5 text-[#A98750]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[#E9E8E3]">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={saving}
            >
              {saving ? 'Saving changes...' : 'Save changes'}
            </Button>
          </div>
        </form>
      )}
    </SellerLayout>
  );
}
