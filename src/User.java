public abstract class User {
    private final String userId;
    private final String name;

    public User(String userId, String name) {
        if (userId == null || userId.trim().isEmpty()) {
            throw new IllegalArgumentException("User ID cannot be empty.");
        }
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Name cannot be empty.");
        }

        this.userId = userId.trim();
        this.name = name.trim();
    }

    public String getUserId() { return userId; }
    public String getName() { return name; }

    public abstract double calculateMonthlyFee(double totalExpenses);

    public void displayUser() {
        System.out.println("ID: " + userId + " | Name: " + name);
    }
}