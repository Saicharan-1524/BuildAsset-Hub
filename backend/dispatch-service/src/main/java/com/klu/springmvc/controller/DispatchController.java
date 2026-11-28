package com.klu.springmvc.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.klu.springmvc.entity.Dispatch;
import com.klu.springmvc.service.DispatchService;

@RestController
@RequestMapping("/api/dispatches")
public class DispatchController {

    private final DispatchService service;

    public DispatchController(DispatchService service) {
        this.service = service;
    }

    // Get all dispatches
    @GetMapping
    public List<Dispatch> getAllDispatches() {
        return service.getAllDispatches();
    }

    // Get dispatch by ID
    @GetMapping("/{id}")
    public Dispatch getDispatchById(@PathVariable Long id) {
        return service.getDispatchById(id);
    }

    // Create dispatch
    @PostMapping
    public Dispatch createDispatch(@RequestBody Dispatch dispatch) {
        return service.createDispatch(dispatch);
    }

    // Update dispatch status
    @PutMapping("/{id}/status")
    public Dispatch updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return service.updateDispatchStatus(id, status);
    }

    // Delete dispatch
    @DeleteMapping("/{id}")
    public String deleteDispatch(@PathVariable Long id) {
        service.deleteDispatch(id);
        return "Dispatch deleted successfully";
    }

    // Get dispatches by rental
    @GetMapping("/rental/{rentalId}")
    public List<Dispatch> getByRental(@PathVariable Long rentalId) {
        return service.getByRental(rentalId);
    }

    // Get dispatches by equipment
    @GetMapping("/equipment/{equipmentId}")
    public List<Dispatch> getByEquipment(@PathVariable Long equipmentId) {
        return service.getByEquipment(equipmentId);
    }

    // Get dispatches by status
    @GetMapping("/status/{status}")
    public List<Dispatch> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }
}