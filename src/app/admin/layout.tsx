import "./admin.css";
export const metadata = {
  title: "The Study · Administration",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="studio">{children}</div>;
}
