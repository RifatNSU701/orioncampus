"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  COUNTRY_DIAL_CODES,
  findCountryByDialCode,
  type CountryDialCode,
} from "@/lib/country-codes";

interface CountryCodeSelectProps {
  value: string;
  onChange: (dialCode: string) => void;
  disabled?: boolean;
  id?: string;
}

export function CountryCodeSelect({
  value,
  onChange,
  disabled = false,
  id,
}: CountryCodeSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selected: CountryDialCode = useMemo(() => {
    return (
      findCountryByDialCode(value) ??
      COUNTRY_DIAL_CODES.find((c) => c.iso2 === "BD") ??
      COUNTRY_DIAL_CODES[0]
    );
  }, [value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_CODES;
    const normalizedDigits = q.replace(/^\+/, "");
    return COUNTRY_DIAL_CODES.filter((country) => {
      const nameMatch = country.name.toLowerCase().includes(q);
      const isoMatch = country.iso2.toLowerCase().includes(q);
      const codeMatch =
        country.dialCode.toLowerCase().includes(q) ||
        country.dialCode.slice(1).includes(normalizedDigits);
      return nameMatch || isoMatch || codeMatch;
    });
  }, [query]);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleSelect(country: CountryDialCode) {
    onChange(country.dialCode);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative w-[138px] shrink-0">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code ${selected.name} ${selected.dialCode}`}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-[42px] w-full items-center justify-between gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-sm text-[#0F172A] transition-colors hover:border-[#1B3B8C]/50 focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:opacity-60"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#1B3B8C]">
            {selected.iso2}
          </span>
          <span className="truncate font-mono text-xs font-medium text-[#0F172A] tabular-nums">
            {selected.dialCode}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Select country dial code"
          className="absolute top-full left-0 z-40 mt-1.5 w-[290px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] shadow-[0_14px_34px_-14px_rgba(15,23,42,0.22)]"
        >
          <div className="border-b border-[#E2E8F0] bg-[#FAF9F6] p-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filtered.length > 0) {
                    e.preventDefault();
                    handleSelect(filtered[0]);
                  }
                }}
                placeholder="Search country or +code..."
                className="w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] py-1.5 pr-7 pl-8 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <ul
            role="listbox"
            className="max-h-60 overflow-y-auto py-1 text-sm"
          >
            {filtered.length === 0 ? (
              <li className="px-3.5 py-4 text-center text-xs text-[#64748B]">
                No country matches your search.
              </li>
            ) : (
              filtered.map((country) => {
                const isSelected =
                  country.iso2 === selected.iso2 &&
                  country.dialCode === selected.dialCode;
                return (
                  <li key={`${country.iso2}-${country.dialCode}`} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelect(country)}
                      className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-[#EFF4FC] font-semibold text-[#1B3B8C]"
                          : "text-[#0F172A] hover:bg-[#FAF9F6]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="inline-flex w-7 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#FAF9F6] py-0.5 font-mono text-[10px] font-semibold text-[#475569]">
                          {country.iso2}
                        </span>
                        <span className="truncate">{country.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-[#475569] tabular-nums">
                        {country.dialCode}
                        {isSelected && (
                          <Check
                            className="h-3.5 w-3.5 text-[#1B3B8C]"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
