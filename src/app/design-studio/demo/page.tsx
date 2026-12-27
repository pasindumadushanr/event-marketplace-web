import { notFound } from "next/navigation";
import Studio from "../studio";
export default function Demo() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Studio sample />;
}
