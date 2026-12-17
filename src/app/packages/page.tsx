import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { PackageDirectory } from "./PackageDirectory";
import { Gift } from "lucide-react";
import styles from "./packages.module.css";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Wedding & Event Packages | Nakathata.lk",
  "Explore service packages from Sri Lankan wedding and event vendors.",
  "/packages",
);
export default function PackagesPage() {
  return (
    <div className={styles.page}>
      <Navbar solid simple />
      <main className="wedding-typography">
        <header className={styles.hero}>
          <div className={styles.wrap}>
            <p className={styles.label}><Gift size={17} /> Packages in Sri Lanka</p>
            <h1>Wedding &amp; event <em>packages</em></h1>
            <p>Compare prices and see what’s included. Contact the vendor to confirm your date.</p>
          </div>
        </header>
        <PackageDirectory />
      </main>
      <Footer gold />
    </div>
  );
}
