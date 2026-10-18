import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        ExpenseService service = new ExpenseService();

        // Sample data pre-populated for quick testing
        service.addExpense(new Expense("E101", "Groceries", 45.50, "Food"));
        service.addExpense(new Expense("E102", "Bus Pass", 20.00, "Transport"));
        service.registerUser(new RegularUser("U1", "Rahul Sharma"));
        service.registerUser(new PremiumUser("U2", "Priya Patel"));

        while (true) {
            System.out.println("\n===== EXPENSE MANAGEMENT SYSTEM =====");
            System.out.println("1. Display All Expenses");
            System.out.println("2. Display All Users");
            System.out.println("3. Add New Expense");
            System.out.println("4. Show Total Spent");
            System.out.println("5. Calculate User Account Fee");
            System.out.println("6. Exit");
            System.out.print("Enter choice (1-6): ");

            int choice = scanner.nextInt();
            scanner.nextLine(); // Consume newline

            switch (choice) {
                case 1:
                    service.listExpenses();
                    break;
                case 2:
                    service.listUsers();
                    break;
                case 3:
                    System.out.print("Enter Expense ID (e.g., E103): ");
                    String id = scanner.nextLine();
                    System.out.print("Enter Description: ");
                    String desc = scanner.nextLine();
                    System.out.print("Enter Amount: ");
                    double amount = scanner.nextDouble();
                    scanner.nextLine(); // Consume newline
                    System.out.print("Enter Category: ");
                    String cat = scanner.nextLine();

                    service.addExpense(new Expense(id, desc, amount, cat));
                    break;
                case 4:
                    System.out.println("Total Amount Spent: $" + service.calculateTotalExpenses());
                    break;
                case 5:
                    System.out.print("Enter User ID: ");
                    String uId = scanner.nextLine();
                    User user = service.findUser(uId);
                    if (user != null) {
                        double total = service.calculateTotalExpenses();
                        double fee = user.calculateMonthlyFee(total);
                        System.out.println("Monthly maintenance fee for " + user.getName() + ": $" + fee);
                    } else {
                        System.out.println("User ID not found.");
                    }
                    break;
                case 6:
                    System.out.println("Exiting system. Goodbye!");
                    scanner.close();
                    return;
                default:
                    System.out.println("Invalid choice! Please choose 1-6.");
            }
        }
    }
}