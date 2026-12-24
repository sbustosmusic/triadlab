interface FeedbackBannerProps {
  visible: boolean;
  tone: 'correct' | 'incorrect';
  message: string;
  notes?: string;
  variant?: 'recognition' | 'construction';
}

export function FeedbackBanner({
  visible,
  tone,
  message,
  notes = '',
  variant = 'recognition',
}: FeedbackBannerProps) {
  let className: string;

  if (variant === 'construction') {
    className =
      tone === 'correct'
        ? 'rounded border border-light-primary bg-light-secondary-container/90 text-light-on-secondary-container px-4 py-3 flex flex-wrap items-center justify-between gap-3'
        : 'rounded border border-light-tertiary bg-light-surface-bright text-light-tertiary px-4 py-3 flex flex-wrap items-center justify-between gap-3';
  } else {
    className =
      tone === 'correct'
        ? 'rounded px-4 py-3 border border-light-primary bg-light-secondary-container text-light-on-secondary-container flex flex-wrap items-center justify-between gap-3'
        : 'rounded px-4 py-3 border border-light-tertiary bg-light-surface-bright text-light-tertiary flex flex-wrap items-center justify-between gap-3';
  }

  return (
    <div id="feedback-banner" hidden={!visible} className={className}>
      <span id="feedback-text" className="font-body text-body-md whitespace-pre-line text-left">
        {message}
      </span>
      <span id="feedback-notes" className="font-mono text-mono-md tabular-nums">
        {notes}
      </span>
    </div>
  );
}
