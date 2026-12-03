import type { ReactNode } from "react";

export type FaqItem = { q: string; a: ReactNode };

/// Preguntas frecuentes en texto visible: pregunta como h3 y respuesta abajo.
export default function Faq({ items }: { items: FaqItem[] }) {
  return (
    <section id="preguntas" className="page-faq">
      <div className="container">
        <h2 className="section-title">Preguntas frecuentes</h2>
        <div className="prose page-prose">
          {items.map((item) => (
            <div key={item.q} className="faq-item">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
