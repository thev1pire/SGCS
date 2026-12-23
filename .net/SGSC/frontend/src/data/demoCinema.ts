import { StatutFilm, type Film } from '../types/cinema';

export const image = (name: string) => `/cinema/${name}.webp`;

export function demoShowDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toLocaleDateString('sv-SE');
}

export function dateLabel(day: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) {
  return new Date(`${day}T12:00`).toLocaleDateString('fr-FR', options);
}

function movie(
  id: number, key: string, titre: string, dureeMinutes: number, genres: string,
  realisateur: string, acteurs: string, dateSortie: string, classificationAge: string,
  rating: number, trailer: string, synopsis: string,
) {
  const film: Film = {
    id, titre, dureeMinutes, realisateur, acteurs, dateSortie, classificationAge, synopsis,
    afficheUrl: image(`${key}-poster`), estActif: true,
    genres: genres.split(', ').map((nom, index) => ({ id: index + 1, nom })),
    statut: id > 10 ? StatutFilm.Prochainement : StatutFilm.Affiche,
  };
  return { ...film, key, genresText: genres, rating, trailer, backdrop: image(key) };
}

export const demoFilms = [
  movie(1, 'mortal', 'Mortal Engines', 128, 'Aventure, Action', 'Christian Rivers',
    'Hera Hilmar, Robert Sheehan, Hugo Weaving, Ronan Raftery, Leila George, Jihae, Stephen Lang, Colin Salmon',
    '2018-12-12', '12+', 7.6, 'IRsFc2gguEg',
    'Des siècles après la chute de la civilisation, de gigantesques villes mobiles sillonnent la Terre et dévorent les plus petites. Hester Shaw monte à bord de Londres pour retrouver l’homme qui a bouleversé son enfance.\nExpulsée de la ville avec Tom, un jeune apprenti historien, elle découvre une menace qui pourrait changer le destin des dernières cités libres. Pour l’arrêter, ils devront traverser ensemble les terres dévastées.'),
  movie(2, 'venom', 'Venom', 112, 'Action, Science-fiction', 'Ruben Fleischer',
    'Tom Hardy, Michelle Williams, Riz Ahmed, Scott Haze, Reid Scott', '2018-10-10', '12+', 6.6, 'u9Mv98Gr5pY',
    'Le journaliste Eddie Brock enquête sur les expériences de la Fondation pour la Vie. Lorsqu’une entité extraterrestre trouve refuge dans son corps, Eddie se découvre des pouvoirs aussi fascinants qu’inquiétants.'),
  movie(3, 'dunkirk', 'Dunkerque', 106, 'Guerre, Drame', 'Christopher Nolan',
    'Fionn Whitehead, Tom Hardy, Mark Rylance', '2017-07-19', '12+', 7.8, 'F-eMt3SrfFU',
    'Sur la plage de Dunkerque, des centaines de milliers de soldats attendent leur évacuation. En mer et dans les airs, civils et pilotes tentent de leur ouvrir une voie de retour.'),
  movie(4, 'batman', 'Batman v Superman', 151, 'Action', 'Zack Snyder',
    'Ben Affleck, Henry Cavill, Amy Adams', '2016-03-23', '12+', 6.5, '0WWzgGyAH6Y',
    'Convaincu que les pouvoirs de Superman représentent un danger, Bruce Wayne quitte Gotham pour l’affronter à Metropolis.'),
  movie(5, 'wick', 'John Wick 2', 122, 'Action, Thriller', 'Chad Stahelski',
    'Keanu Reeves, Common, Laurence Fishburne', '2017-02-22', '16+', 7.4, 'XGk2EfbD_Ps',
    'Une ancienne dette contraint John Wick à reprendre du service. À Rome, il se retrouve au centre d’une lutte pour le contrôle du monde des assassins.'),
  movie(6, 'aquaman', 'Aquaman', 143, 'Aventure', 'James Wan',
    'Jason Momoa, Amber Heard, Willem Dafoe', '2018-12-19', 'TP', 6.8, 'WDkg3h8PCVU',
    'Arthur Curry, héritier du royaume de l’Atlantide, doit retrouver un trident légendaire pour empêcher une guerre entre deux mondes.'),
  movie(7, 'panther', 'Black Panther', 134, 'Action', 'Ryan Coogler',
    'Chadwick Boseman, Michael B. Jordan, Lupita Nyong’o', '2018-02-14', 'TP', 7.3, 'xjDjIWPwcPU',
    'De retour au Wakanda, T’Challa doit défendre le trône et choisir quelle place son pays occupera dans le monde.'),
  movie(8, 'infinity', 'Avengers : Infinity War', 149, 'Science-fiction', 'Anthony et Joe Russo',
    'Robert Downey Jr., Chris Hemsworth, Scarlett Johansson', '2018-04-25', '12+', 8.4, '6ZfuNTqbHE8',
    'Les Avengers s’allient aux Gardiens de la Galaxie pour empêcher Thanos de réunir les six Pierres d’Infinité.'),
  movie(9, 'bee', 'Bumblebee', 114, 'Aventure', 'Travis Knight',
    'Hailee Steinfeld, John Cena, Jorge Lendeborg Jr.', '2018-12-26', 'TP', 6.7, 'lcwmDAYt22k',
    'En Californie, Charlie découvre une vieille Coccinelle jaune. En la réparant, elle réveille un robot venu d’une planète lointaine.'),
  movie(10, 'spider', 'Spider-Man : New Generation', 117, 'Animation', 'Bob Persichetti, Peter Ramsey, Rodney Rothman',
    'Shameik Moore, Jake Johnson, Hailee Steinfeld', '2018-12-12', 'TP', 8.4, 'g4Hbz2jLxvQ',
    'À Brooklyn, Miles Morales apprend à maîtriser ses nouveaux pouvoirs avec l’aide de visiteurs venus d’univers parallèles.'),
  movie(11, 'justice', 'Justice League', 120, 'Aventure', 'Zack Snyder', 'Ben Affleck, Gal Gadot', demoShowDate(8), 'TP', 6.1, '3cxixDgHUYw', 'Bruce Wayne et Diana Prince réunissent des alliés pour défendre la Terre.'),
  movie(12, 'warcraft', 'Warcraft', 123, 'Aventure, Action', 'Duncan Jones', 'Travis Fimmel, Paula Patton', demoShowDate(12), '12+', 6.7, '2Rxoz13Bthc', 'Un portail s’ouvre entre deux mondes et pousse deux peuples à se battre pour leur survie.'),
  movie(13, 'rampage', 'Rampage', 107, 'Action', 'Brad Peyton', 'Dwayne Johnson, Naomie Harris', demoShowDate(18), '12+', 6.1, 'coOKvrsmQiI', 'Un primatologue tente de sauver son ami George, un gorille victime d’une expérience génétique.'),
  movie(14, 'iron', 'La Dame de fer', 105, 'Drame', 'Phyllida Lloyd', 'Meryl Streep, Jim Broadbent', demoShowDate(22), 'TP', 6.4, 'hOrlytza-as', 'Margaret Thatcher revient sur les choix qui ont façonné sa vie et sa carrière politique.'),
  movie(15, 'assassin', 'The Assassin', 105, 'Aventure', 'Hou Hsiao-hsien', 'Shu Qi, Chang Chen', demoShowDate(28), '12+', 6.3, 'CKFtNsQ78oI', 'Sous la dynastie Tang, une jeune femme reçoit pour mission de tuer l’homme à qui elle était promise.'),
];

