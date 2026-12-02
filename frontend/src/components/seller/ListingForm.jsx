import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  ImagePlus,
  Package,
  ShoppingBag,
  Trash2,
  Wrench,
} from 'lucide-react';
import { MODE_CATEGORIES } from '../../data/marketplaceConfig';
import { formatINR } from '../../lib/listingService';
import { Button } from '../ui/Button';
import { LocationPicker } from '../map/LocationPicker';

const LISTING_TYPE_OPTIONS = [
  {
    value: 'sale',
    label: 'Product for Sale',
    description: 'Sell new or pre-owned items nearby.',
    icon: ShoppingBag,
  },
  {
    value: 'rental',
    label: 'Item for Rent',
    description: 'Rent tools, electronics, or essentials.',
    icon: Package,
  },
  {
    value: 'service',
    label: 'Local Service',
    description: 'Offer repairs, cleaning, or local skills.',
    icon: Wrench,
  },
];

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const RENTAL_AVAILABILITY = ['Available', 'Booked Until Weekend', 'By Request'];

function getCategoryList(listingType) {
  return (MODE_CATEGORIES[listingType] || MODE_CATEGORIES.sale).filter(
    (c) => c !== 'All'
  );
}

export function ListingForm({
  initialData = null,
  defaultLocation = '',
  defaultProfile = null,
  submitting = false,
  serverError = '',
  onSubmitListing,
  onDeleteExistingImage,
}) {
  const initialType = initialData?.listing_type || 'sale';
  const [formData, setFormData] = useState({
    listing_type: initialType,
    title: initialData?.title || '',
    category:
      initialData?.category || getCategoryList(initialType)[0],
    description: initialData?.description || '',
    pricing_type: initialData?.pricing_type || 'fixed',
    price:
      initialData?.price !== null && initialData?.price !== undefined
        ? String(initialData.price)
        : '',
    price_unit: initialData?.price_unit || 'day',
    condition: initialData?.condition || 'Good',
    deposit:
      initialData?.deposit !== null && initialData?.deposit !== undefined
        ? String(initialData.deposit)
        : '',
    availability: initialData?.availability || 'Available',
    rental_terms: initialData?.rental_terms || '',
    contact_preference: initialData?.contact_preference || '',
    location: initialData?.location || defaultLocation || '',
    address: initialData?.address ?? defaultProfile?.address ?? '',
    locality: initialData?.locality ?? defaultProfile?.locality ?? '',
    city: initialData?.city ?? defaultProfile?.city ?? '',
    state: initialData?.state ?? defaultProfile?.state ?? '',
    postal_code: initialData?.postal_code ?? defaultProfile?.postal_code ?? '',
    latitude:
      initialData?.latitude !== null && initialData?.latitude !== undefined
        ? String(initialData.latitude)
        : defaultProfile?.latitude !== null && defaultProfile?.latitude !== undefined
        ? String(defaultProfile.latitude)
        : '',
    longitude:
      initialData?.longitude !== null && initialData?.longitude !== undefined
        ? String(initialData.longitude)
        : defaultProfile?.longitude !== null && defaultProfile?.longitude !== undefined
        ? String(defaultProfile.longitude)
        : '',
    service_radius_km:
      initialData?.service_radius_km !== null &&
      initialData?.service_radius_km !== undefined
        ? String(initialData.service_radius_km)
        : defaultProfile?.service_radius_km !== null &&
          defaultProfile?.service_radius_km !== undefined
        ? String(defaultProfile.service_radius_km)
        : '',
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState(
    initialData?.images || []
  );
  const [errors, setErrors] = useState({});
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    setExistingImages(initialData?.images || []);
  }, [initialData]);

  useEffect(() => {
    const urls = selectedFiles.map((file) => URL.createObjectURL(file));
    setFilePreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const categories = getCategoryList(formData.listing_type);

  const handleTypeChange = (nextType) => {
    const nextCats = getCategoryList(nextType);
    setFormData((prev) => ({
      ...prev,
      listing_type: nextType,
      category: nextCats[0],
      pricing_type: nextType === 'service' ? 'starting' : 'fixed',
      price_unit: nextType === 'rental' ? 'day' : '',
    }));
    setErrors({});
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFileSelect = (event) => {
    const incoming = Array.from(event.target.files || []);
    if (!incoming.length) return;

    const validIncoming = [];
    for (const file of incoming) {
      if (!file.type.startsWith('image/')) {
        setErrors((p) => ({
          ...p,
          images: 'Only image files (JPEG, PNG, WebP) are allowed.',
        }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((p) => ({
          ...p,
          images: 'Each image must be smaller than 5 MB.',
        }));
        return;
      }
      validIncoming.push(file);
    }

    setErrors((p) => {
      const next = { ...p };
      delete next.images;
      return next;
    });
    setSelectedFiles((prev) => [...prev, ...validIncoming]);
  };

  const removeNewFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleDeleteSavedImage = async (imageId) => {
    if (!onDeleteExistingImage) return;
    await onDeleteExistingImage(imageId);
    setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
  };

  const validateForStatus = (targetStatus) => {
    const nextErrors = {};
    if (formData.title.trim().length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    }

    const parsedPrice = formData.price !== '' ? Number(formData.price) : null;
    if (parsedPrice !== null && (Number.isNaN(parsedPrice) || parsedPrice <= 0)) {
      nextErrors.price = 'Price must be greater than zero.';
    }

    if (formData.deposit !== '') {
      const parsedDeposit = Number(formData.deposit);
      if (Number.isNaN(parsedDeposit) || parsedDeposit < 0) {
        nextErrors.deposit = 'Security deposit cannot be negative.';
      }
    }

    if (targetStatus === 'active') {
      if (!formData.category) {
        nextErrors.category = 'Category is required to publish.';
      }
      if (formData.description.trim().length < 10) {
        nextErrors.description =
          'Description must be at least 10 characters to publish.';
      }
      if (
        !formData.location.trim() &&
        !(formData.locality.trim() && formData.city.trim())
      ) {
        nextErrors.location =
          'Locality and city (or a location label) are required to publish.';
      }

      const hasLat = String(formData.latitude).trim() !== '';
      const hasLng = String(formData.longitude).trim() !== '';
      if (hasLat !== hasLng) {
        nextErrors.location =
          'Please provide both latitude and longitude, or clear both.';
      } else if (hasLat && hasLng) {
        const latNum = Number(formData.latitude);
        const lngNum = Number(formData.longitude);
        if (
          Number.isNaN(latNum) ||
          Number.isNaN(lngNum) ||
          latNum < -90 ||
          latNum > 90 ||
          lngNum < -180 ||
          lngNum > 180
        ) {
          nextErrors.location =
            'Coordinates must be valid (-90..90 lat, -180..180 lng).';
        }
      }

      if (formData.listing_type === 'sale') {
        if (parsedPrice === null || parsedPrice <= 0) {
          nextErrors.price = 'Selling price greater than zero is required.';
        }
        if (!formData.condition) {
          nextErrors.condition = 'Condition is required.';
        }
      }

      if (formData.listing_type === 'rental') {
        if (parsedPrice === null || parsedPrice <= 0) {
          nextErrors.price = 'Rental price greater than zero is required.';
        }
        if (!formData.availability.trim()) {
          nextErrors.availability = 'Availability status is required.';
        }
      }

      if (
        formData.listing_type === 'service' &&
        formData.pricing_type !== 'quotation' &&
        (parsedPrice === null || parsedPrice <= 0)
      ) {
        nextErrors.price =
          'Price greater than zero is required unless quotation is selected.';
      }
    }

    return nextErrors;
  };

  const submitWithStatus = (targetStatus) => {
    if (submitting) return;
    const validationErrors = validateForStatus(targetStatus);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const structuredSummary = [formData.locality.trim(), formData.city.trim()]
      .filter(Boolean)
      .join(', ');
    const effectiveLocation = formData.location.trim() || structuredSummary;

    setErrors({});
    const payload = new FormData();
    payload.append('listing_type', formData.listing_type);
    payload.append('title', formData.title.trim());
    payload.append('category', formData.category);
    payload.append('description', formData.description.trim());
    payload.append('location', effectiveLocation);
    payload.append('address', formData.address.trim());
    payload.append('locality', formData.locality.trim());
    payload.append('city', formData.city.trim());
    payload.append('state', formData.state.trim());
    payload.append('postal_code', formData.postal_code.trim());
    payload.append(
      'latitude',
      String(formData.latitude).trim() !== ''
        ? String(formData.latitude).trim()
        : ''
    );
    payload.append(
      'longitude',
      String(formData.longitude).trim() !== ''
        ? String(formData.longitude).trim()
        : ''
    );
    if (
      formData.listing_type === 'service' &&
      formData.service_radius_km !== ''
    ) {
      payload.append('service_radius_km', String(formData.service_radius_km));
    } else {
      payload.append('service_radius_km', '');
    }
    payload.append('status', targetStatus);

    if (formData.listing_type === 'sale') {
      payload.append('pricing_type', 'fixed');
      if (formData.price !== '') payload.append('price', formData.price);
      payload.append('condition', formData.condition);
      payload.append('contact_preference', formData.contact_preference.trim());
    } else if (formData.listing_type === 'rental') {
      payload.append('pricing_type', 'fixed');
      if (formData.price !== '') payload.append('price', formData.price);
      payload.append('price_unit', formData.price_unit);
      if (formData.deposit !== '') payload.append('deposit', formData.deposit);
      payload.append('availability', formData.availability.trim());
      payload.append('rental_terms', formData.rental_terms.trim());
    } else if (formData.listing_type === 'service') {
      payload.append('pricing_type', formData.pricing_type);
      if (formData.pricing_type !== 'quotation' && formData.price !== '') {
        payload.append('price', formData.price);
      }
      payload.append(
        'price_unit',
        formData.pricing_type === 'starting' ? 'starting' : ''
      );
      payload.append('availability', formData.availability.trim());
    }

    selectedFiles.forEach((file) => {
      payload.append('uploaded_images', file);
    });

    onSubmitListing(payload, targetStatus);
  };

  if (previewMode) {
    return (
      <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E9E8E3]">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              Listing Preview
            </span>
            <h2 className="mt-1 text-xl font-semibold text-[#202020]">
              {formData.title || 'Untitled Listing'}
            </h2>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPreviewMode(false)}
          >
            Back to Edit
          </Button>
        </div>

        {(existingImages.length > 0 || filePreviews.length > 0) && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {existingImages.map((img) => (
              <img
                key={img.id}
                src={img.image}
                alt="Listing"
                className="h-36 w-48 rounded-xl object-cover border border-[#E9E8E3] shrink-0"
              />
            ))}
            {filePreviews.map((src, idx) => (
              <img
                key={src + idx}
                src={src}
                alt="Preview"
                className="h-36 w-48 rounded-xl object-cover border border-[#E9E8E3] shrink-0"
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-[#777777]">Category &amp; Type</p>
            <p className="font-medium text-[#202020]">
              {formData.category} ({formData.listing_type})
            </p>
          </div>
          <div>
            <p className="text-xs text-[#777777]">Price</p>
            <p className="font-semibold text-[#202020]">
              {formData.listing_type === 'service' &&
              formData.pricing_type === 'quotation'
                ? 'Quotation required'
                : formData.price
                ? `${formatINR(formData.price)}${
                    formData.listing_type === 'rental'
                      ? ` / ${formData.price_unit}`
                      : ''
                  }`
                : 'Not set'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#777777]">Location</p>
            <p className="font-medium text-[#202020]">
              {formData.location.trim() ||
                [formData.locality.trim(), formData.city.trim()]
                  .filter(Boolean)
                  .join(', ') ||
                'Not set'}
            </p>
          </div>
          {formData.listing_type === 'rental' && formData.deposit && (
            <div>
              <p className="text-xs text-[#777777]">Security Deposit (Separate)</p>
              <p className="font-medium text-[#202020]">
                {formatINR(formData.deposit)}
              </p>
            </div>
          )}
        </div>

        <div>
          <p className="text-xs text-[#777777] mb-1">Description</p>
          <p className="text-sm text-[#202020] leading-relaxed">
            {formData.description || 'No description provided yet.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#E9E8E3]">
          <Button
            variant="secondary"
            size="md"
            disabled={submitting}
            onClick={() => submitWithStatus('draft')}
          >
            Save as Draft
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={submitting}
            onClick={() => submitWithStatus('active')}
          >
            {submitting ? 'Publishing...' : 'Publish Listing'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {serverError && (
        <div
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-800"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Listing Type Selector (locked when editing existing listing) */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#202020]">
            Listing Type
          </h2>
          <p className="text-xs text-[#777777] mt-0.5">
            {initialData
              ? 'Listing type is fixed for existing listings.'
              : 'Choose what kind of offering you are creating.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {LISTING_TYPE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = formData.listing_type === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={Boolean(initialData)}
                aria-pressed={isSelected}
                onClick={() => handleTypeChange(opt.value)}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                  initialData ? 'cursor-default' : 'cursor-pointer'
                } ${
                  isSelected
                    ? 'border-[#202020] bg-[#F8F8F6] ring-1 ring-[#202020]'
                    : 'border-[#E9E8E3] bg-[#FFFFFF] hover:border-[#C5A46D] disabled:opacity-50'
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#202020]">
                    {opt.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#777777]">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Details */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#202020]">
          Core Details
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="listing-title"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              {formData.listing_type === 'service'
                ? 'Service title'
                : formData.listing_type === 'rental'
                ? 'Item title'
                : 'Product title'}{' '}
              <span className="text-[#A98750]">*</span>
            </label>
            <input
              id="listing-title"
              type="text"
              value={formData.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Enter a clear, descriptive title"
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-700">{errors.title}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="listing-category"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              Category <span className="text-[#A98750]">*</span>
            </label>
            <select
              id="listing-category"
              value={formData.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-red-700">{errors.category}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="listing-description"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Description <span className="text-[#A98750]">*</span>
          </label>
          <textarea
            id="listing-description"
            rows={4}
            value={formData.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Describe condition, inclusions, expectations, or service scope..."
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-700">{errors.description}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="listing-location"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Public display location label (optional if Locality &amp; City filled)
          </label>
          <input
            id="listing-location"
            type="text"
            value={formData.location}
            onChange={(e) => updateField('location', e.target.value)}
            placeholder="e.g. Model Town, Panipat"
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
          />
          {errors.location && (
            <p className="mt-1 text-xs text-red-700">{errors.location}</p>
          )}
        </div>
      </section>

      {/* Structured Location & Map Pin */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#202020]">
            {formData.listing_type === 'service'
              ? 'Service Base Location & Coverage'
              : 'Pickup / Neighbourhood Location & Map Pin'}
          </h2>
          <p className="text-xs text-[#777777] mt-0.5">
            Help nearby buyers find your listing on the map while keeping your exact street address private.
          </p>
        </div>

        <LocationPicker
          value={{
            locality: formData.locality,
            city: formData.city,
            state: formData.state,
            postal_code: formData.postal_code,
            address: formData.address,
            latitude: formData.latitude,
            longitude: formData.longitude,
            service_radius_km: formData.service_radius_km,
          }}
          onChange={(nextLoc) =>
            setFormData((prev) => {
              const autoSummary = [nextLoc.locality?.trim(), nextLoc.city?.trim()]
                .filter(Boolean)
                .join(', ');
              const prevAutoSummary = [prev.locality?.trim(), prev.city?.trim()]
                .filter(Boolean)
                .join(', ');
              const shouldSyncSummary =
                !prev.location.trim() || prev.location.trim() === prevAutoSummary;
              return {
                ...prev,
                ...nextLoc,
                location: shouldSyncSummary ? autoSummary : prev.location,
              };
            })
          }
          showAddressFields={true}
          showServiceRadius={formData.listing_type === 'service'}
        />
      </section>

      {/* Type-Specific Pricing & Terms */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#202020]">
          {formData.listing_type === 'sale'
            ? 'Pricing & Condition'
            : formData.listing_type === 'rental'
            ? 'Rental Rates, Deposit & Terms'
            : 'Service Pricing & Availability'}
        </h2>

        {formData.listing_type === 'sale' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="sale-price"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Selling price (INR) <span className="text-[#A98750]">*</span>
              </label>
              <input
                id="sale-price"
                type="number"
                min="1"
                step="0.01"
                value={formData.price}
                onChange={(e) => updateField('price', e.target.value)}
                placeholder="e.g. 2500"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
              {errors.price && (
                <p className="mt-1 text-xs text-red-700">{errors.price}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="sale-condition"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Condition <span className="text-[#A98750]">*</span>
              </label>
              <select
                id="sale-condition"
                value={formData.condition}
                onChange={(e) => updateField('condition', e.target.value)}
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
              {errors.condition && (
                <p className="mt-1 text-xs text-red-700">{errors.condition}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="sale-contact-pref"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Contact preference (optional)
              </label>
              <input
                id="sale-contact-pref"
                type="text"
                value={formData.contact_preference}
                onChange={(e) =>
                  updateField('contact_preference', e.target.value)
                }
                placeholder="e.g. Evenings / Local pickup"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>
        )}

        {formData.listing_type === 'rental' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="rental-price"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Rental price (INR) <span className="text-[#A98750]">*</span>
                </label>
                <input
                  id="rental-price"
                  type="number"
                  min="1"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder="e.g. 700"
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.price && (
                  <p className="mt-1 text-xs text-red-700">{errors.price}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rental-period"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Price period <span className="text-[#A98750]">*</span>
                </label>
                <select
                  id="rental-period"
                  value={formData.price_unit}
                  onChange={(e) => updateField('price_unit', e.target.value)}
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
                >
                  <option value="day">Per day</option>
                  <option value="week">Per week</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="rental-deposit"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Security deposit (INR, separate)
                </label>
                <input
                  id="rental-deposit"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.deposit}
                  onChange={(e) => updateField('deposit', e.target.value)}
                  placeholder="e.g. 2000"
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.deposit && (
                  <p className="mt-1 text-xs text-red-700">{errors.deposit}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rental-availability"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Availability status <span className="text-[#A98750]">*</span>
                </label>
                <select
                  id="rental-availability"
                  value={formData.availability}
                  onChange={(e) => updateField('availability', e.target.value)}
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
                >
                  {RENTAL_AVAILABILITY.map((avail) => (
                    <option key={avail} value={avail}>
                      {avail}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="rental-terms"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Rental terms (optional — state deposit &amp; return conditions explicitly)
              </label>
              <textarea
                id="rental-terms"
                rows={3}
                value={formData.rental_terms}
                onChange={(e) => updateField('rental_terms', e.target.value)}
                placeholder="e.g. Security deposit conditions, ID verification, return checklist..."
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>
        )}

        {formData.listing_type === 'service' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="service-pricing-type"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Pricing preference <span className="text-[#A98750]">*</span>
              </label>
              <select
                id="service-pricing-type"
                value={formData.pricing_type}
                onChange={(e) => updateField('pricing_type', e.target.value)}
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
              >
                <option value="fixed">Fixed price</option>
                <option value="starting">Starting price</option>
                <option value="quotation">Quotation required</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="service-price"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                {formData.pricing_type === 'quotation'
                  ? 'Price (not required for quotes)'
                  : 'Price (INR)'}
              </label>
              <input
                id="service-price"
                type="number"
                min="1"
                step="0.01"
                disabled={formData.pricing_type === 'quotation'}
                value={
                  formData.pricing_type === 'quotation' ? '' : formData.price
                }
                onChange={(e) => updateField('price', e.target.value)}
                placeholder={
                  formData.pricing_type === 'quotation'
                    ? 'Quoted on request'
                    : 'e.g. 499'
                }
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-50"
              />
              {errors.price && (
                <p className="mt-1 text-xs text-red-700">{errors.price}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="service-availability"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Availability schedule
              </label>
              <input
                id="service-availability"
                type="text"
                value={formData.availability}
                onChange={(e) => updateField('availability', e.target.value)}
                placeholder="e.g. Mon–Sat, 9 AM – 6 PM"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>
        )}
      </section>

      {/* Image Uploads */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#202020]">
            Images (JPEG, PNG, WebP · max 5 MB each)
          </h2>
          <p className="text-xs text-[#777777] mt-0.5">
            Upload photos of your product, rental item, or service work.
          </p>
        </div>

        {(existingImages.length > 0 || filePreviews.length > 0) && (
          <div className="flex flex-wrap gap-3">
            {existingImages.map((img) => (
              <div
                key={img.id}
                className="relative h-24 w-32 overflow-hidden rounded-xl border border-[#E9E8E3] bg-[#F8F8F6]"
              >
                <img
                  src={img.image}
                  alt="Saved listing"
                  className="h-full w-full object-cover"
                />
                {onDeleteExistingImage && (
                  <button
                    type="button"
                    onClick={() => handleDeleteSavedImage(img.id)}
                    aria-label="Remove saved image"
                    className="absolute top-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#202020]/80 text-white hover:bg-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}

            {filePreviews.map((src, idx) => (
              <div
                key={src + idx}
                className="relative h-24 w-32 overflow-hidden rounded-xl border border-[#C5A46D] bg-[#F8F8F6]"
              >
                <img
                  src={src}
                  alt="Pending upload"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeNewFile(idx)}
                  aria-label="Remove selected image"
                  className="absolute top-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#202020]/80 text-white hover:bg-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        <label className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#E9E8E3] bg-[#F8F8F6] px-4 py-6 text-xs sm:text-sm text-[#777777] hover:border-[#C5A46D] hover:text-[#202020] transition-colors">
          <ImagePlus className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
          <span>Choose images to upload</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
        {errors.images && (
          <p className="text-xs text-red-700">{errors.images}</p>
        )}
      </section>

      {/* Form Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        <Button
          variant="ghost"
          size="md"
          disabled={submitting}
          onClick={() => setPreviewMode(true)}
          className="border border-[#E9E8E3]"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          Preview Listing
        </Button>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="lg"
            disabled={submitting}
            onClick={() => submitWithStatus('draft')}
          >
            {submitting ? 'Saving...' : 'Save as Draft'}
          </Button>
          <Button
            variant="primary"
            size="lg"
            disabled={submitting}
            onClick={() => submitWithStatus('active')}
          >
            {submitting ? 'Publishing...' : 'Publish Listing'}
          </Button>
        </div>
      </div>
    </div>
  );
}
