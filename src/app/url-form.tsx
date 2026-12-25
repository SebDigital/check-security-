"use client";

import { useState, type FormEvent } from "react";

type State =
  | { status: "idle" | "loading" }
  | { status: "error"; message: string }
  | { status: "ok"; hostname: string };

export function UrlForm() {
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = new FormData(event.currentTarget).get("url");
    setState({ status: "loading" });
    try {
      const response = await fetch("/api/check-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await response.json()) as { hostname?: string; error?: string };
      if (response.ok && data.hostname) setState({ status: "ok", hostname: data.hostname });
      else setState({ status: "error", message: data.error ?? "Une erreur est survenue. Réessayez." });
    } catch {
      setState({ status: "error", message: "Le service ne répond pas. Réessayez dans un instant." });
    }
  }

  const failed = state.status === "error";
  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="url">Adresse de votre site</label>
      <div className="field">
        <input
          id="url"
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="monentreprise.fr"
          aria-invalid={failed}
          aria-describedby="url-message"
        />
        <button type="submit" disabled={state.status === "loading"}>
          {state.status === "loading" ? "Vérification…" : "Vérifier mon site"}
        </button>
      </div>
      <p id="url-message" role="status" className={failed ? "message error" : "message"}>
        {state.status === "error" && state.message}
        {state.status === "ok" &&
          `L’adresse ${state.hostname} est valide. L’analyse n’est pas encore disponible : elle arrive à la prochaine étape.`}
      </p>
    </form>
  );
}
