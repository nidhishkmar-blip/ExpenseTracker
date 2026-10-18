# Expense Management System (OOP in Java)

A simple console-based Java application built to demonstrate core Object-Oriented Programming (OOP) concepts.

## Features
- **Expense Tracking:** Record expenses with ID, description, amount, and category.
- **User Roles:** Support for `RegularUser` and `PremiumUser` accounts.
- **Polymorphic Fee Model:** Service fees calculated according to user tier.
- **Console Interface:** Clean menu-driven system executable in VS Code.

## OOP Principles Demonstrated
- **Encapsulation:** Private properties wrapped in public getters and setters.
- **Inheritance:** `RegularUser` and `PremiumUser` inherit core properties from abstract `User`.
- **Polymorphism:** Overridden `calculateMonthlyFee()` behavior per account type.
- **Abstraction:** Interface `Categorizable` enforces category handling.

## How to Run in VS Code
1. Open the project folder in VS Code.
2. Open `src/Main.java`.
3. Press `F5` or click **Run** above `public static void main`.