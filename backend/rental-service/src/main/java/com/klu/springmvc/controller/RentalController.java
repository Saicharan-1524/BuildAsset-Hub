package com.klu.springmvc.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.klu.springmvc.entity.Rental;
import com.klu.springmvc.service.RentalService;

@RestController
@RequestMapping("/api/rentals")
public class RentalController {

    private final RentalService service;

    public RentalController(RentalService service) {
        this.service = service;
    }

    // Get all rentals
    @GetMapping
    public List<Rental> getAllRentals() {
        return service.getAllRentals();
    }

    // Get rental by ID
    @GetMapping("/{id}")
    public Rental getRentalById(@PathVariable Long id) {
        return service.getRentalById(id);
    }

    // Create rental
    @PostMapping
    public Rental createRental(@RequestBody Rental rental) {
        return service.createRental(rental);
    }

    // Update rental status
    @PutMapping("/{id}/status")
    public Rental updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return service.updateRentalStatus(id, status);
    }

    // Delete rental
    @DeleteMapping("/{id}")
    public String deleteRental(@PathVariable Long id) {
        service.deleteRental(id);
        return "Rental deleted successfully";
    }

    // Get rentals by user
    @GetMapping("/user/{userId}")
    public List<Rental> getByUser(@PathVariable Long userId) {
        return service.getByUser(userId);
    }

    // Get rentals by equipment
    @GetMapping("/equipment/{equipmentId}")
    public List<Rental> getByEquipment(
            @PathVariable Long equipmentId) {

        return service.getByEquipment(equipmentId);
    }

    // Get rentals by status
    @GetMapping("/status/{status}")
    public List<Rental> getByStatus(
            @PathVariable String status) {

        return service.getByStatus(status);
    }
}