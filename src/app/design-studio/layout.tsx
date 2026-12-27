import "./studio.css";
export const metadata = {
  title: "Design Studio · Nakathata.lk",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
