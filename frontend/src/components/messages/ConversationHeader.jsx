import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Ban,
  ExternalLink,
  Flag,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Button } from '../ui/Button';

const REPORT_REASONS = [
  { value: 'spam', label: 'Spam or unwanted solicitation' },
  { value: 'harassment', label: 'Harassment or abusive language' },
  { value: 'scam', label: 'Suspicious or off-platform scam attempt' },
  { value: 'other', label: 'Other safety concern' },
];

export function ConversationHeader({
  conversation,
  connectionState,
  onBackMobile,
  onToggleArchive,
  onToggleBlock,
  onReport,
}) {
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('spam');
  const [details, setDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const other = conversation.other_participant || {};
  const ctx = conversation.context || {};

  let contextHref = null;
  if (ctx.kind === 'transaction' && ctx.id) {
    contextHref =
      conversation.my_role === 'seller'
        ? `/seller/orders/${ctx.id}`
        : `/account/orders/${ctx.id}`;
  } else if (ctx.kind === 'listing' && ctx.id) {
    contextHref = `/listing/${ctx.id}`;
  }

  const connectionLabel =
    connectionState === 'connected'
      ? 'Live'
      : connectionState === 'reconnecting'
      ? 'Reconnecting...'
      : connectionState === 'connecting'
      ? 'Connecting...'
      : 'REST Mode';

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (submittingReport) return;
    setSubmittingReport(true);
    try {
      await onReport({ reason, details });
      setReportOpen(false);
      setDetails('');
    } finally {
      setSubmittingReport(false);
    }
  };

  return (
    <div className="border-b border-[#E9E8E3] bg-[#FFFFFF] px-4 py-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Back to conversations"
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E8E3] text-[#202020] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="h-9 w-9 rounded-full border border-[#E9E8E3] bg-[#F8F8F6] flex items-center justify-center overflow-hidden shrink-0">
            {other.avatar_url ? (
              <img
                src={other.avatar_url}
                alt={other.display_name || 'Participant'}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="w-4 h-4 text-[#777777]" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[#202020] truncate">
                {other.display_name || 'NEARBY Member'}
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                  connectionState === 'connected'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#777777]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    connectionState === 'connected'
                      ? 'bg-emerald-500'
                      : 'bg-[#C5A46D]'
                  }`}
                />
                {connectionLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#777777]">
              <span className="font-medium text-[#A98750]">
                {conversation.conversation_type_label}
              </span>
              <span>·</span>
              <span className="truncate max-w-[200px] sm:max-w-xs">
                {conversation.subject_snapshot}
              </span>
              {contextHref && (
                <Link
                  to={contextHref}
                  className="inline-flex items-center gap-0.5 font-medium text-[#202020] hover:text-[#A98750] hover:underline ml-1"
                >
                  <span>View</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleArchive}
            title={conversation.is_archived ? 'Unarchive thread' : 'Archive thread'}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1.5 text-[11px] font-medium text-[#202020] hover:border-[#C5A46D] cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {conversation.is_archived ? 'Unarchive' : 'Archive'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleBlock}
            title={
              conversation.blocked_by_me ? 'Unblock user' : 'Block user'
            }
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
              conversation.blocked_by_me
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-[#E9E8E3] bg-[#F8F8F6] text-[#202020] hover:border-[#C5A46D]'
            }`}
          >
            {conversation.blocked_by_me ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Unblock</span>
              </>
            ) : (
              <>
                <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Block</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setReportOpen((prev) => !prev)}
            title="Report conversation"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E9E8E3] bg-[#F8F8F6] px-2.5 py-1.5 text-[11px] font-medium text-[#777777] hover:border-[#C5A46D] hover:text-[#202020] cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Report</span>
          </button>
        </div>
      </div>

      {reportOpen && (
        <form
          onSubmit={handleReportSubmit}
          className="rounded-xl border border-[#E9E8E3] bg-[#F8F8F6] p-3.5 space-y-2.5 text-xs"
        >
          <p className="font-semibold text-[#202020]">
            Report Conversation for Safety Review
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#202020]"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Optional details..."
              className="rounded-lg border border-[#E9E8E3] bg-[#FFFFFF] px-3 py-1.5 text-xs text-[#202020]"
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submittingReport}
            >
              {submittingReport ? 'Submitting...' : 'Submit Report'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setReportOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
