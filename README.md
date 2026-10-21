# Expense Management System (OOP in Java)

A console-based Java application demonstrating object-oriented programming, exception handling, and file handling.

## Features

- **Expense Tracking:** Record expenses with an ID, description, amount, and category.
- **User Roles:** Register regular and premium users.
- **Account Fees:** Calculate fees using polymorphic calculateMonthlyFee() implementations.
- **Input Validation:** Reject empty values, non-positive amounts, invalid menu choices, and duplicate IDs.
- **Exception Handling:** Recover from invalid numeric input and report validation or file errors without abruptly terminating the menu.
- **File Handling:** Save and load expenses and users so data remains available after restarting the application.
- **Console Interface:** Menu-driven application suitable for running in VS Code or a terminal.

## OOP Concepts Demonstrated

- **Encapsulation:** Private fields and public accessors.
- **Inheritance:** RegularUser and PremiumUser extend the abstract User class.
- **Polymorphism:** Each user type calculates its monthly fee differently.
- **Abstraction:** Categorizable defines category-related behavior.

## File Storage

The application automatically creates a data folder in the working directory, containing:

- data/expenses.txt — saved expense records.
- data/users.txt — saved user records.

Text fields are Base64-encoded in the data files so tabs and special characters in names or descriptions do not break the record format. These files are local application data and are excluded from Git.

If the data files are empty on the first run, a small set of sample expenses and users is created. New records are saved automatically, and the application saves again on exit.

## Run in VS Code

1. Open the project folder in VS Code.
2. Make sure a JDK is installed.
3. Open a terminal at the project root.
4. Compile the Java files:

   ```bash
   javac src/*.java
   ```

5. Run the application:

   ```bash
   java -cp src Main
   ```

## Menu

1. Display all expenses
2. Display all users
3. Add a new expense
4. Show total spending
5. Calculate a user's account fee
6. Register a new user
7. Save and exit
