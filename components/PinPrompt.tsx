"use client";

// Asks for the edit PIN and checks it with the server (POST /api/pin).
// The correct PIN is then remembered for this browser session.
import { useState, type FormEvent } from "react";
import { useLanguage } from "./LanguageProvider";
import { api, errorMessage, pinStore } from "./api";
import { ui } from "./ui";

export function PinPrompt({ onDone, onCancel }: { onDone: (pin: string) => void; onCancel: () => void }) {
  const { t } = useLanguage();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/pin", { method: "POST", pin });
      pinStore.set(pin);
      onDone(pin);
    } catch (err) {
      setError(errorMessage(err, t, t.common.errorGeneric));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${ui.card} flex flex-col gap-4`}>
      <h2 className="text-2xl font-bold">🔒 {t.pin.title}</h2>
      <p className="text-base text-slate-600">{t.pin.hint}</p>
      <div>
        <label htmlFor="pin" className={ui.label}>
          {t.pin.label}
        </label>
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className={`${ui.input} text-2xl tracking-widest`}
        />
      </div>
      {error && <p className={ui.error}>{error}</p>}
      <button type="submit" disabled={busy || !pin} className={ui.primary}>
        {busy ? t.pin.checking : `✓ ${t.pin.submit}`}
      </button>
      <button type="button" onClick={onCancel} className={ui.secondary}>
        {t.common.cancel}
      </button>
    </form>
  );
}
