import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from 'stripe';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let stripeClient: Stripe | null = null;

function getStripe() {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      throw new Error('STRIPE_SECRET_KEY environment variable is missing');
    }
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const { pkgName, amount, orderId } = req.body;
      const stripe = getStripe();
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'bdt',
              product_data: {
                name: pkgName,
              },
              unit_amount: amount * 100, // amount in paisa/cents
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${process.env.APP_URL}/dashboard?orderId=${orderId}&success=true`,
        cancel_url: `${process.env.APP_URL}/checkout/${req.body.packageId}?error=payment_cancelled`,
        metadata: {
          orderId,
        },
      });

      res.json({ id: session.id });
    } catch (error) {
      console.error('Stripe Session Error:', error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create stripe session' });
    }
  });

  // Example API for order notifications or similar (server-side logic)
  app.post("/api/verify-payment", async (req, res) => {
    // This would typically involve checking bKash/Nagad/etc. APIs
    // For now, it's a placeholder for the flow
    const { transactionId, orderId } = req.body;
    console.log(`Verifying payment for Order ${orderId} with TxID ${transactionId}`);
    res.json({ success: true, message: "Payment verification initiated" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
