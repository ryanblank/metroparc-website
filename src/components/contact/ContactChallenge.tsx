"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

type TurnstileApi = {
  render: (element: HTMLElement, options: {
    sitekey: string;
    action: string;
    theme: string;
    size: string;
    callback: (token: string) => void;
    "expired-callback": () => void;
    "error-callback": () => void;
  }) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export default function ContactChallenge({ siteKey, action = "general_inquiry", onToken, onError }: {
  siteKey: string;
  action?: "general_inquiry" | "book_tour";
  onToken: (token: string) => void;
  onError: (message: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const api = window.turnstile;
    if (!ready || !api || !container.current) return;
    const id = api.render(container.current, {
      sitekey: siteKey,
      action,
      theme: "light",
      size: "flexible",
      callback: onToken,
      "expired-callback": () => onToken(""),
      "error-callback": () => {
        onToken("");
        onError("Security verification could not complete. Please try again.");
      },
    });
    return () => {
      api.remove(id);
      onToken("");
    };
  }, [ready, siteKey, action, onToken, onError]);

  return (
    <div className="mb-4" aria-label="Security verification">
      <Script
        id="contact-turnstile"
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
        onError={() => onError("Security verification could not load. Please reload the page and try again.")}
      />
      <div ref={container} />
    </div>
  );
}
