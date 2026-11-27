package com.netflix.clone.repository;

import com.netflix.clone.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MovieRepository extends JpaRepository<Movie, Long> {
    List<Movie> findAllByOrderByIdAsc();

    @Query("SELECT m FROM Movie m WHERE LOWER(m.title) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(m.genres) LIKE LOWER(CONCAT('%', :q, '%')) ORDER BY m.matchScore DESC")
    List<Movie> searchByQuery(@Param("q") String query);
}
