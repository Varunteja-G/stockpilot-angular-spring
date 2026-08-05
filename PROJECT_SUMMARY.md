# StockPilot Portfolio Talking Points

## Problem
Small operations often track stock manually, causing inaccurate counts, delayed reorders, and poor visibility into inventory value.

## Technical decisions
- Stock updates run inside a transactional service method so quantities and movement history remain consistent.
- Angular standalone components reduce module boilerplate and keep routing, forms, and services easy to follow.
- The dashboard is calculated by the backend to keep business rules centralized.

## Interview discussion
Explain how negative stock is prevented, how unique SKUs are validated, why stock movement history is stored, and how the Angular form supports both create and edit workflows.
