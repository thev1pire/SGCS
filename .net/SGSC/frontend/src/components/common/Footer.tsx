import { Link } from 'react-router-dom';
import { Facebook, Twitter, Link2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function ShareLinks() {
  const url = encodeURIComponent(window.location.href);
  return <div className="socials">
    <a href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noreferrer" aria-label="Partager sur Facebook"><Facebook /></a>
    <a href={`https://twitter.com/intent/tweet?url=${url}`} target="_blank" rel="noreferrer" aria-label="Partager sur X"><Twitter /></a>
    <button aria-label="Copier le lien" onClick={async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Lien copié');
      } catch {
        toast.error('Copie indisponible');
      }
    }}><Link2 /></button>
  </div>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="wrap">
      <div className="footer-row">
        <Link to="/"><img className="wordmark" src="/afm-films.svg" alt="AFM Films" /></Link>
        <nav aria-label="Pied de page">
          <Link to="/">Accueil</Link><Link to="/seances">Séances</Link><Link to="/films">Films</Link><Link to="/#actualites">Actualités</Link>
        </nav>
        <ShareLinks />
      </div>
      <div className="footer-row fine">
        <span>AFM Films</span>
        <nav><Link to="/mes-billets">Mes billets</Link><Link to="/caissier/guichet">Guichet</Link><Link to="/admin">Administration</Link></nav>
        <span>© {new Date().getFullYear()} AFM Films</span>
      </div>
    </div>
  </footer>;
}
