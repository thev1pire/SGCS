import axiosClient from './axiosClient';
import type { Film, Genre } from '../types/cinema';

export interface FilmFilterParams {
  titre?: string;
  genreId?: number;
  statut?: string;
}

export const filmApi = {
  async getFilms(params?: FilmFilterParams): Promise<Film[]> {
    const response = await axiosClient.get<Film[]>('/films', { params });
    return response.data;
  },

  async getFilmById(id: number): Promise<Film> {
    const response = await axiosClient.get<Film>(`/films/${id}`);
    return response.data;
  },

  async getGenres(): Promise<Genre[]> {
    const response = await axiosClient.get<Genre[]>('/genres');
    return response.data;
  },
};
