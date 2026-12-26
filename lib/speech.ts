"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const LOUD_ENOUGH = 0.015;
const PAUSE_ENDS_PHRASE_MS = 1800;
const GIVE_UP_MS = 8000;
const MAX_PHRASE_MS = 45_000;

type Recording = { finish: (send: boolean) => void };

/**
 * Voice in and out. Speech is recorded here and transcribed by the server, and
 * replies are read aloud by the browser.
 */
export function useSpeech(
  sessionId: string,
  onPhrase: (text: string) => void,
  onError: (message: string) => void
) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const recording = useRef<Recording | null>(null);
  const generation = useRef(0);
  const handlers = useRef({ onPhrase, onError });

  useEffect(() => {
    handlers.current = { onPhrase, onError };
  });

  /** Drops whatever is being recorded, transcribed or read out. */
  const stop = useCallback(() => {
    generation.current += 1;
    recording.current?.finish(false);
    setTranscribing(false);
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    setSupported(Boolean(navigator.mediaDevices?.getUserMedia) && "MediaRecorder" in window);
    return stop;
  }, [stop]);

  const upload = useCallback(
    async (audio: Blob) => {
      const current = generation.current;
      setTranscribing(true);
      try {
        const form = new FormData();
        form.append("audio", audio);
        const response = await fetch(`/api/sessions/${sessionId}/transcribe`, {
          method: "POST",
          body: form,
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error ?? "Voice input failed. You can type instead.");
        if (current === generation.current && data.text) handlers.current.onPhrase(data.text);
      } catch (error) {
        if (current === generation.current) handlers.current.onError((error as Error).message);
      } finally {
        if (current === generation.current) setTranscribing(false);
      }
    },
    [sessionId]
  );

  const listen = useCallback(async () => {
    stop();
    const current = generation.current;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      const blocked = (error as Error).name === "NotAllowedError";
      handlers.current.onError(
        `${blocked ? "Microphone access is blocked for this site." : "No working microphone was found."} You can type instead.`
      );
      return;
    }
    // Cancelled while the browser was asking for permission.
    if (current !== generation.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    const recorder = new MediaRecorder(stream);
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const chunks: Blob[] = [];
    const startedAt = Date.now();
    let lastHeardAt = 0;
    let send = true;

    const finish = (shouldSend: boolean) => {
      send = shouldSend;
      if (recorder.state !== "inactive") recorder.stop();
    };

    // A pause after speaking ends the phrase, so no second tap is needed.
    const timer = window.setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const level = Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
      const now = Date.now();
      if (level > LOUD_ENOUGH) lastHeardAt = now;
      if (!lastHeardAt && now - startedAt > GIVE_UP_MS) finish(false);
      else if (lastHeardAt && now - lastHeardAt > PAUSE_ENDS_PHRASE_MS) finish(true);
      else if (now - startedAt > MAX_PHRASE_MS) finish(true);
    }, 100);

    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      window.clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      context.close();
      recording.current = null;
      setListening(false);
      if (send) upload(new Blob(chunks, { type: recorder.mimeType }));
    };

    recording.current = { finish };
    recorder.start();
    setListening(true);
  }, [stop, upload]);

  /** Ends the current phrase now and sends it. */
  const finishPhrase = useCallback(() => recording.current?.finish(true), []);

  const speak = useCallback((text: string, then?: () => void) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.onend = () => then?.();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  return { supported, listening, transcribing, listen, finishPhrase, speak, stop };
}
