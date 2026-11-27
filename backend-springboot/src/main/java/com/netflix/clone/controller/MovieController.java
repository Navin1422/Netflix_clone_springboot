package com.netflix.clone.controller;

import com.netflix.clone.entity.Movie;
import com.netflix.clone.entity.MyListItem;
import com.netflix.clone.entity.Rating;
import com.netflix.clone.repository.MovieRepository;
import com.netflix.clone.repository.MyListRepository;
import com.netflix.clone.repository.ProfileRepository;
import com.netflix.clone.repository.RatingRepository;
import com.netflix.clone.security.AuthUserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/movies")
public class MovieController {

    private static final List<Map.Entry<String, String>> CATEGORY_META = List.of(
        Map.entry("trending", "Trending Now"),
        Map.entry("popular", "Popular on Netflix"),
        Map.entry("newreleases", "New Releases"),
        Map.entry("anime", "Anime"),
        Map.entry("mylist", "My List")
    );

    private final MovieRepository movieRepository;
    private final ProfileRepository profileRepository;
    private final MyListRepository myListRepository;
    private final RatingRepository ratingRepository;

    public MovieController(
        MovieRepository movieRepository,
        ProfileRepository profileRepository,
        MyListRepository myListRepository,
        RatingRepository ratingRepository
    ) {
        this.movieRepository = movieRepository;
        this.profileRepository = profileRepository;
        this.myListRepository = myListRepository;
        this.ratingRepository = ratingRepository;
    }

    public record MyListRequest(Long profileId, Long movieId) {}
    public record RateRequest(Long profileId, Long movieId, String rating) {}

    private record InteractionMaps(Set<Long> myListIds, Map<Long, String> ratingMap) {}

    private InteractionMaps loadInteractions(AuthUserPrincipal principal, Long profileId) {
        if (principal == null || profileId == null) {
            return new InteractionMaps(Set.of(), Map.of());
        }
        boolean owns = profileRepository.findByIdAndUserId(profileId, principal.userId()).isPresent();
        if (!owns) {
            return new InteractionMaps(Set.of(), Map.of());
        }
        Set<Long> myListIds = myListRepository.findByProfileIdOrderByAddedAtDesc(profileId)
            .stream().map(MyListItem::getMovieId).collect(Collectors.toSet());
        Map<Long, String> ratingMap = ratingRepository.findByProfileId(profileId)
            .stream().collect(Collectors.toMap(Rating::getMovieId, Rating::getRating));
        return new InteractionMaps(myListIds, ratingMap);
    }

