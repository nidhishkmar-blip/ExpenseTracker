# Spendwise — Personal Expense Tracker

A polished, responsive expense-tracking website that runs directly on your computer. It uses plain HTML, CSS, and JavaScript—no backend server, database, API key, or package installation is required.

## Run locally (Windows / VS Code)

1. Open the **ExpenseTracker** folder in VS Code.
2. Make sure these three files are in the project root: `index.html`, `styles.css`, and `app.js`.
3. In VS Code Explorer, right-click `index.html` and choose **Open with Live Server** (if you already have the Live Server extension).
   
   **No extension?** Open File Explorer, navigate to the project folder, and double-click `index.html`. It will open in your default browser.

That's it. The website runs locally. You do not need to run `npm install`, a Java server, or a database.

## Features

- **Overview dashboard:** current-month spending, income, net cash flow, monthly budget progress, a 14-day spending trend, category breakdown, and recent transactions.
- **Transactions:** add, edit, and delete income or expenses; choose a category, date, and payment method; add notes; search and filter; sort by date or amount.
- **Insights:** spending totals, daily average, largest expense, category shares, and a six-month expense comparison.
- **Budgets:** set monthly limits for categories and see what remains or where spending has gone over a limit.
- **Export:** download filtered transactions as CSV, or export a JSON backup containing transactions and budgets.
- **Import:** restore a JSON backup on this browser.
- **Responsive layout:** designed for desktop and mobile sizes.
- **Privacy-first storage:** entries are saved in your browser's local storage on this computer.

## Local data and backups

Your transactions are stored in this browser on this computer; they are not sent to a remote server by this app. Browser data can be cleared by browser settings, so use **Export a backup** periodically if the records matter to you. Importing a backup replaces the current dataset after a confirmation prompt.

To start with example transactions, open **Overview** and select **Try with sample data**. These are clearly illustrative records you can edit or delete. The app starts with no transactions so sample amounts are never mistaken for real spending.

## Existing Java project

The original object-oriented Java console project remains in the `src/` directory. The website is the root-level `index.html` entry point and does not depend on the Java files.
