"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Flag,
  HelpCircle,
  Loader2,
  ShieldAlert,
} from "lucide-react";

interface CtfChallengeLabProps {
  labId: string;
  labSlug: string;
  instructions: string;
  config: Record<string, unknown>;
  isSignedIn: boolean;
  initialPassed: boolean;
}

interface RuleRow {
  number: string;
  action: string;
  protocol: string;
  port: string;
  effect: string;
  tone: string;
}

interface AlertRow {
  host: string;
  service: string;
  status: string;
  metric: string;
  tone: string;
  note: string;
}

const DEFAULT_RULES: RuleRow[] = [
  {
    number: "10",
    action: "permit",
    protocol: "tcp",
    port: "80 (HTTP)",
    effect: "Unencrypted web traffic allowed",
    tone: "verified",
  },
  {
    number: "20",
    action: "deny",
    protocol: "ip",
    port: "any",
    effect: "Blocks HTTPS visitors (deny-all line)",
    tone: "amber",
  },
];

function parseRules(config: Record<string, unknown>): RuleRow[] {
  if (!Array.isArray(config.rules)) return DEFAULT_RULES;
  const rows: RuleRow[] = [];
  for (const item of config.rules) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    rows.push({
      number: String(raw.number ?? ""),
      action: String(raw.action ?? ""),
      protocol: String(raw.protocol ?? ""),
      port: String(raw.port ?? ""),
      effect: String(raw.effect ?? ""),
      tone: String(raw.tone ?? "neutral"),
    });
  }
  return rows.length > 0 ? rows : DEFAULT_RULES;
}

function parseAlerts(config: Record<string, unknown>): AlertRow[] {
  if (!Array.isArray(config.alerts)) return [];
  const rows: AlertRow[] = [];
  for (const item of config.alerts) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    rows.push({
      host: String(raw.host ?? ""),
      service: String(raw.service ?? ""),
      status: String(raw.status ?? ""),
      metric: String(raw.metric ?? ""),
      tone: String(raw.tone ?? "neutral"),
      note: String(raw.note ?? ""),
    });
  }
  return rows;
}

