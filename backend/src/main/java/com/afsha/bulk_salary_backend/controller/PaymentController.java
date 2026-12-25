package com.afsha.bulk_salary_backend.controller;

import com.afsha.bulk_salary_backend.entity.Employee;
import com.afsha.bulk_salary_backend.payment.Payment;
import com.afsha.bulk_salary_backend.repository.EmployeeRepository;
import com.afsha.bulk_salary_backend.repository.PaymentRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://salaryflow-pro-nine.vercel.app"
})
public class PaymentController {

    private final PaymentRepository paymentRepository;
    private final EmployeeRepository employeeRepository;

    public PaymentController(
            PaymentRepository paymentRepository,
            EmployeeRepository employeeRepository) {
        this.paymentRepository = paymentRepository;
        this.employeeRepository = employeeRepository;
    }

    @GetMapping
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createPayment(
            @RequestBody PaymentRequest request) {

        Employee employee = employeeRepository
                .findById(request.employeeId())
                .orElse(null);

        if (employee == null) {
            return ResponseEntity.badRequest()
                    .body("Employee not found");
        }

        if (request.amount() == null || request.amount() <= 0) {
            return ResponseEntity.badRequest()
                    .body("Invalid payment amount");
        }

        Payment payment = new Payment(
                employee,
                request.amount(),
                LocalDate.now(),
                request.paymentMethod(),
                "COMPLETED"
        );

        Payment savedPayment = paymentRepository.save(payment);

        return ResponseEntity.ok(savedPayment);
    }

    public record PaymentRequest(
            Long employeeId,
            Double amount,
            String paymentMethod
    ) {}
}