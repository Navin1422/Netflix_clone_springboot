package com.netflix.clone.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "movies")
public class Movie {

    @Id
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    private String poster;
    private String backdrop;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String genres = "";

    @Column(name = "match_score", nullable = false)
    private int matchScore = 90;

    @Column(name = "release_year", nullable = false)
    private int year;

    @Column(nullable = false)
    private String maturity;

    private String episodes;
    private Integer seasons;

    @Column(name = "media_type", nullable = false)
    private String mediaType = "Movie";

    @Column(name = "is_featured", nullable = false)
    private boolean featured = false;

    public Movie() {}

    public Movie(Long id, String title, String description, String poster, String backdrop,
                 String category, String genres, int matchScore, int year, String maturity,
                 String episodes, Integer seasons, String mediaType, boolean featured) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.poster = poster;
        this.backdrop = backdrop;
        this.category = category;
        this.genres = genres;
        this.matchScore = matchScore;
        this.year = year;
        this.maturity = maturity;
        this.episodes = episodes;
        this.seasons = seasons;
        this.mediaType = mediaType;
        this.featured = featured;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getPoster() { return poster; }
    public String getBackdrop() { return backdrop; }
    public String getCategory() { return category; }
    public String getGenres() { return genres; }
    public int getMatchScore() { return matchScore; }
    public int getYear() { return year; }
    public String getMaturity() { return maturity; }
    public String getEpisodes() { return episodes; }
    public Integer getSeasons() { return seasons; }
    public String getMediaType() { return mediaType; }
    public boolean isFeatured() { return featured; }
}
