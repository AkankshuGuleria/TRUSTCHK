import { redirect } from "next/navigation";
import { CATEGORIES } from "@/lib/data/categories";

export default async function VerificationWorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;
  const selected = typeof category === "string" && CATEGORIES.some(({ value }) => value === category)
    ? category
    : undefined;
  redirect(selected ? `/verify?category=${selected}` : "/verify");
}
