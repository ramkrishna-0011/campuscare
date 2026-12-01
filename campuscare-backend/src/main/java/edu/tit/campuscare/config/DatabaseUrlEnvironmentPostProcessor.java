package edu.tit.campuscare.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.util.HashMap;
import java.util.Map;

/**
 * Automatically parses cloud DATABASE_URL (e.g., Render, Railway, Neon, Heroku)
 * formatted as postgres://user:pass@host:port/db into Spring Boot JDBC properties.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String rawUrl = environment.getProperty("DATABASE_URL");
        if (rawUrl == null || rawUrl.isBlank() || rawUrl.startsWith("jdbc:")) {
            return;
        }
        if (!rawUrl.startsWith("postgres://") && !rawUrl.startsWith("postgresql://")) {
            return;
        }
        try {
            URI uri = URI.create(rawUrl);
            String userInfo = uri.getUserInfo();
            String username = "";
            String password = "";
            if (userInfo != null && userInfo.contains(":")) {
                int idx = userInfo.indexOf(':');
                username = userInfo.substring(0, idx);
                password = userInfo.substring(idx + 1);
            } else if (userInfo != null) {
                username = userInfo;
            }

            int port = uri.getPort() > 0 ? uri.getPort() : 5432;
            String path = uri.getPath() != null ? uri.getPath() : "";
            String query = uri.getRawQuery();
            String jdbcUrl = "jdbc:postgresql://" + uri.getHost() + ":" + port + path
                    + (query != null && !query.isBlank() ? "?" + query : "");

            Map<String, Object> props = new HashMap<>();
            props.put("spring.datasource.url", jdbcUrl);
            if (!username.isBlank()) {
                props.put("spring.datasource.username", username);
            }
            if (!password.isBlank()) {
                props.put("spring.datasource.password", password);
            }
            environment.getPropertySources().addFirst(new MapPropertySource("cloudDatabaseUrl", props));
        } catch (Exception ignored) {
            // Fall back to explicit DB_HOST / DB_PORT / DB_NAME properties
        }
    }
}
