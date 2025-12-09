import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

const moviesSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    setMovies: (state, action) => {
      state.items = action.payload ?? [];
    },
    addMovie: (state, action) => {
      if (!action.payload) return;
      state.items.push(action.payload);
    },
    updateMovie: (state, action) => {
      if (!action.payload?.id) return;
      const index = state.items.findIndex((movie) => movie.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    removeMovie: (state, action) => {
      const movieId = action.payload;
      state.items = state.items.filter((movie) => movie.id !== movieId);
    },
    resetMovies: () => initialState,
  },
});

export const { setMovies, addMovie, updateMovie, removeMovie, resetMovies } = moviesSlice.actions;

export const selectMovies = (state) => state.movies.items;

export default moviesSlice.reducer;
