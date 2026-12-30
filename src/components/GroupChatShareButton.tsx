import * as React from 'react';
import { Check, Share2 } from 'lucide-react';
import { trackFunnelEvent } from '../lib/funnelClient';
import {
  buildShareMessage,
  canUseWebShare,
  PLANNED_WITH_STAMP,
} from '../lib/shareLinks';

interface GroupChatShareButtonProps {
  url: string;
  title: string;
  destination?: string;
  tone?: 'light' | 'dark';
  resolveUrl?: () => Promise<string>;
}

export const GroupChatShareButton: React.FC<GroupChatShareButtonProps> = ({
  url,
  title,
  destination,
  tone = 'light',
  resolveUrl,
}) => {
  const [copied, setCopied] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  };

  const handleShare = async () => {
    const shareUrl = resolveUrl ? await resolveUrl() : url;
    const text = buildShareMessage({ title, destination, url: shareUrl });
    trackFunnelEvent('group_chat_share');

    if (canUseWebShare()) {
      try {
        await navigator.share({
          title,
          text: `${title}\n${PLANNED_WITH_STAMP}`,
          url: shareUrl,
        });
        showToast('Ready for the group chat.');
        return;
      } catch (error) {
        if ((error as { name?: string })?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast('Link copied. Drop it in the chat.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Copy this link and send it to the group.');
    }
  };

  const classes =
    tone === 'dark'
      ? 'inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap'
      : 'inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--whisk-navy)] text-white hover:opacity-95 text-xs font-bold transition-opacity cursor-pointer whitespace-nowrap';

  return (
    <span className="relative inline-flex">
      <button type="button" onClick={() => void handleShare()} className={classes}>
        {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
        {copied ? 'Link copied' : 'Send to your group chat'}
      </button>
      {toast && (
        <span
          role="status"
          className="absolute left-0 top-full mt-2 z-20 whitespace-nowrap rounded-xl bg-[var(--whisk-navy)] text-white text-[11px] font-bold px-3 py-1.5 shadow-lg"
        >
          {toast}
        </span>
      )}
    </span>
  );
};
