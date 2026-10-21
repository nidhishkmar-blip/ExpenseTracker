import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;

public final class FileStorage {
    private static final Path DATA_DIRECTORY = Paths.get("data");
    private static final Path EXPENSES_FILE = DATA_DIRECTORY.resolve("expenses.txt");
    private static final Path USERS_FILE = DATA_DIRECTORY.resolve("users.txt");

    private FileStorage() {
    }

    public static List<Expense> loadExpenses() {
        List<Expense> expenses = new ArrayList<>();

        if (!Files.exists(EXPENSES_FILE)) {
            return expenses;
        }

        try (BufferedReader reader = Files.newBufferedReader(EXPENSES_FILE, StandardCharsets.UTF_8)) {
            String line;
            int lineNumber = 0;

            while ((line = reader.readLine()) != null) {
                lineNumber++;

                if (line.trim().isEmpty()) {
                    continue;
                }

                try {
                    String[] fields = line.split("\\t", -1);
                    if (fields.length != 4) {
                        throw new IllegalArgumentException("Expected four fields.");
                    }

                    String id = decode(fields[0]);
                    String description = decode(fields[1]);
                    double amount = Double.parseDouble(fields[2]);
                    String category = decode(fields[3]);
                    expenses.add(new Expense(id, description, amount, category));
                } catch (IllegalArgumentException ex) {
                    System.err.println("Skipping invalid expense record at line " + lineNumber + ".");
                }
            }
        } catch (IOException ex) {
            System.err.println("Could not read saved expenses: " + ex.getMessage());
        }

        return expenses;
    }

    public static List<User> loadUsers() {
        List<User> users = new ArrayList<>();

        if (!Files.exists(USERS_FILE)) {
            return users;
        }

        try (BufferedReader reader = Files.newBufferedReader(USERS_FILE, StandardCharsets.UTF_8)) {
            String line;
            int lineNumber = 0;

            while ((line = reader.readLine()) != null) {
                lineNumber++;

                if (line.trim().isEmpty()) {
                    continue;
                }

                try {
                    String[] fields = line.split("\\t", -1);
                    if (fields.length != 3) {
                        throw new IllegalArgumentException("Expected three fields.");
                    }

                    String type = fields[0];
                    String id = decode(fields[1]);
                    String name = decode(fields[2]);

                    if ("REGULAR".equals(type)) {
                        users.add(new RegularUser(id, name));
                    } else if ("PREMIUM".equals(type)) {
                        users.add(new PremiumUser(id, name));
                    } else {
                        throw new IllegalArgumentException("Unknown user type.");
                    }
                } catch (IllegalArgumentException ex) {
                    System.err.println("Skipping invalid user record at line " + lineNumber + ".");
                }
            }
        } catch (IOException ex) {
            System.err.println("Could not read saved users: " + ex.getMessage());
        }

        return users;
    }

    public static void saveExpenses(List<Expense> expenses) throws IOException {
        ensureDataDirectory();

        try (BufferedWriter writer = Files.newBufferedWriter(EXPENSES_FILE, StandardCharsets.UTF_8)) {
            for (Expense expense : expenses) {
                writer.write(encode(expense.getExpenseId()));
                writer.write('\t');
                writer.write(encode(expense.getDescription()));
                writer.write('\t');
                writer.write(Double.toString(expense.getAmount()));
                writer.write('\t');
                writer.write(encode(expense.getCategory()));
                writer.newLine();
            }
        }
    }

    public static void saveUsers(List<User> users) throws IOException {
        ensureDataDirectory();

        try (BufferedWriter writer = Files.newBufferedWriter(USERS_FILE, StandardCharsets.UTF_8)) {
            for (User user : users) {
                String type = user instanceof PremiumUser ? "PREMIUM" : "REGULAR";
                writer.write(type);
                writer.write('\t');
                writer.write(encode(user.getUserId()));
                writer.write('\t');
                writer.write(encode(user.getName()));
                writer.newLine();
            }
        }
    }

    private static void ensureDataDirectory() throws IOException {
        Files.createDirectories(DATA_DIRECTORY);
    }

    private static String encode(String value) {
        return Base64.getEncoder().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private static String decode(String value) {
        return new String(Base64.getDecoder().decode(value), StandardCharsets.UTF_8);
    }
}