import { useRef, useState, type KeyboardEvent } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth";
import { button } from "./buttonStyles";
import Logo from "./Logo";

const item = "flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-forest-50 aria-[current=page]:text-forest-700 aria-[current=page]:underline aria-[current=page]:decoration-leaf aria-[current=page]:decoration-3 aria-[current=page]:underline-offset-8";

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // Open only on the page where it was opened: following a link closes it
  const [openAt, setOpenAt] = useState<string | null>(null);
  const isOpen = openAt === location.key;

  const toggle = useRef<HTMLButtonElement>(null);
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !isOpen) return;
    setOpenAt(null);
    toggle.current?.focus();
  };

  // On its own, a private page would send whoever comes next back to it
  const leave = () => {
    void navigate("/login");
    logout();
  };

  return (
    <header onKeyDown={closeOnEscape} className="gutter sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-6 border-b bg-white py-2.5">
      <Link to="/" className="rounded-md py-1 text-ink">
        <Logo />
      </Link>
      <button
        ref={toggle}
        type="button"
        className="grid size-11 place-items-center rounded-lg text-2xl hover:bg-forest-50 lg:hidden"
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
        className={`${isOpen ? "flex" : "hidden"} w-full flex-col gap-1 py-3 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-2 lg:py-0`}
      >
        <NavLink to="/espacios" className={item}>
          Espacios
        </NavLink>
        <Link to="/#como-funciona" className={item}>
          Cómo funciona
        </Link>
        {isAuthenticated ? (
          <>
            {user?.role === "ADMIN" && (
              <NavLink to="/admin" className={item}>
                Panel
              </NavLink>
            )}
            <NavLink to="/reservas" className={item}>
              Mis reservas
            </NavLink>
            <NavLink to="/perfil" className={item}>
              <span className="lg:max-w-44 lg:truncate">{user?.fullName ?? "Perfil"}</span>
            </NavLink>
            <button type="button" onClick={leave} className={`${button.secondary} lg:ml-2`}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <Link to="/login" className={`${button.secondary} lg:ml-2`}>
            Ingresar
          </Link>
        )}
      </nav>
    </header>
  );
}
