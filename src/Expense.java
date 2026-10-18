public class Expense implements Categorizable {
    private String expenseId;
    private String description;
    private double amount;
    private String category;

    public Expense(String expenseId, String description, double amount, String category) {
        this.expenseId = expenseId;
        this.description = description;
        this.amount = amount;
        this.category = category;
    }

    public String getExpenseId() { return expenseId; }
    public String getDescription() { return description; }
    public double getAmount() { return amount; }

    @Override
    public String getCategory() { return category; }

    @Override
    public void setCategory(String category) { this.category = category; }

    public void displayExpense() {
        System.out.println("[" + expenseId + "] " + description + " - $" + amount + " (" + category + ")");
    }
}