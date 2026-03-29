import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass-deep py-3 border-b border-teal-500/10"
          : "py-5 bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        <Link href="/">
          <span className="font-display text-2xl text-teal-400 text-glow-sm cursor-pointer tracking-widest">
            ALGA
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/">
            <span className={`nav-link cursor-pointer ${location === "/" ? "active" : ""}`}>
              Khởi Nguyên
            </span>
          </Link>
          <Link href="/profile">
            <span className={`nav-link cursor-pointer ${location === "/profile" ? "active" : ""}`}>
              Nhân Vật
            </span>
          </Link>
          <Link href="/chat">
            <span className={`nav-link cursor-pointer ${location === "/chat" ? "active" : ""}`}>
              Vực Thẳm
            </span>
          </Link>
        </div>

        <Link href="/chat">
          <button className="hidden md:block px-5 py-2 rounded-full border border-teal-500/30 text-teal-400 font-serif text-sm tracking-widest uppercase hover:bg-teal-500/10 hover:border-teal-500/60 transition-all duration-300 hover:text-glow-sm">
            Nhập Vực
          </button>
        </Link>

        <button
          className="md:hidden text-teal-400"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden glass-deep border-t border-teal-500/10 px-6 py-4 flex flex-col gap-4 absolute top-full left-0 w-full">
          <Link href="/" onClick={() => setMenuOpen(false)}>
            <span className="nav-link cursor-pointer block">Khởi Nguyên</span>
          </Link>
          <Link href="/profile" onClick={() => setMenuOpen(false)}>
            <span className="nav-link cursor-pointer block">Nhân Vật</span>
          </Link>
          <Link href="/chat" onClick={() => setMenuOpen(false)}>
            <span className="nav-link cursor-pointer block">Vực Thẳm</span>
          </Link>
        </div>
      )}
    </nav>
  );
}
