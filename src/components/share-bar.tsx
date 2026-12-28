'use client';

import { useEffect, useState } from 'react';
import '@/components/product-news/product-news.css';

interface Props {
  title: string;
  summary?: string;
  sharePath?: string; // e.g. "/case-studies/my-slug" to share the public URL from /console
}

export function ShareBar({ title, summary, sharePath }: Props) {
  const [url, setUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    const resolvedUrl = sharePath
      ? `${window.location.origin}${sharePath}`
      : window.location.href;
    setUrl(resolvedUrl);
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function'
    );
  }, [sharePath]);

  const encodedUrl = encodeURIComponent(url);
  const shareText = summary ? `${title} — ${summary}` : title;
  const encodedText = encodeURIComponent(shareText);
  const encodedTitle = encodeURIComponent(title);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const emailHref = `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`;

  async function handleCopy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleNativeShare() {
    if (!url || !navigator.share) return;
    try {
      await navigator.share({ title, text: shareText, url });
    } catch {
      // User cancelled share dialog
    }
  }

  return (
    <div className="clx-pn-share" aria-label="Share this page">
      <span className="clx-pn-share-label">Share</span>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="clx-pn-share-btn"
      >
        WhatsApp
      </a>

      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        className="clx-pn-share-btn"
      >
        X
      </a>

      <a
        href={linkedinHref}
        target="_blank"
        rel="noopener noreferrer"
        className="clx-pn-share-btn"
      >
        LinkedIn
      </a>

      <a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        className="clx-pn-share-btn"
      >
        Facebook
      </a>

      <a href={emailHref} className="clx-pn-share-btn">
        Email
      </a>

      <button type="button" onClick={handleCopy} className="clx-pn-share-btn">
        {copied ? 'Link Copied' : 'Copy Link'}
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          className="clx-pn-share-btn"
        >
          More…
        </button>
      )}
    </div>
  );
}