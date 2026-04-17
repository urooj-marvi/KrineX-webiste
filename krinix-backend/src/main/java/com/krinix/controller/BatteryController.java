package com.krinix.controller;

import com.krinix.model.Battery;
import com.krinix.repository.BatteryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/batteries")
@RequiredArgsConstructor
public class BatteryController {
    private final BatteryRepository batteryRepository;
    
    @GetMapping
    public ResponseEntity<List<Battery>> getAllBatteries() {
        return ResponseEntity.ok(batteryRepository.findAll());
    }
    
    @PostMapping
    public ResponseEntity<Battery> createBattery(@RequestBody Battery battery) {
        return ResponseEntity.ok(batteryRepository.save(battery));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Battery> updateBattery(@PathVariable Long id, @RequestBody Battery battery) {
        battery.setId(id);
        return ResponseEntity.ok(batteryRepository.save(battery));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBattery(@PathVariable Long id) {
        batteryRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
