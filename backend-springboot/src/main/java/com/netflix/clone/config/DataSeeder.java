package com.netflix.clone.config;

import com.netflix.clone.entity.Movie;
import com.netflix.clone.repository.MovieRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final String BASE_IMG = "https://image.tmdb.org/t/p/w500";
    private static final String BACKDROP_IMG = "https://image.tmdb.org/t/p/original";

    private final MovieRepository movieRepository;

    public DataSeeder(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    @Override
    public void run(String... args) {
        if (movieRepository.count() > 0) {
            return;
        }

        List<Movie> movies = List.of(
            new Movie(1L, "Stranger Things",
                "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.",
                BASE_IMG + "/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
                BACKDROP_IMG + "/56v2KjBlU4XaOv9rVYEQypROD7P.jpg",
                "featured", "Sci-Fi,Horror,Drama", 97, 2022, "TV-14", "4 Seasons", 4, "Series", true),

            // Trending
            m(101L, "Squid Game", "/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg", "trending", "Thriller,Drama", 96, 2024, "TV-MA", "Season 2", "Series"),
            m(102L, "Wednesday", "/9PFonBhy4cQy7Jz20NpMygczOkv.jpg", "trending", "Mystery,Comedy,Fantasy", 94, 2022, "TV-14", "Season 1", "Series"),
            m(103L, "Bridgerton", "/luoKpgVwi1E5nQsi7W0UuKHu2Rq.jpg", "trending", "Romance,Drama", 91, 2024, "TV-MA", "Season 3", "Series"),
            m(104L, "The Crown", "/oJdBHZTkGaHDKxRs2NzuHQCLnPM.jpg", "trending", "History,Drama", 88, 2023, "TV-MA", "Season 6", "Series"),
            m(105L, "Ozark", "/pCGyPVrI9Fzc5LZUyk6GQ4BRCOC.jpg", "trending", "Crime,Drama", 95, 2022, "TV-MA", "Season 4", "Series"),
            m(106L, "Emily in Paris", "/qBJ9HGnBGJLnCjELnuYMBdU8yfT.jpg", "trending", "Comedy,Romance", 86, 2024, "TV-MA", "Season 4", "Series"),
            m(107L, "Narcos", "/rTmal9fDbwh5F0waol2hq35U4ah.jpg", "trending", "Crime,Drama", 93, 2016, "TV-MA", "3 Seasons", "Series"),
            m(108L, "Money Heist", "/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg", "trending", "Action,Crime,Thriller", 97, 2021, "TV-MA", "5 Parts", "Series"),

            // Popular on Netflix
            m(201L, "Bird Box", "/rGfGfgL2pEPCfhRMiJJMtPSABOL.jpg", "popular", "Horror,Sci-Fi", 85, 2018, "R", null, "Movie"),
            m(202L, "Extraction", "/qhdeX5sxpH87YiIXmgAW2zLQBaZ.jpg", "popular", "Action,Thriller", 89, 2023, "R", null, "Movie"),
            m(203L, "The Gray Man", "/8IB2e4r4oVhHnANbnm7O3Tj6tF8.jpg", "popular", "Action,Thriller", 83, 2022, "PG-13", null, "Movie"),
            m(204L, "Enola Holmes", "/4W4hpVTx0VLMXKI9xTzOBz0bBMU.jpg", "popular", "Adventure,Mystery", 90, 2020, "PG-13", null, "Movie"),
            m(205L, "Red Notice", "/wdE6ewaKZHr62bLqCn7A2DiGShm.jpg", "popular", "Action,Comedy", 82, 2021, "PG-13", null, "Movie"),
            m(206L, "Don't Look Up", "/th4E1yqsE8DGpAseLiUrI60Hf8V.jpg", "popular", "Comedy,Sci-Fi", 87, 2021, "R", null, "Movie"),
            m(207L, "Army of the Dead", "/y31QB9kn3oBaFkR3VlVvX0C4jLh.jpg", "popular", "Action,Horror", 80, 2021, "R", null, "Movie"),
            m(208L, "The Power of Dog", "/kEEBhYS3B7QNKF0wJBRfSMsAVTl.jpg", "popular", "Drama,Western", 92, 2021, "R", null, "Movie"),

            // New Releases
            m(301L, "Leo", "/mNjPFCHgpyoFbEt4RIIVyKpECJR.jpg", "newreleases", "Animation,Comedy,Family", 88, 2024, "PG", null, "Movie"),
            m(302L, "Rebel Moon", "/ui4DrH1cKk2vkHl4KcGEPHqBpYS.jpg", "newreleases", "Action,Sci-Fi", 71, 2023, "PG-13", null, "Movie"),
            m(303L, "Leave the World Behind", "/jJqX9M5m8ZlCcHmEO7c2hYNun20.jpg", "newreleases", "Drama,Thriller", 76, 2023, "R", null, "Movie"),
            m(304L, "Society of the Snow", "/2e853WH2Lp9hNHVxUKSB6nYvKD6.jpg", "newreleases", "Drama,History", 93, 2023, "R", null, "Movie"),
            m(305L, "Maestro", "/qB9gFchP1P0ioAs7qQ2f9i4Xh4P.jpg", "newreleases", "Biography,Drama", 85, 2023, "R", null, "Movie"),
            m(306L, "May December", "/m8gQsTGzFGDEqEkTSVQgvEFEaAN.jpg", "newreleases", "Drama", 83, 2023, "R", null, "Movie"),
            m(307L, "NYAD", "/pdIVCaMKYJMR9B4RWi04lHXkWzV.jpg", "newreleases", "Biography,Drama", 87, 2023, "PG-13", null, "Movie"),
            m(308L, "Ferrari", "/faHDgjfxFiNaFbhXnCOdUJG8kAE.jpg", "newreleases", "Biography,Drama", 79, 2023, "R", null, "Movie"),

            // Anime
            m(401L, "One Piece", "/fvKjnEHGMJrFssFKmDiHTz7AkRZ.jpg", "anime", "Anime,Adventure", 95, 2023, "TV-14", "Season 1", "Series"),
            m(402L, "Jujutsu Kaisen", "/7Dktk2ST6aL8h9OJvaPdFMjbniC.jpg", "anime", "Anime,Action", 97, 2023, "TV-MA", "Season 2", "Series"),
            m(403L, "Attack on Titan", "/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg", "anime", "Anime,Action,Drama", 98, 2023, "TV-MA", "Final Season", "Series"),
            m(404L, "Death Note", "/g7gFHZuDWEFOknVYXzBVERIrW7K.jpg", "anime", "Anime,Mystery,Thriller", 96, 2006, "TV-14", "1 Season", "Series"),
            m(405L, "Naruto Shippuden", "/oBgWY00bEFeZ9N25wWVyuQdg4o8.jpg", "anime", "Anime,Action", 94, 2007, "TV-14", "21 Seasons", "Series"),
            m(406L, "My Hero Academia", "/1lMGdXFsZkLrdtoBRRMFVaXF4oR.jpg", "anime", "Anime,Action", 93, 2023, "TV-14", "Season 7", "Series"),
            m(407L, "Demon Slayer", "/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg", "anime", "Anime,Action", 96, 2023, "TV-14", "Season 4", "Series"),
            m(408L, "One Punch Man", "/iE3s0lG5QVdEHOEZnoAxjmMtvnR.jpg", "anime", "Anime,Comedy,Action", 94, 2019, "TV-14", "2 Seasons", "Series"),

            // My List defaults
            m(501L, "Breaking Bad", "/3xnWaLQjelJDDF7LT1WBo6f4BRe.jpg", "mylist", "Crime,Drama,Thriller", 99, 2013, "TV-MA", "5 Seasons", "Series"),
            m(502L, "Better Call Saul", "/fC2HDm5t0kR9lrd65Z8SFYT6COl.jpg", "mylist", "Crime,Drama", 97, 2022, "TV-14", "6 Seasons", "Series"),
            m(503L, "The Witcher", "/7WUHnWGx5OrhZUsJKlrsFvJbFXD.jpg", "mylist", "Fantasy,Action", 89, 2023, "TV-MA", "Season 3", "Series"),
            m(504L, "Dark", "/apbrbWs5wheR0KSh50wrWM194zj.jpg", "mylist", "Sci-Fi,Mystery,Thriller", 96, 2020, "TV-MA", "3 Seasons", "Series"),
            m(505L, "Peaky Blinders", "/vUUqzWa2LnHIVqkaKVgB7KtFEH6.jpg", "mylist", "Crime,Drama", 95, 2022, "TV-MA", "6 Seasons", "Series"),
            m(506L, "Mindhunter", "/m0ZyLRpOFDCkSZq3jPfkTzUMbSn.jpg", "mylist", "Crime,Drama,Thriller", 94, 2019, "TV-MA", "2 Seasons", "Series")
        );

        movieRepository.saveAll(movies);
    }

    private static Movie m(Long id, String title, String posterPath, String category,
                           String genres, int matchScore, int year, String maturity,
                           String episodes, String type) {
        return new Movie(
            id, title, null, BASE_IMG + posterPath, null,
            category, genres, matchScore, year, maturity, episodes, null, type, false
        );
    }
}
