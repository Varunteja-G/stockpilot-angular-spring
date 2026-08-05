package com.varunteja.stockpilot.dto;

import java.math.BigDecimal;

public record InventoryStats(
        long totalProducts,
        long lowStockProducts,
        long outOfStockProducts,
        long totalUnits,
        BigDecimal inventoryValue) {
}
