public class PremiumUser extends User {

    public PremiumUser(String userId, String name) {
        super(userId, name);
    }

    @Override
    public double calculateMonthlyFee(double totalExpenses) {
        // Flat monthly subscription rate regardless of total expenses
        return 5.0;
    }
}