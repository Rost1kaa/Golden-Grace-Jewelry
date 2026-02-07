import Stripe from "stripe";

import { requireEnv } from "@/lib/env";

let stripeClient: Stripe | undefined;

export function getStripe() {
  if (!stripeClient) {
    stripeClient = new Stripe(requireEnv("STRIPE_SECRET_KEY"), {
      apiVersion: "2024-06-20",
    });
  }
  return stripeClient;
}
