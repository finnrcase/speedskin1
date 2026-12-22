"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function ResetPasswordPage() {
  const { supabase, session, status } = useAuth();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !session || busy) return;
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password"));
    if (password !== values.get("confirm")) return setMessage("Passwords do not match.");
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return setMessage(error.message);
      window.location.replace("/");
    } catch {
      setMessage("Unable to save your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-4">
      <Card className="w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold">Choose a new password</h1>
        {status === "loading" ? <p>Checking your link…</p> : session && supabase ? (
          <form onSubmit={save} className="space-y-4">
            {["password", "confirm"].map((name) => (
              <label key={name} className="block font-semibold">
                {name === "password" ? "New password (8 or more characters)" : "Confirm password"}
                <input type="password" name={name} autoComplete="new-password" required
                  minLength={8} className="mt-2 block w-full rounded-button border p-3" />
              </label>
            ))}
            {message && <p role="alert">{message}</p>}
            <Button type="submit" disabled={busy}>Save password</Button>
          </form>
        ) : <p>Request a fresh reset link and open it in the same browser.</p>}
        <a className="block underline" href="/auth">Back to SpeedSkin</a>
      </Card>
    </main>
  );
}
