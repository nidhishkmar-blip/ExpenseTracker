public abstract class User {
    private String userId;
    private String name;

    public User(String userId, String name) {
        this.userId = userId;
        this.name = name;
    }

    public String getUserId() { return userId; }
    public String getName() { return name; }

    // Polymorphic method to be overridden by subclasses
    public abstract double calculateMonthlyFee(double totalExpenses);

    public void displayUser() {
        System.out.println("ID: " + userId + " | Name: " + name);
    }
}