package com.netflix.clone.controller;

import com.netflix.clone.entity.Movie;
import com.netflix.clone.entity.Profile;
import com.netflix.clone.entity.User;

import java.util.*;

final class DtoMapper {

    private DtoMapper() {}

    static Map<String, Object> user(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("email", u.getEmail());
        map.put("plan", u.getPlan());
        map.put("paymentMethod", u.getPaymentMethod());
        map.put("createdAt", u.getCreatedAt().toString());
        return map;
    }

    static Map<String, Object> profile(Profile p) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", p.getId());
        map.put("userId", p.getUserId());
        map.put("name", p.getName());
        map.put("color", p.getColor());
        map.put("initial", p.getInitial());
        map.put("isKids", p.isKids());
        return map;
    }

    static Map<String, Object> movie(Movie m, Set<Long> myListIds, Map<Long, String> ratingMap) {
        List<String> genreList = m.getGenres() == null || m.getGenres().isBlank()
            ? List.of()
            : Arrays.stream(m.getGenres().split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("title", m.getTitle());
        map.put("description", m.getDescription());
        map.put("poster", m.getPoster());
        map.put("backdrop", m.getBackdrop());
        map.put("category", m.getCategory());
        map.put("genre", genreList);
        map.put("match", m.getMatchScore());
        map.put("year", m.getYear());
        map.put("maturity", m.getMaturity());
        map.put("episodes", m.getEpisodes());
        map.put("seasons", m.getSeasons());
        map.put("type", m.getMediaType());
        map.put("isFeatured", m.isFeatured());
        map.put("inMyList", myListIds.contains(m.getId()));
        map.put("rating", ratingMap.get(m.getId()));
        return map;
    }
}
