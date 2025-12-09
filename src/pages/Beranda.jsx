import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './Navbar';
import HeroSection from './Section';
import ContinueWatching from './ContinueWatching';
import MovieCarousel from './MovieCarousel';
import Footer from './Footer';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { continueWatching as continueWatchingSeed } from '../api/data';
import { mapApiMovie, mapApiMovies } from '../utils/movies';
import {
  addMovie as addMovieAction,
  removeMovie as removeMovieAction,
  selectMovies,
  setMovies as setMoviesAction,
  updateMovie as updateMovieAction,
} from '../store/moviesSlice';
import {
  createMovie,
  deleteMovie as deleteMovieRequest,
  getMovies,
  updateMovie,
} from '../api/movieService';

const continueSeedWithIds = continueWatchingSeed.map((item, index) => ({
  ...item,
  id: index + 1,
}));

const Beranda = () => {
  const modalRef = useRef(null);
  const dispatch = useDispatch();
  const storedMovies = useSelector(selectMovies);
  const [continueItems, setContinueItems] = useState(continueSeedWithIds);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    message: '',
    confirmText: 'Hapus',
    cancelText: 'Batal',
    onConfirm: null,
    secondaryAction: null,
    onSecondary: null,
  });
  const [isFetching, setIsFetching] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const showStatus = useCallback((text, type = 'info') => {
    setStatusMessage({ text, type });
  }, []);

  const fetchMovies = useCallback(async () => {
    setIsFetching(true);
    try {
      const data = await getMovies();
      dispatch(setMoviesAction(mapApiMovies(data)));
      setStatusMessage((prev) =>
        prev.type === 'error' ? { type: '', text: '' } : prev
      );
    } catch (error) {
      const message = error?.message ?? 'Gagal memuat daftar film.';
      showStatus(message, 'error');
    } finally {
      setIsFetching(false);
    }
  }, [dispatch, showStatus]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const openConfirmDialog = useCallback((config) => {
    setConfirmDialog({
      open: true,
      title: config.title,
      message: config.message,
      confirmText: config.confirmText ?? 'Hapus',
      cancelText: config.cancelText ?? 'Batal',
      onConfirm: config.onConfirm,
      secondaryAction: config.secondaryAction ?? null,
      onSecondary: config.onSecondary ?? null,
    });
  }, []);

  const closeConfirmDialog = useCallback(() => {
    setConfirmDialog((prev) => ({ ...prev, open: false }));
  }, []);

  const handleConfirmDialog = useCallback(() => {
    confirmDialog.onConfirm?.();
    closeConfirmDialog();
  }, [closeConfirmDialog, confirmDialog]);

  const handleSecondaryDialog = useCallback(() => {
    confirmDialog.onSecondary?.();
    closeConfirmDialog();
  }, [closeConfirmDialog, confirmDialog]);

  const handleCreateMovie = useCallback(
    async (payload) => {
      try {
        const newMovie = await createMovie(payload);
        const normalized = mapApiMovie(newMovie, {
          fallbackIndex: storedMovies.length,
        });
        dispatch(addMovieAction(normalized));
        showStatus('Film baru berhasil ditambahkan.', 'success');
      } catch (error) {
        const message = error?.message ?? 'Gagal menambahkan film.';
        showStatus(message, 'error');
        throw error;
      }
    },
    [dispatch, showStatus, storedMovies.length]
  );

  const handleUpdateMovie = useCallback(
    async (id, payload) => {
      try {
        const updatedMovie = await updateMovie(id, payload);
        const currentMovie = storedMovies.find(
          (movie) => movie.id === updatedMovie.id
        );
        const normalized = mapApiMovie(updatedMovie, {
          fallbackImage: currentMovie?.image,
        });
        dispatch(updateMovieAction(normalized));
        showStatus('Film berhasil diperbarui.', 'success');
      } catch (error) {
        const message = error?.message ?? 'Gagal memperbarui film.';
        showStatus(message, 'error');
        throw error;
      }
    },
    [dispatch, showStatus, storedMovies]
  );

  const handleDeleteMovie = useCallback(
    async (movie) => {
      if (!movie?.id) return;
      try {
        await deleteMovieRequest(movie.id);
        dispatch(removeMovieAction(movie.id));
        showStatus('Film berhasil dihapus.', 'success');
      } catch (error) {
        const message = error?.message ?? 'Gagal menghapus film.';
        showStatus(message, 'error');
      }
    },
    [dispatch, showStatus]
  );

  const handleMovieCardClick = useCallback(
    (movie) => {
      if (!movie) return;
      openConfirmDialog({
        title: 'Kelola Film',
        message: `Apa yang ingin kamu lakukan dengan "${movie.title}"?`,
        confirmText: 'Hapus',
        onConfirm: () => {
          handleDeleteMovie(movie);
        },
        secondaryAction: { label: 'Edit' },
        onSecondary: () => modalRef.current?.openEdit(movie),
      });
    },
    [handleDeleteMovie, openConfirmDialog]
  );

  const handleContinueCardClick = useCallback(
    (item) => {
      if (!item) return;
      openConfirmDialog({
        title: 'Sembunyikan Konten',
        message: `Sembunyikan "${item.title}" dari Continue Watching?`,
        confirmText: 'Sembunyikan',
        onConfirm: () =>
          setContinueItems((prev) =>
            prev.filter((entry) => entry.id !== item.id)
          ),
      });
    },
    [openConfirmDialog]
  );

  return (
    <div className='bg-[#141414] text-white'>
      <Navbar />
      <main>
        <HeroSection />
        <Modal
          ref={modalRef}
          onCreateMovie={handleCreateMovie}
          onUpdateMovie={handleUpdateMovie}
        />
        {statusMessage.text && (
          <div className='px-6 md:px-16'>
            <div
              className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
                statusMessage.type === 'error'
                  ? 'border-red-500 bg-red-500/10 text-red-200'
                  : statusMessage.type === 'success'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-100'
                    : 'border-white/30 bg-white/5 text-white'
              }`}
            >
              {statusMessage.text}
            </div>
          </div>
        )}
        {isFetching && (
          <div className='px-6 md:px-16 text-sm text-gray-300 mb-4'>
            Memuat daftar film...
          </div>
        )}
        <ContinueWatching
          title='Continue Watching'
          items={continueItems}
          onItemClick={handleContinueCardClick}
        />
        <MovieCarousel
          title='Top Rating'
          movies={storedMovies}
          onMovieClick={handleMovieCardClick}
        />
        <MovieCarousel
          title='Film Trending'
          movies={storedMovies}
          onMovieClick={handleMovieCardClick}
        />
        <MovieCarousel
          title='Rilis Baru'
          movies={storedMovies}
          onMovieClick={handleMovieCardClick}
        />
        <Footer />
      </main>
      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        cancelText={confirmDialog.cancelText}
        onConfirm={handleConfirmDialog}
        onCancel={closeConfirmDialog}
        secondaryAction={confirmDialog.secondaryAction}
        onSecondary={handleSecondaryDialog}
      />
    </div>
  );
};

export default Beranda;
