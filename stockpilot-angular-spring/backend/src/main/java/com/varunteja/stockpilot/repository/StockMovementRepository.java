package com.varunteja.stockpilot.repository;

import com.varunteja.stockpilot.model.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    void deleteByProductId(Long productId);
}
