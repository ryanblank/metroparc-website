"use client";

import { useEffect, useState } from "react";
import type { FAQItem } from "@/types";

interface FAQAccordionProps {
  items: FAQItem[];
  className?: string;
}

export default function FAQAccordion({ items, className = "" }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // Group by category
  const categories = items.reduce<Record<string, FAQItem[]>>((acc, item) => {
    const cat = item.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  // Deep links (e.g. /contact#pet-policy): open the matching item on load and on hash change.
  // Indexes follow the grouped render order, so search the flattened groups.
  const orderedIds = Object.values(categories).flat().map((item) => item.id);
  const idsKey = orderedIds.join("|");
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) return;
      const idx = idsKey.split("|").indexOf(hash);
      if (idx === -1) return;
      setOpenIndex(idx);
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [idsKey]);

  let globalIndex = 0;

  return (
    <div className={`space-y-8 ${className}`}>
      {Object.entries(categories).map(([category, categoryItems]) => (
        <div key={category}>
          {Object.keys(categories).length > 1 && (
            <h3 className="font-decorative text-xs tracking-[0.2em] text-calm-waves mb-4 uppercase">
              {category}
            </h3>
          )}
          <div className="space-y-0 border-t border-calm-waves-lighter">
            {categoryItems.map((item) => {
              const idx = globalIndex++;
              const isOpen = openIndex === idx;
              const link = item.answerLink;
              const linkStart = link ? item.answer.indexOf(link.text) : -1;

              return (
                <div key={idx} id={item.id} className="border-b border-calm-waves-lighter scroll-mt-32">
                  <button
                    onClick={() => toggle(idx)}
                    className="w-full flex justify-between items-center py-5 px-0 text-left bg-transparent border-none cursor-pointer group"
                    aria-expanded={isOpen}
                  >
                    <span className="text-city-night font-medium text-base pr-4 group-hover:text-deep-ocean transition-colors">
                      {item.question}
                    </span>
                    <span
                      className={`text-calm-waves text-xl flex-shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isOpen ? "max-h-96 opacity-100 pb-5" : "max-h-0 opacity-0"
                    }`}
                  >
                    <p className="text-calm-waves-muted text-sm leading-relaxed">
                      {link && linkStart >= 0 ? (
                        <>
                          {item.answer.slice(0, linkStart)}
                          <a href={link.href} className="underline" tabIndex={isOpen ? 0 : -1}>
                            {link.text}
                          </a>
                          {item.answer.slice(linkStart + link.text.length)}
                        </>
                      ) : item.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
