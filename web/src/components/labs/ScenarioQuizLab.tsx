"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";

interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface ScenarioQuizLabProps {
  labId: string;
  labSlug: string;
  config: Record<string, unknown>;
  isSignedIn: boolean;
  initialPassed: boolean;
  initialBestScore: number;
}

const DEFAULT_QUESTIONS: QuizQuestion[] = [
  {
    id: "sq1",
    topic: "Layer 1 Check",
    question:
      "A staff laptop shows no link light where its Ethernet cable plugs into the wall switch. What should you check first?",
    options: [
      "Replace the office router",
      "Check the physical cable, wall jack, and switch port status",
      "Reinstall DNS on the server",
    ],
    correctIndex: 1,
    explanation:
      "Always troubleshoot from the bottom up. No link light points straight to Layer 1: a loose cable, bad patch cord, or disabled switch port.",
  },
  {
    id: "sq2",
    topic: "VLAN Isolation",
    question:
      "One desk PC was moved to a new switch port and can no longer reach its department printer or gateway, even though the link light is green. What is a very common cause?",
    options: [
      "The port is assigned to the wrong VLAN",
      "The fiber cable is too long",
      "The server clock is off by two seconds",
    ],
    correctIndex: 0,
    explanation:
      "If the new switch port sits in VLAN 1 instead of the staff VLAN, the PC stays isolated from its expected subnet and gateway.",
  },
  {
    id: "sq3",
    topic: "DNS vs. Routing",
    question:
      "You can successfully run ping 8.8.8.8, but opening websites by name fails in the browser. Which service is most likely broken?",
    options: ["STP", "DNS", "Port Security"],
    correctIndex: 1,
    explanation:
      "Pinging an IP proves routing and internet access work. Failing only on website names points directly to DNS lookup settings.",
  },
  {
    id: "sq4",
    topic: "Gateway Check",
    question:
      "What is the smartest first IP to ping when separating a local office problem from an ISP outage?",
    options: [
      "Your local default gateway",
      "A random website overseas",
      "Your printer's MAC address",
    ],
    correctIndex: 0,
    explanation:
      "Pinging your default gateway tells you right away whether the device can leave your local LAN successfully.",
  },
  {
    id: "sq5",
    topic: "Cisco CLI",
    question:
      "Which command safely shows a quick table of every interface, its IP address, and its up/down status?",
    options: [
      "debug ip packet",
      "show ip interface brief",
      "reload",
    ],
    correctIndex: 1,
    explanation:
      "show ip interface brief is fast, safe on busy routers, and summarizes IP and status health at a glance.",
  },
  {
    id: "sq6",
    topic: "DHCP Relay",
    question:
      "A central DHCP server lives in VLAN 100, while new laptops boot in VLAN 10 and fail to get IP addresses. What router feature forwards those requests?",
    options: [
      "DHCP Relay (ip helper-address)",
      "Telnet server",
      "Static NAT",
    ],
    correctIndex: 0,
    explanation:
      "Routers block broadcast traffic between VLANs. A DHCP relay converts the broadcast discovery into a unicast request sent to the DHCP server.",
  },
];

function parseQuestions(config: Record<string, unknown>): QuizQuestion[] {
  if (!Array.isArray(config.questions)) return DEFAULT_QUESTIONS;

  const parsed: QuizQuestion[] = [];
  for (let i = 0; i < config.questions.length; i += 1) {
    const raw = config.questions[i];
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
        id: typeof item.id === "string" ? item.id : `q-${i + 1}`,
        topic: typeof item.topic === "string" ? item.topic : "Scenario",
        question: item.question,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: item.explanation,
      });
    }
  }

  return parsed.length > 0 ? parsed : DEFAULT_QUESTIONS;
}

