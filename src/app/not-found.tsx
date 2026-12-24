import Link from "next/link";
export default function Missing() {
  return (
    <div className="missing m-auto w-4/5 py-24">
      <div className="label">
        <i />
        404
      </div>
      <h1>
        Page missing<span>.</span>
      </h1>
      <Link href="/" className="action">
        Return home ↗
      </Link>
    </div>
  );
}
