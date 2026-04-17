package com.krinix.controller;

import com.krinix.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final BatteryRepository batteryRepository;
    private final OrderRepository orderRepository;
    private final ShopkeeperRepository shopkeeperRepository;
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        long totalBatteries = batteryRepository.findAll().stream()
            .mapToLong(b -> b.getStock())
            .sum();
        
        long activeOrders = orderRepository.findByStatusIn(Arrays.asList("Pending", "Shipped")).size();
        long totalShopkeepers = shopkeeperRepository.count();
        
        long totalRevenue = orderRepository.findAll().stream()
            .mapToLong(o -> o.getAmount())
            .sum();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalBatteries", totalBatteries);
        stats.put("activeOrders", activeOrders);
        stats.put("totalShopkeepers", totalShopkeepers);
        stats.put("totalRevenue", totalRevenue);
        
        return ResponseEntity.ok(stats);
    }
}
