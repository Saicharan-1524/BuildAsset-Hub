package com.klu.springmvc.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.klu.springmvc.entity.User;
import com.klu.springmvc.repository.UserRepository;
import com.klu.springmvc.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // CREATE OR RESET DEFAULT ADMIN
    public void createAdmin() {

        User admin = userRepository
                .findByUsername("admin")
                .orElse(new User());

        admin.setUsername("admin");
        admin.setPassword(
                passwordEncoder.encode("Admin@123")
        );
        admin.setRole("ADMIN");

        userRepository.save(admin);

        System.out.println("Admin account created/reset successfully!");
    }

    // REGISTER USER
    public User register(User user) {

        if (userRepository.existsByUsername(user.getUsername())) {
            throw new RuntimeException("Username already exists");
        }

        user.setPassword(
                passwordEncoder.encode(user.getPassword())
        );

        // Public registration always creates USER
        user.setRole("USER");

        return userRepository.save(user);
    }

    // LOGIN
    public String login(String username, String password) {

        User user = userRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("Invalid username or password"));

        if (!passwordEncoder.matches(
                password,
                user.getPassword())) {

            throw new RuntimeException("Invalid username or password");
        }

        return jwtService.generateToken(user);
    }
}
