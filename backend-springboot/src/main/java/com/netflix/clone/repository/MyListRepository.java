package com.netflix.clone.repository;

import com.netflix.clone.entity.MyListItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MyListRepository extends JpaRepository<MyListItem, Long> {
    List<MyListItem> findByProfileIdOrderByAddedAtDesc(Long profileId);
    Optional<MyListItem> findByProfileIdAndMovieId(Long profileId, Long movieId);
    void deleteByProfileIdAndMovieId(Long profileId, Long movieId);
}
