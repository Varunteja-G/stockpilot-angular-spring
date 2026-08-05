package com.varunteja.stockpilot.dto;

import com.varunteja.stockpilot.model.MovementType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StockAdjustmentRequest(
        @NotNull MovementType type,
        @NotNull @Min(1) Integer quantity,
        @Size(max = 250) String note) {
}
