import { useTitle } from "../../lib/useTitle";

const SECTIONS = [
  { title: "Es una demostración", text: "WoodWork es un proyecto de portfolio, no un servicio comercial. Los espacios, sus direcciones y las personas que reservaron son ficticios." },
  { title: "No se cobra nada", text: "El pago es simulado: la app nunca pide datos de tarjetas ni mueve dinero. Una reserva no te da derecho a usar un lugar real." },
  { title: "Tu cuenta", text: "Guardamos tu nombre, tu email y tu contraseña cifrada, y solo se usan dentro de la app. No uses una contraseña que ya tengas en otro sitio." },
  { title: "Tus reservas", text: "Otras personas ven cuántos lugares quedan, pero no quién reservó. La cuenta de administración sí ve el nombre y el email de cada reserva." },
  { title: "Sin garantías", text: "Los datos se pueden borrar en cualquier momento y la app puede dejar de estar disponible sin aviso." },
];

export default function TermsPage() {
  useTitle("Términos de uso");
  return (
    <main className="gutter py-12 sm:py-16">
      <h1 className="text-3xl sm:text-4xl">Términos de uso</h1>
      <div className="mt-8 grid max-w-2xl gap-7">
        {SECTIONS.map(({ title, text }) => (
          <section key={title}>
            <h2 className="text-xl">{title}</h2>
            <p className="mt-1.5">{text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
