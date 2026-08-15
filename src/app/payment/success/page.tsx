import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { getLang, t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

interface PaymentSuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function PaymentSuccessPage({ searchParams }: PaymentSuccessPageProps) {
  const lang = await getLang();
  const { session_id: sessionId } = await searchParams;

  let ok = false;
  let message = "";
  let contentPath = "/dashboard";

  const user = await getSession();
  const stripe = getStripe();

  if (sessionId && stripe && user) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const { userId, contentType, contentId } = session.metadata ?? {};

      // Security: the session must belong to the logged-in user and be paid
      if (session.payment_status === "paid" && userId === user.id && contentType && contentId) {
        contentPath = contentType === "COURSE" ? `/courses/${contentId}` : `/columns/${contentId}`;

        // Fallback record creation in case the webhook has not arrived yet
        const bySession = await prisma.purchase.findUnique({
          where: { stripeSessionId: session.id },
        });
        if (!bySession) {
          await prisma.purchase
            .create({
              data: {
                userId: user.id,
                contentType,
                contentId,
                price: Number(session.metadata?.priceCNY) || 0,
                stripeSessionId: session.id,
              },
            })
            .catch(() => {
              // Unique constraint — webhook already created it
            });
        }
        ok = true;
      } else {
        message = t(lang, "payment.failDesc");
      }
    } catch {
      message = t(lang, "payment.failDesc");
    }
  } else if (!sessionId) {
    message = t(lang, "payment.failDesc");
  } else if (!user) {
    // Paid but not logged in — the webhook will still create the record
    ok = true;
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div
        className="mb-6 text-6xl"
        style={{ fontFamily: "var(--font-brush)", color: "var(--color-cinnabar)" }}
      >
        {ok ? "✓" : "…"}
      </div>
      <h1 className="mb-3 text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
        {ok ? t(lang, "payment.successTitle") : t(lang, "payment.failTitle")}
      </h1>
      <p className="mb-8 max-w-md text-sm leading-7 text-ink-light">
        {ok ? t(lang, "payment.successDesc") : message}
      </p>
      <div className="flex gap-4">
        {ok ? (
          <>
            <Link href={contentPath} className="btn-primary">
              {t(lang, "payment.goContent")}
            </Link>
            <Link href="/dashboard" className="btn-outline">
              {t(lang, "payment.goDashboard")}
            </Link>
          </>
        ) : (
          <Link href="/courses" className="btn-primary">
            {t(lang, "payment.retry")}
          </Link>
        )}
      </div>
    </div>
  );
}
