package com.klu.springmvc.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klu.springmvc.entity.Payment;
import com.klu.springmvc.repository.PaymentRepository;

@Service
public class PaymentService {

    private final PaymentRepository repository;

    public PaymentService(PaymentRepository repository) {
        this.repository = repository;
    }

    public List<Payment> getAllPayments() {
        return repository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Payment createPayment(Payment payment) {
        return repository.save(payment);
    }

    public Payment updatePaymentStatus(Long id, String status) {

        Payment payment = repository.findById(id).orElse(null);

        if (payment != null) {
            payment.setStatus(status);
            return repository.save(payment);
        }

        return null;
    }

    public void deletePayment(Long id) {
        repository.deleteById(id);
    }

    public List<Payment> getByRental(Long rentalId) {
        return repository.findByRentalId(rentalId);
    }

    public List<Payment> getByUser(Long userId) {
        return repository.findByUserId(userId);
    }

    public List<Payment> getByStatus(String status) {
        return repository.findByStatus(status);
    }
}