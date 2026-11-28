package com.klu.springmvc.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.klu.springmvc.entity.Contractor;
import com.klu.springmvc.service.ContractorService;

@RestController
@RequestMapping("/api/contractors")
public class ContractorController {

    private final ContractorService service;

    public ContractorController(ContractorService service) {
        this.service = service;
    }

    @GetMapping
    public List<Contractor> getAllContractors() {
        return service.getAllContractors();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Contractor> getContractorById(@PathVariable Long id) {

        Contractor contractor = service.getContractorById(id);

        if (contractor == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(contractor);
    }

    @PostMapping
    public Contractor createContractor(@RequestBody Contractor contractor) {
        return service.createContractor(contractor);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Contractor> updateContractor(
            @PathVariable Long id,
            @RequestBody Contractor contractor) {

        Contractor updated = service.updateContractor(id, contractor);

        if (updated == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteContractor(@PathVariable Long id) {

        Contractor contractor = service.getContractorById(id);

        if (contractor == null) {
            return ResponseEntity.notFound().build();
        }

        service.deleteContractor(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/user/{userId}")
    public List<Contractor> getByUserId(@PathVariable Long userId) {
        return service.getByUserId(userId);
    }

    @GetMapping("/status/{status}")
    public List<Contractor> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @GetMapping("/company/{companyName}")
    public List<Contractor> getByCompanyName(
            @PathVariable String companyName) {
        return service.getByCompanyName(companyName);
    }
}