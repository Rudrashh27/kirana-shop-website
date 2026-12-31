"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Search, ShoppingBasket, Sparkles, X } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { parseVoiceTranscript } from "@/lib/voice-parser";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceSearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const titleId = useId();
  const router = useRouter();
  const { catalog, addToBasket, lang } = useShop();

  const [speechLang, setSpeechLang] = useState<"hi-IN" | "en-IN">(
    lang === "hi" ? "hi-IN" : "en-IN"
  );
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setErrorMsg(null);
    } else if (!open && dialog.open) {
      recognitionRef.current?.stop();
      setListening(false);
      dialog.close();
    }
  }, [open]);

  const startListening = () => {
    setErrorMsg(null);
    setConfirmed(false);
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setErrorMsg(
        "Voice mic is not supported in this browser. Type or tap a sample Hinglish phrase below."
      );
      return;
    }

    try {
      const rec = new SR();
      rec.lang = speechLang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = (event) => {
        let text = "";
        for (let i = 0; i < event.results.length; i++) {
          text += event.results[i][0].transcript + " ";
        }
        setTranscript(text.trim());
      };
      rec.onerror = (ev) => {
        setListening(false);
        if (ev.error === "not-allowed") {
          setErrorMsg("Microphone permission blocked. Please allow mic or type your list below.");
        } else {
          setErrorMsg("Could not hear clearly. Try again or edit the text below.");
        }
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setErrorMsg("Could not start microphone. Type your kirana list below.");
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const parsedItems = useMemo(
    () => (transcript.trim() ? parseVoiceTranscript(transcript, catalog) : []),
    [transcript, catalog]
  );

  const matchedProducts = useMemo(
    () => parsedItems.filter((p) => p.matchedProduct),
    [parsedItems]
  );

  const handleAddAll = () => {
    for (const item of matchedProducts) {
      if (item.matchedProduct && item.matchedProduct.stockStatus !== "out_of_stock") {
        addToBasket(item.matchedProduct, item.countMultiplier);
      }
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[min(95vw,600px)] rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl"
    >
      <div className="border-b border-border bg-signboard px-5 py-4 text-white flex items-center justify-between">
        <div>
          <h1 id={titleId} className="text-lg font-bold">
            Boliyе — Voice Kirana Search
          </h1>
          <p className="text-xs text-amber-200">
            Supports Hindi, Hinglish & English (e.g. &ldquo;do kilo atta aur ek litre tel&rdquo;)
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close voice search"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-4 p-5">
        {/* Language selector + Mic button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-border bg-muted p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSpeechLang("hi-IN")}
              className={`rounded-md px-3 py-1.5 ${
                speechLang === "hi-IN" ? "bg-signboard text-white" : "text-foreground"
              }`}
            >
              हिंदी / Hinglish (hi-IN)
            </button>
            <button
              type="button"
              onClick={() => setSpeechLang("en-IN")}
              className={`rounded-md px-3 py-1.5 ${
                speechLang === "en-IN" ? "bg-signboard text-white" : "text-foreground"
              }`}
            >
              English (en-IN)
            </button>
          </div>

          {!listening ? (
            <button
              type="button"
              autoFocus
              onClick={startListening}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-pricetag px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-red-700"
            >
              <Mic className="h-5 w-5" />
              Start Speaking
            </button>
          ) : (
            <button
              type="button"
              onClick={stopListening}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-bold text-white shadow"
            >
              <MicOff className="h-5 w-5 text-red-400" />
              Stop Listening
            </button>
          )}
        </div>

        {/* Listening status & waveform */}
        {listening && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950"
          >
            <span>Listening… speak your item ({speechLang})</span>
            <div className="flex items-end gap-1 h-5" aria-hidden="true">
              <span className="w-1 h-3 bg-pricetag rounded-full animate-pulse" />
              <span className="w-1 h-5 bg-pricetag rounded-full animate-pulse" />
              <span className="w-1 h-2 bg-pricetag rounded-full animate-pulse" />
              <span className="w-1 h-4 bg-pricetag rounded-full animate-pulse" />
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950">
            {errorMsg}
          </p>
        )}

        {/* Editable Transcript Box (Never search silently!) */}
        <div>
          <label htmlFor="voice-transcript" className="block text-xs font-bold uppercase tracking-wide text-muted-foreground mb-1">
            Heard / Editable List
          </label>
          <textarea
            id="voice-transcript"
            rows={2}
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              setConfirmed(false);
            }}
            placeholder='Speak or type: e.g. "do kilo atta aur ek litre tel"'
            className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-signboard focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="text-[11px] text-muted-foreground">Try:</span>
            {[
              "do kilo atta aur ek litre tel",
              "paanch sau gram chai patti aur ek kilo cheeni",
              "toor dal aur haldi",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setTranscript(sample);
                  setConfirmed(true);
                }}
                className="rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium hover:bg-amber-100"
              >
                &ldquo;{sample}&rdquo;
              </button>
            ))}
          </div>
        </div>

        {/* Confirm / Search / Speak Again buttons */}
        {transcript.trim() && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setConfirmed(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-signboard px-4 py-2 text-sm font-bold text-white hover:bg-signboard-dark"
            >
              <Sparkles className="h-4 w-4" />
              Search this
            </button>
            <button
              type="button"
              onClick={() => {
                router.push(`/search?q=${encodeURIComponent(transcript.trim())}`);
                onClose();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm font-bold hover:bg-muted"
            >
              <Search className="h-4 w-4" />
              Open Full Search Page
            </button>
            <button
              type="button"
              onClick={() => {
                setTranscript("");
                setConfirmed(false);
                startListening();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-semibold hover:bg-muted"
            >
              Speak again
            </button>
          </div>
        )}

        {/* Parsed Item Chips & Matching Shelf Cards */}
        {confirmed && parsedItems.length > 0 && (
          <div className="space-y-3 border-t border-border pt-3">
            <div className="flex flex-wrap gap-2">
              {parsedItems.map((chip, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-full border border-signboard/30 bg-emerald-50 px-3 py-1 text-xs font-bold text-signboard"
                >
                  {chip.matchedProduct ? chip.matchedProduct.brand : chip.itemQuery} —{" "}
                  {chip.quantityText}
                </span>
              ))}
            </div>

            {matchedProducts.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {matchedProducts.map((item, idx) => {
                  const p = item.matchedProduct!;
                  const oos = p.stockStatus === "out_of_stock";
                  return (
                    <div
                      key={`${p.id}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-12 w-12 shrink-0 rounded-lg object-contain bg-card p-1 border border-border"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">
                            {p.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {p.unit} × {item.countMultiplier} ·{" "}
                            <strong className="text-pricetag">
                              ₹{p.price * item.countMultiplier}
                            </strong>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={oos}
                        onClick={() => addToBasket(p, item.countMultiplier)}
                        className="min-h-[40px] shrink-0 rounded-lg bg-signboard px-3 py-1.5 text-xs font-bold text-white disabled:bg-stone-300 disabled:text-stone-600"
                      >
                        {oos ? "Out of stock" : `Add (${item.countMultiplier})`}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No direct match — try editing the words or ask the shopkeeper on Counter.
              </p>
            )}

            {matchedProducts.length > 1 && (
              <button
                type="button"
                onClick={handleAddAll}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-saffron px-4 py-2.5 text-sm font-extrabold text-saffron-foreground shadow hover:bg-amber-400"
              >
                <ShoppingBasket className="h-4 w-4" />
                Add all {matchedProducts.length} confirmed items to Basket
              </button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
