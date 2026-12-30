import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Bot,
  Send,
  ShieldCheck,
  Globe,
  MessageSquare,
  User,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  Lock,
} from "lucide-react";

import { PageContainer } from "../components/ui/PageContainer";
import { useAuth } from "../context/AuthContext";
import {
  getScanHistory,
  getSavedScan,
  type ScanHistoryItem,
} from "../services/scanApi";

import {
  sendAIChatMessage,
  type AIChatMessage,
} from "../services/aiChatApi";

type AnalystMode = "general" | "scan";

export function AiAssistantPage() {
  const { scanId } = useParams<{ scanId?: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [mode, setMode] = useState<AnalystMode>(
    scanId ? "scan" : "general"
  );

  const [scans, setScans] = useState<ScanHistoryItem[]>([]);
  const [selectedScanId, setSelectedScanId] = useState<string>(
    scanId || ""
  );

  const [selectedScan, setSelectedScan] =
    useState<ScanHistoryItem | null>(null);

  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingScans, setLoadingScans] = useState(false);
  const [scanError, setScanError] = useState("");
  const [chatError, setChatError] = useState("");

  const [historyAttempt, setHistoryAttempt] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Changes when the conversation is reset, so late replies are discarded.
  const conversationRef = useRef(0);

  // Synchronize the analyst mode with the current route.
  useEffect(() => {
	conversationRef.current += 1;
	setMode(scanId ? "scan" : "general");
	setSelectedScanId(scanId || "");
	setMessages([]);
	setChatError("");
	setScanError("");
	}, [scanId]);

  // Load assessment history.
  useEffect(() => {
    let active = true;

    async function loadScans() {
      setLoadingScans(true);
      setScanError("");

      try {
        const response = await getScanHistory(100, 0);

        if (!active) return;

        setScans(response.items);

        if (scanId) {
          const exists = response.items.some(
            (scan) => scan.scan_id === Number(scanId)
          );

          if (!exists) {
            setScanError(
              "The requested assessment was not found in your history."
            );
          }
        }
      } catch {
        if (active) {
          setScanError("Unable to load assessment history.");
        }
      } finally {
        if (active) {
          setLoadingScans(false);
        }
      }
    }

    loadScans();

    return () => {
      active = false;
    };
  }, [scanId, historyAttempt]);

  // Load details for the selected assessment.
  useEffect(() => {
    let active = true;

    async function loadSelectedScan() {
      if (mode !== "scan" || !selectedScanId) {
        setSelectedScan(null);
        return;
      }

      try {
        const scan = await getSavedScan(Number(selectedScanId));

        if (active) {
          setSelectedScan(scan);
        }
      } catch {
        if (active) {
          setSelectedScan(null);
          setScanError(
            "Unable to access this assessment. Please select another one."
          );
        }
      }
    }

    loadSelectedScan();

    return () => {
      active = false;
    };
  }, [mode, selectedScanId, historyAttempt]);

  // Automatically scroll to the latest message.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  function changeMode(newMode: AnalystMode) {
    if (mode === newMode) return;

    conversationRef.current += 1;
    setMode(newMode);
    setMessages([]);
    setChatError("");
    setInput("");
  }

  function handleScanChange(value: string) {
    conversationRef.current += 1;
    setSelectedScanId(value);
    setMessages([]);
    setChatError("");
    setScanError("");
  }

  async function handleSend() {
    const message = input.trim();

    if (!message || loading) return;

    if (mode === "scan" && !selectedScanId) {
      setChatError("Please select an assessment before starting scan analysis.");
      return;
    }

    const userMessage: AIChatMessage = {
      role: "user",
      content: message,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setChatError("");

    const conversation = conversationRef.current;

    try {
      const response = await sendAIChatMessage({
        message,
        // The API rejects history entries over 2000 characters, which
        // AI answers can exceed.
        conversation_history: messages.slice(-10).map((item) => ({
          role: item.role,
          content: item.content.slice(0, 2000),
        })),
        scan_id:
          mode === "scan" ? Number(selectedScanId) : null,
      });

      if (!response.success || !response.answer) {
        throw new Error("The AI analyst returned an empty response.");
      }

      if (conversation !== conversationRef.current) return;

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.answer,
        },
      ]);
    } catch (error) {
      if (conversation !== conversationRef.current) return;

      // Give the unanswered message back so it can be sent again.
      setMessages(messages);
      setInput(message);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to contact the AI analyst. Please try again.";

      setChatError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  function startNewConversation() {
    conversationRef.current += 1;
    setMessages([]);
    setInput("");
    setChatError("");
  }

  const canSend =
    input.trim().length > 0 &&
    !loading &&
    (mode === "general" || Boolean(selectedScanId));

  return (
    <PageContainer>
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="rounded-xl bg-indigo-100 p-2 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Bot size={23} />
              </div>

              <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                AI-IWSAP INTELLIGENCE
              </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              AI Security Analyst
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Understand security, investigate findings, and improve your
              website's protection through conversation.
            </p>
          </div>

          <button
            onClick={startNewConversation}
            disabled={messages.length === 0 || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw size={15} />
            New conversation
          </button>
        </div>

        {/* Mode selection */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <button
            onClick={() => changeMode("general")}
            className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
              mode === "general"
                ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500 dark:bg-indigo-500/10"
                : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900"
            }`}
          >
            <div className="rounded-lg bg-blue-100 p-2 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
              <Globe size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                General Cybersecurity
              </h2>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Ask questions about cybersecurity, networking, vulnerabilities,
                and security concepts.
              </p>
            </div>
          </button>

          <button
            onClick={() => changeMode("scan")}
            className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
              mode === "scan"
                ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500 dark:bg-indigo-500/10"
                : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900"
            }`}
          >
            <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Scan Analysis
              </h2>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Investigate assessment findings, understand risks, and discuss
                remediation.
              </p>
            </div>
          </button>
        </div>

        {/* Selected assessment */}
        {mode === "scan" && (
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <label
              htmlFor="scan-select"
              className="mb-2 block text-sm font-semibold text-gray-800 dark:text-gray-200"
            >
              Select Security Assessment
            </label>

            <div className="relative">
              <select
                id="scan-select"
                value={selectedScanId}
                onChange={(event) =>
                  handleScanChange(event.target.value)
                }
                disabled={loadingScans}
                className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-3 pr-10 text-sm text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="">
                  {loadingScans
                    ? "Loading assessments..."
                    : "Choose an assessment"}
                </option>

                {scans.map((scan) => (
                  <option
                    key={scan.scan_id}
                    value={String(scan.scan_id)}
                  >
                    Scan #{isAdmin
                      ? scan.scan_id
                      : scan.display_scan_number ?? scan.scan_id
                      } — {scan.target_url}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={17}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            {selectedScan && (
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {selectedScan.target_url}
                </span>

                <span>
                  Score:{" "}
                  {selectedScan.security_score !== null
                    ? `${selectedScan.security_score}/100`
                    : "Unavailable"}
                </span>

                <span>
                  Risk: {selectedScan.risk_level || "Unavailable"}
                </span>

                <span>
                  Findings: {selectedScan.total_findings}
                </span>
              </div>
            )}

            {scanError && (
              <p className="mt-3 flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                <AlertCircle size={14} />
                {scanError}
                <button
                  type="button"
                  onClick={() => setHistoryAttempt((value) => value + 1)}
                  className="font-medium underline underline-offset-4"
                >
                  Reload list
                </button>
              </p>
            )}

            {!loadingScans && scans.length === 0 && !scanError && (
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                No assessments are available. Complete a website assessment
                first.
              </p>
            )}
          </div>
        )}

        {/* Chat area */}
        <div className="flex min-h-[520px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">

          {/* Chat header */}
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-indigo-100 p-2 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Bot size={20} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                  AI Security Analyst
                </h2>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {mode === "general"
                    ? "General cybersecurity conversation"
                    : "Assessment-aware security conversation"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Local AI
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">

            {messages.length === 0 && (
              <div className="flex min-h-[340px] flex-col items-center justify-center px-4 text-center">

                <div className="mb-4 rounded-2xl bg-indigo-100 p-4 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <MessageSquare size={32} />
                </div>

                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {mode === "general"
                    ? "How can I help you today?"
                    : "Let's investigate your assessment"}
                </h3>

                <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                  {mode === "general"
                    ? "Ask me about network security, web vulnerabilities, Linux, penetration testing, or any cybersecurity topic."
                    : "Select an assessment above and ask me to explain its findings, security risks, possible causes, or recommended fixes."}
                </p>

                <div className="mt-6 flex max-w-lg flex-wrap justify-center gap-2">
                  {(mode === "general"
                    ? [
                        "What is SQL injection?",
                        "Explain HTTPS and TLS",
                        "How does a firewall work?",
                      ]
                    : [
                        "Explain my security findings",
                        "Which issues should I fix first?",
                        "How can I improve my security score?",
                      ]
                  ).map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInput(suggestion)}
                      className="rounded-full border border-gray-200 px-3 py-2 text-xs text-gray-600 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-indigo-500/10"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="mt-1 h-8 w-8 shrink-0 rounded-full bg-indigo-100 p-1.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Bot size={20} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%] ${
                    message.role === "user"
                      ? "rounded-br-sm bg-indigo-600 text-white"
                      : "rounded-bl-sm bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">
                    {message.content}
                  </p>
                </div>

                {message.role === "user" && (
                  <div className="mt-1 h-8 w-8 shrink-0 rounded-full bg-gray-200 p-1.5 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    <User size={20} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-indigo-100 p-1.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Bot size={20} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  <Loader2 size={16} className="animate-spin" />
                  AI is thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error message */}
          {chatError && (
            <div className="mx-4 mb-2 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-400 sm:mx-6">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{chatError}</span>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-200 p-4 dark:border-gray-700 sm:p-5">
            <div className="flex items-end gap-3 rounded-xl border border-gray-300 bg-gray-50 p-2 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-800">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  mode === "general"
                    ? "Ask a cybersecurity question..."
                    : "Ask about your assessment..."
                }
                rows={2}
                maxLength={2000}
                disabled={loading}
                className="max-h-32 min-h-[48px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:opacity-60 dark:text-white"
              />

              <button
                onClick={handleSend}
                disabled={!canSend}
                aria-label="Send message"
                className="mb-1 rounded-lg bg-indigo-600 p-3 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-gray-400">
              <span>
                Press Enter to send · Shift + Enter for a new line
              </span>

              <span>{input.length}/2000</span>
            </div>
          </div>
        </div>

        {/* Privacy note */}
        <div className="flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Lock size={14} className="mt-0.5 shrink-0" />
          <p>
            AI-IWSAP uses a locally hosted AI model. Assessment information is
            provided to the model to help explain security findings. Always
            verify recommendations before applying them to production systems.
          </p>
        </div>
      </div>
    </PageContainer>
  );
}