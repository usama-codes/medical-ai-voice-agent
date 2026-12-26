"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import ReportDialog from "@/components/ReportDialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Consultation, Turn } from "@/lib/consultation";
import { MAX_MESSAGE_LENGTH, TURNS_PER_SESSION } from "@/lib/limits";
import { useSpeech } from "@/lib/speech";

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
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight">{consultation.specialist} questions</h1>
          <p className="text-sm text-muted-foreground">
            {used} of {TURNS_PER_SESSION} answers used
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleVoice}
          aria-pressed={voice}
          aria-label="Read replies aloud"
        >
          {voice ? <Volume2 /> : <VolumeX />}
          {voice ? "Reading aloud" : "Muted"}
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        This is an AI, not a doctor. Leave out names and other identifying details. In an emergency,
        call your local emergency number. Replies can be slow because this runs on free services.
      </p>

      <div className="sheet">
        <div role="log" aria-live="polite">
          {turns.length === 0 && (
            <div className="box">
              <p className="box-label">{consultation.specialist} asks</p>
              <p>What is troubling you?</p>
            </div>
          )}
          {turns.map((turn, index) => (
            <div key={index} className="box">
              <p className="box-label">
                {turn.role === "user" ? "You" : `${consultation.specialist} asks`}
              </p>
              <p className={`whitespace-pre-wrap ${turn.role === "user" ? "typed text-lg" : ""}`}>
                {turn.text}
              </p>
            </div>
          ))}
          {(speech.listening || speech.transcribing) && (
            <p className="box typed">
              {speech.listening ? "Listening… pause when you are done" : "Writing down what you said…"}
            </p>
          )}
          {sending && (
            <p className="box flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Waiting for the next question
            </p>
          )}
          {sendError && (
            <p role="alert" className="box font-semibold text-destructive">
              {sendError}
            </p>
          )}
        </div>

        {!closed && (
          <form
            className="p-4"
            onSubmit={(event) => {
              event.preventDefault();
              handsFree.current = false;
              speech.stop();
              send(draft);
            }}
          >
            <label htmlFor="answer" className="box-label">
              Your answer
            </label>
            <input
              id="answer"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              autoComplete="off"
              placeholder="Write here"
              className="ruled typed"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="submit" disabled={!draft.trim() || sending || ending}>
                Send answer
              </Button>
              {voiceInput && speech.supported && (
                <Button
                  type="button"
                  variant={speech.listening ? "destructive" : "outline"}
                  onClick={toggleMic}
                  disabled={sending || ending || speech.transcribing}
                >
                  {speech.listening ? <MicOff /> : <Mic />}
                  {speech.listening ? "Stop and send" : "Speak instead"}
                </Button>
              )}
            </div>
            {!(voiceInput && speech.supported) && (
              <p className="mt-2 text-sm text-muted-foreground">
                Voice input is not available right now. Typing works as usual.
              </p>
            )}
          </form>
        )}
        <div ref={end} />
      </div>

      {closed ? (
        <ReportDialog consultation={consultation} />
      ) : (
        <Button variant="secondary" size="lg" onClick={finish} disabled={!used || sending || ending}>
          {ending && <Loader2 className="animate-spin" />}
          {ending ? "Writing your note, this can take a minute" : "End and write my note"}
        </Button>
      )}
    </div>
  );
}
