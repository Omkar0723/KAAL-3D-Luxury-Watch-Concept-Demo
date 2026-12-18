import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[100svh] place-items-center px-6 text-center">
      <div>
        <p className="label text-brass">404 · Time not found</p>
        <h1 className="display mt-6 text-[clamp(3.4rem,10vw,9rem)]">
          This hour
          <br />
          doesn&apos;t exist.
        </h1>
        <Link href="/" className="btn mt-10">
          Back to now
        </Link>
      </div>
    </div>
  );
}
