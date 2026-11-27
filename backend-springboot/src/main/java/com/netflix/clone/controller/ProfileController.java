package com.netflix.clone.controller;

import com.netflix.clone.entity.Profile;
import com.netflix.clone.repository.ProfileRepository;
import com.netflix.clone.security.AuthUserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    private static final List<String> AVATAR_COLORS = List.of("#e87c03", "#0080ff", "#44b39a", "#c20a0a", "#8b5cf6");

    private final ProfileRepository profileRepository;

    public ProfileController(ProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    public record ProfileRequest(String name, String color, Boolean isKids) {}

    @GetMapping
    public Map<String, Object> list(@AuthenticationPrincipal AuthUserPrincipal principal) {
        List<Map<String, Object>> profiles = profileRepository.findByUserIdOrderByIdAsc(principal.userId())
            .stream().map(DtoMapper::profile).toList();
        return Map.of("profiles", profiles);
    }

    @PostMapping
    public ResponseEntity<?> create(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @RequestBody ProfileRequest body
    ) {
        String name = body.name() == null ? "" : body.name().trim();
        if (name.isEmpty() || name.length() > 24) {
            return ResponseEntity.badRequest().body(Map.of("error", "Profile name must be 1 to 24 characters."));
        }

        long count = profileRepository.countByUserId(principal.userId());
        if (count >= 5) {
            return ResponseEntity.badRequest().body(Map.of("error", "Maximum of 5 profiles allowed per account."));
        }

        Profile profile = new Profile();
        profile.setUserId(principal.userId());
        profile.setName(name);
        profile.setColor(body.color() != null && !body.color().isBlank()
            ? body.color()
            : AVATAR_COLORS.get((int) (count % AVATAR_COLORS.size())));
        profile.setInitial(name.substring(0, 1).toUpperCase());
        profile.setKids(Boolean.TRUE.equals(body.isKids()));

        profile = profileRepository.save(profile);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("profile", DtoMapper.profile(profile)));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> update(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @PathVariable Long id,
        @RequestBody ProfileRequest body
    ) {
        Profile profile = profileRepository.findByIdAndUserId(id, principal.userId()).orElse(null);
        if (profile == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Profile not found."));
        }

        if (body.name() != null && !body.name().trim().isEmpty()) {
            String trimmed = body.name().trim();
            String nextName = trimmed.substring(0, Math.min(24, trimmed.length()));
            profile.setName(nextName);
            profile.setInitial(nextName.substring(0, 1).toUpperCase());
        }
        if (body.color() != null && !body.color().isBlank()) {
            profile.setColor(body.color());
        }
        if (body.isKids() != null) {
            profile.setKids(body.isKids());
        }

        profile = profileRepository.save(profile);
        return ResponseEntity.ok(Map.of("profile", DtoMapper.profile(profile)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
        @AuthenticationPrincipal AuthUserPrincipal principal,
        @PathVariable Long id
    ) {
        Profile profile = profileRepository.findByIdAndUserId(id, principal.userId()).orElse(null);
        if (profile == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Profile not found."));
        }

        if (profileRepository.countByUserId(principal.userId()) <= 1) {
            return ResponseEntity.badRequest().body(Map.of("error", "Cannot delete the last remaining profile."));
        }

        profileRepository.delete(profile);
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }
}
