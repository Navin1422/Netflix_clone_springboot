package com.netflix.clone.controller;

import com.netflix.clone.entity.Profile;
import com.netflix.clone.entity.User;
import com.netflix.clone.repository.ProfileRepository;
import com.netflix.clone.repository.UserRepository;
import com.netflix.clone.security.AuthUserPrincipal;
import com.netflix.clone.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Set<String> VALID_PLANS = Set.of("mobile", "basic", "standard", "premium");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
        UserRepository userRepository,
        ProfileRepository profileRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public record SignupRequest(String email, String password, String plan, String paymentMethod) {}
    public record LoginRequest(String email, String password) {}

    @PostMapping("/signup")
    @Transactional
    public ResponseEntity<?> signup(@RequestBody SignupRequest body) {
        String email = body.email() == null ? "" : body.email().trim().toLowerCase();
        String password = body.password() == null ? "" : body.password();

        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please enter a valid email address."));
        }
        if (password.length() < 4 || password.length() > 60) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be between 4 and 60 characters."));
        }
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", "An account with this email already exists."));
        }

        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setPlan(body.plan() != null && VALID_PLANS.contains(body.plan()) ? body.plan() : "standard");
        user.setPaymentMethod(body.paymentMethod() != null && !body.paymentMethod().isBlank() ? body.paymentMethod() : "card");
        user = userRepository.save(user);

        String rawName = email.split("@")[0];
        String defaultName = rawName.isEmpty() ? "Member" : rawName.substring(0, Math.min(16, rawName.length()));

        Profile primary = new Profile();
        primary.setUserId(user.getId());
        primary.setName(defaultName);
        primary.setColor("#e87c03");
        primary.setInitial(defaultName.substring(0, 1).toUpperCase());
        primary.setKids(false);

        Profile kids = new Profile();
        kids.setUserId(user.getId());
        kids.setName("Kids");
        kids.setColor("#44b39a");
        kids.setInitial("K");
        kids.setKids(true);

        profileRepository.saveAll(List.of(primary, kids));

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        List<Map<String, Object>> profiles = profileRepository.findByUserIdOrderByIdAsc(user.getId())
            .stream().map(DtoMapper::profile).toList();

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "token", token,
            "user", DtoMapper.user(user),
            "profiles", profiles
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest body) {
        String email = body.email() == null ? "" : body.email().trim().toLowerCase();
        String password = body.password() == null ? "" : body.password();

        if (!EMAIL_PATTERN.matcher(email).matches() || password.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required."));
        }

        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid email or password."));
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        List<Map<String, Object>> profiles = profileRepository.findByUserIdOrderByIdAsc(user.getId())
            .stream().map(DtoMapper::profile).toList();

        return ResponseEntity.ok(Map.of(
            "token", token,
            "user", DtoMapper.user(user),
            "profiles", profiles
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal AuthUserPrincipal principal) {
        User user = userRepository.findById(principal.userId()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "User not found."));
        }
        List<Map<String, Object>> profiles = profileRepository.findByUserIdOrderByIdAsc(user.getId())
            .stream().map(DtoMapper::profile).toList();

        return ResponseEntity.ok(Map.of(
            "user", DtoMapper.user(user),
            "profiles", profiles
        ));
    }
}
