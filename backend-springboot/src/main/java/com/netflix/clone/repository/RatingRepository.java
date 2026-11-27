package com.netflix.clone.repository;

import com.netflix.clone.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByProfileId(Long profileId);
    Optional<Rating> findByProfileIdAndMovieId(Long profileId, Long movieId);
    void deleteByProfileIdAndMovieId(Long profileId, Long movieId);
}
