package com.netflix.clone.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "my_list",
    uniqueConstraints = @UniqueConstraint(columnNames = {"profile_id", "movie_id"})
)
public class MyListItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "profile_id", nullable = false)
    private Long profileId;

    @Column(name = "movie_id", nullable = false)
    private Long movieId;

    @Column(name = "added_at", nullable = false)
    private Instant addedAt = Instant.now();

    public MyListItem() {}

    public MyListItem(Long profileId, Long movieId) {
        this.profileId = profileId;
        this.movieId = movieId;
    }

    public Long getId() { return id; }
    public Long getProfileId() { return profileId; }
    public Long getMovieId() { return movieId; }
    public Instant getAddedAt() { return addedAt; }
}
