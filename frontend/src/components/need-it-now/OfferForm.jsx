import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import {
  getAllowedOfferTypes,
  validateOfferForm,
} from '../../lib/needItNowHelpers';
import { Button } from '../ui/Button';

const TYPE_LABELS = {
  sale: 'Buy (Purchase Offer)',
  rental: 'Rent (Rental Offer)',
  service: 'Service (Service Quotation)',
};

const PRICE_UNIT_OPTIONS = {
  sale: [{ value: 'total', label: 'Total purchase price' }],
  rental: [
    { value: 'per-day', label: 'Per day' },
    { value: 'per-week', label: 'Per week' },
    { value: 'per-month', label: 'Per month' },
  ],
  service: [
    { value: 'visit-quote', label: 'Starting / visit quote' },
    { value: 'total', label: 'Estimated total quote' },
  ],
};

export function OfferForm({ requirement, isOpen, onClose, onSubmitOffer }) {
  const allowedTypes = getAllowedOfferTypes(requirement);
  const defaultType = allowedTypes[0] || 'sale';

  const [formData, setFormData] = useState({
    type: defaultType,
    price: '',
    priceUnit: PRICE_UNIT_OPTIONS[defaultType][0].value,
    deposit: '',
    description: '',
    availability: '',
    terms: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedConfirmation, setSubmittedConfirmation] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const initialType = allowedTypes[0] || 'sale';
    setFormData({
      type: initialType,
      price: '',
      priceUnit: PRICE_UNIT_OPTIONS[initialType][0].value,
      deposit: '',
      description: '',
      availability: '',
      terms: '',
    });
    setErrors({});
    setSubmittedConfirmation(false);
  }, [isOpen, requirement?.id]);

  if (!isOpen || !requirement) {
    return null;
  }

  const handleTypeChange = (nextType) => {
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      priceUnit: PRICE_UNIT_OPTIONS[nextType][0].value,
      deposit: nextType === 'rental' ? prev.deposit : '',
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateOfferForm(formData, requirement);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmitOffer({
      requirementId: requirement.id,
      type: formData.type,
      price: Number(formData.price),
      priceUnit: formData.priceUnit,
      deposit:
        formData.type === 'rental' && formData.deposit !== ''
          ? Number(formData.deposit)
          : undefined,
      description: formData.description.trim(),
      availability: formData.availability.trim(),
      terms: formData.terms.trim() || undefined,
    });

    setSubmittedConfirmation(true);
  };

  const unitOptions = PRICE_UNIT_OPTIONS[formData.type] || PRICE_UNIT_OPTIONS.sale;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202020]/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-offer-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_24px_64px_rgba(32,32,32,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E9E8E3]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A98750]">
              Frontend Demonstration
            </span>
            <h2
              id="send-offer-modal-title"
              className="mt-1 text-xl font-semibold text-[#202020]"
            >
              Send an Offer
            </h2>
            <p className="mt-1 text-xs text-[#777777]">
              Responding to: {requirement.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E8E3] text-[#202020] hover:border-[#C5A46D] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submittedConfirmation ? (
          <div className="py-6 space-y-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C5A46D]/40 bg-[#F8F8F6] text-[#A98750]">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-[#202020]">
                Demonstration offer added locally
              </h3>
              <p className="text-sm text-[#777777] leading-relaxed">
                This offer is stored in your browser for demonstration and is
                now visible in the comparison section below. No real provider
                account, notification, or message was triggered.
              </p>
            </div>
            <Button variant="primary" size="md" onClick={onClose}>
              View Offers Comparison
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {/* Constrained Offer Type */}
            <div>
              <label className="block text-xs font-medium text-[#202020] mb-1.5">
                Offer type
              </label>
              <div
                className={`grid gap-2 ${
                  allowedTypes.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {allowedTypes.map((typeOption) => (
                  <button
                    key={typeOption}
                    type="button"
                    aria-pressed={formData.type === typeOption}
                    onClick={() => handleTypeChange(typeOption)}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium text-left transition-colors cursor-pointer ${
                      formData.type === typeOption
                        ? 'border-[#202020] bg-[#202020] text-[#FFFFFF]'
                        : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#202020] hover:border-[#C5A46D]'
                    }`}
                  >
                    {TYPE_LABELS[typeOption]}
                  </button>
                ))}
              </div>
              {errors.type && (
                <p className="mt-1 text-xs text-red-700">{errors.type}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="offer-price"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Offered price (INR) <span className="text-[#A98750]">*</span>
                </label>
                <input
                  id="offer-price"
                  type="number"
                  min="1"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, price: e.target.value }))
                  }
                  placeholder="e.g. 7500"
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.price && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-red-700">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.price}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="offer-price-unit"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Price unit
                </label>
                <select
                  id="offer-price-unit"
                  value={formData.priceUnit}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, priceUnit: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none cursor-pointer"
                >
                  {unitOptions.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formData.type === 'rental' && (
              <div>
                <label
                  htmlFor="offer-deposit"
                  className="block text-xs font-medium text-[#202020] mb-1.5"
                >
                  Security deposit (INR, optional — displayed separately)
                </label>
                <input
                  id="offer-deposit"
                  type="number"
                  min="0"
                  value={formData.deposit}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, deposit: e.target.value }))
                  }
                  placeholder="e.g. 2000"
                  className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {errors.deposit && (
                  <p className="mt-1 text-xs text-red-700">{errors.deposit}</p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Short description <span className="text-[#A98750]">*</span>
              </label>
              <textarea
                id="offer-description"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Describe item condition, rental inclusions, or service scope..."
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-700">{errors.description}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="offer-availability"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Availability <span className="text-[#A98750]">*</span>
              </label>
              <input
                id="offer-availability"
                type="text"
                value={formData.availability}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, availability: e.target.value }))
                }
                placeholder="e.g. Available today / Weekend pickup"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
              {errors.availability && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.availability}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="offer-terms"
                className="block text-xs font-medium text-[#202020] mb-1.5"
              >
                Additional terms (optional)
              </label>
              <input
                id="offer-terms"
                type="text"
                value={formData.terms}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, terms: e.target.value }))
                }
                placeholder="e.g. Inspection before decision, local pickup"
                className="w-full rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-3.5 py-2.5 text-sm text-[#202020] focus:border-[#C5A46D] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t border-[#E9E8E3]">
              <Button variant="secondary" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Submit Demo Offer
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
