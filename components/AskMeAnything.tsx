"use client";

import Link from "next/link";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { RAG_CONFIG } from "@/lib/rag/config";

interface ChatSource {
  title: string;
  source: string;
  url: string;
  score: number;
}

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  sources: ChatSource[];
  complete: boolean;
}

const suggestedQuestions = [
  "What AI research projects have you worked on?",
  "What did you do at F5 Networks?",
  "What have you written about AI art?",
  "What was your role in the college music club?",
];

function updateMessage(
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>,
  id: number,
  update: (message: ChatMessage) => ChatMessage,
): void {
  setMessages((messages) =>
    messages.map((message) => (message.id === id ? update(message) : message)),
  );
}

export default function AskMeAnything() {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const nextMessageId = useRef(0);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  async function ask(questionText: string) {
    const cleanQuestion = questionText.trim();
    if (!cleanQuestion || isSending) return;

    const userId = nextMessageId.current++;
    const answerId = nextMessageId.current++;
    setQuestion("");
    setIsSending(true);
    setMessages((current) => [
      ...current,
      { id: userId, role: "user", text: cleanQuestion, sources: [], complete: true },
      { id: answerId, role: "assistant", text: "", sources: [], complete: false },
    ]);

    try {
      const history = messages
        .filter(
          (message) =>
            message.complete &&
            !message.sources.some((source) => source.source === "Contact"),
        )
        .slice(-RAG_CONFIG.maxConversationMessages)
        .map(({ role, text }) => ({
          role,
          text: text.slice(0, RAG_CONFIG.maxConversationMessageCharacters),
        }));
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: cleanQuestion, history }),
      });

      if (!response.ok) {
        let message =
          response.status === 429
            ? "Too many questions right now. Please wait a little and try again."
            : "I couldn't answer that just now. Please try again.";
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) message = data.error;
        } catch {
          // WAF responses may not be JSON.
        }
        updateMessage(setMessages, answerId, (current) => ({
          ...current,
          text: message,
          sources: [],
          complete: true,
        }));
        return;
      }

      if (!response.body) {
        throw new Error("The chat response did not include a readable stream.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let streamError = "";
      let streamCompleted = false;

      function handleFrame(frame: string) {
        let eventName = "message";
        let data = "";
        for (const line of frame.split("\n")) {
          if (line.startsWith("event:")) eventName = line.slice(6).trim();
          if (line.startsWith("data:")) data += line.slice(5).trim();
        }
        if (!data) return;

        if (eventName === "sources") {
          const sources = JSON.parse(data) as ChatSource[];
          updateMessage(setMessages, answerId, (current) => ({
            ...current,
            sources,
          }));
        } else if (eventName === "token") {
          const token = JSON.parse(data) as string;
          updateMessage(setMessages, answerId, (current) => ({
            ...current,
            text: current.text + token,
          }));
        } else if (eventName === "error") {
          const error = JSON.parse(data) as { message?: string };
          streamError = error.message || "I couldn't finish that answer.";
        } else if (eventName === "done") {
          streamCompleted = true;
          updateMessage(setMessages, answerId, (current) => {
            const unknownAnswer = /^I don't know that one\.?$/i.test(
              current.text.trim(),
            );
            return {
              ...current,
              sources: unknownAnswer ? [] : current.sources,
              complete: true,
            };
          });
        }
      }

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, "\n");
        const frames = buffer.split("\n\n");
        buffer = frames.pop() || "";
        frames.forEach(handleFrame);
        if (done) break;
      }
      if (buffer.trim()) handleFrame(buffer);
      if (!streamCompleted && !streamError) {
        streamError = "The answer stream ended unexpectedly. Please try again.";
      }
      if (streamError) {
        updateMessage(setMessages, answerId, (current) => ({
          ...current,
          text: current.text
            ? `${current.text}\n\n${streamError}`
            : streamError,
          sources: [],
          complete: true,
        }));
      }
    } catch {
      updateMessage(setMessages, answerId, (current) => ({
        ...current,
        text: current.text
          ? `${current.text}\n\nI couldn't connect just now. Please try again.`
          : "I couldn't connect just now. Please try again.",
        sources: [],
        complete: true,
      }));
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(question);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      launcherRef.current?.focus();
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          id="ask-me-anything-panel"
          role="dialog"
          aria-label="Ask me anything"
          className="mb-3 flex h-[min(38rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-md flex-col border border-[#cbd0c7] bg-[#fbfaf6] text-[#142326] shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <header className="flex items-center justify-between border-b border-[#cbd0c7] px-4 py-3 dark:border-slate-700">
            <div>
              <h2 className="font-bold">Ask me anything</h2>
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
                Portfolio Q&amp;A
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                launcherRef.current?.focus();
              }}
              className="rounded-sm p-2 text-xl leading-none text-slate-600 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-[#e85d3f] dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          <div
            className="flex-1 space-y-4 overflow-y-auto p-4"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {messages.length === 0 && (
              <div>
                <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
                  Ask about my CV, projects, writing, or interests.
                </p>
                <div className="flex flex-col items-start gap-2">
                  {suggestedQuestions.map((suggestion) => (
                    <button
                      type="button"
                      key={suggestion}
                      onClick={() => void ask(suggestion)}
                      className="border border-[#cbd0c7] px-3 py-2 text-left text-xs hover:border-[#e85d3f] hover:text-[#c94831] focus:outline-none focus:ring-2 focus:ring-[#e85d3f] dark:border-slate-700 dark:hover:text-[#ff7658]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <article
                key={message.id}
                className={
                  message.role === "user"
                    ? "ml-8 border-l-2 border-[#e85d3f] pl-3"
                    : "mr-3"
                }
              >
                <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  {message.role === "user" ? "You" : "Answer"}
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.text ||
                    (isSending && message.role === "assistant"
                      ? "Thinking…"
                      : "")}
                </p>
                {message.complete && message.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.sources.map((source) => (
                      <Link
                        key={`${source.source}-${source.title}-${source.url}`}
                        href={source.url}
                        className="text-xs text-[#c94831] underline underline-offset-2 hover:text-[#142326] focus:outline-none focus:ring-2 focus:ring-[#e85d3f] dark:text-[#ff7658] dark:hover:text-white"
                      >
                        {source.title}
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[#cbd0c7] p-3 dark:border-slate-700">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <label className="sr-only" htmlFor="ask-me-question">
                Your question
              </label>
              <input
                ref={inputRef}
                id="ask-me-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={handleInputKeyDown}
                maxLength={500}
                placeholder="Ask a question…"
                disabled={isSending}
                className="min-w-0 flex-1 border border-[#cbd0c7] bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#e85d3f] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <button
                type="submit"
                disabled={isSending || !question.trim()}
                className="bg-[#e85d3f] px-3 py-2 text-sm font-semibold text-white hover:bg-[#c94831] focus:outline-none focus:ring-2 focus:ring-[#e85d3f] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Ask
              </button>
            </form>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              Portfolio questions and recent chat context are processed by
              Google Gemini. Greetings, chat-help, and contact questions are
              answered by this site. Don&apos;t share personal info.
            </p>
          </div>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "ask-me-anything-panel" : undefined}
        className="ml-auto flex min-h-12 items-center gap-2 border border-[#142326] bg-[#e85d3f] px-4 py-3 font-semibold text-white shadow-lg hover:bg-[#c94831] focus:outline-none focus:ring-2 focus:ring-[#e85d3f] focus:ring-offset-2 dark:border-slate-200"
      >
        <span aria-hidden="true">?</span>
        Ask me anything
      </button>
    </div>
  );
}
