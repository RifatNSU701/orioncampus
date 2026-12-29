"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sliders,
  Target,
} from "lucide-react";

interface SubnettingWorkbenchProps {
  labId: string;
  labSlug: string;
  config?: Record<string, unknown>;
  isSignedIn: boolean;
  initialPassed: boolean;
  initialBestScore: number;
}

interface SubnetResult {
  valid: boolean;
  ipNormalized: string;
  networkAddress: string;
  firstUsable: string;
  lastUsable: string;
  broadcastAddress: string;
  subnetMask: string;
  wildcardMask: string;
  totalAddresses: number;
  usableHosts: number;
  binary32: string;
}

interface DrillQuestion {
  id: string;
  cidrBlock: string;
  prompt: string;
  answer: string;
  placeholder: string;
  explanation: string;
}

const DRILL_QUESTIONS: DrillQuestion[] = [
  {
    id: "q24-usable",
    cidrBlock: "192.168.10.0/24",
    prompt: "How many usable host IP addresses are inside 192.168.10.0/24?",
    answer: "254",
    placeholder: "Example: 254",
    explanation:
      "A /24 leaves 8 host bits (32 - 24 = 8). 2^8 = 256 total addresses. Subtract 2 for the network and broadcast addresses, giving 254 usable hosts.",
  },
  {
    id: "q25-broadcast",
    cidrBlock: "10.0.5.0/25",
    prompt: "What is the broadcast address of 10.0.5.0/25?",
    answer: "10.0.5.127",
    placeholder: "Example: 10.0.5.127",
    explanation:
      "A /25 splits a /24 in half into blocks of 128 addresses (0..127 and 128..255). The last address of the first block is 10.0.5.127.",
  },
  {
    id: "q26-last-usable",
    cidrBlock: "192.168.20.0/26",
    prompt: "What is the last usable host IP in 192.168.20.0/26?",
    answer: "192.168.20.62",
    placeholder: "Example: 192.168.20.62",
    explanation:
      "A /26 holds 64 addresses (0..63). 192.168.20.0 is the network address and 192.168.20.63 is the broadcast, so the last usable IP is 192.168.20.62.",
  },
  {
    id: "q27-network",
    cidrBlock: "172.16.4.38/27",
    prompt: "Which network address does 172.16.4.38/27 belong to?",
    answer: "172.16.4.32",
    placeholder: "Example: 172.16.4.32",
    explanation:
      "A /27 steps in blocks of 32 (0, 32, 64, 96...). Because 38 sits between 32 and 63, its network address is 172.16.4.32.",
  },
  {
    id: "q30-mask",
    cidrBlock: "10.255.0.0/30",
    prompt: "What is the dotted-decimal subnet mask for a /30 router link?",
    answer: "255.255.255.252",
    placeholder: "Example: 255.255.255.252",
    explanation:
      "A /30 leaves 2 host bits (block size 4, 2 usable IPs). 256 - 4 = 252 in the last octet, so the subnet mask is 255.255.255.252.",
  },
];

function parseIpv4(input: string): number | null {
  const parts = input.trim().split(".");
  if (parts.length !== 4) return null;

  const octets: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const num = Number(part);
    if (!Number.isInteger(num) || num < 0 || num > 255) return null;
    octets.push(num);
  }

  return (
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0
  );
}

function intToIpv4(value: number): string {
  return [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ].join(".");
}

function calculateSubnet(ipInput: string, prefix: number): SubnetResult | null {
  const ipInt = parseIpv4(ipInput);
  if (ipInt === null) return null;

  const safePrefix = Math.max(8, Math.min(30, prefix));
  const maskInt = (0xffffffff << (32 - safePrefix)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - safePrefix);
  const usableHosts = Math.max(0, totalAddresses - 2);
  const firstUsableInt = (networkInt + 1) >>> 0;
  const lastUsableInt = (broadcastInt - 1) >>> 0;

  return {
    valid: true,
    ipNormalized: intToIpv4(ipInt),
    networkAddress: intToIpv4(networkInt),
    firstUsable: intToIpv4(firstUsableInt),
    lastUsable: intToIpv4(lastUsableInt),
    broadcastAddress: intToIpv4(broadcastInt),
    subnetMask: intToIpv4(maskInt),
    wildcardMask: intToIpv4(wildcardInt),
    totalAddresses,
    usableHosts,
    binary32: ipInt.toString(2).padStart(32, "0"),
  };
}

