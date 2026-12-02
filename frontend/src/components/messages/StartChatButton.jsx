import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractApiErrorMessage } from '../../lib/api';
import { startOrGetConversation } from '../../services/messagesApi';
import { Button } from '../ui/Button';

export function StartChatButton({
  listingId = null,
  transactionId = null,
  isSample = false,
  label = 'Message Seller',
  variant = 'secondary',
  size = 'md',
  className = '',
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const routeLocation = useLocation();

  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');

  const handleClick = async () => {
    if (isSample) {
      setError(
        'Messaging is available on live published listings in Explore, not showcase samples.'
      );
      return;
    }
    if (!isAuthenticated) {
      navigate('/login', { state: { from: routeLocation } });
      return;
    }
    if (opening) return;

    setOpening(true);
    setError('');
    try {
      const conv = await startOrGetConversation({ listingId, transactionId });
      navigate(`/messages?conversation=${conv.id}`);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to open conversation.'));
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant={variant}
        size={size}
        disabled={opening}
        onClick={handleClick}
        className={className}
      >
        <MessageSquare className="w-4 h-4" aria-hidden="true" />
        <span>{opening ? 'Opening chat...' : label}</span>
      </Button>

      {error && (
        <div
          className="flex items-start gap-2 rounded-xl border border-[#C5A46D]/60 bg-[#F8F8F6] p-3 text-xs text-[#777777]"
          role="status"
        >
          <AlertCircle className="w-4 h-4 text-[#A98750] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
