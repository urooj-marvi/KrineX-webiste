package com.krinix.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "orders")
@Data
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String orderId;
    
    @Column(nullable = false)
    private String shopkeeper;
    
    @Column(nullable = false)
    private Long batteryId;
    
    @Column(nullable = false)
    private String batteryName;
    
    @Column(nullable = false)
    private Integer quantity;
    
    @Column(nullable = false)
    private String status = "Pending";
    
    @Column(nullable = false)
    private Long amount;
    
    private LocalDate date = LocalDate.now();
}
