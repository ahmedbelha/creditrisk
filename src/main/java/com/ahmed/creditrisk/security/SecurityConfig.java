package com.ahmed.creditrisk.security;

import com.ahmed.creditrisk.repository.UserRepository;
import com.ahmed.creditrisk.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public UserDetailsService userDetailsService(UserRepository userRepository) {
        return username -> userRepository.findByEmail(username)
                .map(user -> org.springframework.security.core.userdetails.User
                        .withUsername(user.getEmail())
                        .password(user.getPasswordHash() == null ? "" : user.getPasswordHash())
                        .roles(normalizeRole(user.getRole()))
                        .accountLocked(user.isAccountLocked())
                        .disabled(!user.isEmailVerified())
                        .build())
                .orElseThrow(() -> new org.springframework.security.core.userdetails.UsernameNotFoundException("User not found"));
    }

    private String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return "CLIENT";
        }
        String trimmed = role.trim().toUpperCase();
        return trimmed.startsWith("ROLE_") ? trimmed.substring("ROLE_".length()) : trimmed;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:5173", "http://localhost:3000", "http://localhost:8082"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setExposedHeaders(Arrays.asList("Authorization", "Content-Type"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        
        return request -> configuration;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .headers(headers -> headers
                        .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'self'; img-src 'self' https: data:; script-src 'self'; style-src 'self' 'unsafe-inline' https:; font-src 'self' https: data:"))
                        .frameOptions(frame -> frame.sameOrigin()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Allow CORS preflight OPTIONS requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // Frontend SPA routes - no authentication required
                        .requestMatchers("/", "/index.html", "/leasing", "/loans", "/workspace", "/dashboard", "/profile", "/admin", "/user/**").permitAll()
                        // Static resources - no authentication required
                        .requestMatchers("/images/**", "/css/**", "/js/**", "/assets/**").permitAll()
                        // API endpoints - permit public ones
                        .requestMatchers("/api/auth/**", "/api/portal/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/vehicles/*/image").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/leasing/vehicles/**").permitAll()
                        // Debug endpoint — remove or restrict before production
                        .requestMatchers(HttpMethod.GET, "/api/vehicles/debug-images").permitAll()
                        // Protected API endpoints - CLIENT roles
                        .requestMatchers("/api/dashboard/client", "/api/dashboard/admin", "/api/accounts/**", "/api/transactions/**", "/api/loans/**", "/api/leasing/**").hasAnyRole("CLIENT", "ADMIN")
                        // Protected API endpoints - ADMIN only
                        .requestMatchers("/api/admin/**", "/api/analytics/**").hasAnyRole("ADMIN", "MANAGER")
                        .requestMatchers("/api/support/**").authenticated()
                        // Client offers - accessible to both CLIENT and ADMIN/MANAGER
                        .requestMatchers("/api/client-offers/**").hasAnyRole("CLIENT", "ADMIN", "MANAGER")
                        // Documents and notifications
                        .requestMatchers("/api/documents/**", "/api/notifications/**", "/api/cards/**").hasAnyRole("CLIENT", "ADMIN")
                        // All other requests need authentication
                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public JwtAuthFilter jwtAuthFilter(JwtService jwtService, UserRepository userRepository) {
        return new JwtAuthFilter(jwtService, userRepository);
    }

    public static class JwtAuthFilter extends OncePerRequestFilter {
        private final JwtService jwtService;
        private final UserRepository userRepository;

        public JwtAuthFilter(@NonNull JwtService jwtService, @NonNull UserRepository userRepository) {
            this.jwtService = jwtService;
            this.userRepository = userRepository;
        }

        @Override
        protected void doFilterInternal(@org.springframework.lang.NonNull HttpServletRequest request, @org.springframework.lang.NonNull HttpServletResponse response, @org.springframework.lang.NonNull FilterChain filterChain)
                throws ServletException, IOException {
            try {
                String header = request.getHeader("Authorization");
                if (header != null && header.startsWith("Bearer ")) {
                    String token = header.substring(7).trim();
                    
                    if (jwtService.isValid(token)) {
                        Optional<String> subject = jwtService.extractSubject(token);
                        if (subject.isPresent()) {
                            String email = subject.get();
                            Optional<com.ahmed.creditrisk.entity.User> userOpt = userRepository.findByEmail(email);
                            
                            if (userOpt.isPresent()) {
                                com.ahmed.creditrisk.entity.User user = userOpt.get();
                                if (user.isEmailVerified()) {
                                    String role = user.getRole() != null ? user.getRole().trim().toUpperCase() : "CLIENT";
                                    String authority = role.startsWith("ROLE_") ? role : "ROLE_" + role;
                                    var authorities = List.of(new SimpleGrantedAuthority(authority));
                                    var authentication = new UsernamePasswordAuthenticationToken(user.getEmail(), null, authorities);
                                    org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(authentication);
                                    System.out.println("[DEBUG] JWT Filter: Authenticated user " + user.getEmail() + " with authority " + authority);
                                } else {
                                    System.out.println("[DEBUG] JWT Filter: User email not verified for " + user.getEmail());
                                }
                            } else {
                                System.out.println("[DEBUG] JWT Filter: Token valid but user not found in DB: " + email);
                            }
                        } else {
                            System.out.println("[DEBUG] JWT Filter: JWT Token valid but subject is missing");
                        }
                    } else {
                        System.out.println("[DEBUG] JWT Filter: JWT Token is invalid or expired");
                    }
                }
            } catch (Exception e) {
                System.out.println("[ERROR] JWT Filter exception: " + e.getMessage());
                e.printStackTrace();
            }
            filterChain.doFilter(request, response);
        }
    }
}
