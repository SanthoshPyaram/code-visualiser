import type { RecursionProblem } from '../types/visualizer';

const MOD_ID = 11;
const MOD_TITLE = 'Java OOPs, Inheritance & Polymorphism';

export const module11Problems: RecursionProblem[] = [
  {
    id: 'm11-p1',
    number: 203,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'Class Blueprint, Stack Refs & Heap Objects',
    difficulty: 'Beginner',
    category: 'OOP Classes & Heap',
    description: 'Watch two separate Student objects get allocated in the JVM Heap while Stack variables hold references pointing to them.',
    code: `class Student {
    String name;
    int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
    }

    void boostScore(int bonus) {
        this.score += bonus;
    }
}

public class Main {
    public static void main(String[] args) {
        Student s1 = new Student("Aarav", 88);
        Student s2 = new Student("Diya", 94);
        Student alias = s1; // points to same Heap object #1
        alias.boostScore(7);
        System.out.println(s1.name + " score = " + s1.score);
        System.out.println(s2.name + " score = " + s2.score);
    }
}`,
  },
  {
    id: 'm11-p2',
    number: 204,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'Constructor Chaining with this(...)',
    difficulty: 'Beginner',
    category: 'OOP Constructors',
    description: 'Demonstrates overloaded constructors delegating setup via `this(...)` cleanly without duplicating initialization logic.',
    code: `class Box {
    int width;
    int height;
    String label;

    Box() {
        this(10, 10, "DefaultSquare");
    }

    Box(int w, int h, String label) {
        this.width = w;
        this.height = h;
        this.label = label;
    }

    int area() {
        return width * height;
    }
}

public class Main {
    public static void main(String[] args) {
        Box b1 = new Box();
        Box b2 = new Box(4, 6, "CustomRect");
        System.out.println(b1.label + " area = " + b1.area());
        System.out.println(b2.label + " area = " + b2.area());
    }
}`,
  },
  {
    id: 'm11-p3',
    number: 205,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'Single Inheritance & super(...) Chaining',
    difficulty: 'Beginner',
    category: 'OOP Inheritance',
    description: 'Traces child constructor invoking parent `super(name)` first and reusing parent methods + calling `super.speak()`.',
    code: `class Animal {
    String name;

    Animal(String name) {
        this.name = name;
    }

    String speak() {
        return name + " makes a sound";
    }
}

class Dog extends Animal {
    String breed;

    Dog(String name, String breed) {
        super(name);
        this.breed = breed;
    }

    String speak() {
        return super.speak() + " -> Woof!";
    }
}

public class Main {
    public static void main(String[] args) {
        Dog d = new Dog("Bruno", "Labrador");
        System.out.println(d.speak());
    }
}`,
  },
  {
    id: 'm11-p4',
    number: 206,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'Runtime Polymorphism (Dynamic Dispatch)',
    difficulty: 'Intermediate',
    category: 'OOP Polymorphism',
    description: 'Parent reference (`Shape s`) dynamically dispatches `area()` to `Circle` or `Rectangle` at runtime based on actual Heap object type.',
    code: `class Shape {
    String kind = "Shape";
    int area() { return 0; }
}

class Rectangle extends Shape {
    int w, h;
    Rectangle(int w, int h) {
        this.kind = "Rectangle";
        this.w = w;
        this.h = h;
    }
    int area() { return w * h; }
}

class Square extends Rectangle {
    Square(int side) {
        super(side, side);
        this.kind = "Square";
    }
}

public class Main {
    public static void main(String[] args) {
        Shape s1 = new Rectangle(4, 5);
        Shape s2 = new Square(6);
        System.out.println(s1.kind + " area = " + s1.area());
        System.out.println(s2.kind + " area = " + s2.area());
    }
}`,
  },
  {
    id: 'm11-p5',
    number: 207,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'Abstract Classes, Interfaces & instanceof',
    difficulty: 'Intermediate',
    category: 'OOP Abstraction',
    description: 'Visualizes `interface` default + concrete implementations alongside `abstract class` inheritance and runtime `instanceof` checks.',
    code: `interface Flyable {
    default String flyMode() {
        return "Aerial Glide";
    }
    int maxAltitude();
}

abstract class Bird {
    String species;
    Bird(String species) {
        this.species = species;
    }
}

class Eagle extends Bird implements Flyable {
    Eagle() {
        super("Golden Eagle");
    }
    public int maxAltitude() {
        return 4500;
    }
}

public class Main {
    public static void main(String[] args) {
        Eagle e = new Eagle();
        boolean isFlyable = e instanceof Flyable;
        boolean isBird = e instanceof Bird;
        System.out.println(e.species + " -> " + e.flyMode() + " max=" + e.maxAltitude());
        System.out.println("instanceof Flyable=" + isFlyable + ", Bird=" + isBird);
    }
}`,
  },
  {
    id: 'm11-p6',
    number: 208,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'Encapsulation & Static Counter Pattern',
    difficulty: 'Beginner',
    category: 'OOP Encapsulation',
    description: 'Shows private-style encapsulated BankAccount state mutations via validated methods plus a shared `static` class counter.',
    code: `class BankAccount {
    static int totalAccounts = 0;
    String owner;
    int balance;

    BankAccount(String owner, int initialDeposit) {
        totalAccounts++;
        this.owner = owner;
        this.balance = initialDeposit;
    }

    void deposit(int amt) {
        if (amt > 0) balance += amt;
    }

    boolean withdraw(int amt) {
        if (amt > balance) return false;
        balance -= amt;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount a1 = new BankAccount("Rohan", 1000);
        BankAccount a2 = new BankAccount("Meera", 2500);
        a1.deposit(500);
        boolean ok = a1.withdraw(300);
        System.out.println("Rohan bal=" + a1.balance + " ok=" + ok);
        System.out.println("Total Accounts=" + BankAccount.totalAccounts);
    }
}`,
  },
  {
    id: 'm11-p7',
    number: 209,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'HAS-A Object Composition (Car + Engine)',
    difficulty: 'Intermediate',
    category: 'OOP Composition',
    description: 'Visualizes one Heap object (`Car#1`) holding a field pointer to another Heap object (`Engine#2`) cleanly.',
    code: `class Engine {
    int horsepower;
    boolean running;

    Engine(int hp) {
        this.horsepower = hp;
        this.running = false;
    }

    void ignite() {
        this.running = true;
    }
}

class Car {
    String model;
    Engine engine;

    Car(String model, int hp) {
        this.model = model;
        this.engine = new Engine(hp);
    }

    void start() {
        engine.ignite();
        System.out.println(model + " started at " + engine.horsepower + " HP");
    }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car("GT-R", 565);
        car.start();
    }
}`,
  },
  {
    id: 'm11-p8',
    number: 210,
    moduleId: MOD_ID,
    moduleTitle: MOD_TITLE,
    title: 'Compile-Time Overloading vs. Recursion on Objects',
    difficulty: 'Intermediate',
    category: 'OOP Overloading',
    description: 'Demonstrates method overloading by arity alongside recursive delegation on an Employee hierarchy.',
    code: `class Employee {
    String name;
    int salary;
    Employee manager;

    Employee(String name, int salary, Employee manager) {
        this.name = name;
        this.salary = salary;
        this.manager = manager;
    }

    int bonus(int pct) {
        return (salary * pct) / 100;
    }

    int bonus(int pct, int flat) {
        return bonus(pct) + flat;
    }

    int chainSalary() {
        if (manager == null) return salary;
        return salary + manager.chainSalary();
    }
}

public class Main {
    public static void main(String[] args) {
        Employee vp = new Employee("Kavita", 5000, null);
        Employee lead = new Employee("Arjun", 3000, vp);
        System.out.println("Lead bonus=" + lead.bonus(10, 250));
        System.out.println("Chain total salary=" + lead.chainSalary());
    }
}`,
  },
];
