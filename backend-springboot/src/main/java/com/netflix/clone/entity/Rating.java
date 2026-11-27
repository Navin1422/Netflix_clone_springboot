package com.netflix.clone.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "ratings",
    uniqueConstraints = @UniqueConstraint(columnNames = {"profile_id", "movie_id"})
)
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "profile_id", nullable = false)
    private Long profileId;

    @Column(name = "movie_id", nullable = false)
    private Long movieId;

    @Column(nullable = false, length = 8)
    private String rating;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Rating() {}

    public Rating(Long profileId, Long movieId, String rating) {
        this.profileId = profileId;
        this.movieId = movieId;
        this.rating = rating;
    }

    public Long getId() { return id; }
    public Long getProfileId() { return profileId; }
    public Long getMovieId() { return movieId; }
    public String getRating() { return rating; }
    public void setRating(String rating) {
        this.rating = rating;
        this.updatedAt = Instant.now();
    }
}
