import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_MOVIE_API_URL ??
  'https://693032b2778bbf9e00704d40.mockapi.io/movie/movies';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const request = async (config) => {
  try {
    const response = await apiClient(config);
    return response?.data ?? null;
  } catch (error) {
    const message =
      error?.response?.data?.message ??
      error?.message ??
      'Permintaan API gagal diproses.';
    throw new Error(message);
  }
};

export const getMovies = () => request({ method: 'get' });

export const createMovie = (payload) =>
  request({
    method: 'post',
    data: payload,
  });

export const updateMovie = (id, payload) =>
  request({
    url: `/${id}`,
    method: 'put',
    data: payload,
  });

export const deleteMovie = (id) =>
  request({
    url: `/${id}`,
    method: 'delete',
  });
