package com.klu.springmvc;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.klu.springmvc.service.AuthService;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final AuthService authService;

    public AdminInitializer(AuthService authService) {
        this.authService = authService;
    }

    @Override
    public void run(String... args) {
        authService.createAdmin();
    }
}
