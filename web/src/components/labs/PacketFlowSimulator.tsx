"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";

interface PacketFlowSimulatorProps {
  labId: string;
  labSlug: string;
  config?: Record<string, unknown>;
  isSignedIn: boolean;
  initialPassed: boolean;
  initialBestScore: number;
}

interface FlowStage {
  step: number;
  layerTitle: string;
  location: string;
  summary: string;
  headers: Array<{ label: string; detail: string; emphasis: "cobalt" | "slate" | "neutral" }>;
}

interface FlowScenario {
  id: string;
  title: string;
  subtitle: string;
  stages: FlowStage[];
}

const SCENARIOS: FlowScenario[] = [
  {
    id: "dns_http",
    title: "Opening a Website (DNS + HTTP)",
    subtitle: "From typing a web address on your laptop to receiving the page.",
    stages: [
      {
        step: 1,
        layerTitle: "Application Layer",
        location: "Your Laptop",
        summary:
          "Your browser wants orioncampus.org. First it asks DNS for the server IP address, then prepares an HTTP GET request for the page.",
        headers: [
          { label: "HTTP Data", detail: "GET /course HTTP/1.1", emphasis: "cobalt" },
        ],
      },
      {
        step: 2,
        layerTitle: "Transport Layer (TCP)",
        location: "Your Laptop",
        summary:
          "TCP splits the web request into safe pieces and adds port numbers so the server knows this belongs to its web service (port 443 / 80).",
        headers: [
          { label: "TCP Header", detail: "Src Port 51422 -> Dst Port 80", emphasis: "slate" },
          { label: "HTTP Data", detail: "GET /course HTTP/1.1", emphasis: "cobalt" },
        ],
      },
      {
        step: 3,
        layerTitle: "Network Layer (IP)",
        location: "Your Laptop",
        summary:
          "IP wraps the segment into a packet and adds your laptop IP plus the remote web server IP so routers know the final destination.",
        headers: [
          { label: "IP Header", detail: "192.168.10.25 -> 203.0.113.40", emphasis: "cobalt" },
          { label: "TCP Header", detail: "Src 51422 -> Dst 80", emphasis: "slate" },
          { label: "HTTP Data", detail: "GET /course", emphasis: "neutral" },
        ],
      },
      {
        step: 4,
        layerTitle: "Data Link Layer (Ethernet)",
        location: "Your Laptop",
        summary:
          "Because the server is outside your room, the frame sets the destination MAC address to your local default gateway router.",
        headers: [
          { label: "MAC Frame", detail: "Laptop MAC -> Router MAC", emphasis: "slate" },
          { label: "IP Header", detail: "192.168.10.25 -> 203.0.113.40", emphasis: "cobalt" },
          { label: "TCP Header", detail: "Src 51422 -> Dst 80", emphasis: "neutral" },
          { label: "HTTP Data", detail: "GET /course", emphasis: "neutral" },
        ],
      },
      {
        step: 5,
        layerTitle: "Switch & Router Hop",
        location: "Office Switch -> Edge Router",
        summary:
          "The switch forwards the frame using its MAC table. The router strips the old MAC header, checks its IP routing table, and writes a fresh MAC header for the next hop.",
        headers: [
          { label: "New MAC Frame", detail: "Router WAN MAC -> ISP MAC", emphasis: "slate" },
          { label: "IP Header", detail: "192.168.10.25 -> 203.0.113.40 (unchanged)", emphasis: "cobalt" },
          { label: "TCP Header", detail: "Src 51422 -> Dst 80", emphasis: "neutral" },
          { label: "HTTP Data", detail: "GET /course", emphasis: "neutral" },
        ],
      },
      {
        step: 6,
        layerTitle: "Destination Arrival",
        location: "Web Server Network Card",
        summary:
          "The server receives raw bits over fiber, confirms the MAC frame matches its own card, and checks the IP address matches the server.",
        headers: [
          { label: "IP Header", detail: "Verified 203.0.113.40", emphasis: "cobalt" },
          { label: "TCP Header", detail: "Dst Port 80", emphasis: "slate" },
          { label: "HTTP Data", detail: "GET /course", emphasis: "neutral" },
        ],
      },
      {
        step: 7,
        layerTitle: "Decapsulation Complete",
        location: "Web Server App",
        summary:
          "Each remaining header is removed in reverse order until the web server reads the clean HTTP GET request and prepares the page to send back.",
        headers: [
          { label: "HTTP Data", detail: "Readable request received", emphasis: "cobalt" },
        ],
      },
    ],
  },
  {
    id: "arp_icmp",
    title: "Local Ping (ARP + ICMP)",
    subtitle: "Checking if an office printer on the same subnet is reachable.",
    stages: [
      {
        step: 1,
        layerTitle: "Application / Utility",
        location: "Staff PC",
        summary:
          "You run ping 192.168.10.50. Because the printer is in the same /24 subnet, your PC decides to deliver directly without using a router.",
        headers: [
          { label: "ICMP Echo Request", detail: "Hello, are you online?", emphasis: "cobalt" },
        ],
      },
      {
        step: 2,
        layerTitle: "ARP Broadcast Lookup",
        location: "Local Subnet",
        summary:
          "Your PC knows the IP (192.168.10.50) but needs the hardware MAC address. It broadcasts: Who owns 192.168.10.50?",
        headers: [
          { label: "ARP Question", detail: "Dst MAC FF:FF:FF:FF:FF:FF (Everyone)", emphasis: "slate" },
          { label: "Target IP", detail: "192.168.10.50", emphasis: "cobalt" },
        ],
      },
      {
        step: 3,
        layerTitle: "Network Layer (IP)",
        location: "Staff PC",
        summary:
          "Once the printer replies with its MAC address, your PC saves it in the ARP cache and wraps the ICMP ping inside an IP packet.",
        headers: [
          { label: "IP Header", detail: "192.168.10.25 -> 192.168.10.50", emphasis: "cobalt" },
          { label: "ICMP Data", detail: "Echo Request seq=1", emphasis: "neutral" },
        ],
      },
      {
        step: 4,
        layerTitle: "Data Link Frame",
        location: "Staff PC",
        summary:
          "Your PC attaches the printer's real MAC address directly into the Ethernet frame and sends electrical pulses out the Cat6 cable.",
        headers: [
          { label: "MAC Frame", detail: "PC MAC -> Printer MAC", emphasis: "slate" },
          { label: "IP Header", detail: "192.168.10.25 -> 192.168.10.50", emphasis: "cobalt" },
          { label: "ICMP Data", detail: "Echo Request seq=1", emphasis: "neutral" },
        ],
      },
      {
        step: 5,
        layerTitle: "Office Switch Hop",
        location: "Layer 2 Switch",
        summary:
          "The switch reads the printer's MAC address in its MAC table and forwards the frame out only Port 12—no router is needed at all.",
        headers: [
          { label: "Switch Forward", detail: "Port 4 -> Port 12 only", emphasis: "slate" },
          { label: "IP Header", detail: "192.168.10.25 -> 192.168.10.50", emphasis: "cobalt" },
          { label: "ICMP Data", detail: "Echo Request seq=1", emphasis: "neutral" },
        ],
      },
      {
        step: 6,
        layerTitle: "Printer Unwraps Frame",
        location: "Office Printer",
        summary:
          "The printer confirms the MAC frame matches its network card and removes the outer frame to inspect the IP packet and ICMP message.",
        headers: [
          { label: "IP Header", detail: "Verified 192.168.10.50", emphasis: "cobalt" },
          { label: "ICMP Data", detail: "Echo Request seq=1", emphasis: "neutral" },
        ],
      },
      {
        step: 7,
        layerTitle: "Echo Reply Sent Back",
        location: "Office Printer -> Staff PC",
        summary:
          "The printer sends back an ICMP Echo Reply. Your terminal displays Reply from 192.168.10.50: time=1ms.",
        headers: [
          { label: "ICMP Reply", detail: "Online and responding in 1ms", emphasis: "cobalt" },
        ],
      },
    ],
  },
];

