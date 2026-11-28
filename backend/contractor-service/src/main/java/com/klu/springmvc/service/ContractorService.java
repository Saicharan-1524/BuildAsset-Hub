package com.klu.springmvc.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.klu.springmvc.entity.Contractor;
import com.klu.springmvc.repository.ContractorRepository;

@Service
public class ContractorService {

    private final ContractorRepository repository;

    public ContractorService(ContractorRepository repository) {
        this.repository = repository;
    }

    public List<Contractor> getAllContractors() {
        return repository.findAll();
    }

    public Contractor getContractorById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Contractor createContractor(Contractor contractor) {
        return repository.save(contractor);
    }

    public Contractor updateContractor(Long id, Contractor updatedContractor) {

        Contractor contractor = repository.findById(id).orElse(null);

        if (contractor != null) {
            contractor.setUserId(updatedContractor.getUserId());
            contractor.setName(updatedContractor.getName());
            contractor.setCompanyName(updatedContractor.getCompanyName());
            contractor.setPhone(updatedContractor.getPhone());
            contractor.setEmail(updatedContractor.getEmail());
            contractor.setAddress(updatedContractor.getAddress());
            contractor.setLicenseNumber(updatedContractor.getLicenseNumber());
            contractor.setStatus(updatedContractor.getStatus());

            return repository.save(contractor);
        }

        return null;
    }

    public void deleteContractor(Long id) {
        repository.deleteById(id);
    }

    public List<Contractor> getByUserId(Long userId) {
        return repository.findByUserId(userId);
    }

    public List<Contractor> getByStatus(String status) {
        return repository.findByStatus(status);
    }

    public List<Contractor> getByCompanyName(String companyName) {
        return repository.findByCompanyName(companyName);
    }
}