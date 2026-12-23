import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { stripe } from "../../lib/stripe";
import { getUserSession } from "../../lib/server";

// Stripe Dashboard > Products > Premium plan (subscription) > Price ID.
// NOTE: mode "subscription" hole price ta recurring (monthly) hote hobe.
// Nije price create korle env e boshate paro: STRIPE_PRICE_ID=price_xxx
const PRICE_ID =
  process.env.STRIPE_PRICE_ID || "price_1UmG43BDbVwYeDOab1pJe4WC";

// ============ CHECKOUT SESSION CREATE (Step 3 + Step 10) ============
// User info SHUDHU server session theke ney — client theke kono vendor er
// jonno onno kew session banate parbe na.
export async function POST(request) {
  try {
    const userSession = await getUserSession();

    if (!userSession?.user) {
      return NextResponse.json(
        { error: "Please sign in to upgrade." },
        { status: 401 },
      );
    }

    const headersList = await headers();
    const origin =
      headersList.get("origin") ||
      process.env.BETTER_AUTH_URL ||
      "http://localhost:3000";

    const checkoutSession = await stripe.checkout.sessions.create({
      line_items: [
        {
          // Provide the exact Price ID (for example, price_1234) of the product you want to sell
          price: PRICE_ID,
          quantity: 1,
        },
      ],
      mode: "subscription",

      // ============ STEP 10: user er email + id payment er sathe pathano ============
      customer_email: userSession.user.email,
      metadata: {
        userId: userSession.user.id,
      },
      // Subscription e o metadata lagbe — webhook theke user ke chine
      // premium on/off korte.
      subscription_data: {
        metadata: {
          userId: userSession.user.id,
        },
      },

      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel`,

      // Provide a name (for example, hosted_web_0001) to label this Checkout
      // integration and measure its conversion independently
      integration_identifier: "ph0011",
    });

    // Browser form POST hole direct redirect, fetch hole JSON (client
    // nijei Stripe page e redirect korbe — loading state dekhate).
    const accept = request.headers.get("accept") || "";

    if (accept.includes("application/json")) {
      return NextResponse.json({
        url: checkoutSession.url,
        sessionId: checkoutSession.id,
      });
    }

    return NextResponse.redirect(checkoutSession.url, 303);
  } catch (err) {
    console.error("Checkout Session Error:", err);

    return NextResponse.json(
      { error: err.message || "Could not create checkout session" },
      { status: err.statusCode || 500 },
    );
  }
}
