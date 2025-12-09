const FALLBACK_POSTERS = ['/content1.png', '/content2.png', '/conten3.png'];
const DEFAULT_POSTER = FALLBACK_POSTERS[0] ?? '';

const clampBadgeType = (value) => {
  const numeric = Number.parseInt(value, 10);
  if (Number.isNaN(numeric)) return 0;
  return Math.min(2, Math.max(0, numeric));
};

const getFallbackPoster = (index = 0) => {
  if (!FALLBACK_POSTERS.length) return DEFAULT_POSTER;
  return FALLBACK_POSTERS[index % FALLBACK_POSTERS.length] ?? DEFAULT_POSTER;
};

export const mapApiMovie = (movie, { fallbackIndex = 0, fallbackImage } = {}) => {
  if (!movie) return null;
  const imageSource =
    (typeof movie.image === 'string' && movie.image.trim()) ||
    fallbackImage ||
    getFallbackPoster(fallbackIndex);

  return {
    id: movie.id,
    title: movie.title?.trim() || 'Untitled Movie',
    image: imageSource || DEFAULT_POSTER,
    badgeType: clampBadgeType(movie.badgeType),
    star: movie.star ?? '',
  };
};

export const mapApiMovies = (list = []) =>
  list
    .map((movie, index) => mapApiMovie(movie, { fallbackIndex: index }))
    .filter(Boolean);