export function ScenarioQuizLab({
  labId,
  labSlug,
  config,
  isSignedIn,
  initialPassed,
  initialBestScore,
}: ScenarioQuizLabProps) {
  const questions = useMemo(() => parseQuestions(config), [config]);
  const passingScore =
    typeof config.passing_score === "number" ? config.passing_score : 80;
  const animationType =
    typeof config.animation_type === "string" ? config.animation_type : null;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [passedState, setPassedState] = useState(initialPassed);
  const [bestScore, setBestScore] = useState(initialBestScore);

  const currentQuestion = questions[currentIndex];
  const answered = selectedOption !== null;
  const isRightAnswer = answered && selectedOption === currentQuestion.correctIndex;
  const finalScore = Math.round((correctCount / questions.length) * 100);
  const finalPassed = finalScore >= passingScore;

  function handleSelectOption(optionIdx: number) {
    if (answered) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  }

  async function handleNext() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    setFinished(true);
    setSaveError("");
    setSaveMessage("");

    const computedScore = Math.round((correctCount / questions.length) * 100);
    const computedPassed = computedScore >= passingScore;

    if (!isSignedIn) {
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/labs/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labId,
          passed: computedPassed,
          score: computedScore,
        }),
      });
      const data = (await response.json()) as {
        passed?: boolean;
        score?: number;
        error?: string;
      };
      if (!response.ok) {
        setSaveError(data.error || "Could not save your quiz score.");
        return;
      }
      setPassedState(Boolean(data.passed));
      setBestScore(typeof data.score === "number" ? data.score : computedScore);
      setSaveMessage(
        computedPassed
          ? `Score saved (${computedScore}%). You passed the readiness quiz!`
          : `Score saved (${computedScore}%). Score ${passingScore}% or higher to pass.`
      );
    } catch {
      setSaveError("Could not reach the server to save your score.");
    } finally {
      setSaving(false);
    }
  }

  function handleRestart() {
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
    setSaveMessage("");
    setSaveError("");
  }

  if (finished) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 sm:p-9">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#1B3B8C] uppercase">
          Quiz Summary
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#0F172A] tabular-nums">
          You scored {finalScore}% ({correctCount} / {questions.length})
        </h2>
        <p className="mt-2 text-sm text-[#475569]">
          Passing score is {passingScore}%.
          {finalPassed
            ? " You are ready to move forward with confidence."
            : " Review any weak spots and try again whenever you are ready."}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium ${
              finalPassed
                ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
            }`}
          >
            {finalPassed ? "Passed" : "Needs Another Try"}
          </span>
          {isSignedIn && bestScore > 0 && (
            <span className="font-mono text-xs text-[#475569] tabular-nums">
              Best saved score: {bestScore}%
            </span>
          )}
        </div>

        {!isSignedIn && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-4 text-sm text-[#1E3A8A]">
            <span>Sign in to save your quiz score to your account.</span>
            <Link
              href={`/auth/login?next=${encodeURIComponent(`/labs/${labSlug}`)}`}
              className="rounded-md bg-[#1B3B8C] px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
            >
              Sign In
            </Link>
          </div>
        )}

        {saving && (
          <p className="mt-5 inline-flex items-center gap-2 text-xs text-[#475569]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Saving your score...
          </p>
        )}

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

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retake Quiz</span>
          </button>
          <Link
            href="/labs"
            className="inline-flex items-center rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Back to Practice Labs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {animationType === "ospf_routing" && (
        <div className="rounded-xl border border-[#DBEAFE] bg-[#F1F5FD] p-5">
          <p className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
            OSPF Area 0 &amp; Lowest-Cost Path Reference
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-[#DBEAFE] bg-[#FFFFFF] p-3">
              <p className="font-semibold text-[#0F172A]">Area 0 Backbone</p>
              <p className="mt-1 text-[#475569]">
                Every non-backbone area (Area 10, Area 20) connects through Area 0 to exchange routes.
              </p>
            </div>
            <div className="rounded-lg border border-[#DBEAFE] bg-[#FFFFFF] p-3">
              <p className="font-semibold text-[#0F172A]">10 Gbps Fiber Link (Lower Cost)</p>
              <p className="mt-1 text-[#475569]">
                Cost = Reference Bandwidth / Link Bandwidth. Faster links win automatically over slow links.
              </p>
            </div>
            <div className="rounded-lg border border-[#DBEAFE] bg-[#FFFFFF] p-3">
              <p className="font-semibold text-[#0F172A]">Administrative Distance</p>
              <p className="mt-1 font-mono text-[11px] text-[#334155]">
                Connected 0 | Static 1 | EIGRP 90 | OSPF 110 | RIP 120
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded border border-[#DBEAFE] bg-[#EFF4FC] px-2.5 py-0.5 text-xs font-medium text-[#1B3B8C]">
            {currentQuestion.topic}
          </span>
          <span className="font-mono text-xs text-[#475569] tabular-nums">
            Question {currentIndex + 1} of {questions.length}
          </span>
        </div>

        {isSignedIn && (passedState || bestScore > 0) && (
          <div className="flex items-center gap-2 text-xs">
            {passedState && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 font-medium text-[#15803D]">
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

      {/* Progress Bar */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
        <div
          className="h-full rounded-full bg-[#1B3B8C] transition-all"
          style={{
            width: `${((currentIndex + (answered ? 1 : 0)) / questions.length) * 100}%`,
          }}
        />
      </div>

      <h2 className="mt-6 font-serif text-2xl leading-snug font-semibold text-[#0F172A]">
        {currentQuestion.question}
      </h2>

      <div className="mt-6 space-y-3">
        {currentQuestion.options.map((opt, idx) => {
          const isSelected = selectedOption === idx;
          const isCorrectChoice = idx === currentQuestion.correctIndex;

          let styleClass =
            "border-[#CBD5E1] bg-[#FFFFFF] text-[#0F172A] hover:border-[#1B3B8C] hover:bg-[#FAF9F6]";

          if (answered) {
            if (isCorrectChoice) {
              styleClass = "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] font-medium";
            } else if (isSelected && !isCorrectChoice) {
              styleClass = "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]";
            } else {
              styleClass = "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B]";
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => handleSelectOption(idx)}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3.5 text-left text-sm transition-colors ${styleClass}`}
            >
              <span>{opt}</span>
              {answered && isCorrectChoice && (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`mt-6 rounded-lg border p-4 text-sm leading-relaxed ${
            isRightAnswer
              ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
              : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
          }`}
        >
          <p className="font-semibold">
            {isRightAnswer ? "Correct!" : "Not quite right."}
          </p>
          <p className="mt-1">{currentQuestion.explanation}</p>
        </div>
      )}

      {answered && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-md bg-[#1B3B8C] px-5 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
          >
            <span>
              {currentIndex < questions.length - 1
                ? "Next Question"
                : "Finish & Save Score"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
    </div>
  );
}
