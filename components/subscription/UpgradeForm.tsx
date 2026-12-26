// components/subscription/UpgradeForm.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Icons } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { PRODUCTS, PRODUCT_IDS, type ProductId, formatKes } from "@/lib/plans";

type Phase = "idle" | "starting" | "waiting" | "done";

const POLL_INTERVAL_MS = 3000;
/** Safaricom expires an unanswered prompt after about a minute. */
const POLL_TIMEOUT_MS = 120_000;
/** Once it is paid for, there is no giving up: only asking less often. */
const DELIVERY_POLL_INTERVAL_MS = 10_000;

interface UpgradeFormProps {
  currentTier: string;
  defaultPhone: string;
  /** Unspent KES 200 CV unlocks the user already owns. */
  cvCredits: number;
  /** Set when the user was redirected here by a paywall. */
  upgradeReason?: string;
}

export function UpgradeForm({
  currentTier,
  defaultPhone,
  cvCredits,
  upgradeReason,
}: UpgradeFormProps) {
  const router = useRouter();
  const [planId, setPlanId] = useState<ProductId>("premium");
  const [phone, setPhone] = useState(defaultPhone);
  const [phase, setPhase] = useState<Phase>("idle");
  const [statusText, setStatusText] = useState("");

  // Held in a ref so the polling effect can stop itself without re-running.
  const paymentIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (phase !== "waiting" || !paymentIdRef.current) return;

    const startedAt = Date.now();
    let cancelled = false;
    let paid = false;

    const poll = async () => {
      if (cancelled) return;

      try {
        const res = await fetch(
          `/api/payments/mpesa/status?paymentId=${encodeURIComponent(
            paymentIdRef.current!
          )}`
        );
        const data = await res.json();

        if (cancelled) return;

        if (data.status === "success" && !data.delivered) {
          // The money arrived and the purchase is being applied; the next poll
          // retries it, and so does the sweep once this page is closed.
          paid = true;
          setStatusText(
            Date.now() - startedAt > POLL_TIMEOUT_MS
              ? "Payment received, but activating it is taking longer than usual. We'll keep trying, even if you close this page. Please don't pay again."
              : "Payment received. Activating your purchase…"
          );
        } else if (data.status === "success") {
          setPhase("done");
          setStatusText("Payment received.");
          toast.success("Payment successful!");
          router.refresh();
          return;
        }

        if (data.status === "cancelled" || data.status === "failed") {
          setPhase("idle");
          toast.error(
            data.status === "cancelled"
              ? "You cancelled the payment."
              : data.resultDesc || "Payment failed. Please try again."
          );
          return;
        }
      } catch {
        // Transient — keep polling until the timeout.
      }

      const late = Date.now() - startedAt > POLL_TIMEOUT_MS;
      if (late && !paid) {
        setPhase("idle");
        toast.error(
          "We didn't get a confirmation in time. If you were charged, refresh in a minute."
        );
        return;
      }

      setTimeout(poll, late ? DELIVERY_POLL_INTERVAL_MS : POLL_INTERVAL_MS);
    };

    const timer = setTimeout(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phase, router]);

  const handleUpgrade = async () => {
    setPhase("starting");

    try {
      const res = await fetch("/api/payments/mpesa/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        setPhase("idle");
        toast.error(data.error || "Could not start the payment.");
        return;
      }

      paymentIdRef.current = data.paymentId;
      setPhase("waiting");
      setStatusText(
        data.message || "Check your phone and enter your M-Pesa PIN."
      );
    } catch {
      setPhase("idle");
      toast.error("Network error. Please try again.");
    }
  };

  const isPaid = currentTier !== "free";
  const busy = phase === "starting" || phase === "waiting";

  return (
    <div className="space-y-6">
      {upgradeReason && !isPaid && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="flex items-start gap-3 p-4">
            <Icons.lock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <p className="text-sm">
              {upgradeReason === "portfolio"
                ? "A website is part of Premium. Upgrade to publish yours."
                : "That feature requires a premium plan."}
            </p>
          </CardContent>
        </Card>
      )}

      {isPaid && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="flex items-center gap-3 p-4">
            <Icons.crown className="h-5 w-5 text-primary" />
            <p className="text-sm">
              You&apos;re on the{" "}
              <span className="font-semibold capitalize">{currentTier}</span>{" "}
              plan. Paying again extends your access rather than replacing it.
            </p>
          </CardContent>
        </Card>
      )}

      {cvCredits > 0 && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="flex items-center gap-3 p-4">
            <Icons.check className="h-5 w-5 text-primary" />
            <p className="text-sm">
              You have{" "}
              <span className="font-semibold">
                {cvCredits} unused CV unlock{cvCredits === 1 ? "" : "s"}
              </span>
              . Open a CV to use one.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Product selection */}
      <div role="radiogroup" aria-label="What to buy" className="grid md:grid-cols-3 gap-4">
        {PRODUCT_IDS.map((id) => {
          const product = PRODUCTS[id];
          const selected = planId === id;
          const oneOff = product.kind === "cv_unlock";

          return (
            <label
              key={id}
              className={cn(
                "flex cursor-pointer flex-col gap-2 rounded-lg border bg-card p-6",
                "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-ring",
                selected ? "border-primary ring-2 ring-primary" : "hover:border-foreground",
                busy && "pointer-events-none opacity-60"
              )}
            >
              <input
                type="radio"
                name="plan"
                className="sr-only"
                checked={selected}
                disabled={busy}
                onChange={() => setPlanId(id)}
              />
              <span className="flex items-center justify-between gap-2">
                <span className="text-lg font-semibold">{product.name}</span>
                {id === "annual" && <Badge variant="secondary">Best value</Badge>}
                {oneOff && <Badge variant="outline">One-off</Badge>}
              </span>
              <span>
                <span className="block text-2xl font-bold">
                  KES {formatKes(product.amountKes)}
                  <span className="text-sm font-normal text-muted-foreground">
                    {product.kind === "subscription"
                      ? `/${product.period}`
                      : " once"}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {product.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {/* Payment */}
      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Label htmlFor="mpesa-phone">M-Pesa phone number</Label>
            <Input
              id="mpesa-phone"
              inputMode="tel"
              placeholder="0712345678"
              value={phone}
              disabled={busy}
              onChange={(e) => setPhone(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              We&apos;ll send an STK prompt to this number. Safaricom lines only.
            </p>
          </div>

          <Button
            className="w-full"
            size="lg"
            disabled={busy || !phone.trim()}
            onClick={handleUpgrade}
          >
            {busy ? (
              <>
                <Icons.spinner className="animate-spin" />
                {phase === "starting" ? "Starting…" : "Waiting for payment…"}
              </>
            ) : (
              <>Pay KES {formatKes(PRODUCTS[planId].amountKes)} with M-Pesa</>
            )}
          </Button>

          {statusText && (
            <p
              className={cn(
                "text-sm text-center",
                phase === "done" ? "text-primary" : "text-muted-foreground"
              )}
            >
              {statusText}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
