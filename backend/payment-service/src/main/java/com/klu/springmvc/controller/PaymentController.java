package com.klu.springmvc.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.klu.springmvc.entity.Payment;
import com.klu.springmvc.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    @GetMapping
    public List<Payment> getAllPayments() {
        return service.getAllPayments();
    }

    @GetMapping("/{id}")
    public Payment getPaymentById(@PathVariable Long id) {
        return service.getPaymentById(id);
    }

    @PostMapping
    public Payment createPayment(@RequestBody Payment payment) {
        return service.createPayment(payment);
    }

    @PutMapping("/{id}/status")
    public Payment updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return service.updatePaymentStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public String deletePayment(@PathVariable Long id) {
        service.deletePayment(id);
        return "Payment deleted successfully";
    }

    @GetMapping("/rental/{rentalId}")
    public List<Payment> getByRental(
            @PathVariable Long rentalId) {

        return service.getByRental(rentalId);
    }

    @GetMapping("/user/{userId}")
    public List<Payment> getByUser(
            @PathVariable Long userId) {

        return service.getByUser(userId);
    }

    @GetMapping("/status/{status}")
    public List<Payment> getByStatus(
            @PathVariable String status) {

        return service.getByStatus(status);
    }
}