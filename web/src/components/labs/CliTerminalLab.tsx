"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Flag,
  Loader2,
  Terminal,
} from "lucide-react";

interface CliTerminalLabProps {
  labId: string;
  labSlug: string;
  instructions: string;
  config: Record<string, unknown>;
  isSignedIn: boolean;
  initialPassed: boolean;
}

interface TerminalLine {
  id: number;
  kind: "command" | "output" | "note";
  text: string;
}

interface ObjectiveDef {
  id: string;
  commandMatch: string;
  label: string;
}

const DEFAULT_COMMANDS = [
  "help",
  "enable",
  "show ip interface brief",
  "show vlan brief",
  "show ip route",
  "ping 192.168.10.1",
  "traceroute 8.8.8.8",
  "clear",
];

function normalizeCmd(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

function parseObjectives(
  config: Record<string, unknown>,
  targetVlan: number
): ObjectiveDef[] {
  if (Array.isArray(config.objectives)) {
    const parsed: ObjectiveDef[] = [];
    for (let i = 0; i < config.objectives.length; i += 1) {
      const item = config.objectives[i];
      if (!item || typeof item !== "object") continue;
      const obj = item as Record<string, unknown>;
      if (
        typeof obj.command_match === "string" &&
        typeof obj.label === "string"
      ) {
        parsed.push({
          id: typeof obj.id === "string" ? obj.id : `obj-${i + 1}`,
          commandMatch: normalizeCmd(obj.command_match),
          label: obj.label,
        });
      }
    }
    if (parsed.length > 0) return parsed;
  }

  return [
    {
      id: "ifbrief",
      commandMatch: "show ip interface brief",
      label: "Run show ip interface brief to verify interface status",
    },
    {
      id: "vlan",
      commandMatch: "show vlan brief",
      label: `Run show vlan brief to inspect VLAN ${targetVlan}`,
    },
    {
      id: "route",
      commandMatch: "show ip route",
      label: "Run show ip route to confirm the default gateway path",
    },
  ];
}

function parseCommandResponses(
  config: Record<string, unknown>
): Record<string, string> {
  const result: Record<string, string> = {};
  const raw = config.command_responses;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return result;
  }
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === "string") {
      result[normalizeCmd(key)] = value;
    }
  }
  return result;
}