export function CtfChallengeLab({
  labId,
  labSlug,
  instructions,
  config,
  isSignedIn,
  initialPassed,
}: CtfChallengeLabProps) {
  const mode =
    config.mode === "log_triage" ? "log_triage" : "acl_tester";
  const difficulty =
    typeof config.difficulty === "string" ? config.difficulty : "beginner";
  const tableTitle =
    typeof config.table_title === "string"
      ? config.table_title
      : mode === "log_triage"
        ? "Core Services Health Snapshot"
        : "Current Firewall Rules (ACL 110 — Inbound on Edge Interface)";

  const rules = useMemo(() => parseRules(config), [config]);
  const alerts = useMemo(() => parseAlerts(config), [config]);

  const ruleTesterConfig =
    config.rule_tester && typeof config.rule_tester === "object"
      ? (config.rule_tester as Record<string, unknown>)
      : {};
  const expectedAction =
    typeof ruleTesterConfig.expected_action === "string"
      ? ruleTesterConfig.expected_action
      : "permit";
  const expectedProtocol =
    typeof ruleTesterConfig.expected_protocol === "string"
      ? ruleTesterConfig.expected_protocol
      : "tcp";
  const expectedPort =
    typeof ruleTesterConfig.expected_port === "string"
      ? ruleTesterConfig.expected_port
      : "443";
  const ruleSuccessMsg =
    typeof ruleTesterConfig.success_message === "string"
      ? ruleTesterConfig.success_message
      : "Rule accepted! Assemble the flag in uppercase as ORION{<ACTION>_<PROTOCOL>_<PORT>}.";
  const ruleFailureMsg =
    typeof ruleTesterConfig.failure_message === "string"
      ? ruleTesterConfig.failure_message
      : "Connection still blocked. Make sure your rule permits TCP traffic on port 443 before the deny-all line.";

  const diagnosisConfig =
    config.diagnosis && typeof config.diagnosis === "object"
      ? (config.diagnosis as Record<string, unknown>)
      : {};
  const serviceOptions = Array.isArray(diagnosisConfig.service_options)
    ? diagnosisConfig.service_options.map(String)
    : ["DNS", "DHCP", "NTP", "SNMP"];
  const hostOptions = Array.isArray(diagnosisConfig.host_options)
    ? diagnosisConfig.host_options.map(String)
    : [];
  const expectedService =
    typeof diagnosisConfig.expected_service === "string"
      ? diagnosisConfig.expected_service
      : "";
  const expectedHost =
    typeof diagnosisConfig.expected_host === "string"
      ? diagnosisConfig.expected_host
      : "";
  const diagSuccessMsg =
    typeof diagnosisConfig.success_message === "string"
      ? diagnosisConfig.success_message
      : "Root cause confirmed! Assemble the flag with underscores: ORION{<SERVICE>_<HOST_IP_WITH_UNDERSCORES>}.";
  const diagFailureMsg =
    typeof diagnosisConfig.failure_message === "string"
      ? diagnosisConfig.failure_message
      : "That combination is not the root cause. Review the CRITICAL alert row above.";

  const hints = useMemo(() => {
    if (
      Array.isArray(config.hints) &&
      config.hints.every((item) => typeof item === "string")
    ) {
      return config.hints as string[];
    }
    const configHint =
      typeof config.hint === "string"
        ? config.hint
        : "Check the evidence table carefully and watch for the root cause.";
    return [
      configHint,
      "Regular HTTP uses TCP port 80. Secure HTTPS websites require TCP port 443.",
      "Submit your recovered flag in uppercase format ORION{...}.",
    ];
  }, [config]);

  const [openHint, setOpenHint] = useState<number | null>(null);

  // ACL rule tester state
  const [selectedAction, setSelectedAction] = useState("permit");
  const [selectedProtocol, setSelectedProtocol] = useState("tcp");
  const [selectedPort, setSelectedPort] = useState("80");

  // Log triage state
  const [selectedService, setSelectedService] = useState(
    serviceOptions[0] ?? ""
  );
  const [selectedHost, setSelectedHost] = useState(hostOptions[0] ?? "");

  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const [flagInput, setFlagInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [passedState, setPassedState] = useState(initialPassed);
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);

  function handleRuleTest() {
    if (
      selectedAction.toLowerCase() === expectedAction.toLowerCase() &&
      selectedProtocol.toLowerCase() === expectedProtocol.toLowerCase() &&
      selectedPort.trim() === expectedPort.trim()
    ) {
      setTestResult({ ok: true, message: ruleSuccessMsg });
    } else {
      setTestResult({ ok: false, message: ruleFailureMsg });
    }
  }

  function handleDiagnosisCheck() {
    if (
      selectedService.toLowerCase() === expectedService.toLowerCase() &&
      selectedHost.trim() === expectedHost.trim()
    ) {
      setTestResult({ ok: true, message: diagSuccessMsg });
    } else {
      setTestResult({ ok: false, message: diagFailureMsg });
    }
  }

  async function handleSubmitFlag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setVerifyMessage("");
    setVerifyError("");
    setShowSignInPrompt(false);

    if (!isSignedIn) {
      setShowSignInPrompt(true);
      return;
    }

    const trimmed = flagInput.trim();
    if (!trimmed) {
      setVerifyError("Please enter a flag in the format ORION{...}.");
      return;
    }

    setVerifying(true);
    try {
      const response = await fetch("/api/labs/verify-flag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ labId, flag: trimmed }),
      });

      const data = (await response.json()) as {
        passed?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        if (response.status === 401) {
          setShowSignInPrompt(true);
        } else {
          setVerifyError(data.error || data.message || "Could not verify flag.");
        }
        return;
      }

      if (data.passed) {
        setPassedState(true);
        setVerifyMessage(data.message || "Challenge solved! Result saved.");
      } else {
        setVerifyError(
          data.message ||
            "That flag is incorrect. Check your investigation findings and try again."
        );
      }
    } catch {
      setVerifyError("Could not reach the server to verify your flag.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Pane: Scenario, Evidence Table & Interactive Checker */}
      <div className="space-y-6 lg:col-span-7">
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
              Incident Scenario
            </h2>
            <span className="rounded-full border border-[#E2E8F0] bg-[#FAF9F6] px-2.5 py-0.5 text-xs font-medium text-[#334155] capitalize">
              Difficulty: {difficulty}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            {instructions}
          </p>

          <h3 className="mt-6 text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
            {tableTitle}
          </h3>

          {mode === "log_triage" ? (
            <>
              <div className="mt-3 overflow-x-auto rounded-lg border border-[#E2E8F0]">
                <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] font-semibold tracking-wide text-[#475569] uppercase">
                      <th className="px-3.5 py-2.5">Host IP</th>
                      <th className="px-3.5 py-2.5">Service</th>
                      <th className="px-3.5 py-2.5">Status</th>
                      <th className="px-3.5 py-2.5">Observed Metric</th>
                      <th className="px-3.5 py-2.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {alerts.map((row) => (
                      <tr
                        key={`${row.host}-${row.service}`}
                        className={
                          row.tone === "amber" ? "bg-[#FFFBEB]/70" : undefined
                        }
                      >
                        <td className="px-3.5 py-2.5 font-mono text-[#0F172A]">
                          {row.host}
                        </td>
                        <td className="px-3.5 py-2.5 font-semibold text-[#0F172A]">
                          {row.service}
                        </td>
                        <td
                          className={`px-3.5 py-2.5 font-mono font-semibold ${
                            row.tone === "verified"
                              ? "text-[#15803D]"
                              : row.tone === "amber"
                                ? "text-[#B45309]"
                                : "text-[#475569]"
                          }`}
                        >
                          {row.status}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-[#334155]">
                          {row.metric}
                        </td>
                        <td className="px-3.5 py-2.5 text-[#475569]">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] p-5">
                <div className="flex items-center gap-2">
                  <Activity
                    className="h-4 w-4 text-[#1B3B8C]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {typeof diagnosisConfig.title === "string"
                      ? diagnosisConfig.title
                      : "Confirm Root Cause"}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#475569]">
                  {typeof diagnosisConfig.subtitle === "string"
                    ? diagnosisConfig.subtitle
                    : "Select the failing service and IP address to verify your analysis."}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    aria-label="Failing service"
                    className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#0F172A]"
                  >
                    {serviceOptions.map((svc) => (
                      <option key={svc} value={svc}>
                        {svc}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedHost}
                    onChange={(e) => setSelectedHost(e.target.value)}
                    aria-label="Failing host IP"
                    className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#0F172A]"
                  >
                    {hostOptions.map((host) => (
                      <option key={host} value={host}>
                        {host}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleDiagnosisCheck}
                  className="mt-4 rounded-md border border-[#1B3B8C] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] transition-colors hover:bg-[#EFF4FC]"
                >
                  Check Diagnosis
                </button>

                {testResult && (
                  <div
                    className={`mt-4 rounded-md border p-3 text-xs leading-relaxed ${
                      testResult.ok
                        ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                        : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                    }`}
                  >
                    <span>{testResult.message}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="mt-3 overflow-x-auto rounded-lg border border-[#E2E8F0]">
                <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#FAF9F6] font-semibold tracking-wide text-[#475569] uppercase">
                      <th className="px-3.5 py-2.5">Rule #</th>
                      <th className="px-3.5 py-2.5">Action</th>
                      <th className="px-3.5 py-2.5">Protocol</th>
                      <th className="px-3.5 py-2.5">Port</th>
                      <th className="px-3.5 py-2.5">Observed Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] font-mono">
                    {rules.map((rule) => (
                      <tr
                        key={rule.number}
                        className={
                          rule.tone === "amber" ? "bg-[#FFFBEB]/60" : undefined
                        }
                      >
                        <td className="px-3.5 py-2.5 text-[#475569]">
                          {rule.number}
                        </td>
                        <td
                          className={`px-3.5 py-2.5 ${
                            rule.tone === "verified"
                              ? "text-[#15803D]"
                              : rule.tone === "amber"
                                ? "text-[#B45309]"
                                : "text-[#0F172A]"
                          }`}
                        >
                          {rule.action}
                        </td>
                        <td className="px-3.5 py-2.5 text-[#0F172A]">
                          {rule.protocol}
                        </td>
                        <td className="px-3.5 py-2.5 text-[#0F172A]">
                          {rule.port}
                        </td>
                        <td
                          className={`px-3.5 py-2.5 font-sans ${
                            rule.tone === "amber"
                              ? "text-[#92400E]"
                              : "text-[#475569]"
                          }`}
                        >
                          {rule.effect}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 rounded-lg border border-[#CBD5E1] bg-[#FAF9F6] p-5">
                <div className="flex items-center gap-2">
                  <ShieldAlert
                    className="h-4 w-4 text-[#1B3B8C]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-[#0F172A]">
                    {typeof ruleTesterConfig.title === "string"
                      ? ruleTesterConfig.title
                      : "Test a Missing Rule (Inserted at Rule #15)"}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#475569]">
                  {typeof ruleTesterConfig.subtitle === "string"
                    ? ruleTesterConfig.subtitle
                    : "Build the rule that lets secure web visitors reach the server."}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value)}
                    aria-label="Rule action"
                    className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#0F172A]"
                  >
                    <option value="permit">permit</option>
                    <option value="deny">deny</option>
                  </select>

                  <select
                    value={selectedProtocol}
                    onChange={(e) => setSelectedProtocol(e.target.value)}
                    aria-label="Rule protocol"
                    className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#0F172A]"
                  >
                    <option value="tcp">tcp</option>
                    <option value="udp">udp</option>
                    <option value="icmp">icmp</option>
                  </select>

                  <input
                    type="text"
                    value={selectedPort}
                    onChange={(e) => setSelectedPort(e.target.value)}
                    placeholder="Port (e.g. 443)"
                    aria-label="Destination port"
                    className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#0F172A]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleRuleTest}
                  className="mt-4 rounded-md border border-[#1B3B8C] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#1B3B8C] transition-colors hover:bg-[#EFF4FC]"
                >
                  Test Rule
                </button>

                {testResult && (
                  <div
                    className={`mt-4 rounded-md border p-3 text-xs leading-relaxed ${
                      testResult.ok
                        ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
                        : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                    }`}
                  >
                    <span className="font-mono">{testResult.message}</span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Progressive Expandable Hints */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-[#0F172A]">
              Progressive Hints
            </h2>
          </div>

          <div className="mt-4 space-y-2.5">
            {hints.map((hint, idx) => {
              const isOpen = openHint === idx;
              return (
                <div
                  key={hint}
                  className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#FAF9F6]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenHint(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-[#0F172A]"
                  >
                    <span>Hint {idx + 1}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#475569] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 text-xs leading-relaxed text-[#475569]">
                      {hint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Pane: Flag Submission */}
      <div className="lg:col-span-5">
        <div className="sticky top-[92px] rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Submit Flag
              </h2>
            </div>
            {passedState && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Solved
              </span>
            )}
          </div>

          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Submit the flag derived from your verified findings above. Flags
            follow the format{" "}
            <code className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-xs text-[#0F172A]">
              ORION&#123;...&#125;
            </code>
            .
          </p>

          {(!isSignedIn || showSignInPrompt) && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-3.5 text-xs text-[#1E3A8A]">
              <span>Sign in to verify flags securely on the server.</span>
              <Link
                href={`/auth/login?next=${encodeURIComponent(`/labs/${labSlug}`)}`}
                className="rounded bg-[#1B3B8C] px-3 py-1.5 font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
              >
                Sign In
              </Link>
            </div>
          )}

          {verifyError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#92400E]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <span>{verifyError}</span>
            </div>
          )}

          {verifyMessage && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3.5 text-xs leading-relaxed text-[#166534]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <span>{verifyMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmitFlag} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="ctf-flag-input"
                className="block text-xs font-semibold tracking-wider text-[#475569] uppercase"
              >
                Challenge Flag
              </label>
              <input
                id="ctf-flag-input"
                type="text"
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
                placeholder="ORION{...}"
                className="mt-1.5 block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={verifying}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
            >
              {verifying && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{verifying ? "Verifying..." : "Verify Flag"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