function parseDrillQuestions(config?: Record<string, unknown>): DrillQuestion[] {
  if (!config || !Array.isArray(config.questions)) return DRILL_QUESTIONS;
  const parsed: DrillQuestion[] = [];
  for (let i = 0; i < config.questions.length; i += 1) {
    const raw = config.questions[i];
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    if (
      typeof item.prompt === "string" &&
      typeof item.answer === "string" &&
      typeof item.explanation === "string"
    ) {
      parsed.push({
        id: typeof item.id === "string" ? item.id : `dq-${i + 1}`,
        cidrBlock:
          typeof item.cidrBlock === "string" ? item.cidrBlock : "CIDR Task",
        prompt: item.prompt,
        answer: item.answer,
        placeholder:
          typeof item.placeholder === "string"
            ? item.placeholder
            : "Type your answer",
        explanation: item.explanation,
      });
    }
  }
  return parsed.length > 0 ? parsed : DRILL_QUESTIONS;
}

export function SubnettingWorkbench({
  labId,
  labSlug,
  config,
  isSignedIn,
  initialPassed,
  initialBestScore,
}: SubnettingWorkbenchProps) {
  const drillQuestions = useMemo(() => parseDrillQuestions(config), [config]);
  const drillTitle =
    config && typeof config.title === "string"
      ? config.title
      : "Graded Subnetting Drill";
  const drillDescription =
    config && typeof config.description === "string"
      ? config.description
      : "Answer all five everyday CIDR questions. Score 80% or higher (4 out of 5) to pass this lab.";

  const [activeTab, setActiveTab] = useState<"explorer" | "drill">("explorer");
  const [ipInput, setIpInput] = useState("192.168.10.25");
  const [cidr, setCidr] = useState(26);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [passedState, setPassedState] = useState(initialPassed);
  const [bestScore, setBestScore] = useState(initialBestScore);

  const subnet = useMemo(() => calculateSubnet(ipInput, cidr), [ipInput, cidr]);

  const drillResult = useMemo(() => {
    if (!submitted) return null;
    let correctCount = 0;
    const details = drillQuestions.map((q) => {
      const userVal = (answers[q.id] ?? "").trim();
      const isCorrect = userVal.toUpperCase() === q.answer.toUpperCase();
      if (isCorrect) correctCount += 1;
      return { ...q, userVal, isCorrect };
    });
    const score = Math.round((correctCount / drillQuestions.length) * 100);
    const passed = score >= 80;
    return {
      correctCount,
      total: drillQuestions.length,
      score,
      passed,
      details,
    };
  }, [answers, drillQuestions, submitted]);

  async function handleSubmitDrill() {
    setSaveError("");
    setSaveMessage("");
    setSubmitted(true);

    let correctCount = 0;
    for (const q of drillQuestions) {
      if ((answers[q.id] ?? "").trim().toUpperCase() === q.answer.toUpperCase()) {
        correctCount += 1;
      }
    }
    const score = Math.round((correctCount / drillQuestions.length) * 100);
    const passed = score >= 80;

    if (!isSignedIn) {
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/labs/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ labId, passed, score }),
      });
      const data = (await response.json()) as {
        passed?: boolean;
        score?: number;
        error?: string;
      };
      if (!response.ok) {
        setSaveError(data.error || "Could not save your drill score.");
        return;
      }
      setPassedState(Boolean(data.passed));
      setBestScore(typeof data.score === "number" ? data.score : score);
      setSaveMessage(
        passed
          ? `Score saved (${score}%). You passed this subnetting drill!`
          : `Score saved (${score}%). You need 80% or higher to pass.`
      );
    } catch {
      setSaveError("Could not reach the server to save your score.");
    } finally {
      setSaving(false);
    }
  }

  function resetDrill() {
    setAnswers({});
    setSubmitted(false);
    setSaveMessage("");
    setSaveError("");
  }

  const infoCards = subnet
    ? [
        {
          label: "Network Address",
          value: subnet.networkAddress,
          hint: "First address (names the network)",
        },
        {
          label: "First Usable IP",
          value: subnet.firstUsable,
          hint: "Common choice for default gateway",
        },
        {
          label: "Last Usable IP",
          value: subnet.lastUsable,
          hint: "Highest device address allowed",
        },
        {
          label: "Broadcast Address",
          value: subnet.broadcastAddress,
          hint: "Last address (reaches everyone)",
        },
        {
          label: "Subnet Mask",
          value: subnet.subnetMask,
          hint: `Matches /${cidr} prefix`,
        },
        {
          label: "Wildcard Mask",
          value: subnet.wildcardMask,
          hint: "Used in ACL and OSPF rules",
        },
        {
          label: "Total Usable Hosts",
          value: subnet.usableHosts.toLocaleString("en-US"),
          hint: `${subnet.totalAddresses.toLocaleString("en-US")} total minus 2 reserved`,
        },
        {
          label: "Host Bits",
          value: `${32 - cidr} bits`,
          hint: `${cidr} network bits locked`,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Status & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "explorer"}
            onClick={() => setActiveTab("explorer")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "explorer"
                ? "bg-[#1B3B8C] text-[#FFFFFF]"
                : "border border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:bg-[#F1F5F9]"
            }`}
          >
            <Sliders className="h-4 w-4" aria-hidden="true" />
            <span>Visual Explorer</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "drill"}
            onClick={() => setActiveTab("drill")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "drill"
                ? "bg-[#1B3B8C] text-[#FFFFFF]"
                : "border border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:bg-[#F1F5F9]"
            }`}
          >
            <Target className="h-4 w-4" aria-hidden="true" />
            <span>Graded Drill (5 Questions)</span>
          </button>
        </div>

        {isSignedIn && (passedState || bestScore > 0) && (
          <div className="flex items-center gap-2 text-xs">
            {passedState && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-1 font-medium text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Passed
              </span>
            )}
            <span className="font-mono text-[#475569] tabular-nums">
              Best: {bestScore}%
            </span>
          </div>
        )}
      </div>

      {/* Tab 1: Visual Explorer */}
      {activeTab === "explorer" && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
            Visual IPv4 Subnet Explorer
          </h2>
          <p className="mt-1.5 text-sm text-[#475569]">
            Type any IPv4 address and slide the prefix length to see which bits
            name the network and which bits identify individual devices.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <label
                htmlFor="subnet-ip-input"
                className="block text-xs font-semibold tracking-wider text-[#475569] uppercase"
              >
                IPv4 Address
              </label>
              <input
                id="subnet-ip-input"
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                placeholder="192.168.10.25"
                className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
              />
            </div>

            <div className="md:col-span-7">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="cidr-slider"
                  className="text-xs font-semibold tracking-wider text-[#475569] uppercase"
                >
                  CIDR Prefix Length
                </label>
                <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 font-mono text-sm font-semibold text-[#1B3B8C] tabular-nums">
                  /{cidr}
                </span>
              </div>
              <input
                id="cidr-slider"
                type="range"
                min={8}
                max={30}
                value={cidr}
                onChange={(e) => setCidr(Number(e.target.value))}
                className="mt-3 w-full accent-[#1B3B8C]"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-[#64748B]">
                <span>/8</span>
                <span>/16</span>
                <span>/24</span>
                <span>/26</span>
                <span>/30</span>
              </div>
            </div>
          </div>

          {!subnet ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <span>
                Please enter a valid IPv4 address with four numbers between 0
                and 255 (for example, 192.168.10.25).
              </span>
            </div>
          ) : (
            <>
              {/* 32-bit Visual Binary Bar */}
              <div className="mt-8 rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
                    32-Bit Binary Map
                  </p>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#334155]">
                      <span className="h-3 w-3 rounded-sm bg-[#1B3B8C]" />
                      Network bits ({cidr})
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#334155]">
                      <span className="h-3 w-3 rounded-sm border border-[#CBD5E1] bg-[#FFFFFF]" />
                      Host bits ({32 - cidr})
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {[0, 1, 2, 3].map((octetIndex) => {
                    const start = octetIndex * 8;
                    const bits = subnet.binary32.slice(start, start + 8);
                    const decimal = subnet.ipNormalized.split(".")[octetIndex];

                    return (
                      <div key={octetIndex}>
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-[#64748B]">
                          <span>Octet {octetIndex + 1}</span>
                          <span className="font-semibold text-[#0F172A]">
                            {decimal}
                          </span>
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          {bits.split("").map((bit, offset) => {
                            const bitIndex = start + offset;
                            const isNetwork = bitIndex < cidr;
                            return (
                              <span
                                key={bitIndex}
                                className={`inline-flex h-7 items-center justify-center rounded border font-mono text-xs font-medium ${
                                  isNetwork
                                    ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                                    : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155]"
                                }`}
                              >
                                {bit}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Calculated Readout Cards */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {infoCards.map((card) => (
                  <div
                    key={card.label}
                    className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-4"
                  >
                    <p className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                      {card.label}
                    </p>
                    <p className="mt-1.5 font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      {card.hint}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Graded Drill */}
      {activeTab === "drill" && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                {drillTitle}
              </h2>
              <p className="mt-1.5 text-sm text-[#475569]">
                {drillDescription}
              </p>
            </div>
            {submitted && (
              <button
                type="button"
                onClick={resetDrill}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            )}
          </div>

          {!isSignedIn && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 text-sm text-[#1E3A8A]">
              <span>
                You can grade yourself right here. Sign in to save your score.
              </span>
              <Link
                href={`/auth/login?next=${encodeURIComponent(`/labs/${labSlug}`)}`}
                className="rounded-md bg-[#1B3B8C] px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
              >
                Sign In
              </Link>
            </div>
          )}

          <div className="mt-6 space-y-5">
            {drillQuestions.map((q, index) => {
              const resultItem = drillResult?.details.find(
                (item) => item.id === q.id
              );

              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
                      Question {index + 1} of {drillQuestions.length}
                    </span>
                    <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5 font-mono text-xs text-[#334155]">
                      {q.cidrBlock}
                    </span>
                  </div>

                  <label
                    htmlFor={q.id}
                    className="mt-2 block text-sm font-medium text-[#0F172A]"
                  >
                    {q.prompt}
                  </label>

                  <input
                    id={q.id}
                    type="text"
                    disabled={submitted}
                    value={answers[q.id] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    placeholder={q.placeholder}
                    className="mt-3 block w-full max-w-xs rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 font-mono text-sm text-[#0F172A] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none disabled:bg-[#F1F5F9]"
                  />

                  {resultItem && (
                    <div
                      className={`mt-3 rounded-md border p-3.5 text-xs leading-relaxed ${
                        resultItem.isCorrect
                          ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                          : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                      }`}
                    >
                      <p className="font-semibold">
                        {resultItem.isCorrect
                          ? "Correct."
                          : `Correct answer: ${resultItem.answer}`}
                      </p>
                      <p className="mt-1">{resultItem.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {saveError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-sm text-[#92400E]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <span>{saveError}</span>
            </div>
          )}

          {saveMessage && (
            <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 text-sm text-[#166534]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <span>{saveMessage}</span>
            </div>
          )}

          {drillResult && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] p-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
                  Drill Result
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {drillResult.correctCount} / {drillResult.total} correct (
                  {drillResult.score}%)
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium ${
                  drillResult.passed
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                    : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                }`}
              >
                {drillResult.passed ? "Passed (>= 80%)" : "Keep Practicing"}
              </span>
            </div>
          )}

          {!submitted && (
            <div className="mt-6">
              <button
                type="button"
                disabled={saving}
                onClick={handleSubmitDrill}
                className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
              >
                {saving && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>Submit Answers</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
