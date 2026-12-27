import "./RoleWelcomeBanner.css";

export default function RoleWelcomeBanner({ title, description, details }) {
  return (
    <section className="role-welcome-banner">
      <h2>{title}</h2>
      <p>{description}</p>
      {details && <p className="role-welcome-details">{details}</p>}
    </section>
  );
}
