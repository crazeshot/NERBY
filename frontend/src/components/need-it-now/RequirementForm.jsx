import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Lock,
  Package,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  BUDGET_UNIT_OPTIONS,
  FULFILMENT_OPTIONS_ITEM,
  ITEM_CATEGORIES,
  RADIUS_OPTIONS,
  REGULATED_SERVICE_CATEGORIES,
  SERVICE_CATEGORIES,
  URGENCY_OPTIONS,
} from '../../data/needItNowConfig';
import { validateRequirementForm } from '../../lib/needItNowHelpers';
import { fetchNearbyAvailabilitySummary } from '../../services/marketplaceApi';
import { LocationPicker } from '../map/LocationPicker';
import { Button } from '../ui/Button';
import { RequirementSummary } from './RequirementSummary';

const INITIAL_FORM_STATE = {
  type: 'item',
  title: '',
  category: ITEM_CATEGORIES[0],
  description: '',
  image: '',
  fulfilmentPreference: 'either',
  minBudget: '',
  maxBudget: '',
  budgetUnit: 'total',
  budgetFlexible: false,
  quotationRequired: false,
  city: '',
  area: '',
  radius: '',
  urgency: 'within-3-days',
};

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-700" role="alert">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function RequirementForm({ onCreateDemoRequirement }) {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState('');
  const [step, setStep] = useState('edit'); // 'edit' | 'review' | 'submitted'
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const categories =
    formData.type === 'service' ? SERVICE_CATEGORIES : ITEM_CATEGORIES;

  const showRentalBudgetUnit =
    formData.type === 'item' &&
    (formData.fulfilmentPreference === 'rent' ||
      formData.fulfilmentPreference === 'either');

  const handleTypeSwitch = (nextType) => {
    const nextCategories =
      nextType === 'service' ? SERVICE_CATEGORIES : ITEM_CATEGORIES;
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories[0],
      fulfilmentPreference: nextType === 'service' ? 'service' : 'either',
      quotationRequired: nextType === 'service' ? prev.quotationRequired : false,
      budgetUnit: nextType === 'service' ? 'total' : prev.budgetUnit,
    }));
    setErrors({});
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || errors.budget) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        if (field === 'minBudget' || field === 'maxBudget') {
          delete next.budget;
        }
        return next;
      });
    }
  };

  const handleImageChange = (event) => {
    setImageError('');
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      setImageError('Please choose an image smaller than 1.5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('image', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const [nearbySummary, setNearbySummary] = useState(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);

  const hasValidCoords =
    formData.latitude !== undefined &&
    formData.latitude !== '' &&
    formData.longitude !== undefined &&
    formData.longitude !== '' &&
    !Number.isNaN(Number(formData.latitude)) &&
    !Number.isNaN(Number(formData.longitude));

  useEffect(() => {
    if (!hasValidCoords) {
      setNearbySummary(null);
      return;
    }

    let cancelled = false;
    const radiusKm = Number(formData.service_radius_km) || 5;
    let listingType;
    if (formData.type === 'service') {
      listingType = 'service';
    } else if (formData.fulfilmentPreference === 'buy') {
      listingType = 'sale';
    } else if (formData.fulfilmentPreference === 'rent') {
      listingType = 'rental';
    }

    setNearbyLoading(true);
    fetchNearbyAvailabilitySummary({
      lat: Number(formData.latitude),
      lng: Number(formData.longitude),
      radiusKm,
      listingType,
    })
      .then((res) => {
        if (!cancelled) {
          setNearbySummary(res);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNearbySummary(null);
        }
      })
      .finally(() => {
        if (!cancelled) setNearbyLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    hasValidCoords,
    formData.latitude,
    formData.longitude,
    formData.service_radius_km,
    formData.type,
    formData.fulfilmentPreference,
  ]);

  const handleReviewClick = (event) => {
    event.preventDefault();
    const validationErrors = validateRequirementForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSubmit = () => {
    const payload = {
      title: formData.title.trim(),
      type: formData.type,
      category: formData.category,
      description: formData.description.trim(),
      image: formData.image || '',
      fulfilmentPreference:
        formData.type === 'service' ? 'service' : formData.fulfilmentPreference,
      minBudget:
        !formData.quotationRequired && formData.minBudget !== ''
          ? Number(formData.minBudget)
          : null,
      maxBudget:
        !formData.quotationRequired && formData.maxBudget !== ''
          ? Number(formData.maxBudget)
          : null,
      budgetUnit: showRentalBudgetUnit ? formData.budgetUnit : 'total',
      budgetFlexible: formData.budgetFlexible,
      quotationRequired:
        formData.type === 'service' ? formData.quotationRequired : false,
      location: {
        city: formData.city.trim(),
        area: formData.area.trim(),
        radius: formData.radius || undefined,
      },
      urgency: formData.urgency,
    };

    const created = onCreateDemoRequirement(payload);
    setSubmittedRecord(created);
    setStep('submitted');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (step === 'submitted' && submittedRecord) {
    return (
      <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-10 shadow-[0_2px_12px_rgba(32,32,32,0.03)] space-y-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C5A46D]/40 bg-[#F8F8F6] text-[#A98750]">
          <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-md border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#A98750]">
            Frontend Demonstration
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#202020]">
            Requirement saved locally
          </h2>
          <p className="text-sm sm:text-base text-[#777777] leading-relaxed max-w-2xl">
            <span className="font-medium text-[#202020]">
              &ldquo;{submittedRecord.title}&rdquo;
            </span>{' '}
            has been stored locally in your browser for demonstration.
            Authentication and backend persistence are not implemented yet, so
            this request has not been published to real providers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            to={`/need-it-now/${submittedRecord.id}`}
            variant="primary"
            size="lg"
          >
            View Requirement Detail
          </Button>
          <Button to="/need-it-now" variant="secondary" size="lg">
            Explore Requests
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onClick={() => {
              setFormData(INITIAL_FORM_STATE);
              setSubmittedRecord(null);
              setStep('edit');
            }}
          >
            Create Another Demo Request
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'review') {
    return (
      <RequirementSummary
        formData={formData}
        onEdit={() => setStep('edit')}
        onSubmit={handleConfirmSubmit}
      />
    );
  }

  return (
    <form onSubmit={handleReviewClick} className="space-y-8" noValidate>
      {/* Request Type Selector */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)]">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
          Request Type
        </p>
        <h2 className="mt-1.5 text-lg font-semibold text-[#202020]">
          Are you looking for an item or a service?
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleTypeSwitch('item')}
            aria-pressed={formData.type === 'item'}
            className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
              formData.type === 'item'
                ? 'border-[#202020] bg-[#F8F8F6] ring-1 ring-[#202020]'
                : 'border-[#E9E8E3] bg-[#FFFFFF] hover:border-[#C5A46D]'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] shrink-0">
              <Package className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#202020]">
                Product or item requirement
              </p>
              <p className="mt-1 text-xs text-[#777777] leading-relaxed">
                Buy pre-owned, buy new, or rent equipment and essentials nearby.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleTypeSwitch('service')}
            aria-pressed={formData.type === 'service'}
            className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
              formData.type === 'service'
                ? 'border-[#202020] bg-[#F8F8F6] ring-1 ring-[#202020]'
                : 'border-[#E9E8E3] bg-[#FFFFFF] hover:border-[#C5A46D]'
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] text-[#202020] shrink-0">
              <Wrench className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#202020]">
                Service requirement
              </p>
              <p className="mt-1 text-xs text-[#777777] leading-relaxed">
                Request quotes and availability from local service providers.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Section A: What do you need? */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Section A
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#202020]">
            What do you need?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="req-title"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              Requirement title <span className="text-[#A98750]">*</span>
            </label>
            <input
              id="req-title"
              type="text"
              value={formData.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder={
                formData.type === 'service'
                  ? 'e.g. Need an electrician'
                  : 'e.g. Need a refrigerator or study table'
              }
              className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
            />
            <FieldError message={errors.title} />
          </div>

          <div>
            <label
              htmlFor="req-category"
              className="block text-xs font-medium text-[#202020] mb-1.5"
            >
              Requirement category <span className="text-[#A98750]">*</span>
            </label>
            <select
              id="req-category"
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
            <FieldError message={errors.category} />
          </div>
        </div>

        {formData.type === 'service' &&
          REGULATED_SERVICE_CATEGORIES.has(formData.category) && (
            <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3.5 text-xs text-[#777777] leading-relaxed">
              Safety notice: Credential and license verification for{' '}
              <span className="font-medium text-[#202020]">
                {formData.category}
              </span>{' '}
              providers is not active in this frontend demonstration. Always
              verify qualifications before engaging technical trade services.
            </div>
          )}

        <div>
          <label
            htmlFor="req-description"
            className="block text-xs font-medium text-[#202020] mb-1.5"
          >
            Detailed description <span className="text-[#A98750]">*</span>
          </label>
          <textarea
            id="req-description"
            rows={4}
            value={formData.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Share size, preferred specs, rental duration, or problem details..."
            className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
          />
          <FieldError message={errors.description} />
        </div>

        {/* Optional image upload */}
        <div>
          <span className="block text-xs font-medium text-[#202020] mb-1.5">
            Optional reference image
          </span>

          {!formData.image ? (
            <label className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#E9E8E3] bg-[#F8F8F6] px-4 py-5 text-xs text-[#777777] hover:border-[#C5A46D] hover:text-[#202020] transition-colors">
              <ImagePlus className="w-4 h-4 text-[#C5A46D]" aria-hidden="true" />
              <span>Upload a reference photo (optional, max 1.5 MB)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
          ) : (
            <div className="flex items-center gap-4 rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3">
              <img
                src={formData.image}
                alt="Uploaded requirement reference"
                className="h-16 w-24 rounded-lg object-cover border border-[#E9E8E3]"
              />
              <button
                type="button"
                onClick={() => updateField('image', '')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#202020] hover:border-[#C5A46D] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Remove image
              </button>
            </div>
          )}
          <FieldError message={imageError} />
        </div>
      </section>

      {/* Section B: How would you like to fulfil this need? */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Section B
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#202020]">
            How would you like to fulfil this need?
          </h2>
        </div>

        {formData.type === 'item' ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {FULFILMENT_OPTIONS_ITEM.map((opt) => {
              const isSelected = formData.fulfilmentPreference === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    updateField('fulfilmentPreference', opt.value)
                  }
                  className={`rounded-xl border p-4 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                    isSelected
                      ? 'border-[#202020] bg-[#F8F8F6] ring-1 ring-[#202020]'
                      : 'border-[#E9E8E3] bg-[#FFFFFF] hover:border-[#C5A46D]'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#202020]">
                    {opt.label}
                  </p>
                  <p className="mt-1 text-xs text-[#777777] leading-relaxed">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-[#202020] bg-[#F8F8F6] p-4">
            <p className="text-sm font-semibold text-[#202020]">
              Request a service offer
            </p>
            <p className="mt-1 text-xs text-[#777777]">
              Service requirements invite relevant quotes and availability from
              local providers.
            </p>
          </div>
        )}
        <FieldError message={errors.fulfilmentPreference} />
      </section>

      {/* Section C: Budget */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Section C
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#202020]">
            Budget (INR)
          </h2>
        </div>

        {formData.type === 'service' && (
          <label className="flex items-center gap-2.5 text-sm text-[#202020] cursor-pointer">
            <input
              type="checkbox"
              checked={formData.quotationRequired}
              onChange={(e) =>
                updateField('quotationRequired', e.target.checked)
              }
              className="h-4 w-4 rounded border-[#E9E8E3] accent-[#202020]"
            />
            <span>Quotation required (I don&apos;t know the budget yet)</span>
          </label>
        )}

        {!formData.quotationRequired && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="req-min-budget"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Minimum budget (INR, optional)
              </label>
              <input
                id="req-min-budget"
                type="number"
                min="0"
                value={formData.minBudget}
                onChange={(e) => updateField('minBudget', e.target.value)}
                placeholder="e.g. 2000"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <FieldError message={errors.minBudget} />
            </div>

            <div>
              <label
                htmlFor="req-max-budget"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Maximum budget (INR, optional)
              </label>
              <input
                id="req-max-budget"
                type="number"
                min="0"
                value={formData.maxBudget}
                onChange={(e) => updateField('maxBudget', e.target.value)}
                placeholder="e.g. 8000"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] placeholder:text-[#777777] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <FieldError message={errors.maxBudget} />
            </div>

            {showRentalBudgetUnit && (
              <div>
                <label
                  htmlFor="req-budget-unit"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Rental budget period
                </label>
                <select
                  id="req-budget-unit"
                  value={formData.budgetUnit}
                  onChange={(e) => updateField('budgetUnit', e.target.value)}
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
                >
                  {BUDGET_UNIT_OPTIONS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        <FieldError message={errors.budget} />

        <label className="flex items-center gap-2.5 text-sm text-[#202020] cursor-pointer">
          <input
            type="checkbox"
            checked={formData.budgetFlexible}
            onChange={(e) => updateField('budgetFlexible', e.target.checked)}
            className="h-4 w-4 rounded border-[#E9E8E3] accent-[#202020]"
          />
          <span>My budget is flexible</span>
        </label>
      </section>

      {/* Section D: Location */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Section D
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#202020]">
            Location &amp; Search Radius
          </h2>
          <p className="mt-1 text-xs text-[#777777]">
            Choose your neighbourhood and optional search radius to check active nearby offerings.
          </p>
        </div>

        <LocationPicker
          value={{
            locality: formData.area || '',
            city: formData.city || '',
            latitude: formData.latitude || '',
            longitude: formData.longitude || '',
            service_radius_km: formData.service_radius_km || '',
          }}
          onChange={(nextLoc) =>
            setFormData((prev) => ({
              ...prev,
              city: nextLoc.city ?? '',
              area: nextLoc.locality ?? '',
              latitude: nextLoc.latitude ?? '',
              longitude: nextLoc.longitude ?? '',
              service_radius_km: nextLoc.service_radius_km ?? '',
              radius: nextLoc.service_radius_km
                ? `Within ${nextLoc.service_radius_km} km`
                : '',
            }))
          }
          showAddressFields={false}
          showServiceRadius={true}
          privacyNote="Your exact address and personal coordinates are never exposed publicly. Only your general neighbourhood and city are shared."
        />

        {(errors.city || errors.area) && (
          <div className="space-y-1">
            <FieldError message={errors.area} />
            <FieldError message={errors.city} />
          </div>
        )}

        {hasValidCoords && (
          <div className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-4 py-3 text-xs text-[#202020]">
            {nearbyLoading ? (
              <span className="text-[#777777]">
                Checking nearby matching listings...
              </span>
            ) : nearbySummary ? (
              <span>
                <span className="font-semibold text-[#A98750]">
                  {nearbySummary.matching_listings_count}
                </span>{' '}
                published{' '}
                {nearbySummary.matching_listings_count === 1
                  ? 'listing matches'
                  : 'listings match'}{' '}
                nearby within{' '}
                <span className="font-medium">
                  {nearbySummary.radius_km || Number(formData.service_radius_km) || 5} km
                </span>{' '}
                of your selected area.
              </span>
            ) : (
              <span className="text-[#777777]">
                Unable to check live nearby listings right now.
              </span>
            )}
          </div>
        )}
      </section>

      {/* Section E: Urgency */}
      <section className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_1px_2px_rgba(32,32,32,0.03)] space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Section E
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#202020]">
            How soon do you need this?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {URGENCY_OPTIONS.map((opt) => {
            const isSelected = formData.urgency === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateField('urgency', opt.value)}
                className={`rounded-xl border px-3.5 py-3 text-xs sm:text-sm font-medium text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] ${
                  isSelected
                    ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                    : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#202020] hover:border-[#C5A46D]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        <FieldError message={errors.urgency} />
      </section>

      {/* Section F: Review trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
        <p className="text-xs text-[#777777]">
          Next step: review a complete summary of your requirement before
          submitting.
        </p>
        <Button type="submit" variant="primary" size="lg">
          Review &amp; Submit
        </Button>
      </div>
    </form>
  );
}