export type Movie = (typeof demoFilms)[number];
export const playing = demoFilms.filter(film => film.statut === StatutFilm.Affiche);
export const upcoming = demoFilms.filter(film => film.statut === StatutFilm.Prochainement);
export const formats = ['2D', '3D', 'IMAX', 'IMAX 3D', 'Cinéma 4D'];

export const demoShowtimes = playing.flatMap(film => {
  function session(index: number, start: string, formatId: number, room = film.id) {
    return {
      id: film.id * 100 + index, filmId: film.id, start, format: formats[formatId],
      language: index % 2 ? 'VOSTFR' : 'VF', room: `Salle ${room}`,
      basePrice: [70, 80, 90, 100, 110][formatId],
    };
  }
  if (film.id <= 2) {
    const secondRoom = film.id + 10;
    return [
      session(1, '11:30', 0), session(2, '16:30', 0), session(3, '19:15', 0), session(4, '22:00', 0),
      session(5, '16:00', 1, secondRoom), session(6, '19:00', 1, secondRoom),
      session(7, '13:00', 3, secondRoom), session(8, '22:30', 3, secondRoom),
    ];
  }
  const format = 1 + film.id % 4;
  return [session(1, '11:30', 0), session(2, '14:30', format), session(3, '18:00', 0), session(4, '21:30', format)];
});

export type Show = (typeof demoShowtimes)[number];
export const isFuture = (date: string, start: string) => new Date(`${date}T${start}`).getTime() > Date.now();
