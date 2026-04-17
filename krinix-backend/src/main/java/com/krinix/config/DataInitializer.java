package com.krinix.config;

import com.krinix.model.*;
import com.krinix.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.util.Arrays;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final BatteryRepository batteryRepository;
    private final ShopkeeperRepository shopkeeperRepository;
    private final OrderRepository orderRepository;
    
    @Override
    public void run(String... args) {
        // Initialize Batteries
        Battery b1 = new Battery();
        b1.setName("Li-Ion 12V 100Ah");
        b1.setManufacturer("AGS");
        b1.setStock(450);
        b1.setPrice(85000L);
        b1.setCategory("12V");
        
        Battery b2 = new Battery();
        b2.setName("Li-Ion 24V 200Ah");
        b2.setManufacturer("Phoenix");
        b2.setStock(320);
        b2.setPrice(240000L);
        b2.setCategory("24V");
        
        Battery b3 = new Battery();
        b3.setName("Li-Ion 48V 150Ah");
        b3.setManufacturer("Atlas");
        b3.setStock(280);
        b3.setPrice(480000L);
        b3.setCategory("48V");
        
        Battery b4 = new Battery();
        b4.setName("Li-Ion 12V 50Ah");
        b4.setManufacturer("AGS");
        b4.setStock(600);
        b4.setPrice(50000L);
        b4.setCategory("12V");
        
        batteryRepository.saveAll(Arrays.asList(b1, b2, b3, b4));
        
        // Initialize Shopkeepers
        Shopkeeper s1 = new Shopkeeper();
        s1.setName("Khan Electronics");
        s1.setEmail("khan@example.com");
        s1.setPhone("+92 300 1234567");
        s1.setCity("Karachi");
        s1.setTotalOrders(15);
        
        Shopkeeper s2 = new Shopkeeper();
        s2.setName("Power Solutions Lahore");
        s2.setEmail("power@example.com");
        s2.setPhone("+92 321 2345678");
        s2.setCity("Lahore");
        s2.setTotalOrders(22);
        
        Shopkeeper s3 = new Shopkeeper();
        s3.setName("Battery World Karachi");
        s3.setEmail("battery@example.com");
        s3.setPhone("+92 333 3456789");
        s3.setCity("Karachi");
        s3.setTotalOrders(18);
        
        Shopkeeper s4 = new Shopkeeper();
        s4.setName("Energy Hub Islamabad");
        s4.setEmail("energy@example.com");
        s4.setPhone("+92 345 4567890");
        s4.setCity("Islamabad");
        s4.setTotalOrders(12);
        
        shopkeeperRepository.saveAll(Arrays.asList(s1, s2, s3, s4));
        
        // Initialize Orders
        Order o1 = new Order();
        o1.setOrderId("ORD-001");
        o1.setShopkeeper("Khan Electronics");
        o1.setBatteryId(1L);
        o1.setBatteryName("Li-Ion 12V 100Ah");
        o1.setQuantity(50);
        o1.setStatus("Pending");
        o1.setAmount(4250000L);
        o1.setDate(LocalDate.now());
        
        Order o2 = new Order();
        o2.setOrderId("ORD-002");
        o2.setShopkeeper("Power Solutions Lahore");
        o2.setBatteryId(2L);
        o2.setBatteryName("Li-Ion 24V 200Ah");
        o2.setQuantity(30);
        o2.setStatus("Shipped");
        o2.setAmount(7200000L);
        o2.setDate(LocalDate.now());
        
        orderRepository.saveAll(Arrays.asList(o1, o2));
        
        System.out.println("✅ Sample data initialized successfully!");
    }
}
