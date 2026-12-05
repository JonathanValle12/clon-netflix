import Link from "next/link";
import { FaChevronRight } from "react-icons/fa";
import { MdAdd, MdDevices, MdOutlinePlaylistAdd, MdPeople, MdPlayCircleOutline } from "react-icons/md";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { AuthShell } from "@/components/auth/AuthShell";
import { APP_NAME, ROUTES } from "@/lib/config";
import styles from "@/styles/pages/Landing.module.css";

const REASONS = [
  { title: "Disfruta en cualquier pantalla", text: "Ordenador, tablet o móvil: la web se adapta a cualquier tamaño.", Icon: MdDevices },
  { title: "Tu lista, siempre a mano", text: "Guarda películas y series en Mi lista para encontrarlas cuando quieras.", Icon: MdOutlinePlaylistAdd },
  { title: "Tráilers al instante", text: "Pulsa reproducir y mira el tráiler sin salir de la página.", Icon: MdPlayCircleOutline },
  { title: "Hasta 5 perfiles", text: "Cada persona con su nombre, su avatar y su propia lista.", Icon: MdPeople },
];

const FAQ = [
  {
    question: `¿Qué es ${APP_NAME}?`,
    answer: "Un clon de una plataforma de streaming hecho con Next.js, TypeScript y Zustand. Los datos de películas y series vienen de TMDB.",
  },
  { question: `¿Cuánto cuesta ${APP_NAME}?`, answer: "Nada. Es un proyecto de aprendizaje, así que no hay planes ni pagos." },
  { question: "¿Puedo ver películas completas?", answer: "No. Por derechos de autor solo se muestran tráilers de YouTube." },
  { question: "¿Dónde puedo verlo?", answer: "En cualquier navegador moderno, desde el ordenador, la tablet o el móvil." },
  {
    question: "¿Cómo funcionan los perfiles?",
    answer: "Puedes crear hasta 5 perfiles, cada uno con su nombre, su avatar y su propia Mi lista. Se guardan en tu navegador.",
  },
  {
    question: "¿Cómo cierro sesión?",
    answer: "Desde el menú de tu perfil, arriba a la derecha. Si no marcaste «Recordarme», la sesión se cierra sola al cerrar el navegador.",
  },
];

function StartButton() {
  return (
    <div className={styles.start}>
      <p>¿Quieres ver algo ya? Inicia sesión y elige tu perfil.</p>
      <Link href={ROUTES.login} className={`btn btn-brand ${styles.cta}`}>
        Empezar <FaChevronRight />
      </Link>
    </div>
  );
}

export default function LandingPage() {
  const sections = (
    <>
      <section className={styles.section}>
        <h2 className={styles.heading}>Más motivos para unirte</h2>
        <div className={styles.reasons}>
          {REASONS.map(({ title, text, Icon }) => (
            <article key={title} className={styles.reason}>
              <h3>{title}</h3>
              <p>{text}</p>
              <Icon className={styles.reasonIcon} aria-hidden="true" />
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.heading}>Preguntas frecuentes</h2>
        <ul className={styles.faq}>
          {FAQ.map(({ question, answer }) => (
            <li key={question}>
              <details name="faq" className={styles.faqItem}>
                <summary>
                  {question}
                  <MdAdd className={styles.faqIcon} aria-hidden="true" />
                </summary>
                <p className={styles.faqAnswer}>{answer}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <StartButton />
      </section>
    </>
  );

  return (
    <RouteGuard require="guest">
      <AuthShell
        action={
          <Link href={ROUTES.login} className={`btn btn-brand ${styles.signIn}`}>
            Iniciar sesión
          </Link>
        }
        below={sections}
      >
        <div className={styles.hero}>
          <h1>Películas y series ilimitadas y mucho más</h1>
          <p className={styles.subtitle}>Disfruta donde quieras. Cancela cuando quieras.</p>
          <StartButton />
        </div>
      </AuthShell>
    </RouteGuard>
  );
}