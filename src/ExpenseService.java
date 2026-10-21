import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class ExpenseService {
    private final List<Expense> expenses;
    private final List<User> users;

    public ExpenseService() {
        expenses = new ArrayList<>(FileStorage.loadExpenses());
        users = new ArrayList<>(FileStorage.loadUsers());
    }

    public void addExpense(Expense expense) {
        if (expense == null) {
            throw new IllegalArgumentException("Expense cannot be null.");
        }

        for (Expense savedExpense : expenses) {
            if (savedExpense.getExpenseId().equalsIgnoreCase(expense.getExpenseId())) {
                throw new IllegalArgumentException("An expense with this ID already exists.");
            }
        }

        expenses.add(expense);
        saveAll();
        System.out.println("Expense added successfully.");
    }

    public void registerUser(User user) {
        if (user == null) {
            throw new IllegalArgumentException("User cannot be null.");
        }

        for (User savedUser : users) {
            if (savedUser.getUserId().equalsIgnoreCase(user.getUserId())) {
                throw new IllegalArgumentException("A user with this ID is already registered.");
            }
        }

        users.add(user);
        saveAll();
        System.out.println("User registered successfully.");
    }

    public void listExpenses() {
        if (expenses.isEmpty()) {
            System.out.println("No expenses recorded.");
            return;
        }

        System.out.println("\n--- Recorded Expenses ---");
        for (Expense expense : expenses) {
            expense.displayExpense();
        }
    }

    public void listUsers() {
        if (users.isEmpty()) {
            System.out.println("No registered users.");
            return;
        }

        System.out.println("\n--- Registered Users ---");
        for (User user : users) {
            user.displayUser();
        }
    }

    public double calculateTotalExpenses() {
        double sum = 0.0;
        for (Expense expense : expenses) {
            sum += expense.getAmount();
        }
        return sum;
    }

    public User findUser(String userId) {
        for (User user : users) {
            if (user.getUserId().equalsIgnoreCase(userId)) {
                return user;
            }
        }
        return null;
    }

    public int getExpenseCount() {
        return expenses.size();
    }

    public int getUserCount() {
        return users.size();
    }

    public void saveAll() {
        try {
            FileStorage.saveExpenses(expenses);
        } catch (IOException ex) {
            System.err.println("Could not save expenses: " + ex.getMessage());
        }

        try {
            FileStorage.saveUsers(users);
        } catch (IOException ex) {
            System.err.println("Could not save users: " + ex.getMessage());
        }
    }
}