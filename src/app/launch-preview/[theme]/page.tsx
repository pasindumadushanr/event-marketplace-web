import Link from "next/link";
import { notFound } from "next/navigation";
import { HomeWelcome } from "@/components/home/HomeWelcome";
import { PrelaunchCover } from "@/components/home/PrelaunchCover";

export const metadata = { robots: { index: false, follow: false } };

export function generateStaticParams() {
  return [{ theme: "gold" }, { theme: "pink" }];
}

export default async function LaunchPreview({ params }: { params: Promise<{ theme: string }> }) {
  const { theme } = await params;
  if (theme !== "gold" && theme !== "pink") notFound();
  return (
    <main className="min-h-screen bg-background font-sans">
      <HomeWelcome theme={theme} preview />
      <PrelaunchCover theme={theme} preview />
      <Link href="/">Explore Website</Link>
    </main>
  );
}
