import { ActivityItem } from "../../types/project";
import { Icon } from "../common/Icon";

export function Activities({ activities }: { activities: ActivityItem[] }) {
  return (
    <section className="activities section" id="actividades">
      <div className="section-heading centered">
        <span className="kicker">Así vivimos cada sesión</span>
        <h2>
          Un recorrido de <em>60 a 90 minutos</em>
        </h2>
        <p>
          Cada momento tiene un propósito y un ritmo pensado para que todos puedan participar con
          seguridad.
        </p>
      </div>
      <div className="timeline">
        {activities.map((activity, index) => (
          <article className="timeline-item" key={activity.id}>
            <span className="timeline-number">{String(index + 1).padStart(2, "0")}</span>
            <div className="timeline-card">
              <span className="activity-icon">
                <Icon name={activity.icon} size={24} />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="time">
                    <Icon name="clock" size={16} /> {activity.time}
                  </span>
                  {(activity.price ?? 0) > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#bee3f8] text-[#2d3748] text-[10px] font-extrabold">
                      ${(activity.price ?? 0).toLocaleString("es-CL")} CLP
                    </span>
                  )}
                </div>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
              </div>
              <span className="focus-tag">{activity.focus}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}