package com.netflix.clone.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "profiles")
public class Profile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 24)
    private String name;

    @Column(nullable = false)
    private String color = "#e87c03";

    @Column(nullable = false, length = 2)
    private String initial;

    @Column(name = "is_kids", nullable = false)
    private boolean kids = false;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getInitial() { return initial; }
    public void setInitial(String initial) { this.initial = initial; }
    public boolean isKids() { return kids; }
    public void setKids(boolean kids) { this.kids = kids; }
    public Instant getCreatedAt() { return createdAt; }
}
