package com.klu.springmvc.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.klu.springmvc.entity.Equipment;
import com.klu.springmvc.service.EquipmentService;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {

    private final EquipmentService service;

    public EquipmentController(EquipmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<Equipment> getAllEquipment() {
        return service.getAllEquipment();
    }

    @GetMapping("/{id}")
    public Equipment getEquipment(@PathVariable Long id) {
        return service.getEquipmentById(id);
    }

    @PostMapping
    public Equipment addEquipment(@RequestBody Equipment equipment) {
        return service.addEquipment(equipment);
    }

    @PutMapping("/{id}")
    public Equipment updateEquipment(
            @PathVariable Long id,
            @RequestBody Equipment equipment) {

        return service.updateEquipment(id, equipment);
    }

    @DeleteMapping("/{id}")
    public String deleteEquipment(@PathVariable Long id) {

        service.deleteEquipment(id);

        return "Equipment deleted successfully";
    }

    @GetMapping("/status/{status}")
    public List<Equipment> getByStatus(
            @PathVariable String status) {

        return service.getByStatus(status);
    }

    @GetMapping("/type/{type}")
    public List<Equipment> getByType(
            @PathVariable String type) {

        return service.getByType(type);
    }
}