"use client";

import { Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { ALL_BANKS, POPULAR_BANKS } from "@/data/banks";

export interface NetBankingPanelProps {
  selectedBankId: string;
  onSelectBank: (bankId: string) => void;
}

export function NetBankingPanel({
  selectedBankId,
  onSelectBank,
}: NetBankingPanelProps) {
  const [query, setQuery] = useState("");
  const searchId = useId();

  const filteredBanks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return ALL_BANKS;
    }
    return ALL_BANKS.filter(
      (bank) =>
        bank.name.toLowerCase().includes(q) ||
        bank.shortName.toLowerCase().includes(q) ||
        bank.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted">
          POPULAR INDIAN BANKS
        </span>
        <div
          role="group"
          aria-label="Popular banks"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {POPULAR_BANKS.map((bank) => {
            const isSelected = selectedBankId === bank.id;
            return (
              <button
                key={bank.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectBank(bank.id)}
                className={[
                  "min-h-[44px] min-w-[44px] px-3 py-2 border font-mono text-xs uppercase tracking-[0.08em] text-center kino-transition cursor-pointer",
                  isSelected
                    ? "bg-kino-active-bg text-kino-active-ink border-transparent font-semibold"
                    : "bg-kino-bg text-kino-text border-kino-border hover:border-kino-text",
                ].join(" ")}
              >
                {bank.shortName}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor={searchId}
          className="block font-mono text-[10px] uppercase tracking-[0.14em] text-kino-muted"
        >
          ALL BANKS ({ALL_BANKS.length})
        </label>

        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-kino-muted"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search bank name or code (e.g. Kotak, SBI)"
            className="w-full min-h-[44px] bg-kino-surface border border-kino-border pl-9 pr-3 py-2 font-mono text-xs text-kino-text placeholder:text-kino-muted/70 focus:border-kino-text"
          />
        </div>

        <div
          role="radiogroup"
          aria-label="Select bank"
          className="max-h-52 overflow-y-auto border border-kino-border divide-y divide-kino-border bg-kino-surface"
        >
          {filteredBanks.length === 0 ? (
            <p className="px-3.5 py-4 font-mono text-xs text-kino-muted">
              No banks match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredBanks.map((bank) => {
              const isSelected = selectedBankId === bank.id;
              return (
                <button
                  key={bank.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectBank(bank.id)}
                  className={[
                    "w-full min-h-[44px] px-3.5 py-2 flex items-center justify-between gap-2 text-left font-mono text-xs kino-transition cursor-pointer",
                    isSelected
                      ? "bg-kino-active-bg text-kino-active-ink font-semibold"
                      : "text-kino-text hover:bg-kino-bg",
                  ].join(" ")}
                >
                  <span>{bank.name}</span>
                  <span className="text-[10px] uppercase tracking-[0.12em] opacity-80">
                    {bank.code}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
