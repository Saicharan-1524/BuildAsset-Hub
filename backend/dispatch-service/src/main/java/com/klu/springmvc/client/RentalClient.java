package com.klu.springmvc.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.klu.springmvc.entity.Rental;

@FeignClient(name = "rental-service")
public interface RentalClient {

    @GetMapping("/api/rentals/{id}")
    Rental getRentalById(@PathVariable("id") Long id);

    @PutMapping("/api/rentals/{id}/status")
    Rental updateRentalStatus(
            @PathVariable("id") Long id,
            @RequestParam("status") String status
    );
}

