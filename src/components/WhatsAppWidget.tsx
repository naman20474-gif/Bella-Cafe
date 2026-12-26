"use client";

import React, { useState } from "react";
import { ArrowUpRight, MessageCircle, X } from "lucide-react";
import { buildWhatsAppUrl, CAFE_CONFIG } from "@/config/cafe";

export function WhatsAppWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp Concierge"
          className="mb-3 w-72 sm:w-80 rounded-2xl bg-ivory border border-espresso/20 shadow-xl p-5 text-espresso"
        >
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-hairline">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-olive font-semibold">
                Direct Concierge
              </p>
              <h3 className="font-serif text-xl text-espresso mt-0.5">
                Message Bella Cafe
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp options"
              className="p-1 text-espresso-muted hover:text-espresso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 divide-y divide-hairline">
            {CAFE_CONFIG.whatsappTemplates.map((tpl) => (
              <a
                key={tpl.id}
                href={buildWhatsAppUrl(tpl.message)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-2.5 text-xs tracking-wide text-espresso hover:text-terracotta transition-colors"
              >
                <span>{tpl.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open WhatsApp enquiry menu"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-full bg-espresso text-ivory px-5 py-3 border border-gold/40 shadow-lg hover:bg-olive transition-colors"
      >
        <MessageCircle className="w-4 h-4 text-gold" />
        <span className="text-[11px] uppercase tracking-[0.2em] font-medium">
          WhatsApp
        </span>
      </button>
    </div>
  );
}
