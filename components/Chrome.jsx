"use client";
import { usePathname } from "next/navigation";

// Public site chrome (topbar, header, footer) shows on every page
// except /admin, which is a standalone panel with its own sidebar.
export default function Chrome({ header, footer, children }) {
  const pathname = usePathname() || "";
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return <main>{children}</main>;
  }
  return (
    <>
      {header}
      <main>{children}</main>
      {footer}
    </>
  );
}
