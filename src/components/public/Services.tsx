import { ServiceItem } from "../../types/project";
import { Icon } from "../common/Icon";

export function Services({ services }: { services: ServiceItem[] }) {
  return (
    <section className="services-section section" id="servicios">
      <div className="section-heading centered">
        <span className="kicker">Carta de servicios</span>
        <h2>
          Servicios y <em>tarifas</em>
        </h2>
        <p>
          Elige el servicio que necesitas o combínalos al momento de reservar tu bloque horario.
        </p>
      </div>

      <div className="timeline">
        {services.map((service, index) => (
          <article className="timeline-item" key={service.id}>
            <span className="timeline-number">{String(index + 1).padStart(2, "0")}</span>
            <div className="timeline-card">
              <span className="activity-icon">
                <Icon name={service.icon} size={22} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="time">
                    <Icon name="clock" size={14} /> {service.duration}
                  </span>
                  {service.tag && (
                    <span className="px-2 py-0.5 rounded-md bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#d4af37] text-[10px] font-bold uppercase tracking-wider">
                      {service.tag}
                    </span>
                  )}
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
              <span className="focus-tag">
                ${(service.price ?? 0).toLocaleString("es-CL")}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}