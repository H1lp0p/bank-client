export interface User {
  id: string;
  email: string;
  password: string;
}

export interface Account {
  id: string;
  userId: string;
  name: string;
  balance: number;
  createdAt: string;
}

export interface LoanProduct {
  id: string;
  name: string;
  interestRate: number;
  minAmount: number;
  maxAmount: number;
  description: string;
}

export interface Loan {
  id: string;
  userId: string;
  accountId: string;
  amount: number;
  remaining: number;
  interestRate: number;
  productName: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: "deposit" | "withdrawal" | "loan_disbursement" | "loan_payment";
  amount: number;
  date: string;
  description: string;
}

// Storage keys
const USERS_KEY = "bank_users";
const ACCOUNTS_KEY = "bank_accounts";
const LOANS_KEY = "bank_loans";
const TRANSACTIONS_KEY = "bank_transactions";
const CURRENT_USER_KEY = "bank_current_user";

// Helper functions
const getFromStorage = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setToStorage = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// User operations
export const getUsers = (): User[] => getFromStorage<User>(USERS_KEY);

export const createUser = (email: string, password: string): User => {
  const users = getUsers();
  const newUser: User = {
    id: Date.now().toString(),
    email,
    password,
  };
  users.push(newUser);
  setToStorage(USERS_KEY, users);
  return newUser;
};

export const findUserByEmail = (email: string): User | undefined => {
  const users = getUsers();
  return users.find((user) => user.email === email);
};

export const setCurrentUser = (user: User): void => {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const logout = (): void => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

// Account operations
export const getAccounts = (userId: string): Account[] => {
  const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
  return accounts.filter((account) => account.userId === userId);
};

export const createAccount = (userId: string, name: string): Account => {
  const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
  const newAccount: Account = {
    id: Date.now().toString(),
    userId,
    name,
    balance: 0,
    createdAt: new Date().toISOString(),
  };
  accounts.push(newAccount);
  setToStorage(ACCOUNTS_KEY, accounts);
  return newAccount;
};

export const deleteAccount = (accountId: string): void => {
  const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
  const filtered = accounts.filter((account) => account.id !== accountId);
  setToStorage(ACCOUNTS_KEY, filtered);
  
  // Delete associated transactions
  const transactions = getFromStorage<Transaction>(TRANSACTIONS_KEY);
  const filteredTransactions = transactions.filter((t) => t.accountId !== accountId);
  setToStorage(TRANSACTIONS_KEY, filteredTransactions);
};

export const updateAccountBalance = (
  accountId: string,
  newBalance: number
): void => {
  const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
  const account = accounts.find((acc) => acc.id === accountId);
  if (account) {
    account.balance = newBalance;
    setToStorage(ACCOUNTS_KEY, accounts);
  }
};

// Loan operations
export const getLoans = (userId: string): Loan[] => {
  const loans = getFromStorage<Loan>(LOANS_KEY);
  return loans.filter((loan) => loan.userId === userId);
};

export const createLoan = (
  userId: string,
  accountId: string,
  amount: number,
  interestRate: number,
  productName: string
): Loan => {
  const loans = getFromStorage<Loan>(LOANS_KEY);
  const newLoan: Loan = {
    id: Date.now().toString(),
    userId,
    accountId,
    amount,
    remaining: amount,
    interestRate,
    productName,
    createdAt: new Date().toISOString(),
  };
  loans.push(newLoan);
  setToStorage(LOANS_KEY, loans);

  // Add loan to account balance
  const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
  const account = accounts.find((acc) => acc.id === accountId);
  if (account) {
    account.balance += amount;
    setToStorage(ACCOUNTS_KEY, accounts);
  }

  // Create transaction
  createTransaction(
    accountId,
    "loan_disbursement",
    amount,
    `Кредит выдан под ${interestRate}%`
  );

  return newLoan;
};

export const payLoan = (loanId: string, amount: number): void => {
  const loans = getFromStorage<Loan>(LOANS_KEY);
  const loan = loans.find((l) => l.id === loanId);
  if (loan) {
    loan.remaining = Math.max(0, loan.remaining - amount);
    setToStorage(LOANS_KEY, loans);

    // Deduct from account balance
    const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
    const account = accounts.find((acc) => acc.id === loan.accountId);
    if (account) {
      account.balance -= amount;
      setToStorage(ACCOUNTS_KEY, accounts);
    }

    // Create transaction
    createTransaction(
      loan.accountId,
      "loan_payment",
      amount,
      `Погашение кредита`
    );
  }
};

// Transaction operations
export const getTransactions = (accountId: string): Transaction[] => {
  const transactions = getFromStorage<Transaction>(TRANSACTIONS_KEY);
  return transactions
    .filter((transaction) => transaction.accountId === accountId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const createTransaction = (
  accountId: string,
  type: Transaction["type"],
  amount: number,
  description: string
): Transaction => {
  const transactions = getFromStorage<Transaction>(TRANSACTIONS_KEY);
  const newTransaction: Transaction = {
    id: Date.now().toString(),
    accountId,
    type,
    amount,
    date: new Date().toISOString(),
    description,
  };
  transactions.push(newTransaction);
  setToStorage(TRANSACTIONS_KEY, transactions);
  return newTransaction;
};

export const deposit = (accountId: string, amount: number): void => {
  const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
  const account = accounts.find((acc) => acc.id === accountId);
  if (account) {
    account.balance += amount;
    setToStorage(ACCOUNTS_KEY, accounts);
    createTransaction(accountId, "deposit", amount, "Пополнение счета");
  }
};

export const withdraw = (accountId: string, amount: number): boolean => {
  const accounts = getFromStorage<Account>(ACCOUNTS_KEY);
  const account = accounts.find((acc) => acc.id === accountId);
  if (account && account.balance >= amount) {
    account.balance -= amount;
    setToStorage(ACCOUNTS_KEY, accounts);
    createTransaction(accountId, "withdrawal", amount, "Снятие со счета");
    return true;
  }
  return false;
};

// Loan products - Mock API
export const fetchLoanProducts = (): Promise<LoanProduct[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          id: "express",
          name: "Экспресс-кредит",
          interestRate: 12.5,
          minAmount: 10000,
          maxAmount: 500000,
          description: "Быстрое оформление за 5 минут",
        },
        {
          id: "standard",
          name: "Стандартный кредит",
          interestRate: 9.9,
          minAmount: 50000,
          maxAmount: 2000000,
          description: "Выгодные условия на длительный срок",
        },
        {
          id: "premium",
          name: "Премиум-кредит",
          interestRate: 7.5,
          minAmount: 100000,
          maxAmount: 5000000,
          description: "Минимальная ставка для VIP-клиентов",
        },
        {
          id: "business",
          name: "Бизнес-кредит",
          interestRate: 11.0,
          minAmount: 500000,
          maxAmount: 10000000,
          description: "Специальные условия для предпринимателей",
        },
      ]);
    }, 500);
  });
};