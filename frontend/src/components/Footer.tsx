import { Link } from "react-router";
import Logo from "./Logo";

const TEAM = [
  { name: "Diego Gonzalez", role: "Líder de equipo", url: "https://www.linkedin.com/in/diego-gonzalez-7937aa16/" },
  { name: "Agustín Avellaneda", role: "Gestión y front", url: "https://www.linkedin.com/in/avellaneda-agust%C3%ADn-tns/" },
  { name: "Angélica Borrero", role: "Diseño", url: "https://www.linkedin.com/in/ang%C3%A9lica-borrero-b14591186/" },
  { name: "Andrea Laurino", role: "Pruebas", url: "https://www.linkedin.com/in/andrea-laurino/" },
  { name: "Clarisa Gorostidi", role: "Pruebas", url: "https://www.linkedin.com/in/clarisag/" },
  { name: "Matías N. Acevedo", role: "Front y esta versión", url: "https://www.linkedin.com/in/matias-nicolas-acevedo/" },
  { name: "Diego Raúl Barrionuevo", role: "Front", url: "https://www.linkedin.com/in/diego-raul-barrionuevo/" },
  { name: "Efrén Morales", role: "Back", url: "https://www.linkedin.com/in/efren-morales-00029a27a/" },
  { name: "Fabián Carabajal", role: "Back", url: "https://www.linkedin.com/in/fabian1501/" },
  { name: "Franco Lacourt", role: "Back", url: "https://www.linkedin.com/in/franco-lacourt-b32a41190/" },
  { name: "Juan Pacheco", role: "Back", url: "https://www.linkedin.com/in/juan-daniel-pacheco-perez-8ba292183/" },
  { name: "Santiago Figliuolo", role: "Back", url: "https://www.linkedin.com/in/santiago-figliuolo/" },
];

const REPOSITORY = "https://github.com/MatiasNicolasAcevedo/s15-17-t-java-angular";
const link = "underline decoration-forest-500 underline-offset-4 hover:decoration-leaf";

export default function Footer() {
  return (
    <footer className="gutter bg-ink py-12 text-white">
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-forest-200">
            Proyecto de portfolio: los espacios son ficticios y el pago es simulado. Nació en una simulación laboral de
            No Country en 2024.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            <li>
              <a href={REPOSITORY} className={link}>
                Código en GitHub
              </a>
            </li>
            <li>
              <Link to="/terminos" className={link}>
                Términos de uso
              </Link>
            </li>
          </ul>
        </div>
        <section aria-labelledby="team-title">
          <h2 id="team-title" className="text-xl">
            Quiénes hicieron WoodWork
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {TEAM.map(({ name, role, url }) => (
              <li key={name}>
                <a href={url} className={link}>
                  {name}
                </a>
                <span className="block text-sm text-forest-200">{role}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </footer>
  );
}
