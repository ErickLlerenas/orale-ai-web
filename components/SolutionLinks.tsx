import { landingPages } from "@/lib/landing-pages";

/// Fila de enlaces a las páginas por tipo de negocio. En cada una se omite la
/// página actual.
export default function SolutionLinks({
  label,
  current,
}: {
  label: string;
  current?: string;
}) {
  return (
    <nav className="pillars-also solution-links" aria-label={label}>
      <p>{label}</p>
      <ul>
        {landingPages
          .filter((page) => page.path !== current)
          .map((page) => (
            <li key={page.path}>
              <a href={page.path}>{page.label}</a>
            </li>
          ))}
      </ul>
    </nav>
  );
}
