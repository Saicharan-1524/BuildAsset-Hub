package com.klu.springmvc;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator customRoutes(RouteLocatorBuilder builder) {

        return builder.routes()

                // Auth Service
                .route("auth-service", r -> r
                        .path("/api/auth/**")
                        .uri("lb://auth-service"))

                // Equipment Service
                .route("equipment-service", r -> r
                        .path("/api/equipment/**")
                        .uri("lb://equipment-service"))

                // Rental Service
                .route("rental-service", r -> r
                        .path("/api/rentals/**")
                        .uri("lb://rental-service"))

                // Dispatch Service
                .route("dispatch-service", r -> r
                        .path("/api/dispatches/**")
                        .uri("lb://dispatch-service"))

                // Payment Service
                .route("payment-service", r -> r
                        .path("/api/payments/**")
                        .uri("lb://payment-service"))

                // Contractor Service
                .route("contractor-service", r -> r
                        .path("/api/contractors/**")
                        .uri("lb://contractor-service"))

                .build();
    }
}