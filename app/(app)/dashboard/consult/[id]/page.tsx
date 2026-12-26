"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import ReportDialog from "@/components/ReportDialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Consultation, Turn } from "@/lib/consultation";
import { MAX_MESSAGE_LENGTH, TURNS_PER_SESSION } from "@/lib/limits";
import { useSpeech } from "@/lib/speech";

const STARTERS = ["It started a few days ago", "It comes and goes", "It has been getting worse"];

export default function Consult() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [loadError, setLoadError] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [ending, setEnding] = useState(false);
  const [voice, setVoice] = useState(true);
  const handsFree = useRef(false);
  const voiceRef = useRef(true);
  const end = useRef<HTMLDivElement>(null);
  const [voiceInput, setVoiceInput] = useState(false);
  const speech = useSpeech(id, send, (message) => {
    handsFree.current = false;
    toast.error(message);
  });

  useEffect(() => {
    api<Consultation & { voiceInput: boolean }>(`/api/sessions/${id}`)
      .then((data) => {
        setVoiceInput(data.voiceInput);
        setConsultation(data);
        setTurns(data.conversation);
      })
      .catch((error) => setLoadError(error.message));
  }, [id]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [turns, speech.transcribing, sendError]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || sending) return;
    setSending(true);
    setSendError("");
    setDraft("");
    setTurns((current) => [...current, { role: "user", text: message }]);
    try {
      const { reply } = await api<{ reply: string }>(`/api/sessions/${id}/messages`, "POST", {
        text: message,
      });
      setTurns((current) => [...current, { role: "assistant", text: reply }]);
      if (voiceRef.current) {
        // In a voice conversation, listen again once the reply has been read out.
        speech.speak(reply, () => handsFree.current && speech.listen());
      }
    } catch (error) {
      handsFree.current = false;
      setTurns((current) => current.slice(0, -1));
      setDraft(message);
      setSendError((error as Error).message);
    } finally {
      setSending(false);
    }
  }

  function toggleMic() {
    if (speech.listening) speech.finishPhrase();
    else {
      handsFree.current = true;
      speech.listen();
    }
  }

  function toggleVoice() {
    voiceRef.current = !voice;
    setVoice(!voice);
    if (voice) speech.stop();
  }

  async function finish() {
    handsFree.current = false;
    voiceRef.current = false;
    speech.stop();
    setEnding(true);
    setSendError("");
    try {
      await api(`/api/sessions/${id}/report`, "POST");
      toast.success("Your visit note is ready.");
      router.push("/dashboard");
    } catch (error) {
      setSendError((error as Error).message);
      voiceRef.current = voice;
      setEnding(false);
    }
  }

  if (loadError) {
    return (
      <p>
        {loadError}{" "}
        <Link href="/dashboard" className="underline">
          Back to dashboard
        </Link>
      </p>
    );
  }
  if (!consultation) return <Loader2 className="mx-auto size-8 animate-spin" aria-label="Loading" />;

  const used = turns.filter((turn) => turn.role === "user").length;
  const closed = Boolean(consultation.report);

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-2xl flex-col gap-4">
      <div className="flex items-center gap-4">
        {consultation.image && (
          <Image
            src={consultation.image}
            alt=""
            width={64}
            height={64}
            className="size-16 rounded-full object-cover"
          />
        )}
        <div className="flex-1">
          <h1 className="text-xl font-bold">AI {consultation.specialist}</h1>
          <div className="mt-1 flex items-center gap-2">
            <progress
              value={used}
              max={TURNS_PER_SESSION}
              aria-label="Messages used"
              className="h-1.5 w-28 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
            />
            <span className="font-mono text-xs text-muted-foreground">
              {used}/{TURNS_PER_SESSION} messages
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleVoice}
          aria-pressed={voice}
          aria-label="Read replies aloud"
        >
          {voice ? <Volume2 /> : <VolumeX />}
        </Button>
      </div>

      <p className="border-l-4 border-highlight pl-3 text-sm text-muted-foreground">
        This is an AI, not a doctor. Leave out names and other identifying details. In an emergency,
        call your local emergency number. Replies can be slow because this runs on free services.
      </p>

      <div role="log" aria-live="polite" className="flex min-h-64 flex-1 flex-col gap-3 py-2">
        {turns.length === 0 && (
          <div className="m-auto flex flex-col items-center gap-3 text-center">
            <p className="font-display text-2xl font-bold">What is troubling you?</p>
            {!closed &&
              STARTERS.map((starter) => (
                <Button key={starter} variant="outline" size="sm" onClick={() => setDraft(starter)}>
                  {starter}
                </Button>
              ))}
          </div>
        )}
        {turns.map((turn, index) => (
          <p
            key={index}
            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 ${
              turn.role === "user"
                ? "self-end rounded-br-sm bg-primary text-primary-foreground"
                : "self-start rounded-bl-sm border bg-card"
            }`}
          >
            {turn.text}
          </p>
        ))}
        {(speech.listening || speech.transcribing) && (
          <p className="self-end text-sm italic text-muted-foreground">
            {speech.listening ? "Listening… pause when you are done" : "Writing down what you said…"}
          </p>
        )}
        {sending && <Loader2 className="size-5 animate-spin" aria-label="Waiting for a reply" />}
        {sendError && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {sendError}
          </p>
        )}
        <div ref={end} />
      </div>

      {closed ? (
        <ReportDialog consultation={consultation} />
      ) : (
        <>
          <form
            className="sticky bottom-3 flex gap-2 rounded-2xl border bg-card p-2 shadow-lg"
            onSubmit={(event) => {
              event.preventDefault();
              handsFree.current = false;
              speech.stop();
              send(draft);
            }}
          >
            {voiceInput && speech.supported && (
              <Button
                type="button"
                size="icon"
                variant={speech.listening ? "destructive" : "outline"}
                onClick={toggleMic}
                disabled={sending || ending || speech.transcribing}
                aria-label={speech.listening ? "Send what I said" : "Speak"}
              >
                {speech.listening ? <MicOff /> : <Mic />}
              </Button>
            )}
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Type your message"
              aria-label="Your message"
              className="min-w-0 flex-1 rounded-xl bg-transparent px-3"
            />
            <Button type="submit" size="icon" disabled={!draft.trim() || sending || ending} aria-label="Send">
              <Send />
            </Button>
          </form>
          {!(voiceInput && speech.supported) && (
            <p className="text-sm text-muted-foreground">
              Voice input is not available right now. Typing works as usual.
            </p>
          )}
          <Button variant="secondary" onClick={finish} disabled={!used || sending || ending}>
            {ending && <Loader2 className="animate-spin" />}
            {ending ? "Writing your note, this can take a minute" : "End and write my note"}
          </Button>
        </>
      )}
    </div>
  );
}
