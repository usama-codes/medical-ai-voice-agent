"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// The Web Speech API is not part of TypeScript's DOM types.
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};

function recognitionConstructor(): (new () => Recognition) | undefined {
  if (typeof window === "undefined") return undefined;
  const scope = window as unknown as Record<string, new () => Recognition>;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
}

/** Free speech input and output, provided by the browser itself. */
export function useSpeech(onPhrase: (text: string) => void, onError: (message: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const recognition = useRef<Recognition | null>(null);
  const handlers = useRef({ onPhrase, onError });

  useEffect(() => {
    handlers.current = { onPhrase, onError };
  });

  const stop = useCallback(() => {
    recognition.current?.abort();
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    setSupported(Boolean(recognitionConstructor()));
    return stop;
  }, [stop]);

  const listen = useCallback(() => {
    const Constructor = recognitionConstructor();
    if (!Constructor) return;
    stop();
    const session = new Constructor();
    session.lang = "en-US";
    session.interimResults = true;
    session.onresult = (event) => {
      const results = Array.from(event.results);
      const text = results.map((result) => result[0].transcript).join(" ").trim();
      if (results.every((result) => result.isFinal)) {
        setInterim("");
        if (text) handlers.current.onPhrase(text);
      } else {
        setInterim(text);
      }
    };
    session.onerror = (event) => {
      if (event.error === "not-allowed") {
        handlers.current.onError("Microphone access is blocked. You can type instead.");
      } else if (event.error !== "aborted" && event.error !== "no-speech") {
        handlers.current.onError("Voice input failed. You can type instead.");
      }
    };
    session.onend = () => {
      setListening(false);
      setInterim("");
    };
    recognition.current = session;
    setListening(true);
    session.start();
  }, [stop]);

  const speak = useCallback((text: string, then?: () => void) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.onend = () => then?.();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  return { supported, listening, interim, listen, speak, stop };
}
