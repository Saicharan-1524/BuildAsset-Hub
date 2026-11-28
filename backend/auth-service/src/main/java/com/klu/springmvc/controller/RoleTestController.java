package com.klu.springmvc.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RoleTestController {

    @GetMapping("/api/admin/test")
    public String adminTest() {
        return "ADMIN access granted";
    }

    @GetMapping("/api/user/test")
    public String userTest() {
        return "USER access granted";
    }
}