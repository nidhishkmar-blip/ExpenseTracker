import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        ExpenseService service = new ExpenseService();

        if (service.getExpenseCount() == 0 && service.getUserCount() == 0) {
            service.addExpense(new Expense("E101", "Groceries", 45.50, "Food"));
            service.addExpense(new Expense("E102", "Bus Pass", 20.00, "Transport"));
            service.registerUser(new RegularUser("U1", "Rahul Sharma"));
            service.registerUser(new PremiumUser("U2", "Priya Patel"));
        }

        boolean running = true;

        while (running) {
            System.out.println("\n===== EXPENSE MANAGEMENT SYSTEM =====");
            System.out.println("1. Display All Expenses");
            System.out.println("2. Display All Users");
            System.out.println("3. Add New Expense");
            System.out.println("4. Show Total Spent");
            System.out.println("5. Calculate User Account Fee");
            System.out.println("6. Register New User");
            System.out.println("7. Save and Exit");

            String choiceText = readInput(scanner, "Enter choice (1-7): ");
            if (choiceText == null) {
                break;
            }

            int choice;
            try {
                choice = Integer.parseInt(choiceText.trim());
            } catch (NumberFormatException ex) {
                System.out.println("Invalid input. Enter a menu number from 1 to 7.");
                continue;
            }

            try {
                switch (choice) {
                    case 1:
                        service.listExpenses();
                        break;
                    case 2:
                        service.listUsers();
                        break;
                    case 3:
                        addExpense(scanner, service);
                        break;
                    case 4:
                        System.out.printf("Total Amount Spent: $%.2f%n", service.calculateTotalExpenses());
                        break;
                    case 5:
                        String userId = readInput(scanner, "Enter User ID: ");
                        if (userId == null) {
                            running = false;
                            break;
                        }

                        User user = service.findUser(userId.trim());
                        if (user == null) {
                            System.out.println("User ID not found.");
                        } else {
                            double total = service.calculateTotalExpenses();
                            double fee = user.calculateMonthlyFee(total);
                            System.out.printf("Monthly maintenance fee for %s: $%.2f%n", user.getName(), fee);
                        }
                        break;
                    case 6:
                        registerUser(scanner, service);
                        break;
                    case 7:
                        service.saveAll();
                        System.out.println("Data saved. Goodbye!");
                        running = false;
                        break;
                    default:
                        System.out.println("Invalid choice. Please choose a number from 1 to 7.");
                }
            } catch (IllegalArgumentException ex) {
                System.out.println("Error: " + ex.getMessage());
            }
        }

        service.saveAll();
        scanner.close();
        System.out.println("Expense Tracker closed.");
    }

    private static void addExpense(Scanner scanner, ExpenseService service) {
        String id = readInput(scanner, "Enter Expense ID (e.g., E103): ");
        if (id == null) {
            return;
        }

        String description = readInput(scanner, "Enter Description: ");
        if (description == null) {
            return;
        }

        String amountText = readInput(scanner, "Enter Amount: ");
        if (amountText == null) {
            return;
        }

        double amount;
        try {
            amount = Double.parseDouble(amountText.trim());
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("Please enter a valid numeric amount.");
        }

        String category = readInput(scanner, "Enter Category: ");
        if (category == null) {
            return;
        }

        service.addExpense(new Expense(id, description, amount, category));
    }

    private static void registerUser(Scanner scanner, ExpenseService service) {
        String typeText = readInput(scanner, "Enter user type (1 = Regular, 2 = Premium): ");
        if (typeText == null) {
            return;
        }

        int type;
        try {
            type = Integer.parseInt(typeText.trim());
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("User type must be 1 or 2.");
        }

        if (type != 1 && type != 2) {
            throw new IllegalArgumentException("User type must be 1 or 2.");
        }

        String id = readInput(scanner, "Enter User ID: ");
        if (id == null) {
            return;
        }

        String name = readInput(scanner, "Enter Name: ");
        if (name == null) {
            return;
        }

        User user = type == 1 ? new RegularUser(id, name) : new PremiumUser(id, name);
        service.registerUser(user);
    }

    private static String readInput(Scanner scanner, String prompt) {
        System.out.print(prompt);
        if (!scanner.hasNextLine()) {
            return null;
        }
        return scanner.nextLine();
    }
}