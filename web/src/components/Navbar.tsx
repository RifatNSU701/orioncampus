"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { NavbarAuth } from "@/components/NavbarAuth";

const navItems = [
  { href: "/course", label: "Networking", track: "networking" as const },
  {
    href: "/course?track=cybersecurity",
    label: "Cybersecurity",
    track: "cybersecurity" as const,
  },
  { href: "/topics", label: "Topics", track: null },
  { href: "/labs", label: "Labs", track: null },
  { href: "/interview-prep", label: "Interviews", track: null },
  { href: "/exam", label: "Exam", track: null },
];

function isNavItemActive(
  item: (typeof navItems)[number],
  pathname: string,
  trackParam: string | null
): boolean {
  if (item.track === "cybersecurity") {
    return (
      pathname === "/course" &&
      (trackParam === "cybersecurity" ||
        trackParam === "complete-cybersecurity-mastery")
    );
  }
  if (item.track === "networking") {
    if (pathname === "/course") {
      return (
        trackParam !== "cybersecurity" &&
        trackParam !== "complete-cybersecurity-mastery"
      );
    }
    return pathname.startsWith("/course/");
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function DesktopNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const trackParam = searchParams.get("track");

  return (
    <>
      {navItems.map((item) => {
        const isActive = isNavItemActive(item, pathname, trackParam);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap text-sm font-medium transition-colors ${
              isActive
                ? "text-[#1B3B8C]"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function DesktopNavFallback() {
  return (
    <>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="whitespace-nowrap text-sm font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

function MobileNavLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const trackParam = searchParams.get("track");

  return (
    <>
      {navItems.map((item) => {
        const isActive = isNavItemActive(item, pathname, trackParam);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-[#EFF4FC] text-[#1B3B8C]"
                : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B8C]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <BrandLogo size="md" priority />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 md:flex lg:gap-6"
        >
          <Suspense fallback={<DesktopNavFallback />}>
            <DesktopNavLinks />
          </Suspense>
        </nav>

        <div className="hidden md:flex">
          <NavbarAuth variant="desktop" />
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E8F0] text-[#0F172A] transition-colors hover:bg-[#F8FAFC] md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#E2E8F0] bg-[#FFFFFF] md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            <Suspense
              fallback={
                <>
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2.5 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </>
              }
            >
              <MobileNavLinks onNavigate={() => setMobileMenuOpen(false)} />
            </Suspense>

            <NavbarAuth
              variant="mobile"
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </nav>
        </div>
      )}
    </header>
  );
}
