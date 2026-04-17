package com.krinix.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "batteries")
@Data
public class Battery {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false)
    private String manufacturer;
    
    @Column(nullable = false)
    private Integer stock;
    
    @Column(nullable = false)
    private Long price;
    
    @Column(nullable = false)
    private String category;
}
