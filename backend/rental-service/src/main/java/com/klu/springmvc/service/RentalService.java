package com.klu.springmvc.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.klu.springmvc.client.EquipmentClient;
import com.klu.springmvc.entity.Equipment;
import com.klu.springmvc.entity.Rental;
import com.klu.springmvc.repository.RentalRepository;

@Service
public class RentalService {

    private final RentalRepository repository;

    private final EquipmentClient equipmentClient;

    public RentalService(RentalRepository repository, EquipmentClient equipmentClient) {
        this.repository = repository;
        this.equipmentClient = equipmentClient;
    }

    // Get all rentals
    public List<Rental> getAllRentals() {
        return repository.findAll();
    }

    // Get rental by ID
    public Rental getRentalById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // Create rental
    public Rental createRental(Rental rental) {

        Equipment equipment = equipmentClient.getEquipmentById(
                rental.getEquipmentId()
        );

        if (equipment == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Equipment not found"
            );
        }

        if (!"AVAILABLE".equalsIgnoreCase(equipment.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Equipment is not available"
            );
        }

        return repository.save(rental);
    }

    // Update rental status
    public Rental updateRentalStatus(Long id, String status) {

        Rental rental = repository.findById(id).orElse(null);

        if (rental != null) {
            rental.setStatus(status);
            return repository.save(rental);
        }

        return null;
    }

    // Delete rental
    public void deleteRental(Long id) {
        repository.deleteById(id);
    }

    // Get rentals by user
    public List<Rental> getByUser(Long userId) {
        return repository.findByUserId(userId);
    }

    // Get rentals by equipment
    public List<Rental> getByEquipment(Long equipmentId) {
        return repository.findByEquipmentId(equipmentId);
    }

    // Get rentals by status
    public List<Rental> getByStatus(String status) {
        return repository.findByStatus(status);
    }
}