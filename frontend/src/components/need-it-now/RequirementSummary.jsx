import { ArrowLeft, CheckCircle2, MapPin } from 'lucide-react';
import {
  formatRequirementBudget,
  getFulfilmentLabel,
  getUrgencyLabel,
} from '../../lib/needItNowHelpers';
import { Button } from '../ui/Button';

export function RequirementSummary({ formData, onEdit, onSubmit }) {
  const previewRecord = {
    ...formData,
    minBudget: formData.minBudget !== '' ? Number(formData.minBudget) : null,
    maxBudget: formData.maxBudget !== '' ? Number(formData.maxBudget) : null,
    fulfilmentPreference:
      formData.type === 'service' ? 'service' : formData.fulfilmentPreference,
  };

  return (
    <div className="rounded-2xl border border-[#E9E8E3] bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_2px_12px_rgba(32,32,32,0.03)] space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
          Review &amp; Submit
        </span>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#202020]">
          Review your requirement
        </h2>
        <p className="mt-1.5 text-sm text-[#777777]">
          Confirm the details below before submitting this frontend
          demonstration request.
        </p>
      </div>

      <dl className="divide-y divide-[#E9E8E3] rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] px-5">
        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Request Type
          </dt>
          <dd className="sm:col-span-2 text-sm font-medium text-[#202020]">
            {formData.type === 'service'
              ? 'Service Requirement'
              : 'Product or Item Requirement'}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Title &amp; Category
          </dt>
          <dd className="sm:col-span-2 text-sm text-[#202020]">
            <span className="font-semibold">{formData.title}</span>{' '}
            <span className="text-[#777777]">· {formData.category}</span>
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Description
          </dt>
          <dd className="sm:col-span-2 text-sm text-[#777777] leading-relaxed">
            {formData.description}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Fulfilment
          </dt>
          <dd className="sm:col-span-2 text-sm font-medium text-[#202020]">
            {getFulfilmentLabel(previewRecord.fulfilmentPreference)}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Budget
          </dt>
          <dd className="sm:col-span-2 text-sm font-medium text-[#202020]">
            {formatRequirementBudget(previewRecord)}
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Location
          </dt>
          <dd className="sm:col-span-2 flex items-center gap-1.5 text-sm text-[#202020]">
            <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>
              {formData.area}, {formData.city}
              {formData.radius ? ` (Preferred radius: ${formData.radius})` : ''}
            </span>
          </dd>
        </div>

        <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
            Urgency
          </dt>
          <dd className="sm:col-span-2 text-sm font-medium text-[#202020]">
            {getUrgencyLabel(formData.urgency)}
          </dd>
        </div>

        {formData.image && (
          <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <dt className="text-xs font-medium uppercase tracking-wider text-[#777777]">
              Attached Image
            </dt>
            <dd className="sm:col-span-2">
              <img
                src={formData.image}
                alt="Requirement preview"
                className="h-24 w-32 rounded-lg object-cover border border-[#E9E8E3]"
              />
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        <Button variant="secondary" size="lg" onClick={onEdit}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Go back and edit
        </Button>

        <Button variant="primary" size="lg" onClick={onSubmit}>
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Submit Requirement
        </Button>
      </div>
    </div>
  );
}
