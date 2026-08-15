import { prisma } from "./prisma";
import { getSession } from "./auth";

// Check if current user has purchased a specific content
export async function hasPurchased(contentType: "COURSE" | "COLUMN", contentId: string): Promise<boolean> {
  const user = await getSession();
  if (!user) return false;

  const purchase = await prisma.purchase.findUnique({
    where: {
      userId_contentType_contentId: {
        userId: user.id,
        contentType,
        contentId,
      },
    },
  });
  return !!purchase;
}

// Get all purchased content IDs for the current user
export async function getPurchasedIds(contentType: "COURSE" | "COLUMN"): Promise<string[]> {
  const user = await getSession();
  if (!user) return [];

  const purchases = await prisma.purchase.findMany({
    where: { userId: user.id, contentType },
    select: { contentId: true },
  });
  return purchases.map((p) => p.contentId);
}
