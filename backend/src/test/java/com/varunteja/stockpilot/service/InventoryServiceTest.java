package com.varunteja.stockpilot.service;

import com.varunteja.stockpilot.dto.StockAdjustmentRequest;
import com.varunteja.stockpilot.exception.BusinessRuleException;
import com.varunteja.stockpilot.model.MovementType;
import com.varunteja.stockpilot.model.Product;
import com.varunteja.stockpilot.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
class InventoryServiceTest {
    @Autowired InventoryService service;
    @Autowired ProductRepository repository;

    @Test
    void increasesStock() {
        Product product = repository.findBySkuIgnoreCase("KEY-MECH-01").orElseThrow();
        int before = product.getQuantity();
        Product updated = service.adjustStock(product.getId(), new StockAdjustmentRequest(MovementType.IN, 5, "Test receipt"));
        assertEquals(before + 5, updated.getQuantity());
    }

    @Test
    void preventsNegativeStock() {
        Product product = repository.findBySkuIgnoreCase("DOCK-USB-C").orElseThrow();
        assertThrows(BusinessRuleException.class,
                () -> service.adjustStock(product.getId(), new StockAdjustmentRequest(MovementType.OUT, 1, "Invalid issue")));
    }
}
