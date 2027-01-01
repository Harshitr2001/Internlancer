import Link from "next/link";
import { useRouter } from "next/router";
import { useState } from "react";
import { useSession } from "@/context/session";

export default function Header() {
  const { user, loading, logout } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    await logout();
    setIsOpen(false);
    router.push("/");
  }

  function closeAfterLink(event) {
    if (event.target.closest("a")) setIsOpen(false);
  }

  return (
    <header className="header">
      <div className="container header__inner">
        <Link href="/" className="header__logo">
          Internlancer
        </Link>
        <button
          type="button"
          className="header__toggle"
          aria-expanded={isOpen}
          aria-controls="site-menu"
          onClick={() => setIsOpen(!isOpen)}
        >
          Menu
        </button>
        <nav
          id="site-menu"
          aria-label="Main"
          className={isOpen ? "header__menu is-open" : "header__menu"}
          onClick={closeAfterLink}
        >
          <Link href="/search">Search</Link>
          <Link href="/stats">Topic stats</Link>
          {user && (
            <>
              <Link href="/company">My jobs</Link>
              <Link href="/me/applied">Applied</Link>
              <Link href="/me/resume">Resume</Link>
              <Link href="/me">Hi, {user.first_name}</Link>
              <button type="button" className="link-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
          {!user && !loading && <Link href="/auth/login">Login</Link>}
          <Link href="/company/add" className="btn">
            Post a job
          </Link>
        </nav>
      </div>
    </header>
  );
}
