"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { NavbarAuth } from "@/components/NavbarAuth";

const navItems = [
  { href: "/courses", label: "Courses" },
  { href: "/topics", label: "Topics" },
  { href: "/labs", label: "Labs" },
  { href: "/interview-prep", label: "Interviews" },
  { href: "/exam", label: "Exam" },
  { href: "/messages", label: "Messages" },
];

function isNavItemActive(href: string, pathname: string): boolean {
  if (href === "/courses") {
    return (
      pathname === "/courses" ||
      pathname.startsWith("/courses/") ||
      pathname === "/course" ||
      pathname.startsWith("/course/")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopNavLinks() {
  const pathname = usePathname();

  return (
    <>
      {navItems.map((item) => {
        const isActive = isNavItemActive(item.href, pathname);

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

  return (
    <>
      {navItems.map((item) => {
        const isActive = isNavItemActive(item.href, pathname);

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
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B8C]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <BrandLogo size="md" priority />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 md:flex lg:gap-7"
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
