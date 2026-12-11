import "./social-accounts.css";

const networks = [
  {
    name: "YouTube",
    description: "Conecta un canal para preparar la publicación de tus videos.",
    portal: "https://console.cloud.google.com/",
    portalLabel: "Configurar acceso de YouTube",
    color: "#ff4545",
    mark: "▶"
  },
  {
    name: "Instagram",
    description: "Prepara la conexión de una cuenta profesional de Instagram.",
    portal: "https://developers.facebook.com/",
    portalLabel: "Configurar acceso de Instagram",
    color: "#d9469b",
    mark: "◎"
  },
  {
    name: "TikTok",
    description: "Prepara la autorización para publicar contenido en TikTok.",
    portal: "https://developers.tiktok.com/",
    portalLabel: "Configurar acceso de TikTok",
    color: "#25d5d0",
    mark: "♪"
  },
  {
    name: "X",
    description: "Prepara la conexión de tu cuenta para compartir publicaciones.",
    portal: "https://developer.x.com/",
    portalLabel: "Configurar acceso de X",
    color: "#aeb7c4",
    mark: "𝕏"
  }
];

export default function SocialAccounts() {
  return (
    <section className="social-panel panel" id="social-accounts">
      <div className="social-heading">
        <div>
          <span className="step">07</span>
          <div>
            <p className="eyebrow">TUS REDES SOCIALES</p>
            <h2>Conectar cuentas</h2>
          </div>
        </div>
        <span className="social-status">OAuth pendiente de configurar</span>
      </div>
      <p className="social-intro">
        Vincula tus redes para preparar la publicación de tus videos desde AI Shorts Studio.
        La autorización debe realizarse en las páginas oficiales de cada plataforma.
      </p>
      <div className="social-grid">
        {networks.map(network => (
          <article className="social-card" key={network.name}>
            <div className="social-card-top">
              <span className="social-mark" style={{ color: network.color }}>{network.mark}</span>
              <div><h3>{network.name}</h3><span className="social-disconnected">No conectada</span></div>
            </div>
            <p>{network.description}</p>
            <a href={network.portal} target="_blank" rel="noreferrer">
              {network.portalLabel} <span aria-hidden="true">↗</span>
            </a>
          </article>
        ))}
      </div>
      <div className="social-notice">
        <strong>Importante: todavía no inicia sesión ni publica desde esta aplicación.</strong>
        <span>
          Esta sección prepara los accesos oficiales. Para activar el inicio de sesión real
          hay que registrar una aplicación en cada plataforma, configurar OAuth, URLs de retorno
          y un backend seguro para guardar tokens. No introduzcas contraseñas ni tokens en AI Shorts
          Studio o en GitHub. Los permisos de publicación dependen de la aprobación y las reglas
          de cada red.
        </span>
      </div>
    </section>
  );
}
