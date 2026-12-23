import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const links = [
  ['/', 'Accueil'], ['/seances', 'Séances'], ['/films', 'Films'], ['/#actualites', 'Actualités'],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { user, isClient, isAdmin, isCaissier, logout } = useAuth();
  const overlay = ['/', '/films', '/seances'].includes(pathname) || /^\/(films|reservation)\//.test(pathname);
  const active = pathname.startsWith('/reservation/') ? '/films'
    : pathname === '/' ? pathname + hash : '/' + pathname.split('/')[1];

  return (
    <header className={`masthead ${overlay ? 'overlay' : ''}`}>
      <div className="wrap mast-inner">
        <Link to="/" aria-label="AFM Films, accueil"><img className="wordmark" src="/afm-films.svg" alt="AFM Films" /></Link>
        <nav className={`site-links ${open ? 'expanded' : ''}`} aria-label="Navigation principale">
          {links.map(([to, label]) =>
            <Link key={to} to={to} aria-current={active === to ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>
          )}
        </nav>
        <button aria-label="Rechercher" aria-expanded={searching} onClick={() => { setSearching(!searching); setOpen(false); }}>
          {searching ? <X size={18} /> : <Search size={18} />}
        </button>
        {user ? (
          <details className="account">
            <summary className="action">{user.prenom}</summary>
            <div className="pop-menu">
              {(isClient || isAdmin) && <><Link to="/mes-billets">Mes billets</Link><Link to="/profil">Mon profil</Link></>}
              {(isCaissier || isAdmin) && <Link to="/caissier/guichet">Guichet</Link>}
              {isAdmin && <Link to="/admin">Administration</Link>}
              <button onClick={() => { logout(); navigate('/'); }}><LogOut size={15} />Déconnexion</button>
            </div>
          </details>
        ) : <Link className="action" to="/login">Connexion</Link>}
        <button className="menu-toggle" aria-label="Menu" aria-expanded={open} onClick={() => { setOpen(!open); setSearching(false); }}>
          {open ? <X /> : <Menu />}
        </button>
        {searching && <form className="pop-menu search-pop" onSubmit={event => {
          event.preventDefault();
          const query = new FormData(event.currentTarget).get('titre');
          navigate(`/films?q=${encodeURIComponent(String(query))}`);
          setSearching(false);
        }}>
          <input autoFocus name="titre" className="sg-input" aria-label="Titre du film" placeholder="Rechercher un film…" />
          <button className="action" aria-label="Afficher les résultats"><Search size={18} /></button>
        </form>}
      </div>
    </header>
  );
}
