package com.krinix.controller;

import com.krinix.model.Shopkeeper;
import com.krinix.repository.ShopkeeperRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/shopkeepers")
@RequiredArgsConstructor
public class ShopkeeperController {
    private final ShopkeeperRepository shopkeeperRepository;
    
    @GetMapping
    public ResponseEntity<List<Shopkeeper>> getAllShopkeepers() {
        return ResponseEntity.ok(shopkeeperRepository.findAll());
    }
    
    @PostMapping
    public ResponseEntity<Shopkeeper> createShopkeeper(@RequestBody Shopkeeper shopkeeper) {
        return ResponseEntity.ok(shopkeeperRepository.save(shopkeeper));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Shopkeeper> updateShopkeeper(@PathVariable Long id, @RequestBody Shopkeeper shopkeeper) {
        shopkeeper.setId(id);
        return ResponseEntity.ok(shopkeeperRepository.save(shopkeeper));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteShopkeeper(@PathVariable Long id) {
        shopkeeperRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
