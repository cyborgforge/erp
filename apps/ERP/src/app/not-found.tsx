import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-4 text-center text-[#273142] lg:min-h-[calc(100vh-84px)]">
      <p className="text-[64px] font-semibold leading-none text-[#0B57D0]">
        404
      </p>
      <h1 className="mt-4 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#64748B]">
        The requested page could not be found or may have moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-[6px] bg-[#0B57D0] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0847AD]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Go to dashboard
      </Link>
    </section>
  );
}