const CONCEPT_QUESTIONS = [
  {
    id: "q1",
    question: "Which layer wraps data with source and destination IP addresses?",
    options: ["Data Link Layer", "Network Layer", "Application Layer"],
    correctIndex: 1,
    explanation:
      "The Network Layer (Layer 3 / Internet layer) adds logical IP addresses so routers can carry packets across different networks.",
  },
  {
    id: "q2",
    question: "Which tool discovers an unknown local hardware MAC address from a known IP?",
    options: ["ARP", "DNS", "HTTP"],
    correctIndex: 0,
    explanation:
      "ARP asks the local subnet who owns a specific IPv4 address so Ethernet frames can be addressed correctly.",
  },
  {
    id: "q3",
    question: "What does a router replace at each hop across the internet?",
    options: [
      "The web page text",
      "The Layer 2 MAC frame header",
      "The destination port number",
    ],
    correctIndex: 1,
    explanation:
      "The source and destination IP addresses stay the same end to end, while each router writes a fresh MAC header for the next local link.",
  },
];

interface ConceptQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

function parseScenarios(config?: Record<string, unknown>): FlowScenario[] {
  if (!config || !Array.isArray(config.scenarios)) return SCENARIOS;
  const parsed: FlowScenario[] = [];
  for (const raw of config.scenarios) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    if (
      typeof item.id === "string" &&
      typeof item.title === "string" &&
      typeof item.subtitle === "string" &&
      Array.isArray(item.stages)
    ) {
      const stages: FlowStage[] = [];
      for (const rawStage of item.stages) {
        if (!rawStage || typeof rawStage !== "object") continue;
        const st = rawStage as Record<string, unknown>;
        if (
          typeof st.step === "number" &&
          typeof st.layerTitle === "string" &&
          typeof st.location === "string" &&
          typeof st.summary === "string" &&
          Array.isArray(st.headers)
        ) {
          const headers = st.headers
            .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === "object"))
            .map((h) => ({
              label: String(h.label ?? ""),
              detail: String(h.detail ?? ""),
              emphasis:
                h.emphasis === "cobalt" || h.emphasis === "slate"
                  ? h.emphasis
                  : "neutral",
            })) as FlowStage["headers"];
          stages.push({
            step: st.step,
            layerTitle: st.layerTitle,
            location: st.location,
            summary: st.summary,
            headers,
          });
        }
      }
      if (stages.length > 0) {
        parsed.push({
          id: item.id,
          title: item.title,
          subtitle: item.subtitle,
          stages,
        });
      }
    }
  }
  return parsed.length > 0 ? parsed : SCENARIOS;
}

