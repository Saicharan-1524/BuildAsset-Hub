package com.klu.springmvc.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.klu.springmvc.client.EquipmentClient;
import com.klu.springmvc.client.RentalClient;
import com.klu.springmvc.entity.Dispatch;
import com.klu.springmvc.entity.Equipment;
import com.klu.springmvc.entity.Rental;
import com.klu.springmvc.repository.DispatchRepository;

@Service
public class DispatchService {

    private final DispatchRepository repository;
    private final RentalClient rentalClient;
    private final EquipmentClient equipmentClient;

    public DispatchService(
            DispatchRepository repository,
            RentalClient rentalClient,
            EquipmentClient equipmentClient) {
        this.repository = repository;
        this.rentalClient = rentalClient;
        this.equipmentClient = equipmentClient;
    }

    public List<Dispatch> getAllDispatches() {
        return repository.findAll();
    }

    public Dispatch getDispatchById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Dispatch createDispatch(Dispatch dispatch) {

        Rental rental = rentalClient.getRentalById(
                dispatch.getRentalId()
        );

        if (rental == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Rental not found"
            );
        }

        return repository.save(dispatch);
    }

    public Dispatch updateDispatchStatus(Long id, String status) {

        Dispatch dispatch = repository.findById(id).orElse(null);

        if (dispatch == null) {
            return null;
        }

        dispatch.setStatus(status);
        Dispatch updatedDispatch = repository.save(dispatch);

        if ("DISPATCHED".equalsIgnoreCase(status)) {

            rentalClient.updateRentalStatus(
                    dispatch.getRentalId(),
                    "DISPATCHED"
            );

            Equipment equipment = equipmentClient.getEquipmentById(
                    dispatch.getEquipmentId()
            );

            if (equipment != null) {
                equipment.setStatus("RENTED");

                equipmentClient.updateEquipment(
                        dispatch.getEquipmentId(),
                        equipment
                );
            }
        }

        return updatedDispatch;
    }

    public void deleteDispatch(Long id) {
        repository.deleteById(id);
    }

    public List<Dispatch> getByRental(Long rentalId) {
        return repository.findByRentalId(rentalId);
    }

    public List<Dispatch> getByEquipment(Long equipmentId) {
        return repository.findByEquipmentId(equipmentId);
    }

    public List<Dispatch> getByStatus(String status) {
        return repository.findByStatus(status);
    }
}

