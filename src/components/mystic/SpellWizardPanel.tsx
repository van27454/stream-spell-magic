import { useCallback, useEffect, useRef, useState } from "react";
import type { UIMessage, ChatStatus } from "ai";
import { Link } from "@tanstack/react-router";
import { X, RotateCcw, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuthIdentity } from "@/components/AuthIdentity";
import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { WIZARD_STARTERS, groundedSpellCards, wizardHistorySchema, type WizardEvent } from "@/lib/spell-wizard";
import logo from "@/assets/streamspell-logo.asset.json";

type WizardMessage = UIMessage<{ spellIds: string[]; complete: boolean }>;

export default function SpellWizardPanel({ open, close }: { open: boolean; close: () => void }) {
  const { userId } = useAuthIdentity();
  const storageKey = `streamspell-wizard-session:${userId ?? "guest"}`;
  const [messages, setMessages] = useState<WizardMessage[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const sending = useRef(false);
  const retryMessages = useRef<WizardMessage[]>([]);
  const busy = status === "submitted" || status === "streaming";
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = wizardHistorySchema.safeParse(JSON.parse(saved));
        if (parsed.success) setMessages(parsed.data);
      }
    } catch { /* Storage can be unavailable in private browsing. */ }
    setLoaded(true);
  }, [storageKey]);
  useEffect(() => {
    if (!loaded) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(messages.filter((message) => message.role === "user" || message.metadata?.complete).slice(-40))); }
    catch { /* The conversation still works without browser storage. */ }
  }, [messages, loaded, storageKey]);
  useEffect(() => { if (open && !busy) textarea.current?.focus(); }, [open, busy]);

  const send = useCallback(async (history: WizardMessage[]) => {
    if (sending.current || !userId) return;
    sending.current = true;
    retryMessages.current = history;
    setError(""); setStatus("submitted");
    const assistantId = crypto.randomUUID();
    setMessages([...history, { id: assistantId, role: "assistant", parts: [{ type: "text", text: "" }], metadata: { spellIds: [], complete: false } }]);
    const update = (text: string, spellIds: string[] = [], complete = false) => setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, parts: [{ type: "text", text }], metadata: { spellIds, complete } } : message));
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("Please sign in again to talk with the Wizard.");
      const context = history.map((message) => ({ role: message.role, content: message.parts.filter((part) => part.type === "text").map((part) => part.text).join("") })).filter((message) => message.content.trim()).slice(-6);
      const response = await fetch("/api/spell-wizard", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session.access_token}` }, body: JSON.stringify({ messages: context }) });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        throw new Error(result.error ?? "The Wizard could not reply. Please try again.");
      }
      if (!response.body) throw new Error("The Wizard connection could not be opened.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", finished = false;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        let boundary;
        while ((boundary = buffer.indexOf("\n\n")) >= 0) {
          const frame = buffer.slice(0, boundary); buffer = buffer.slice(boundary + 2);
          if (!frame.startsWith("data: ")) continue;
          const event = JSON.parse(frame.slice(6)) as WizardEvent;
          if (event.type === "error") throw new Error(event.error);
          if (event.type === "text") { setStatus("streaming"); update(event.text); }
          if (event.type === "done") { update(event.text, event.spellIds, true); finished = true; }
        }
      }
      if (!finished) throw new Error("The reply was interrupted. Please try again when you are ready.");
      setStatus("ready");
    } catch (failure) {
      setMessages(history); // Discard incomplete/filtered output rather than persisting it.
      setStatus("error");
      setError(failure instanceof Error ? failure.message : "The Wizard could not reply. Please try again.");
    } finally { sending.current = false; }
  }, [userId]);

  const submit = async () => {
    const text = input.trim();
    if (!text || busy || !userId) return;
    setInput("");
    await send([...messages, { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] }].slice(-40));
  };

  return <section hidden={!open} role="dialog" aria-modal="false" aria-labelledby="wizard-title" className="pointer-events-auto fixed right-3 bottom-24 flex h-[min(620px,calc(100dvh-110px))] w-[min(420px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-gold/40 bg-popover text-foreground shadow-2xl sm:right-6">
    <header className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3">
      <img src={logo.url} alt="" width={40} height={40} className="h-10 w-10 rounded-full" />
      <div className="min-w-0 flex-1"><h2 id="wizard-title" className="text-2xl">Spell Wizard</h2><p className="text-xs text-muted-foreground">A little wisdom, grounded in real services</p></div>
      <button type="button" aria-label="Close Spell Wizard" onClick={close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-muted"><X className="h-5 w-5" /></button>
    </header>
    <Conversation className="min-h-0" initial="instant" resize="instant">
      <ConversationContent className="gap-5 p-4">
        {messages.length === 0 && <div className="space-y-3"><p className="text-sm leading-6">Welcome, seeker. What would you like a little guidance with? No thunderbolts required.</p><div className="flex flex-wrap gap-2">{WIZARD_STARTERS.map((starter) => <button type="button" key={starter.label} onClick={() => { setInput(starter.text); textarea.current?.focus(); }} className="rounded-full border border-gold/30 px-3 py-2 text-xs text-gold-soft">{starter.label}</button>)}</div></div>}
        {messages.map((message) => <Message key={message.id} from={message.role} className="max-w-full">
          <MessageContent className={message.role === "user" ? "bg-primary! text-primary-foreground!" : "w-full"}>
            {message.parts.map((part, index) => part.type === "text" && part.text ? message.role === "assistant" ? <MessageResponse key={index} isAnimating={busy} components={{ a: ({ children }) => <span>{children}</span> }}>{part.text}</MessageResponse> : <p key={index} className="whitespace-pre-wrap break-words">{part.text}</p> : null)}
            {message.metadata?.complete && groundedSpellCards(message.metadata.spellIds).map((spell) => <article key={spell.id} className="rounded-xl border border-gold/30 bg-card p-3"><h3 className="text-lg text-gold-soft">{spell.name}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{spell.description}</p><Link to="/services/$slug" params={{ slug: spell.slug }} className="mt-2 inline-block text-sm text-gold-soft underline">Explore {spell.name}</Link></article>)}
          </MessageContent>
        </Message>)}
        {status === "submitted" && <div role="status"><Shimmer>Consulting the spellbook…</Shimmer></div>}
        {error && <div role="alert" className="space-y-2 rounded-xl border border-destructive/40 p-3 text-sm"><p>{error}</p><button type="button" onClick={() => send(retryMessages.current)} disabled={!userId || busy} className="inline-flex items-center gap-2 text-gold-soft underline"><RotateCcw className="h-3 w-3" />Retry reply</button></div>}
      </ConversationContent>
      <ConversationScrollButton aria-label="Scroll to latest Wizard message" />
    </Conversation>
    <footer className="shrink-0 space-y-2 border-t border-border p-3">
      {!userId && <p className="text-sm text-muted-foreground"><Link to="/auth" className="text-gold-soft underline">Sign in to talk with the Wizard</Link>. You can explore the starters first.</p>}
      <PromptInput onSubmit={submit} maxFiles={0} className="[&_[data-slot=input-group]]:bg-background">
        <PromptInputTextarea ref={textarea} aria-label="Message the Spell Wizard" placeholder="What brings you here?" maxLength={500} value={input} onChange={(event) => setInput(event.target.value)} disabled={busy || !userId} className="min-h-16 text-foreground placeholder:text-muted-foreground" />
        <PromptInputFooter className="justify-between"><span className="text-xs text-muted-foreground">{input.length}/500</span><PromptInputSubmit status={status} aria-label="Send Wizard message" disabled={busy || !userId || !input.trim()} className="h-9 w-9 shrink-0 rounded-full bg-primary text-primary-foreground"><Send className="h-4 w-4" /></PromptInputSubmit></PromptInputFooter>
      </PromptInput>
      <div className="flex items-start justify-between gap-2 text-[10px] leading-4 text-muted-foreground"><p>For entertainment and reflection. Chat stays in this tab for this session, not in your account.</p><button type="button" disabled={busy} onClick={() => { setMessages([]); setError(""); setStatus("ready"); }} className="shrink-0 underline">Clear chat</button></div>
    </footer>
  </section>;
}