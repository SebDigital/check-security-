import { UrlForm } from "./url-form";

export default function Home() {
  return (
    <main>
      <p className="brand">
        <a href="https://sebdigital.io">Seb Digital</a>
      </p>
      <h1>Votre site est&#8209;il bien protégé&nbsp;?</h1>
      <p className="lead">
        Un check gratuit de votre page d’accueil, avec un rapport en français clair et des
        corrections concrètes.
      </p>
      <UrlForm />
      <section aria-labelledby="regarde">
        <h2 id="regarde">Ce que le check regarde</h2>
        <ul>
          <li>La connexion sécurisée (HTTPS) et la validité du certificat</li>
          <li>Les réglages de protection envoyés par votre site aux navigateurs</li>
          <li>Les cookies déposés dès l’arrivée sur la page</li>
          <li>Les informations techniques que votre site laisse voir</li>
        </ul>
        <p>
          Il lit uniquement ce qu’un navigateur voit en ouvrant votre page d’accueil : pas de test
          intrusif, pas de tentative de connexion.
        </p>
      </section>
    </main>
  );
}
