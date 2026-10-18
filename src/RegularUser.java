public class RegularUser extends User {

    public RegularUser(String userId, String name) {
        super(userId, name);
    }

    @Override
    public double calculateMonthlyFee(double totalExpenses) {
        // Free account fee: flat 1% service fee on overall recorded transactions
        return totalExpenses * 0.01;
    }
}