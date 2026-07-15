package com.pawfund.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Cấu hình Spring Security với 5 role:
 * SUPER_ADMIN, SHELTER_OWNER, SHELTER_STAFF, VOLUNTEER, ADOPTER.
 * Kết hợp URL-level security + @PreAuthorize method-level security.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.asList(allowedOrigins.split(",")));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter, AuthenticationProvider authenticationProvider) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // ── Public endpoints ──
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/h2-console/**").permitAll()
                .requestMatchers("/uploads/**").permitAll()
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html", "/error").permitAll()

                // ── Public GET (xem danh sách / chi tiết) ──
                .requestMatchers(HttpMethod.GET, "/api/animals/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/rescues/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/news/published").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/news/{id}").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/events/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/shelters/active").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/shelters/{id}").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/shelters/slug/{slug}").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/donations/transparency/**").permitAll()

                // ── Public POST (báo cáo cứu hộ không cần đăng nhập, upload file) ──
                .requestMatchers(HttpMethod.POST, "/api/rescues/report").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/upload").permitAll()

                // ── SUPER_ADMIN only ──
                .requestMatchers("/api/admin/**").hasRole("SUPER_ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/users").hasRole("SUPER_ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/users/**").hasRole("SUPER_ADMIN")

                // ── SHELTER_OWNER + SHELTER_STAFF (quản lý trạm) ──
                .requestMatchers("/api/dashboard/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers("/api/employees/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER")
                .requestMatchers("/api/volunteers/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")

                // ── CRUD animals, rescues, medical, news, events ──
                .requestMatchers(HttpMethod.POST, "/api/animals/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.PUT, "/api/animals/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.DELETE, "/api/animals/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers("/api/rescues/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF", "RESCUER")
                .requestMatchers("/api/medical-records/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.POST, "/api/news/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.PUT, "/api/news/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.DELETE, "/api/news/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.POST, "/api/events/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.PUT, "/api/events/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.DELETE, "/api/events/**").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")

                // ── Adoption approve/reject: SHELTER side ──
                .requestMatchers(HttpMethod.PUT, "/api/adoptions/*/approve").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")
                .requestMatchers(HttpMethod.PUT, "/api/adoptions/*/reject").hasAnyRole("SUPER_ADMIN", "SHELTER_OWNER", "SHELTER_STAFF")

                // ── Authenticated users ──
                .requestMatchers("/api/adoptions/**").authenticated()
                .requestMatchers("/api/donations/**").authenticated()
                .requestMatchers("/api/notifications/**").authenticated()
                .requestMatchers("/api/users/profile").authenticated()
                .requestMatchers("/api/auth/change-password").authenticated()
                .requestMatchers("/api/shelters/register").authenticated()

                .anyRequest().authenticated()
            )
            .headers(h -> h.frameOptions(f -> f.disable()))
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
