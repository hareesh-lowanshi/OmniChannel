import { useCallback, useEffect, useRef, useState } from "react";
import { Mp3Encoder } from "@breezystack/lamejs";

// Container formats in order of preference. WhatsApp accepts ogg (opus), mp4 (aac) and mpeg;
// webm (what Chrome records) is the last resort and has to be converted on the server.
const MIME_CANDIDATES = ["audio/ogg;codecs=opus", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"];

const pickMime = () =>
  typeof MediaRecorder === "undefined"
    ? ""
    : MIME_CANDIDATES.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";

async function toMp3(blob) {
  const ctx = new AudioContext();
  try {
    const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
    const pcm = Int16Array.from(audio.getChannelData(0), (s) => Math.max(-1, Math.min(1, s)) * 0x7fff);
    const encoder = new Mp3Encoder(1, audio.sampleRate, 64);
    const parts = [];
    for (let i = 0; i < pcm.length; i += 1152) {
      parts.push(encoder.encodeBuffer(pcm.subarray(i, i + 1152)));
    }
    parts.push(encoder.flush());
    return new File(parts, `voice-${Date.now()}.mp3`, { type: "audio/mpeg" });
  } finally {
    ctx.close();
  }
}

/**
 * Records a voice note with the microphone.
 *
 *  const { recording, seconds, start, stop, cancel } = useVoiceRecorder({ onError });
 *  start()  : asks for the microphone and starts recording
 *  stop()   : stops and resolves a File (or null when nothing was recorded)
 *  cancel() : stops and throws the recording away
 */
export function useVoiceRecorder({ onError } = {}) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  // Releases the microphone and resets the state
  const cleanup = useCallback(() => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    chunksRef.current = [];
    setRecording(false);
    setSeconds(0);
  }, []);

  const start = useCallback(async () => {
    if (recorderRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onErrorRef.current?.("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = pickMime();
      const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);

      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start();

      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      cleanup();
      onErrorRef.current?.("Microphone access was blocked. Allow the microphone and try again.");
    }
  }, [cleanup]);

  const stop = useCallback(
    () =>
      new Promise((resolve) => {
        const recorder = recorderRef.current;
        if (!recorder) {
          resolve(null);
          return;
        }

                recorder.onstop = async () => {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType });
          cleanup();
          if (blob.size === 0) return resolve(null);
          try {
            resolve(await toMp3(blob));
          } catch {
            onErrorRef.current?.("Voice message could not be converted.");
            resolve(null);
          }
        };
        recorder.stop();
      }),
    [cleanup]
  );

  const cancel = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder) {
      recorder.onstop = null;
      if (recorder.state !== "inactive") recorder.stop();
    }
    cleanup();
  }, [cleanup]);

  // Release the microphone when the component is left (for example when another chat is opened)
  useEffect(() => cancel, [cancel]);

  return { recording, seconds, start, stop, cancel };
}