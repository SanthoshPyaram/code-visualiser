export interface PackageProjectFile {
  path: string;
  code: string;
}

export interface PackagePreset {
  id: string;
  title: string;
  badge: string;
  summary: string;
  conceptTip: string;
  entryFilePath: string;
  files: PackageProjectFile[];
}

export const PACKAGE_PRESETS: PackagePreset[] = [
  {
    id: 'pkg-basics',
    title: '1. Package Basics & Import',
    badge: 'Beginner',
    summary: 'Create a reusable utility class inside package `mathops` and import it inside `app/Main.java`.',
    conceptTip: 'Folder path (`mathops/Calculator.java`) must match `package mathops;` at line 1.',
    entryFilePath: 'app/Main.java',
    files: [
      {
        path: 'mathops/Calculator.java',
        code: `package mathops;

public class Calculator {
    public String label = "Scientific v1";

    public int add(int a, int b) {
        return a + b;
    }

    public int multiply(int a, int b) {
        return a * b;
    }

    public static int square(int n) {
        return n * n;
    }
}
`,
      },
      {
        path: 'app/Main.java',
        code: `package app;

import mathops.Calculator;

public class Main {
    public static void main(String[] args) {
        Calculator calc = new Calculator();
        System.out.println("Engine: " + calc.label);
        System.out.println("12 + 8 = " + calc.add(12, 8));
        System.out.println("6 * 7 = " + calc.multiply(6, 7));
        System.out.println("9^2 = " + Calculator.square(9));
    }
}
`,
      },
    ],
  },
  {
    id: 'access-modifiers',
    title: '2. OOP Access Modifiers (4 Levels)',
    badge: 'Must Know',
    summary: 'See `public`, `protected`, `default` (package-private), and `private` rules enforced across two packages.',
    conceptTip: 'Try uncommenting lines marked FAIL inside `client/SavingsApp.java` to see real compiler access errors!',
    entryFilePath: 'client/SavingsApp.java',
    files: [
      {
        path: 'bank/Account.java',
        code: `package bank;

public class Account {
    public String owner = "Ananya";
    protected double balance = 5000.0;
    String branchCode = "HYD-001"; // default (package-private)
    private int pin = 4321;

    public boolean verifyPin(int attempt) {
        return attempt == this.pin;
    }

    protected void logAudit(String note) {
        System.out.println("[Audit " + branchCode + "] " + note);
    }
}
`,
      },
      {
        path: 'bank/BranchAuditor.java',
        code: `package bank;

public class BranchAuditor {
    public void inspect(Account acc) {
        // Same package ('bank'): public, protected, and default are ALL visible!
        System.out.println("Same-pkg branchCode (default): " + acc.branchCode);
        System.out.println("Same-pkg balance (protected): " + acc.balance);
        // acc.pin -> FAIL: private is only visible inside Account
    }
}
`,
      },
      {
        path: 'client/SavingsApp.java',
        code: `package client;

import bank.Account;
import bank.BranchAuditor;

class SavingsAccount extends Account {
    public void showInherited() {
        // Subclass in DIFFERENT package: can access public & protected!
        System.out.println("Owner (public): " + owner);
        System.out.println("Balance via subclass (protected): " + balance);
        logAudit("Savings summary viewed");
        // System.out.println(branchCode); // FAIL: default is hidden outside package bank
    }
}

public class SavingsApp {
    public static void main(String[] args) {
        SavingsAccount sa = new SavingsAccount();
        sa.showInherited();

        BranchAuditor auditor = new BranchAuditor();
        auditor.inspect(sa);

        System.out.println("PIN check 4321: " + sa.verifyPin(4321));
    }
}
`,
      },
    ],
  },
  {
    id: 'nested-subpackages',
    title: '3. Sub-Packages & Wildcards',
    badge: 'Architecture',
    summary: 'Organize real-world domain models, services, and entry runner using nested packages like `com.shop.*`.',
    conceptTip: 'Sub-packages (`com.shop.models`) are separate namespaces from parent `com.shop` and need explicit imports.',
    entryFilePath: 'com/shop/Main.java',
    files: [
      {
        path: 'com/shop/models/Product.java',
        code: `package com.shop.models;

public class Product {
    public String name;
    public int price;

    public Product(String name, int price) {
        this.name = name;
        this.price = price;
    }

    public String summary() {
        return name + " (Rs." + price + ")";
    }
}
`,
      },
      {
        path: 'com/shop/services/CartService.java',
        code: `package com.shop.services;

import com.shop.models.*;
import java.util.*;

public class CartService {
    private ArrayList<Product> items = new ArrayList<>();

    public void addItem(Product p) {
        items.add(p);
    }

    public int totalBill() {
        int sum = 0;
        for (Product p : items) {
            sum += p.price;
        }
        return sum;
    }

    public void printReceipt() {
        for (Product p : items) {
            System.out.println("- " + p.summary());
        }
        System.out.println("Total = Rs." + totalBill());
    }
}
`,
      },
      {
        path: 'com/shop/Main.java',
        code: `package com.shop;

import com.shop.models.Product;
import com.shop.services.CartService;

public class Main {
    public static void main(String[] args) {
        CartService cart = new CartService();
        cart.addItem(new Product("Mechanical Keyboard", 2499));
        cart.addItem(new Product("USB-C Hub", 899));
        cart.printReceipt();
    }
}
`,
      },
    ],
  },
  {
    id: 'name-collision',
    title: '4. Solving Class Name Collisions',
    badge: 'Pro Concept',
    summary: 'Define two different `Logger` classes in packages `v1` and `v2`, then use both safely in one class.',
    conceptTip: 'Packages prevent naming collisions! Import one (`v1.Logger`) and fully qualify the other (`v2.Logger`).',
    entryFilePath: 'demo/Main.java',
    files: [
      {
        path: 'v1/Logger.java',
        code: `package v1;

public class Logger {
    public void log(String msg) {
        System.out.println("[v1 PLAIN] " + msg);
    }
}
`,
      },
      {
        path: 'v2/Logger.java',
        code: `package v2;

public class Logger {
    public void log(String msg) {
        System.out.println("{\\"version\\": \\"v2\\", \\"message\\": \\"" + msg + "\\"}");
    }
}
`,
      },
      {
        path: 'demo/Main.java',
        code: `package demo;

import v1.Logger;

public class Main {
    public static void main(String[] args) {
        Logger oldLog = new Logger();
        v2.Logger jsonLog = new v2.Logger();

        oldLog.log("Server booted");
        jsonLog.log("Request handled");
    }
}
`,
      },
    ],
  },
];