    @GetMapping("/catalog")
    public Map<String, Object> catalog(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @RequestParam(required = false) Long profileId,
        @RequestParam(required = false) String type
    ) {
        InteractionMaps interactions = loadInteractions(principal, profileId);
        List<Movie> all = movieRepository.findAllByOrderByIdAsc();

        Movie featuredEntity = all.stream().filter(Movie::isFeatured).findFirst().orElse(all.isEmpty() ? null : all.get(0));
        Map<String, Object> featured = featuredEntity == null
            ? null
            : DtoMapper.movie(featuredEntity, interactions.myListIds(), interactions.ratingMap());

        List<Map<String, Object>> nonFeatured = all.stream()
            .filter(m -> !m.isFeatured())
            .map(m -> DtoMapper.movie(m, interactions.myListIds(), interactions.ratingMap()))
            .toList();

        List<Map<String, Object>> filtered = nonFeatured.stream().filter(m -> {
            if ("tv".equals(type)) return "Series".equals(m.get("type"));
            if ("movie".equals(type)) return "Movie".equals(m.get("type"));
            if ("new".equals(type)) return ((Integer) m.get("year")) >= 2023;
            if ("mylist".equals(type)) {
                return !interactions.myListIds().isEmpty()
                    ? Boolean.TRUE.equals(m.get("inMyList"))
                    : "mylist".equals(m.get("category"));
            }
            return true;
        }).toList();

        List<Map<String, Object>> categories = new ArrayList<>();
        for (Map.Entry<String, String> meta : CATEGORY_META) {
            List<Map<String, Object>> data;
            if ("mylist".equals(meta.getKey()) && profileId != null && !interactions.myListIds().isEmpty()) {
                data = nonFeatured.stream().filter(m -> Boolean.TRUE.equals(m.get("inMyList"))).toList();
            } else {
                data = filtered.stream().filter(m -> meta.getKey().equals(m.get("category"))).toList();
            }
            if (!data.isEmpty()) {
                Map<String, Object> cat = new LinkedHashMap<>();
                cat.put("id", meta.getKey());
                cat.put("name", meta.getValue());
                cat.put("data", data);
                categories.add(cat);
            }
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("featured", featured);
        res.put("categories", categories);
        return res;
    }

    @GetMapping("/search")
    public Map<String, Object> search(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @RequestParam(defaultValue = "") String q,
        @RequestParam(required = false) Long profileId
    ) {
        String query = q.trim();
        if (query.isEmpty()) {
            return Map.of("results", List.of());
        }
        InteractionMaps interactions = loadInteractions(principal, profileId);
        List<Map<String, Object>> results = movieRepository.searchByQuery(query).stream()
            .map(m -> DtoMapper.movie(m, interactions.myListIds(), interactions.ratingMap()))
            .toList();
        return Map.of("results", results);
    }

    @GetMapping("/mylist/{profileId}")
    public ResponseEntity<?> getMyList(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @PathVariable Long profileId
    ) {
        if (profileRepository.findByIdAndUserId(profileId, principal.userId()).isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Profile not found."));
        }

        InteractionMaps interactions = loadInteractions(principal, profileId);
        List<MyListItem> items = myListRepository.findByProfileIdOrderByAddedAtDesc(profileId);
        Map<Long, Movie> movieMap = movieRepository.findAllById(
            items.stream().map(MyListItem::getMovieId).toList()
        ).stream().collect(Collectors.toMap(Movie::getId, m -> m));

        List<Map<String, Object>> movies = items.stream()
            .map(item -> movieMap.get(item.getMovieId()))
            .filter(Objects::nonNull)
            .map(m -> DtoMapper.movie(m, interactions.myListIds(), interactions.ratingMap()))
            .toList();

        return ResponseEntity.ok(Map.of("movies", movies));
    }

    @PostMapping("/mylist")
    public ResponseEntity<?> addToMyList(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @RequestBody MyListRequest body
    ) {
        if (body.profileId() == null || profileRepository.findByIdAndUserId(body.profileId(), principal.userId()).isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Profile not found."));
        }
        if (body.movieId() == null || !movieRepository.existsById(body.movieId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie not found."));
        }

        if (myListRepository.findByProfileIdAndMovieId(body.profileId(), body.movieId()).isEmpty()) {
            myListRepository.save(new MyListItem(body.profileId(), body.movieId()));
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "profileId", body.profileId(),
            "movieId", body.movieId(),
            "inMyList", true
        ));
    }

    @DeleteMapping("/mylist/{profileId}/{movieId}")
    @Transactional
    public ResponseEntity<?> removeFromMyList(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @PathVariable Long profileId,
        @PathVariable Long movieId
    ) {
        if (profileRepository.findByIdAndUserId(profileId, principal.userId()).isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Profile not found."));
        }

        myListRepository.deleteByProfileIdAndMovieId(profileId, movieId);
        return ResponseEntity.ok(Map.of(
            "profileId", profileId,
            "movieId", movieId,
            "inMyList", false
        ));
    }

    @PostMapping("/rate")
    @Transactional
    public ResponseEntity<?> rate(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @RequestBody RateRequest body
    ) {
        if (body.profileId() == null || profileRepository.findByIdAndUserId(body.profileId(), principal.userId()).isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Profile not found."));
        }
        if (body.movieId() == null || !movieRepository.existsById(body.movieId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie not found."));
        }

        if (body.rating() == null) {
            ratingRepository.deleteByProfileIdAndMovieId(body.profileId(), body.movieId());
            Map<String, Object> res = new LinkedHashMap<>();
            res.put("profileId", body.profileId());
            res.put("movieId", body.movieId());
            res.put("rating", null);
            return ResponseEntity.ok(res);
        }

        if (!"up".equals(body.rating()) && !"down".equals(body.rating())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Rating must be 'up', 'down', or null."));
        }

        Rating existing = ratingRepository.findByProfileIdAndMovieId(body.profileId(), body.movieId())
            .orElse(new Rating(body.profileId(), body.movieId(), body.rating()));
        existing.setRating(body.rating());
        ratingRepository.save(existing);

        return ResponseEntity.ok(Map.of(
            "profileId", body.profileId(),
            "movieId", body.movieId(),
            "rating", body.rating()
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        Movie movie = movieRepository.findById(id).orElse(null);
        if (movie == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Movie not found."));
        }
        return ResponseEntity.ok(Map.of("movie", DtoMapper.movie(movie, Set.of(), Map.of())));
    }
}
