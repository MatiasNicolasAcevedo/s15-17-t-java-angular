import { useRef, useState, type KeyboardEvent } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { Link, NavLink, useLocation } from "react-router";
import { useAuth } from "../auth/useAuth";
import { button } from "./buttonStyles";
import Logo from "./Logo";

const item = "flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-forest-50 aria-[current=page]:text-forest-700 aria-[current=page]:underline aria-[current=page]:decoration-leaf aria-[current=page]:decoration-3 aria-[current=page]:underline-offset-8";

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  // Open only on the page where it was opened: following a link closes it
  const [openAt, setOpenAt] = useState<string | null>(null);
  const isOpen = openAt === location.key;

  const toggle = useRef<HTMLButtonElement>(null);
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !isOpen) return;
    setOpenAt(null);
    toggle.current?.focus();
  };

  return (
    <header onKeyDown={closeOnEscape} className="gutter sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-6 border-b bg-white py-2.5">
      <Link to="/" className="rounded-md py-1 text-ink">
        <Logo />
      </Link>
      <button
        ref={toggle}
        type="button"
        className="grid size-11 place-items-center rounded-lg text-2xl hover:bg-forest-50 md:hidden"
        aria-expanded={isOpen}
        aria-controls="menu"
        aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpenAt(isOpen ? null : location.key)}
      >
        {isOpen ? <LuX /> : <LuMenu />}
      </button>
      <nav
        id="menu"
        aria-label="Principal"
        className={`${isOpen ? "flex" : "hidden"} w-full flex-col gap-1 py-3 md:flex md:w-auto md:flex-row md:items-center md:gap-2 md:py-0`}
      >
        <NavLink to="/espacios" className={item}>
          Espacios
        </NavLink>
        <Link to="/#como-funciona" className={item}>
          Cómo funciona
        </Link>
        {isAuthenticated ? (
          <>
            <NavLink to="/reservas" className={item}>
              Mis reservas
            </NavLink>
            <NavLink to="/perfil" className={item}>
              {user?.fullName ?? "Perfil"}
            </NavLink>
            <button type="button" onClick={logout} className={`${button.secondary} md:ml-2`}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <Link to="/login" className={`${button.secondary} md:ml-2`}>
            Ingresar
          </Link>
        )}
      </nav>
    </header>
  );
}
