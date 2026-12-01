import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <p className="text-4xl"><Logo /></p>
        <h1 className="mt-8 font-display text-3xl font-bold">This page wandered off.</h1>
        <Link href="/" className="btn btn-primary mt-8">Back home</Link>
      </div>
    </main>
  );
}
