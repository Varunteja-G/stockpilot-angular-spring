package com.varunteja.stockpilot.config;

import com.varunteja.stockpilot.model.Product;
import com.varunteja.stockpilot.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedProducts(ProductRepository repository) {
        return args -> {
            if (repository.count() > 0) return;
            repository.saveAll(List.of(
                    product("LAP-14-PRO", "14-inch Business Laptop", "Computers", "1249.00", 9, 4),
                    product("MON-27-4K", "27-inch 4K Monitor", "Displays", "429.99", 3, 5),
                    product("KEY-MECH-01", "Mechanical Keyboard", "Accessories", "119.50", 18, 6),
                    product("DOCK-USB-C", "USB-C Docking Station", "Accessories", "189.00", 0, 4),
                    product("HEAD-NC-02", "Noise-Canceling Headset", "Audio", "249.00", 7, 3)
            ));
        };
    }

    private Product product(String sku, String name, String category, String price, int quantity, int reorderLevel) {
        Product product = new Product();
        product.setSku(sku);
        product.setName(name);
        product.setCategory(category);
        product.setPrice(new BigDecimal(price));
        product.setQuantity(quantity);
        product.setReorderLevel(reorderLevel);
        product.setActive(true);
        return product;
    }
}
