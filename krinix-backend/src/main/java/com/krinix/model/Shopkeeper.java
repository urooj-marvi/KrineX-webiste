package com.krinix.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "shopkeepers")
@Data
public class Shopkeeper {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false, unique = true)
    private String email;
    
    @Column(nullable = false)
    private String phone;
    
    @Column(nullable = false)
    private String city;
    
    private Integer totalOrders = 0;
}