function parseConceptQuestions(
  config?: Record<string, unknown>
): ConceptQuestion[] {
  if (!config || !Array.isArray(config.concept_questions)) {
    return CONCEPT_QUESTIONS;
  }
  const parsed: ConceptQuestion[] = [];
  for (let i = 0; i < config.concept_questions.length; i += 1) {
    const raw = config.concept_questions[i];
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    if (
      typeof item.question === "string" &&
      Array.isArray(item.options) &&
      item.options.every((opt) => typeof opt === "string") &&
      typeof item.correctIndex === "number" &&
      typeof item.explanation === "string"
    ) {
      parsed.push({
        id: typeof item.id === "string" ? item.id : `cq-${i + 1}`,
        question: item.question,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: item.explanation,
      });
    }
  }
  return parsed.length > 0 ? parsed : CONCEPT_QUESTIONS;
}

export function PacketFlowSimulator({
  labId,
  labSlug,
  config,
  isSignedIn,
  initialPassed,
  initialBestScore,
}: PacketFlowSimulatorProps) {
  const scenarios = parseScenarios(config);
  const conceptQuestions = parseConceptQuestions(config);
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [stageIndex, setStageIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [passedState, setPassedState] = useState(initialPassed);
  const [bestScore, setBestScore] = useState(initialBestScore);

  const scenario =
    scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const stage = scenario.stages[stageIndex];

  function switchScenario(nextId: string) {
    setScenarioId(nextId);
    setStageIndex(0);
  }

  async function submitConceptCheck() {
    setSaveError("");
    setSaveMessage("");
    setSubmitted(true);

    let correctCount = 0;
    for (const q of conceptQuestions) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    }
    const score = Math.round((correctCount / conceptQuestions.length) * 100);
    const passed = correctCount >= Math.ceil(conceptQuestions.length * 0.66);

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
        setSaveError(data.error || "Could not save your lab result.");
        return;
      }
      setPassedState(Boolean(data.passed));
      setBestScore(typeof data.score === "number" ? data.score : score);
      setSaveMessage(
        passed
          ? `Result saved (${score}%). You passed the packet flow check.`
          : `Result saved (${score}%). Review the explanations and try again to get at least 2 of 3.`
      );
    } catch {
      setSaveError("Could not reach the server to save your result.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Scenario Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:px-5">
        <div className="flex flex-wrap gap-2">
          {scenarios.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchScenario(item.id)}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#1B3B8C] text-[#FFFFFF]"
                    : "border border-[#CBD5E1] bg-[#FAF9F6] text-[#334155] hover:bg-[#F1F5F9]"
                }`}
              >
                {item.title}
              </button>
            );
          })}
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

      {/* Stepper Simulator */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              {scenario.title}
            </h2>
            <p className="mt-1 text-sm text-[#475569]">{scenario.subtitle}</p>
          </div>
          <span className="rounded-full border border-[#DBEAFE] bg-[#EFF4FC] px-3 py-1 font-mono text-xs font-medium text-[#1B3B8C] tabular-nums">
            Stage {stage.step} of {scenario.stages.length}
          </span>
        </div>

        {/* Stage Step Buttons */}
        <div
          className="mt-6 grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${scenario.stages.length}, minmax(0, 1fr))`,
          }}
        >
          {scenario.stages.map((item, idx) => {
            const isCurrent = idx === stageIndex;
            const isPast = idx < stageIndex;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setStageIndex(idx)}
                className={`flex flex-col items-center rounded-md border px-1 py-2 text-center transition-colors ${
                  isCurrent
                    ? "border-[#1B3B8C] bg-[#1B3B8C] text-[#FFFFFF]"
                    : isPast
                      ? "border-[#BFDBFE] bg-[#EFF4FC] text-[#1B3B8C]"
                      : "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B] hover:border-[#CBD5E1]"
                }`}
              >
                <span className="font-mono text-xs font-semibold">
                  {item.step}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Stage Display */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-5 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
              {stage.location}
            </p>
            <h3 className="mt-1 font-serif text-xl font-semibold text-[#0F172A]">
              {stage.layerTitle}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#334155]">
              {stage.summary}
            </p>
          </div>

          <div className="rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] p-5 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#475569] uppercase">
              Current Packet Wrapper Stack
            </p>
            <div className="mt-4 space-y-2">
              {stage.headers.map((header) => (
                <div
                  key={`${stage.step}-${header.label}`}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-xs ${
                    header.emphasis === "cobalt"
                      ? "border-[#1B3B8C] bg-[#EFF4FC] text-[#0F172A]"
                      : header.emphasis === "slate"
                        ? "border-[#334155] bg-[#F1F5F9] text-[#0F172A]"
                        : "border-[#E2E8F0] bg-[#FAF9F6] text-[#334155]"
                  }`}
                >
                  <span className="font-semibold">{header.label}</span>
                  <span className="font-mono text-[11px]">{header.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Step Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          <button
            type="button"
            disabled={stageIndex === 0}
            onClick={() => setStageIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous Stage</span>
          </button>

          <button
            type="button"
            onClick={() => setStageIndex(0)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#1B3B8C]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restart Journey</span>
          </button>

          <button
            type="button"
            disabled={stageIndex === scenario.stages.length - 1}
            onClick={() =>
              setStageIndex((prev) =>
                Math.min(scenario.stages.length - 1, prev + 1)
              )
            }
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1B3B8C] px-4 py-2 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Next Stage</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 3-Question Concept Check */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
              Quick Concept Check (3 Questions)
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Get at least 2 out of 3 correct to record this simulator as
              passed.
            </p>
          </div>
          {submitted && (
            <button
              type="button"
              onClick={() => {
                setSelectedAnswers({});
                setSubmitted(false);
                setSaveMessage("");
                setSaveError("");
              }}
              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Reset Check
            </button>
          )}
        </div>

        {!isSignedIn && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 text-sm text-[#1E3A8A]">
            <span>Sign in to save your concept check result.</span>
            <Link
              href={`/auth/login?next=${encodeURIComponent(`/labs/${labSlug}`)}`}
              className="rounded-md bg-[#1B3B8C] px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              Sign In
            </Link>
          </div>
        )}

        <div className="mt-6 space-y-5">
          {conceptQuestions.map((q, index) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = submitted && chosen === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-lg border border-[#E2E8F0] bg-[#FAF9F6] p-5"
              >
                <p className="text-sm font-medium text-[#0F172A]">
                  {index + 1}. {q.question}
                </p>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={`flex w-full items-center rounded-md border px-3.5 py-2 text-left text-sm transition-colors ${
                          selected
                            ? "border-[#1B3B8C] bg-[#EFF4FC] font-medium text-[#1B3B8C]"
                            : "border-[#CBD5E1] bg-[#FFFFFF] text-[#334155] hover:bg-[#F8FAFC]"
                        } disabled:opacity-90`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div
                    className={`mt-3 rounded-md border p-3 text-xs leading-relaxed ${
                      isCorrect
                        ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                        : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                    }`}
                  >
                    <p className="font-semibold">
                      {isCorrect
                        ? "Correct."
                        : `Correct answer: ${q.options[q.correctIndex]}`}
                    </p>
                    <p className="mt-1">{q.explanation}</p>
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

        {!submitted && (
          <div className="mt-6">
            <button
              type="button"
              disabled={saving}
              onClick={submitConceptCheck}
              className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E] disabled:opacity-60"
            >
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>Check Answers</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
