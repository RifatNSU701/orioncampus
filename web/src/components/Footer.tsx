import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-[#FFFFFF]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B8C]"
            >
              <BrandLogo size="sm" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#475569]">
              A structured learning platform built around one clear path per
              discipline: Computer Networking, Cybersecurity, and Information
              System Analysis and Design.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h2 className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                Learning
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <Link
                    href="/course"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Computer Networking
                  </Link>
                </li>
                <li>
                  <Link
                    href="/course?track=cybersecurity"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Cybersecurity
                  </Link>
                </li>
                <li>
                  <Link
                    href="/course?track=systems-analysis-design"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Information System Analysis and Design
                  </Link>
                </li>
                <li>
                  <Link
                    href="/topics"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Topic Library
                  </Link>
                </li>
                <li>
                  <Link
                    href="/labs"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Practice Labs
                  </Link>
                </li>
                <li>
                  <Link
                    href="/interview-prep"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Interview Prep
                  </Link>
                </li>
                <li>
                  <Link
                    href="/exam"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Final Exam
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                Account
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <Link
                    href="/dashboard"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Student Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/profile"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/login"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/signup"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/auth/forgot-password"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Reset Password
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                Disciplines
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#475569]">
                <li>
                  <Link
                    href="/course"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Computer Networking
                  </Link>
                </li>
                <li>
                  <Link
                    href="/course?track=cybersecurity"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Cybersecurity
                  </Link>
                </li>
                <li>
                  <Link
                    href="/course?track=systems-analysis-design"
                    className="transition-colors hover:text-[#1B3B8C]"
                  >
                    Information System Analysis and Design
                  </Link>
                </li>
                <li className="text-[#64748B]">Sciences (Roadmap)</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E2E8F0] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#64748B]">
            &copy; 2026 OrionCampus. All rights reserved.
          </p>
          <Link
            href="/admin"
            className="text-xs text-[#64748B] transition-colors hover:text-[#1B3B8C]"
          >
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
