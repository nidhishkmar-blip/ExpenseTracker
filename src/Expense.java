public class Expense implements Categorizable {
    private final String expenseId;
    private final String description;
    private final double amount;
    private String category;

    public Expense(String expenseId, String description, double amount, String category) {
        this.expenseId = requireText(expenseId, "Expense ID");
        this.description = requireText(description, "Description");

        if (!Double.isFinite(amount) || amount <= 0) {
            throw new IllegalArgumentException("Amount must be a positive number.");
        }

        this.amount = amount;
        this.category = requireText(category, "Category");
    }

    private static String requireText(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(fieldName + " cannot be empty.");
        }
        return value.trim();
    }

    public String getExpenseId() { return expenseId; }
    public String getDescription() { return description; }
    public double getAmount() { return amount; }

    @Override
    public String getCategory() { return category; }

    @Override
    public void setCategory(String category) {
        this.category = requireText(category, "Category");
    }

    public void displayExpense() {
        System.out.printf("[%s] %s - $%.2f (%s)%n", expenseId, description, amount, category);
    }
}