package com.varunteja.stockpilot.service;

import com.varunteja.stockpilot.dto.InventoryStats;
import com.varunteja.stockpilot.dto.StockAdjustmentRequest;
import com.varunteja.stockpilot.exception.BusinessRuleException;
import com.varunteja.stockpilot.exception.ResourceNotFoundException;
import com.varunteja.stockpilot.model.MovementType;
import com.varunteja.stockpilot.model.Product;
import com.varunteja.stockpilot.model.StockMovement;
import com.varunteja.stockpilot.repository.ProductRepository;
import com.varunteja.stockpilot.repository.StockMovementRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
public class InventoryService {
    private final ProductRepository productRepository;
    private final StockMovementRepository movementRepository;

    public InventoryService(ProductRepository productRepository, StockMovementRepository movementRepository) {
        this.productRepository = productRepository;
        this.movementRepository = movementRepository;
    }

    public List<Product> findAll(String search, String category) {
        String text = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String selectedCategory = category == null ? "" : category.trim();
        return productRepository.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .filter(product -> selectedCategory.isBlank() || product.getCategory().equalsIgnoreCase(selectedCategory))
                .filter(product -> text.isBlank()
                        || product.getName().toLowerCase(Locale.ROOT).contains(text)
                        || product.getSku().toLowerCase(Locale.ROOT).contains(text)
                        || product.getCategory().toLowerCase(Locale.ROOT).contains(text))
                .toList();
    }

    public Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + id + " was not found"));
    }

    public Product create(Product product) {
        product.setId(null);
        ensureSkuAvailable(product.getSku(), null);
        return productRepository.save(product);
    }

    public Product update(Long id, Product input) {
        Product product = findById(id);
        ensureSkuAvailable(input.getSku(), id);
        product.setSku(input.getSku());
        product.setName(input.getName());
        product.setCategory(input.getCategory());
        product.setPrice(input.getPrice());
        product.setReorderLevel(input.getReorderLevel());
        product.setActive(input.getActive());
        return productRepository.save(product);
    }

    @Transactional
    public void delete(Long id) {
        Product product = findById(id);
        movementRepository.deleteByProductId(id);
        productRepository.delete(product);
    }

    @Transactional
    public Product adjustStock(Long id, StockAdjustmentRequest request) {
        Product product = findById(id);
        int current = product.getQuantity();
        int updated = request.type() == MovementType.IN
                ? current + request.quantity()
                : current - request.quantity();
        if (updated < 0) {
            throw new BusinessRuleException("Stock cannot be negative. Available quantity: " + current);
        }
        product.setQuantity(updated);
        productRepository.save(product);

        StockMovement movement = new StockMovement();
        movement.setProduct(product);
        movement.setType(request.type());
        movement.setQuantity(request.quantity());
        movement.setNote(request.note());
        movementRepository.save(movement);
        return product;
    }

    public InventoryStats stats() {
        List<Product> products = productRepository.findAll();
        long lowStock = products.stream()
                .filter(Product::getActive)
                .filter(product -> product.getQuantity() > 0 && product.getQuantity() <= product.getReorderLevel())
                .count();
        long outOfStock = products.stream().filter(product -> product.getQuantity() == 0).count();
        long units = products.stream().mapToLong(Product::getQuantity).sum();
        BigDecimal value = products.stream()
                .map(product -> product.getPrice().multiply(BigDecimal.valueOf(product.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new InventoryStats(products.size(), lowStock, outOfStock, units, value);
    }

    private void ensureSkuAvailable(String sku, Long currentId) {
        productRepository.findBySkuIgnoreCase(sku).ifPresent(existing -> {
            if (currentId == null || !existing.getId().equals(currentId)) {
                throw new BusinessRuleException("SKU " + sku.toUpperCase(Locale.ROOT) + " is already in use");
            }
        });
    }
}
