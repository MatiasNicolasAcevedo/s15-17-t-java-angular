import { Link } from "react-router";
import { button } from "../../components/buttonStyles";
import { useTitle } from "../../lib/useTitle";

export default function NotFoundPage() {
  useTitle("Página no encontrada");
  return (
    <main className="gutter flex flex-col items-start gap-5 py-16 sm:py-24">
      <h1 className="text-4xl sm:text-5xl">Acá no hay ninguna mesa</h1>
      <p className="max-w-md text-lg">La página que buscás no existe o cambió de dirección.</p>
      <Link to="/espacios" className={button.primary}>
        Ver los espacios
      </Link>
    </main>
  );
}
