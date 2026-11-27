import db from './db.js'

const BASE_IMG = 'https://image.tmdb.org/t/p/w500'
const BACKDROP_IMG = 'https://image.tmdb.org/t/p/original'

const SEED_MOVIES = [
  {
    id: 1,
    title: 'Stranger Things',
    description:
      'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.',
    poster: `${BASE_IMG}/49WJfeN0moxb9IPfGn8AIqMGskD.jpg`,
    backdrop: `${BACKDROP_IMG}/56v2KjBlU4XaOv9rVYEQypROD7P.jpg`,
    category: 'featured',
    genre: ['Sci-Fi', 'Horror', 'Drama'],
    match: 97,
    year: 2022,
    maturity: 'TV-14',
    episodes: '4 Seasons',
    seasons: 4,
    type: 'Series',
    isFeatured: 1,
  },
  // Trending
  { id: 101, title: 'Squid Game', poster: `${BASE_IMG}/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg`, category: 'trending', genre: ['Thriller', 'Drama'], match: 96, year: 2024, maturity: 'TV-MA', episodes: 'Season 2', type: 'Series' },
  { id: 102, title: 'Wednesday', poster: `${BASE_IMG}/9PFonBhy4cQy7Jz20NpMygczOkv.jpg`, category: 'trending', genre: ['Mystery', 'Comedy', 'Fantasy'], match: 94, year: 2022, maturity: 'TV-14', episodes: 'Season 1', type: 'Series' },
  { id: 103, title: 'Bridgerton', poster: `${BASE_IMG}/luoKpgVwi1E5nQsi7W0UuKHu2Rq.jpg`, category: 'trending', genre: ['Romance', 'Drama'], match: 91, year: 2024, maturity: 'TV-MA', episodes: 'Season 3', type: 'Series' },
  { id: 104, title: 'The Crown', poster: `${BASE_IMG}/oJdBHZTkGaHDKxRs2NzuHQCLnPM.jpg`, category: 'trending', genre: ['History', 'Drama'], match: 88, year: 2023, maturity: 'TV-MA', episodes: 'Season 6', type: 'Series' },
  { id: 105, title: 'Ozark', poster: `${BASE_IMG}/pCGyPVrI9Fzc5LZUyk6GQ4BRCOC.jpg`, category: 'trending', genre: ['Crime', 'Drama'], match: 95, year: 2022, maturity: 'TV-MA', episodes: 'Season 4', type: 'Series' },
  { id: 106, title: 'Emily in Paris', poster: `${BASE_IMG}/qBJ9HGnBGJLnCjELnuYMBdU8yfT.jpg`, category: 'trending', genre: ['Comedy', 'Romance'], match: 86, year: 2024, maturity: 'TV-MA', episodes: 'Season 4', type: 'Series' },
  { id: 107, title: 'Narcos', poster: `${BASE_IMG}/rTmal9fDbwh5F0waol2hq35U4ah.jpg`, category: 'trending', genre: ['Crime', 'Drama'], match: 93, year: 2016, maturity: 'TV-MA', episodes: '3 Seasons', type: 'Series' },
  { id: 108, title: 'Money Heist', poster: `${BASE_IMG}/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg`, category: 'trending', genre: ['Action', 'Crime', 'Thriller'], match: 97, year: 2021, maturity: 'TV-MA', episodes: '5 Parts', type: 'Series' },
  // Popular on Netflix
  { id: 201, title: 'Bird Box', poster: `${BASE_IMG}/rGfGfgL2pEPCfhRMiJJMtPSABOL.jpg`, category: 'popular', genre: ['Horror', 'Sci-Fi'], match: 85, year: 2018, maturity: 'R', type: 'Movie' },
  { id: 202, title: 'Extraction', poster: `${BASE_IMG}/qhdeX5sxpH87YiIXmgAW2zLQBaZ.jpg`, category: 'popular', genre: ['Action', 'Thriller'], match: 89, year: 2023, maturity: 'R', type: 'Movie' },
  { id: 203, title: 'The Gray Man', poster: `${BASE_IMG}/8IB2e4r4oVhHnANbnm7O3Tj6tF8.jpg`, category: 'popular', genre: ['Action', 'Thriller'], match: 83, year: 2022, maturity: 'PG-13', type: 'Movie' },
  { id: 204, title: 'Enola Holmes', poster: `${BASE_IMG}/4W4hpVTx0VLMXKI9xTzOBz0bBMU.jpg`, category: 'popular', genre: ['Adventure', 'Mystery'], match: 90, year: 2020, maturity: 'PG-13', type: 'Movie' },
  { id: 205, title: 'Red Notice', poster: `${BASE_IMG}/wdE6ewaKZHr62bLqCn7A2DiGShm.jpg`, category: 'popular', genre: ['Action', 'Comedy'], match: 82, year: 2021, maturity: 'PG-13', type: 'Movie' },
  { id: 206, title: "Don't Look Up", poster: `${BASE_IMG}/th4E1yqsE8DGpAseLiUrI60Hf8V.jpg`, category: 'popular', genre: ['Comedy', 'Sci-Fi'], match: 87, year: 2021, maturity: 'R', type: 'Movie' },
  { id: 207, title: 'Army of the Dead', poster: `${BASE_IMG}/y31QB9kn3oBaFkR3VlVvX0C4jLh.jpg`, category: 'popular', genre: ['Action', 'Horror'], match: 80, year: 2021, maturity: 'R', type: 'Movie' },
  { id: 208, title: 'The Power of Dog', poster: `${BASE_IMG}/kEEBhYS3B7QNKF0wJBRfSMsAVTl.jpg`, category: 'popular', genre: ['Drama', 'Western'], match: 92, year: 2021, maturity: 'R', type: 'Movie' },
  // New Releases
  { id: 301, title: 'Leo', poster: `${BASE_IMG}/mNjPFCHgpyoFbEt4RIIVyKpECJR.jpg`, category: 'newreleases', genre: ['Animation', 'Comedy', 'Family'], match: 88, year: 2024, maturity: 'PG', type: 'Movie' },
  { id: 302, title: 'Rebel Moon', poster: `${BASE_IMG}/ui4DrH1cKk2vkHl4KcGEPHqBpYS.jpg`, category: 'newreleases', genre: ['Action', 'Sci-Fi'], match: 71, year: 2023, maturity: 'PG-13', type: 'Movie' },
  { id: 303, title: 'Leave the World Behind', poster: `${BASE_IMG}/jJqX9M5m8ZlCcHmEO7c2hYNun20.jpg`, category: 'newreleases', genre: ['Drama', 'Thriller'], match: 76, year: 2023, maturity: 'R', type: 'Movie' },
  { id: 304, title: 'Society of the Snow', poster: `${BASE_IMG}/2e853WH2Lp9hNHVxUKSB6nYvKD6.jpg`, category: 'newreleases', genre: ['Drama', 'History'], match: 93, year: 2023, maturity: 'R', type: 'Movie' },
  { id: 305, title: 'Maestro', poster: `${BASE_IMG}/qB9gFchP1P0ioAs7qQ2f9i4Xh4P.jpg`, category: 'newreleases', genre: ['Biography', 'Drama'], match: 85, year: 2023, maturity: 'R', type: 'Movie' },
  { id: 306, title: 'May December', poster: `${BASE_IMG}/m8gQsTGzFGDEqEkTSVQgvEFEaAN.jpg`, category: 'newreleases', genre: ['Drama'], match: 83, year: 2023, maturity: 'R', type: 'Movie' },
  { id: 307, title: 'NYAD', poster: `${BASE_IMG}/pdIVCaMKYJMR9B4RWi04lHXkWzV.jpg`, category: 'newreleases', genre: ['Biography', 'Drama'], match: 87, year: 2023, maturity: 'PG-13', type: 'Movie' },
  { id: 308, title: 'Ferrari', poster: `${BASE_IMG}/faHDgjfxFiNaFbhXnCOdUJG8kAE.jpg`, category: 'newreleases', genre: ['Biography', 'Drama'], match: 79, year: 2023, maturity: 'R', type: 'Movie' },
  // Anime
  { id: 401, title: 'One Piece', poster: `${BASE_IMG}/fvKjnEHGMJrFssFKmDiHTz7AkRZ.jpg`, category: 'anime', genre: ['Anime', 'Adventure'], match: 95, year: 2023, maturity: 'TV-14', episodes: 'Season 1', type: 'Series' },
  { id: 402, title: 'Jujutsu Kaisen', poster: `${BASE_IMG}/7Dktk2ST6aL8h9OJvaPdFMjbniC.jpg`, category: 'anime', genre: ['Anime', 'Action'], match: 97, year: 2023, maturity: 'TV-MA', episodes: 'Season 2', type: 'Series' },
  { id: 403, title: 'Attack on Titan', poster: `${BASE_IMG}/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg`, category: 'anime', genre: ['Anime', 'Action', 'Drama'], match: 98, year: 2023, maturity: 'TV-MA', episodes: 'Final Season', type: 'Series' },
  { id: 404, title: 'Death Note', poster: `${BASE_IMG}/g7gFHZuDWEFOknVYXzBVERIrW7K.jpg`, category: 'anime', genre: ['Anime', 'Mystery', 'Thriller'], match: 96, year: 2006, maturity: 'TV-14', episodes: '1 Season', type: 'Series' },
  { id: 405, title: 'Naruto Shippuden', poster: `${BASE_IMG}/oBgWY00bEFeZ9N25wWVyuQdg4o8.jpg`, category: 'anime', genre: ['Anime', 'Action'], match: 94, year: 2007, maturity: 'TV-14', episodes: '21 Seasons', type: 'Series' },
  { id: 406, title: 'My Hero Academia', poster: `${BASE_IMG}/1lMGdXFsZkLrdtoBRRMFVaXF4oR.jpg`, category: 'anime', genre: ['Anime', 'Action'], match: 93, year: 2023, maturity: 'TV-14', episodes: 'Season 7', type: 'Series' },
  { id: 407, title: 'Demon Slayer', poster: `${BASE_IMG}/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg`, category: 'anime', genre: ['Anime', 'Action'], match: 96, year: 2023, maturity: 'TV-14', episodes: 'Season 4', type: 'Series' },
  { id: 408, title: 'One Punch Man', poster: `${BASE_IMG}/iE3s0lG5QVdEHOEZnoAxjmMtvnR.jpg`, category: 'anime', genre: ['Anime', 'Comedy', 'Action'], match: 94, year: 2019, maturity: 'TV-14', episodes: '2 Seasons', type: 'Series' },
  // Curated recommendations
  { id: 501, title: 'Breaking Bad', poster: `${BASE_IMG}/3xnWaLQjelJDDF7LT1WBo6f4BRe.jpg`, category: 'mylist', genre: ['Crime', 'Drama', 'Thriller'], match: 99, year: 2013, maturity: 'TV-MA', episodes: '5 Seasons', type: 'Series' },
  { id: 502, title: 'Better Call Saul', poster: `${BASE_IMG}/fC2HDm5t0kR9lrd65Z8SFYT6COl.jpg`, category: 'mylist', genre: ['Crime', 'Drama'], match: 97, year: 2022, maturity: 'TV-14', episodes: '6 Seasons', type: 'Series' },
  { id: 503, title: 'The Witcher', poster: `${BASE_IMG}/7WUHnWGx5OrhZUsJKlrsFvJbFXD.jpg`, category: 'mylist', genre: ['Fantasy', 'Action'], match: 89, year: 2023, maturity: 'TV-MA', episodes: 'Season 3', type: 'Series' },
  { id: 504, title: 'Dark', poster: `${BASE_IMG}/apbrbWs5wheR0KSh50wrWM194zj.jpg`, category: 'mylist', genre: ['Sci-Fi', 'Mystery', 'Thriller'], match: 96, year: 2020, maturity: 'TV-MA', episodes: '3 Seasons', type: 'Series' },
  { id: 505, title: 'Peaky Blinders', poster: `${BASE_IMG}/vUUqzWa2LnHIVqkaKVgB7KtFEH6.jpg`, category: 'mylist', genre: ['Crime', 'Drama'], match: 95, year: 2022, maturity: 'TV-MA', episodes: '6 Seasons', type: 'Series' },
  { id: 506, title: 'Mindhunter', poster: `${BASE_IMG}/m0ZyLRpOFDCkSZq3jPfkTzUMbSn.jpg`, category: 'mylist', genre: ['Crime', 'Drama', 'Thriller'], match: 94, year: 2019, maturity: 'TV-MA', episodes: '2 Seasons', type: 'Series' },
]

export function seedMovies() {
  const count = db.prepare('SELECT COUNT(*) AS cnt FROM movies').get().cnt
  if (count > 0) return

  const insert = db.prepare(`
    INSERT INTO movies (
      id, title, description, poster, backdrop, category, genre,
      match_score, year, maturity, episodes, seasons, media_type, is_featured
    ) VALUES (
      @id, @title, @description, @poster, @backdrop, @category, @genre,
      @match_score, @year, @maturity, @episodes, @seasons, @media_type, @is_featured
    )
  `)

  const insertMany = db.transaction((movies) => {
    for (const m of movies) {
      insert.run({
        id: m.id,
        title: m.title,
        description: m.description || null,
        poster: m.poster || null,
        backdrop: m.backdrop || null,
        category: m.category,
        genre: JSON.stringify(m.genre || []),
        match_score: m.match,
        year: m.year,
        maturity: m.maturity,
        episodes: m.episodes || null,
        seasons: m.seasons || null,
        media_type: m.type || 'Movie',
        is_featured: m.isFeatured ? 1 : 0,
      })
    }
  })

  insertMany(SEED_MOVIES)
}