export function CliTerminalLab({
  labId,
  labSlug,
  instructions,
  config,
  isSignedIn,
  initialPassed,
}: CliTerminalLabProps) {
  const targetVlan =
    typeof config.target_vlan === "number" ? config.target_vlan : 10;
  const targetName =
    typeof config.target_name === "string"
      ? config.target_name
      : "Office_Staff";
  const targetPort =
    typeof config.port === "string" ? config.port : "FastEthernet0/1";
  const consoleName =
    typeof config.console_name === "string"
      ? config.console_name
      : "Core-SW1 Console";
  const basePrompt =
    typeof config.prompt_prefix === "string"
      ? config.prompt_prefix
      : "Core-SW1>";
  const privPrompt =
    typeof config.privileged_prefix === "string"
      ? config.privileged_prefix
      : "Core-SW1#";
  const animationType =
    typeof config.animation_type === "string" ? config.animation_type : null;
  const flagInstruction =
    typeof config.flag_instruction === "string"
      ? config.flag_instruction
      : `All checks complete. Assemble the verification flag using pattern ORION{VLAN_<VLAN_ID>_READY}.`;

  const suggestedCommands = useMemo(() => {
    if (
      Array.isArray(config.suggested_commands) &&
      config.suggested_commands.every((item) => typeof item === "string")
    ) {
      return config.suggested_commands as string[];
    }
    return DEFAULT_COMMANDS;
  }, [config.suggested_commands]);

  const objectives = useMemo(
    () => parseObjectives(config, targetVlan),
    [config, targetVlan]
  );

  const customResponses = useMemo(
    () => parseCommandResponses(config),
    [config]
  );

  const [privileged, setPrivileged] = useState(false);
  const [commandInput, setCommandInput] = useState("");
  const [completedObjectiveIds, setCompletedObjectiveIds] = useState<string[]>(
    []
  );
  const [instructionRevealed, setInstructionRevealed] = useState(false);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 1,
      kind: "note",
      text: `OrionCampus Simulated ${consoleName} (read-only diagnostic mode)`,
    },
    {
      id: 2,
      kind: "note",
      text: "Type 'help' to view available commands and begin your checks.",
    },
  ]);

  const [flagInput, setFlagInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [passedState, setPassedState] = useState(initialPassed);
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);

  const outputRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(3);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  function appendLines(entries: Array<Omit<TerminalLine, "id">>) {
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({
        ...entry,
        id: nextIdRef.current++,
      })),
    ]);
  }

  function recordObjectiveProgress(normalizedCmd: string) {
    const matchedIds = objectives
      .filter(
        (obj) =>
          normalizedCmd === obj.commandMatch ||
          normalizedCmd.startsWith(`${obj.commandMatch} `)
      )
      .map((obj) => obj.id);

    if (matchedIds.length === 0) return;

    const merged = Array.from(
      new Set([...completedObjectiveIds, ...matchedIds])
    );
    setCompletedObjectiveIds(merged);

    if (
      !instructionRevealed &&
      objectives.length > 0 &&
      objectives.every((obj) => merged.includes(obj.id))
    ) {
      setInstructionRevealed(true);
      appendLines([
        {
          kind: "note",
          text: `[Diagnostic Summary] ${flagInstruction}`,
        },
      ]);
    }
  }

  function runCommand(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const promptPrefix = privileged ? privPrompt : basePrompt;
    const lower = normalizeCmd(trimmed);

    if (lower === "clear") {
      setLines([
        {
          id: nextIdRef.current++,
          kind: "note",
          text: "Console cleared. Type 'help' to view available commands.",
        },
      ]);
      return;
    }

    if (lower === "help") {
      const helpLines = suggestedCommands
        .map((cmd) => `  ${cmd}`)
        .join("\n");
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "output",
          text: `Available diagnostic commands:\n${helpLines}\n\nNote: Complete every checklist command to unlock the flag assembly instructions.`,
        },
      ]);
      return;
    }

    if (lower === "enable") {
      setPrivileged(true);
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "note",
          text: `Entered privileged mode (${privPrompt}). You can now run diagnostic checks.`,
        },
      ]);
      return;
    }

    if (lower === "exit" || lower === "disable") {
      setPrivileged(false);
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        { kind: "note", text: `Returned to user mode (${basePrompt}).` },
      ]);
      return;
    }

    if (Object.prototype.hasOwnProperty.call(customResponses, lower)) {
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        { kind: "output", text: customResponses[lower] },
      ]);
      recordObjectiveProgress(lower);
      return;
    }

    if (lower === "show ip interface brief") {
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "output",
          text: [
            "Interface              IP-Address      OK? Method Status   Protocol",
            "FastEthernet0/1        unassigned      YES unset  up       up",
            "FastEthernet0/2        unassigned      YES unset  down     down",
            "GigabitEthernet0/1     unassigned      YES unset  up       up",
            "Vlan1                  unassigned      YES unset  up       up",
            `Vlan${targetVlan}                 192.168.${targetVlan}.1    YES manual up       up`,
          ].join("\n"),
        },
      ]);
      recordObjectiveProgress(lower);
      return;
    }

    if (lower === "show vlan brief") {
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "output",
          text: [
            "VLAN Name                             Status    Ports",
            "---- -------------------------------- --------- -------------------------",
            `1    default                          active    Fa0/2, ${targetPort}`,
            `${targetVlan}   ${targetName.padEnd(32, " ")} active    (no access ports assigned)`,
            "20   Guest_WiFi                       active    Fa0/3, Fa0/4",
            "",
            `[Finding] ${targetPort} is still assigned to VLAN 1 instead of VLAN ${targetVlan} (${targetName}).`,
          ].join("\n"),
        },
      ]);
      recordObjectiveProgress(lower);
      return;
    }

    if (lower === "show ip route") {
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "output",
          text: [
            "Codes: C - connected, S - static, * - candidate default",
            "",
            "S*   0.0.0.0/0 [1/0] via 203.0.113.1",
            `C    192.168.${targetVlan}.0/24 is directly connected, Vlan${targetVlan}`,
            "C    192.168.20.0/24 is directly connected, Vlan20",
            "C    203.0.113.0/30 is directly connected, GigabitEthernet0/1",
          ].join("\n"),
        },
      ]);
      recordObjectiveProgress(lower);
      return;
    }

    if (lower === "ping" || lower.startsWith("ping ")) {
      const target = trimmed.split(/\s+/)[1] || "192.168.10.1";
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "output",
          text: [
            `Pinging ${target} with 32 bytes of data:`,
            `Reply from ${target}: bytes=32 time=2ms TTL=64`,
            `Reply from ${target}: bytes=32 time=1ms TTL=64`,
            `Reply from ${target}: bytes=32 time=2ms TTL=64`,
            `Ping statistics for ${target}: Packets: Sent = 3, Received = 3, Lost = 0 (0% loss)`,
          ].join("\n"),
        },
      ]);
      recordObjectiveProgress(lower);
      return;
    }

    if (lower === "traceroute" || lower.startsWith("traceroute ")) {
      const target = trimmed.split(/\s+/)[1] || "8.8.8.8";
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "output",
          text: [
            `Tracing route to ${target} over a maximum of 10 hops:`,
            `  1    1 ms   192.168.${targetVlan}.1 (Local Gateway)`,
            "  2    3 ms   203.0.113.1 (Edge-Router)",
            "  3   11 ms   198.51.100.14 (ISP-Gateway)",
            `  4   18 ms   ${target}`,
            "Trace complete.",
          ].join("\n"),
        },
      ]);
      recordObjectiveProgress(lower);
      return;
    }

    if (lower === "ip address print" || lower === "/ip address print") {
      appendLines([
        { kind: "command", text: `${promptPrefix} ${trimmed}` },
        {
          kind: "output",
          text: [
            "Flags: D - DYNAMIC",
            "#   ADDRESS            NETWORK         INTERFACE",
            "0   192.168.88.1/24    192.168.88.0    bridge-lan",
            `1   192.168.${targetVlan}.1/24    192.168.${targetVlan}.0    vlan${targetVlan}-${targetName.toLowerCase()}`,
            "2 D 203.0.113.2/30     203.0.113.0     ether1-wan",
          ].join("\n"),
        },
      ]);
      recordObjectiveProgress(lower);
      return;
    }

    appendLines([
      { kind: "command", text: `${promptPrefix} ${trimmed}` },
      {
        kind: "note",
        text: `Unknown command '${trimmed}'. Type 'help' to see supported commands.`,
      },
    ]);
  }

  function handleCommandSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runCommand(commandInput);
    setCommandInput("");
  }

  async function handleFlagSubmit(event: FormEvent<HTMLFormElement>) {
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
      setVerifyError("Please enter the flag derived from your terminal checks.");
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
        setVerifyMessage(data.message || "Flag verified! Lab passed.");
      } else {
        setVerifyError(
          data.message ||
            "That flag did not match. Double-check your terminal findings and format."
        );
      }
    } catch {
      setVerifyError("Could not reach the server to verify your flag.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="space-y-6">
      {animationType === "arp_resolution" && (
        <div className="rounded-xl border border-[#DBEAFE] bg-[#F1F5FD] p-5">
          <p className="text-xs font-semibold tracking-wider text-[#1B3B8C] uppercase">
            How ARP Resolves a Local MAC Address
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
            <div className="rounded-lg border border-[#DBEAFE] bg-[#FFFFFF] p-3">
              <p className="font-semibold text-[#0F172A]">1. ARP Request (Broadcast)</p>
              <p className="mt-1 text-[#475569]">
                PC asks FF:FF:FF:FF:FF:FF: Who owns the default gateway IP?
              </p>
            </div>
            <div className="rounded-lg border border-[#DBEAFE] bg-[#FFFFFF] p-3">
              <p className="font-semibold text-[#0F172A]">2. ARP Reply (Unicast)</p>
              <p className="mt-1 text-[#475569]">
                Only the gateway replies with its 48-bit hardware MAC address.
              </p>
            </div>
            <div className="rounded-lg border border-[#DBEAFE] bg-[#FFFFFF] p-3">
              <p className="font-semibold text-[#0F172A]">3. Cache &amp; Forward</p>
              <p className="mt-1 text-[#475569]">
                PC stores the MAC entry briefly and forwards ICMP ping frames directly.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Pane: Mission Objectives & Hints */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold text-[#0F172A]">
                Mission Briefing
              </h2>
              {passedState && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-medium text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Passed
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              {instructions}
            </p>

            <h3 className="mt-6 text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
              Diagnostic Checklist
            </h3>
            <ul className="mt-3 space-y-2.5">
              {objectives.map((item) => {
                const done = completedObjectiveIds.includes(item.id);
                return (
                  <li
                    key={item.id}
                    className="flex items-start gap-2.5 text-sm text-[#334155]"
                  >
                    {done ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#CBD5E1]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                  </li>
                );
              })}
              <li className="flex items-start gap-2.5 text-sm text-[#334155]">
                {passedState ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#CBD5E1]"
                    aria-hidden="true"
                  />
                )}
                <span>Submit the verification flag from your findings</span>
              </li>
            </ul>

            <h3 className="mt-6 text-xs font-semibold tracking-wider text-[#0F172A] uppercase">
              Quick Command Buttons
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {suggestedCommands.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCommand(cmd)}
                  className="rounded border border-[#E2E8F0] bg-[#FAF9F6] px-2 py-1 font-mono text-[11px] text-[#334155] transition-colors hover:border-[#1B3B8C] hover:text-[#1B3B8C]"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Flag Card */}
          <div className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-6">
            <div className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-[#1B3B8C]" aria-hidden="true" />
              <h2 className="font-serif text-lg font-semibold text-[#0F172A]">
                Submit Verification Flag
              </h2>
            </div>

            {instructionRevealed && (
              <p className="mt-3 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs leading-relaxed text-[#166534]">
                {flagInstruction}
              </p>
            )}

            {showSignInPrompt && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DBEAFE] bg-[#EFF4FC] p-3 text-xs text-[#1E3A8A]">
                <span>Sign in to verify flags and save your result.</span>
                <Link
                  href={`/auth/login?next=${encodeURIComponent(`/labs/${labSlug}`)}`}
                  className="rounded bg-[#1B3B8C] px-3 py-1 font-medium text-[#FFFFFF] hover:bg-[#152E6E]"
                >
                  Sign In
                </Link>
              </div>
            )}

            {verifyError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#92400E]"
              >
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <span>{verifyError}</span>
              </div>
            )}

            {verifyMessage && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs leading-relaxed text-[#166534]">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <span>{verifyMessage}</span>
              </div>
            )}

            <form onSubmit={handleFlagSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                value={flagInput}
                onChange={(e) => setFlagInput(e.target.value)}
                placeholder="ORION{...}"
                aria-label="Verification flag"
                className="block w-full rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1B3B8C] focus:ring-2 focus:ring-[#1B3B8C]/15 focus:outline-none"
              />
              <button
                type="submit"
                disabled={verifying}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1B3B8C] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#152E6E] disabled:opacity-60"
              >
                {verifying && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{verifying ? "Checking..." : "Submit Flag"}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Pane: Matte Slate Simulated CLI */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#334155] bg-[#0F172A] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#0F172A] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#E2E8F0]">
              <Terminal className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
              <span className="font-mono">{consoleName}</span>
            </div>
            <span className="rounded border border-[#334155] bg-[#1E293B] px-2 py-0.5 font-mono text-[11px] text-[#CBD5E1]">
              {privileged ? "Privileged (#)" : "User (>)"}
            </span>
          </div>

          <div
            ref={outputRef}
            className="h-[440px] flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed text-[#F8FAFC] sm:text-[13px]"
          >
            <div className="space-y-3">
              {lines.map((line) => (
                <pre
                  key={line.id}
                  className={`whitespace-pre-wrap break-words ${
                    line.kind === "command"
                      ? "font-semibold text-[#FFFFFF]"
                      : line.kind === "note"
                        ? "text-[#CBD5E1]"
                        : "text-[#E2E8F0]"
                  }`}
                >
                  {line.text}
                </pre>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCommandSubmit}
            className="flex items-center gap-2 border-t border-[#1E293B] bg-[#0F172A] px-4 py-3"
          >
            <label
              htmlFor="cli-command-input"
              className="shrink-0 font-mono text-xs font-semibold text-[#CBD5E1]"
            >
              {privileged ? privPrompt : basePrompt}
            </label>
            <input
              id="cli-command-input"
              type="text"
              autoComplete="off"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Type a command (for example: help)"
              className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none sm:text-[13px]"
            />
            <button
              type="submit"
              className="shrink-0 rounded border border-[#475569] bg-[#1E293B] px-3 py-1 font-mono text-xs text-[#F8FAFC] transition-colors hover:bg-[#334155]"
            >
              Run
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
