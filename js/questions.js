/**
 * questions.js - Database of interview questions, flashcards, MCQs, and study hub content.
 */

export const INTERVIEW_QUESTIONS = {
  python: {
    easy: [
      {
        id: 'py_e1',
        title: 'Lists vs Tuples',
        question: 'Explain the fundamental differences between a List and a Tuple in Python. When would you use one over the other?',
        keywords: ['mutable', 'immutable', 'syntax', 'performance', 'tuple', 'list', 'brackets', 'parentheses'],
        hint: 'Think about memory efficiency, mutability (ability to change values), and syntax symbols.',
        modelAnswer: 'The core differences are:\n1. **Mutability**: Lists are mutable (can be changed after creation), whereas Tuples are immutable (cannot be modified after creation).\n2. **Syntax**: Lists use square brackets `[]` while Tuples use parentheses `()`.\n3. **Performance**: Tuples are stored in a single block of memory and are slightly faster to iterate over, whereas lists need two blocks (one for information, one for elements) and require over-allocation for appends.\n4. **Usage**: Use Lists for homogeneous data collections that change over time. Use Tuples for heterogeneous collections of static values (like coordinates, database row structures, or dictionary keys).',
        codeTemplate: '# Example showing mutability difference\nmy_list = [1, 2, 3]\nmy_list[0] = 99 # Works!\n\nmy_tuple = (1, 2, 3)\n# my_tuple[0] = 99 # Raises TypeError'
      },
      {
        id: 'py_e2',
        title: 'Memory Management (Garbage Collection)',
        question: 'How does Python manage memory? Explain how reference counting and garbage collection work in Python.',
        keywords: ['reference count', 'garbage collection', 'cycle', 'gc module', 'generational', 'memory leak'],
        hint: 'Python keeps track of how many pointers reference an object. Think about what happens when that count drops to zero.',
        modelAnswer: 'Python manages memory using:\n1. **Reference Counting**: Every Python object tracks how many references point to it. When an object\'s reference count drops to 0, Python immediately deallocates the memory.\n2. **Generational Garbage Collection**: Since reference counting cannot detect cyclical references (e.g. object A points to B, and B points to A, creating a cycle), Python uses a cyclic garbage collector. It divides objects into three generations (Gen 0, 1, 2) based on survival history and performs threshold-based sweeps to detect and clean up cycles.',
        codeTemplate: 'import sys\n\nx = [1, 2, 3]\nprint(sys.getrefcount(x)) # Returns ref count (temporarily +1 during call)'
      }
    ],
    medium: [
      {
        id: 'py_m1',
        title: 'Python Decorators',
        question: 'What is a decorator in Python? Write a custom decorator `log_execution` that prints the function name and its execution time in milliseconds.',
        keywords: ['decorator', 'closure', 'wrapper', 'functools.wraps', 'time', 'higher-order function'],
        hint: 'A decorator is a function that takes another function as an argument, adds behavior, and returns a new function. Use the `time` module to measure durations.',
        modelAnswer: 'A decorator is a higher-order function that takes a function as input, extends its behavior without modifying it explicitly, and returns a new function (wrapper). It relies on Python\'s closures.\n\nHere is the implementation:\n```python\nimport time\nfrom functools import wraps\n\ndef log_execution(func):\n    @wraps(func)\n    def wrapper(*args, **kwargs):\n        start_time = time.time()\n        result = func(*args, **kwargs)\n        end_time = time.time()\n        duration = (end_time - start_time) * 1000\n        print(f"Function {func.__name__} took {duration:.2f}ms to execute.")\n        return result\n    return wrapper\n```',
        codeTemplate: 'import time\nfrom functools import wraps\n\ndef log_execution(func):\n    # Write your decorator here\n    pass\n\n@log_execution\ndef simulate_task():\n    time.sleep(0.1)\n    return "Done"\n\nsimulate_task()'
      },
      {
        id: 'py_m2',
        title: 'Generators and Yield',
        question: 'What are Python Generators? How do they differ from normal functions, and what are their benefits regarding memory management?',
        keywords: ['generator', 'yield', 'lazy evaluation', 'next', 'state', 'memory efficiency', 'iterable'],
        hint: 'Generators use the `yield` keyword instead of `return`. They produce values on-demand (lazy evaluation) rather than computing them all at once.',
        modelAnswer: 'Generators are special functions that return an iterator object, producing a sequence of values lazily using the `yield` keyword.\n\nDifferences and benefits:\n1. **Execution**: A normal function computes the entire result and returns it, exiting completely. A generator yields a single value, pauses its state (including local variables), and resumes from the exact same point when `next()` is called.\n2. **Memory Efficiency**: Instead of building and holding an entire list in memory, a generator yields one item at a time. This allows processing of infinite sequences or extremely large log files without causing Out-of-Memory (OOM) exceptions.',
        codeTemplate: 'def fibonacci(limit):\n    a, b = 0, 1\n    for _ in range(limit):\n        yield a\n        a, b = b, a + b\n\n# Generates numbers on-demand:\nfib = fibonacci(5)\nfor num in fib:\n    print(num)'
      }
    ],
    hard: [
      {
        id: 'py_h1',
        title: 'Understanding the Python GIL',
        question: 'What is the Global Interpreter Lock (GIL) in CPython? What problem does it solve, and how does it impact CPU-bound vs. I/O-bound multithreaded applications?',
        keywords: ['global interpreter lock', 'cpython', 'thread-safe', 'cpu-bound', 'i/o-bound', 'multiprocessing', 'concurrency', 'parallelism'],
        hint: 'The GIL prevents multiple native threads from executing Python bytecodes at once. Think about how CPython manages reference counts, and how you bypass the GIL.',
        modelAnswer: 'The GIL is a mutex in the CPython interpreter that ensures only one thread executes Python bytecode at any given time.\n\n1. **Why it exists**: It makes CPython memory management thread-safe (reference counting isn\'t thread-safe natively) and simplifies C extensions integration.\n2. **CPU-bound apps**: Since the lock is held continuously, multithreading on multiple CPU cores does not run in parallel; threads compete for the GIL, often running *slower* due to context switching overhead. To achieve true parallelism for CPU-bound tasks, use the `multiprocessing` module (separate interpreter/GIL per process) or run in a compiled C extension.\n3. **I/O-bound apps**: The GIL is released during blocking system calls (like reading a file, network calls, database queries). Thus, multithreading is highly effective for I/O-bound tasks as threads yield the GIL while waiting.',
        codeTemplate: '# Threading vs Multiprocessing for CPU bound work\n# import threading -> Slowed by GIL\n# import multiprocessing -> Fast, utilizes all CPU cores'
      }
    ]
  },
  
  c: {
    easy: [
      {
        id: 'c_e1',
        title: 'Pointers vs References',
        question: 'Explain what a pointer is in C. How do you declare, initialize, and dereference a pointer?',
        keywords: ['address', 'dereference', 'pointer', 'ampersand', 'asterisk', 'memory location'],
        hint: 'A pointer is a variable that stores the memory address of another variable. Use `&` to get an address and `*` to get the value at an address.',
        modelAnswer: 'A pointer in C is a variable that holds the memory address of another variable rather than a direct value.\n\n1. **Declaration**: Defined by placing an asterisk `*` before the name: `int *ptr;`.\n2. **Initialization**: Assigning the address of another variable using the address-of operator `&`: `int val = 10; ptr = &val;`.\n3. **Dereferencing**: Accessing the value stored at the address pointed to by the pointer using the dereference operator `*`: `int retrieved = *ptr;` (yields 10).',
        codeTemplate: '#include <stdio.h>\n\nint main() {\n    int val = 42;\n    int *ptr = &val; // Initialization\n    \n    printf("Address: %p\\n", (void*)ptr);\n    printf("Value: %d\\n", *ptr); // Dereferencing\n    return 0;\n}'
      }
    ],
    medium: [
      {
        id: 'c_m1',
        title: 'Dynamic Memory: malloc vs calloc',
        question: 'What is the difference between `malloc()` and `calloc()` in C? Explain the importance of `free()` and how to avoid memory leaks.',
        keywords: ['malloc', 'calloc', 'free', 'garbage value', 'initialize zero', 'contiguous', 'memory leak', 'heap'],
        hint: 'Think about initialization of memory (does it contain garbage values?), syntax parameters, and what happens to heap memory when you exit a scope.',
        modelAnswer: '1. **malloc() (Memory Allocation)**: Allocates a single block of raw memory of specified bytes. It contains garbage values initially. Syntax: `ptr = malloc(size_t size);`.\n2. **calloc() (Contiguous Allocation)**: Allocates multiple blocks of contiguous memory and automatically initializes all bytes to zero. Syntax: `ptr = calloc(size_t num, size_t size);`.\n3. **free() and Memory Leaks**: Dynamic allocations happen on the heap. Unlike stack variables, heap memory is not automatically reclaimed when variables go out of scope. If the pointer to the heap allocation is lost without calling `free(ptr)`, the memory remains marked as occupied. This is a **memory leak**. Accumulating leaks can crash the system. Always pair allocations with `free()` and set pointer variables to `NULL` to avoid dangling references.',
        codeTemplate: '#include <stdlib.h>\n\nvoid run() {\n    int *arr_m = (int*) malloc(5 * sizeof(int)); // Contains garbage\n    int *arr_c = (int*) calloc(5, sizeof(int)); // All elements are 0\n    \n    // Clean up\n    free(arr_m);\n    free(arr_c);\n    arr_m = NULL;\n    arr_c = NULL;\n}'
      }
    ],
    hard: [
      {
        id: 'c_h1',
        title: 'Structure Padding and Alignment',
        question: 'What is structure padding in C? Why does the compiler pad structures, and how can you minimize padding memory overhead?',
        keywords: ['padding', 'alignment', 'sizeof', 'cpu cycle', 'pragma pack', 'attribute packed', 'word size'],
        hint: 'Modern CPUs access memory in words (e.g., 4 or 8 bytes) rather than single bytes. Think about how order of struct members changes total size.',
        modelAnswer: 'Structure padding is the insertion of empty byte spaces between structure members by compilers to align data with the CPU\'s natural word boundaries (typically 4 or 8 bytes depending on architecture).\n\n1. **Why it exists**: Alignment makes memory reads faster. If an integer (4 bytes) sits across two word boundaries, the CPU needs two cycles (shifts and masks) to fetch it instead of one.\n2. **Minimizing Overhead**: Order members in descending order of size (largest first, e.g. double, then int, then char). This packs members tighter and reduces padding holes.\n3. **Manual Overrides**: Use `#pragma pack(1)` or `__attribute__((packed))` to force the compiler to eliminate padding, though this can incur a runtime execution cost.',
        codeTemplate: '#include <stdio.h>\n\nstruct Unoptimized {\n    char a;      // 1 byte (+3 bytes padding)\n    int b;       // 4 bytes\n    char c;      // 1 byte (+3 bytes padding)\n}; // sizeof = 12 bytes\n\nstruct Optimized {\n    int b;       // 4 bytes\n    char a;      // 1 byte\n    char c;      // 1 byte (+2 bytes padding at end)\n}; // sizeof = 8 bytes'
      }
    ]
  },
  
  cpp: {
    easy: [
      {
        id: 'cpp_e1',
        title: 'Classes, Structs and OOP Principles',
        question: 'What are the main principles of Object-Oriented Programming (OOP) in C++? What is the difference between a `class` and a `struct` in C++?',
        keywords: ['encapsulation', 'inheritance', 'polymorphic', 'abstraction', 'public', 'private', 'default access modifier', 'class', 'struct'],
        hint: 'Default member visibility is key. Recall the 4 pillars: encapsulation, inheritance, polymorphism, abstraction.',
        modelAnswer: '1. **OOP Pillars**:\n   - **Encapsulation**: Bundling data and methods into objects, restricting direct access (using `private`/`protected`).\n   - **Abstraction**: Hiding background implementation details and exposing a clean interface.\n   - **Inheritance**: Deriving new classes from parent classes to reuse code.\n   - **Polymorphic behavior**: Performing different tasks using the same function name.\n2. **Class vs Struct**: The only difference in C++ is their **default access level**. In a `class`, members are private by default, and base class inheritance is private by default. In a `struct`, members and inheritance are public by default.',
        codeTemplate: 'struct Player {\n    int score; // Public by default\n};\n\nclass PlayerClass {\n    int score; // Private by default\n};'
      }
    ],
    medium: [
      {
        id: 'cpp_m1',
        title: 'Virtual Functions and Vtables',
        question: 'What are virtual functions in C++? How does C++ implement dynamic binding (runtime polymorphism) behind the scenes?',
        keywords: ['virtual function', 'vtable', 'vptr', 'dynamic binding', 'override', 'runtime polymorphism', 'late binding'],
        hint: 'When a compiler sees the `virtual` keyword, it creates a virtual table (`vtable`) for the class. Think about how the compiler resolves the function call at runtime.',
        modelAnswer: 'Virtual functions are member functions declared with the keyword `virtual` in a base class, indicating they can be overridden in derived classes to support runtime polymorphism (late/dynamic binding).\n\n**Mechanism Behind the Scenes:**\n1. **vtable (Virtual Table)**: For every class that has at least one virtual function, the compiler creates a static table of function pointers mapping virtual functions to their actual code implementation.\n2. **vptr (Virtual Pointer)**: Every object of such a class contains an implicit pointer (`vptr`) pointing to its class\'s `vtable`. It is initialized during constructor execution.\n3. **Call Resolution**: When a virtual function is called via a base class pointer or reference, the program dereferences the object\'s `vptr` to fetch the `vtable`, reads the function pointer at the designated offset, and executes the target method at runtime.',
        codeTemplate: 'class Base {\npublic:\n    virtual void show() { cout << "Base"; }\n};\n\nclass Derived : public Base {\npublic:\n    void show() override { cout << "Derived"; }\n};\n\nBase* b = new Derived();\nb->show(); // Prints "Derived" at runtime via vtable resolution'
      }
    ],
    hard: [
      {
        id: 'cpp_h1',
        title: 'Smart Pointers & RAII',
        question: 'Explain the Resource Acquisition Is Initialization (RAII) paradigm. Compare `std::unique_ptr`, `std::shared_ptr`, and `std::weak_ptr`.',
        keywords: ['raii', 'smart pointer', 'unique_ptr', 'shared_ptr', 'weak_ptr', 'reference count', 'cycle reference', 'resource allocation'],
        hint: 'RAII binds resource lifetime to object lifetime. Think about how shared_ptr handles copy assignments (reference counting) and why we need weak_ptr to break circular dependencies.',
        modelAnswer: '1. **RAII**: A design pattern where resource acquisition (memory, files, sockets, database connections) is bound to object lifetime. The resource is acquired in the constructor and released automatically in the destructor, eliminating manual resource leak problems.\n2. **std::unique_ptr**: Represents exclusive ownership. It cannot be copied, only moved (`std::move`). Overhead is zero (same size as raw pointer).\n3. **std::shared_ptr**: Represents shared ownership. It uses reference counting in a control block. When the last `shared_ptr` to the resource is destroyed, the count drops to 0 and the resource is deallocated.\n4. **std::weak_ptr**: Non-owning observer pointing to a resource managed by `shared_ptr`. It does not increase the reference count, preventing circular dependency reference loops (which prevent deallocation).',
        codeTemplate: '#include <memory>\n\nvoid demo() {\n    // Exclusive ownership\n    std::unique_ptr<int> uptr = std::make_unique<int>(100);\n    \n    // Shared ownership\n    std::shared_ptr<int> sptr1 = std::make_shared<int>(200);\n    std::shared_ptr<int> sptr2 = sptr1; // Reference count is 2\n    \n    // Weak reference\n    std::weak_ptr<int> wptr = sptr1; // Does not increment ref count\n}'
      }
    ]
  },
  
  database: {
    easy: [
      {
        id: 'db_e1',
        title: 'Primary Key vs Unique Key',
        question: 'What is the difference between a Primary Key and a Unique Key in an RDBMS?',
        keywords: ['primary key', 'unique key', 'null', 'one per table', 'index', 'clustered index', 'duplicate'],
        hint: 'Think about how many you can have per table, and whether they can accept `NULL` values.',
        modelAnswer: 'The key differences are:\n1. **Quantity**: A table can have only **one Primary Key**, but it can have **multiple Unique Keys**.\n2. **Null Values**: A Primary Key **cannot accept NULL** values. A Unique Key **can accept NULL** values (usually one NULL, or multiple depending on the RDBMS, e.g., SQL Server allows one, PostgreSQL allows multiple).\n3. **Indexing**: Primary Keys automatically create a **clustered index** (stores actual rows on disk in primary key order). Unique Keys create a **non-clustered index** by default.',
        codeTemplate: 'CREATE TABLE Users (\n    UserID INT PRIMARY KEY,         -- Single clustered, no NULLs\n    Email VARCHAR(255) UNIQUE,       -- Multiple non-clustered, allows NULL\n    Phone VARCHAR(20) UNIQUE\n);'
      }
    ],
    medium: [
      {
        id: 'db_m1',
        title: 'Finding Nth Highest Salary',
        question: 'Write an SQL query to find the Nth highest salary from an `Employee` table. Explain the logic of your query.',
        keywords: ['limit', 'offset', 'subquery', 'dense_rank', 'salary', 'nth highest'],
        hint: 'You can use subqueries with `COUNT` or modern window functions like `DENSE_RANK()`, or standard limit/offset in MySQL/PostgreSQL.',
        modelAnswer: 'There are two common ways to find the Nth highest salary:\n\n**Method 1: Using LIMIT and OFFSET (MySQL/PostgreSQL)**\n```sql\nSELECT DISTINCT salary \nFROM Employee \nORDER BY salary DESC \nLIMIT 1 OFFSET N-1;\n```\n*Explanation*: Orders salaries from highest to lowest, offsets the top $N-1$ entries, and grabs the next row.\n\n**Method 2: Using standard CTE and DENSE_RANK() (Standard SQL)**\n```sql\nWITH RankedSalaries AS (\n    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) as rnk\n    FROM Employee\n)\nSELECT DISTINCT salary \nFROM RankedSalaries \nWHERE rnk = N;\n```\n*Explanation*: `DENSE_RANK` ranks salaries without skipping ranks in case of ties. This is cleaner and ANSI SQL compliant.',
        codeTemplate: '-- Employee (id, name, salary)\n-- Example query for 3rd highest salary:\nSELECT DISTINCT salary \nFROM Employee \nORDER BY salary DESC \nLIMIT 1 OFFSET 2;'
      }
    ],
    hard: [
      {
        id: 'db_h1',
        title: 'ACID Properties and Isolation Levels',
        question: 'Explain the ACID properties of database transactions. What are the four SQL standard Transaction Isolation Levels, and what concurrency anomalies do they prevent?',
        keywords: ['acid', 'atomicity', 'consistency', 'isolation', 'durability', 'dirty read', 'non-repeatable read', 'phantom read', 'serializable', 'read committed', 'read uncommitted', 'repeatable read'],
        hint: 'ACID stands for Atomicity, Consistency, Isolation, Durability. Isolation levels range from Read Uncommitted to Serializable. Think about what anomalies (dirty reads, phantom reads) occur in each.',
        modelAnswer: '1. **ACID Properties**:\n   - **Atomicity**: All operations in a transaction succeed, or the entire transaction is rolled back ("all or nothing").\n   - **Consistency**: A transaction takes the database from one valid state to another, preserving integrity constraints.\n   - **Isolation**: Concurrent execution of transactions leaves the database in the same state as if they were executed sequentially.\n   - **Durability**: Once committed, changes are permanently saved in non-volatile storage, even during a system crash.\n\n2. **Transaction Isolation Levels & Anomalies**:\n   - **Read Uncommitted**: Lowest level. Allows **Dirty Reads** (reading uncommitted data of other transactions).\n   - **Read Committed**: Prevents Dirty Reads. Allows **Non-Repeatable Reads** (reading different values for the same row during a single transaction because another transaction modified and committed it).\n   - **Repeatable Read**: Prevents Dirty and Non-Repeatable reads. Allows **Phantom Reads** (new rows inserted by another transaction appear in subsequent queries inside the current transaction).\n   - **Serializable**: Highest isolation. Prevents all anomalies by executing transactions sequentially or simulating sequential execution via locks.',
        codeTemplate: 'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;\nBEGIN TRANSACTION;\n-- Query code here\nCOMMIT;'
      }
    ]
  }
};

export const FLASHCARDS = {
  python: [
    {
      front: 'What is PEP 8?',
      back: 'PEP 8 is Python\'s official Style Guide. It outlines best practices for coding layout, naming conventions, indentation (4 spaces), line length limits, and import ordering to optimize readability.'
    },
    {
      front: 'What is the difference between `is` and `==`?',
      back: '`==` compares **value equality** (checks if contents are equal). \n`is` compares **identity** (checks if both variables point to the exact same object/memory location).'
    },
    {
      front: 'What is a Closure in Python?',
      back: 'A Closure is a nested function that retains access to variables from its outer enclosing scope, even after the outer function has finished executing.'
    },
    {
      front: 'What are `*args` and `**kwargs` used for?',
      back: '`*args` allows a function to accept any number of positional arguments (passed as a tuple).\n`**kwargs` allows accepting any number of keyword arguments (passed as a dictionary).'
    }
  ],
  c: [
    {
      front: 'What is a Dangling Pointer?',
      back: 'A pointer that points to a memory location that has been freed or deallocated. Accessing it causes undefined behavior. Avoid by setting freed pointers to `NULL`.'
    },
    {
      front: 'What is the purpose of `volatile` keyword in C?',
      back: 'It tells the compiler that the variable\'s value can be changed by external factors (like hardware interrupts or other threads) without notice. The compiler is forced to read the value from actual memory instead of optimizing it into registers.'
    },
    {
      front: 'What is the difference between `#include <file>` and `#include "file"`?',
      back: '`<file>` tells the compiler to search for headers in the standard system directory path.\n`"file"` instructs it to search in the current working directory first, and fall back to system folders if not found.'
    }
  ],
  cpp: [
    {
      front: 'What is the difference between `delete` and `delete[]`?',
      back: '`delete` is used to deallocate a single object allocated with `new`.\n`delete[]` is used to deallocate an array of objects allocated with `new[]`, ensuring the destructor is called for each element in the array.'
    },
    {
      front: 'What is dynamic_cast in C++?',
      back: 'A casting operator used for safe downcasting in polymorphic inheritance hierarchies. It checks at runtime if the target type is compatible. Returns `nullptr` for pointers (or throws an exception for references) if the cast fails.'
    },
    {
      front: 'What is a virtual destructor, and why is it needed?',
      back: 'A virtual destructor ensures that when a derived class object is deleted through a base class pointer, the derived class\'s destructor is executed first, followed by the base class\'s destructor, preventing memory leaks of derived-class resources.'
    }
  ],
  database: [
    {
      front: 'What is Database Normalization?',
      back: 'Normalization is the process of structuring relational database columns and tables to minimize redundancy and dependency anomalies. Common stages are 1NF (atomic values), 2NF (remove partial key dependencies), and 3NF (remove transitive dependencies).'
    },
    {
      front: 'What is a Clustered Index?',
      back: 'An index that determines the physical order of data storage in a table. A table can have only **one** clustered index because rows can be physically sorted in only one way.'
    },
    {
      front: 'Explain the CAP Theorem.',
      back: 'A distributed systems principle stating that a database can guarantee at most two out of three characteristics:\n- **C**onsistency (all nodes see same data)\n- **A**vailability (every request gets a response)\n- **P**artition Tolerance (system functions despite node drops).'
    }
  ]
};

export const MCQ_QUESTIONS = {
  python: [
    {
      question: 'Which of the following is MUTABLE in Python?',
      options: [
        'A. tuple',
        'B. list',
        'C. string',
        'D. frozenset'
      ],
      correctIdx: 1,
      feedback: 'Lists are mutable; you can insert, delete, or modify elements. Tuples, strings, and frozensets are immutable.'
    },
    {
      question: 'What is the output of print(type(lambda: None)) in Python?',
      options: [
        'A. <class \'NoneType\'>',
        'B. <class \'lambda\'>',
        'C. <class \'function\'>',
        'D. <class \'generator\'>'
      ],
      correctIdx: 2,
      feedback: 'In Python, lambda expressions construct objects of the standard function type.'
    }
  ],
  c: [
    {
      question: 'What is the default storage class for a local variable in C?',
      options: [
        'A. auto',
        'B. static',
        'C. register',
        'D. extern'
      ],
      correctIdx: 0,
      feedback: 'Local variables declared inside function blocks default to the `auto` storage class, which places them on the stack.'
    },
    {
      question: 'What does the sizeof operator return in C?',
      options: [
        'A. Size in bits',
        'B. Size in bytes',
        'C. Number of characters',
        'D. Address offset'
      ],
      correctIdx: 1,
      feedback: '`sizeof` is a compile-time operator that returns the size of an object or data type in bytes (measured as size_t).'
    }
  ],
  cpp: [
    {
      question: 'Which C++ smart pointer represents exclusive ownership of a resource?',
      options: [
        'A. std::shared_ptr',
        'B. std::weak_ptr',
        'C. std::unique_ptr',
        'D. std::auto_ptr'
      ],
      correctIdx: 2,
      feedback: '`std::unique_ptr` maintains exclusive ownership, prevents copies, and has zero overhead compared to raw pointers.'
    },
    {
      question: 'What type of polymorphism is achieved via function overloading in C++?',
      options: [
        'A. Runtime Polymorphism',
        'B. Compile-time Polymorphism',
        'C. Structural Polymorphism',
        'D. Ad-hoc Polymorphism'
      ],
      correctIdx: 1,
      feedback: 'Function overloading and templates represent compile-time (early binding) polymorphism, resolved by the compiler.'
    }
  ],
  database: [
    {
      question: 'Which SQL Join returns all rows from the left table, and matched rows from the right table?',
      options: [
        'A. INNER JOIN',
        'B. FULL JOIN',
        'C. RIGHT JOIN',
        'D. LEFT JOIN'
      ],
      correctIdx: 3,
      feedback: '`LEFT JOIN` (or `LEFT OUTER JOIN`) preserves all rows of the left-hand table, filling unmatched right-hand columns with NULL.'
    },
    {
      question: 'In ACID properties, which property ensures that a transaction is all-or-nothing?',
      options: [
        'A. Atomicity',
        'B. Consistency',
        'C. Isolation',
        'D. Durability'
      ],
      correctIdx: 0,
      feedback: '`Atomicity` guarantees that all updates within a transaction are fully executed, or the entire set is rolled back.'
    }
  ]
};

export const STUDY_GUIDE_CONTENT = {
  python_oops: `
    <h4>Object-Oriented Programming (OOP) in Python</h4>
    <p>Python is a multi-paradigm language that supports OOP. Let's cover the main pillars and Python-specific elements:</p>
    <ul>
      <li><strong>Classes & Objects</strong>: A class is a blueprint; an object is an instance. The constructor is defined using the <code>__init__</code> dunder method.</li>
      <li><strong>Self Keyword</strong>: <code>self</code> represents the specific instance of the class and must be passed as the first parameter to instance methods.</li>
      <li><strong>Access Modifiers</strong>: Python doesn't have strict private access. Instead:
        <ul>
          <li><code>_variable</code> (Single underscore): Protected naming convention.</li>
          <li><code>__variable</code> (Double underscore): Private naming. Triggers <em>name mangling</em> (variable becomes <code>_ClassName__variable</code> internally) to avoid namespace collisions.</li>
        </ul>
      </li>
    </ul>
    <pre><code class="language-python">class Employee:
    def __init__(self, name, salary):
        self.name = name          # Public
        self.__salary = salary    # Private (mangled)

    def get_salary(self):
        return self.__salary      # Accessed via getter

emp = Employee("Alice", 80000)
print(emp.name)
# print(emp.__salary) # Throws AttributeError!
print(emp.get_salary()) # Works!
print(emp._Employee__salary) # Bypasses mangling (Not recommended!)</code></pre>
  `,
  python_mem: `
    <h4>Python Memory Management & GC</h4>
    <p>Memory in Python is managed by the CPython private heap. It contains reference counting and a generational cyclic garbage collector.</p>
    <h4>Reference Counting</h4>
    <p>Every object holds an internal reference counter. Whenever a variable assigns an object, passes it, or puts it in a list, this count increments. When the variable exits scope, the count decrements. When it reaches 0, the CPython allocator immediately releases it.</p>
    <h4>Cyclic Garbage Collection</h4>
    <p>Reference counting cannot free reference cycles (e.g., A points to B and B points to A, both reference counts remain >= 1 even if they are inaccessible from the stack). The GC scans the three generations of memory (Gen 0 is scanned frequently, Gen 2 rarely) to break cycles and deallocate dead memory.</p>
    <pre><code class="language-python">import sys
import gc

a = {}
b = {}
a['b'] = b
b['a'] = a # Reference cycle!

del a
del b
# At this point, the cycle is unreachable but remains in memory.
# Running the garbage collector will detect and free them:
gc.collect() # returns number of unreachable objects cleaned</code></pre>
  `,
  python_gil: `
    <h4>Understanding the Python GIL</h4>
    <p>The <strong>Global Interpreter Lock (GIL)</strong> is a mutual exclusion lock used by the CPython interpreter to restrict bytecode execution to a single thread at a time.</p>
    <h4>Implications:</h4>
    <ul>
      <li><strong>CPU-Bound tasks</strong> (e.g. image processing, matrix multiplications): Python multithreading does not scale on multi-core processors. Multiple threads fight for the GIL, adding overhead from context switching. Use the <code>multiprocessing</code> module instead to run separate interpreters in parallel processes.</li>
      <li><strong>I/O-Bound tasks</strong> (e.g. network fetching, database operations, file reading): The GIL is released during system wait blocks. In these cases, standard multithreading is highly efficient.</li>
    </ul>
    <pre><code class="language-python"># CPU-bound parallel processing example (Correct way)
from multiprocessing import Process

def calculate_square(numbers):
    for n in numbers:
        _ = n * n

if __name__ == "__main__":
    nums = list(range(10000000))
    p1 = Process(target=calculate_square, args=(nums,))
    p2 = Process(target=calculate_square, args=(nums,))
    p1.start(); p2.start()
    p1.join(); p2.join() # Runs in parallel on separate cores!</code></pre>
  `,
  c_pointers: `
    <h4>C Pointers in Depth</h4>
    <p>A pointer is a variable that stores the memory address of another variable. They are the core of efficient C programming.</p>
    <h4>Pointer Operators:</h4>
    <ul>
      <li><code>&</code> (Address-of): Returns the memory address of a variable.</li>
      <li><code>*</code> (Dereference): Accesses the value stored at the address contained in the pointer.</li>
    </ul>
    <h4>Arithmetic:</h4>
    <p>Pointers increment/decrement by the size of the data type they point to, not by individual bytes. For example, incrementing an <code>int*</code> increases the address value by 4 (on 32/64-bit systems).</p>
    <pre><code class="language-c">#include &lt;stdio.h&gt;

int main() {
    int arr[3] = {10, 20, 30};
    int *ptr = arr; // Points to arr[0]
    
    printf("First: %d\\n", *ptr);      // Dereferences 10
    ptr++; // Increments address by sizeof(int) (4 bytes)
    printf("Second: %d\\n", *ptr);     // Dereferences 20
    
    printf("Formula: *(ptr+1) = %d\\n", *(ptr + 1)); // 30 (pointer arithmetic)
    return 0;
}</code></pre>
  `,
  c_memory: `
    <h4>Dynamic Memory Allocation in C</h4>
    <p>C provides dynamic allocation on the Heap using standard library functions inside <code>&lt;stdlib.h&gt;</code>.</p>
    <h4>Functions:</h4>
    <ol>
      <li><code>malloc(size)</code>: Allocates raw bytes. Retains whatever garbage data was in memory previously.</li>
      <li><code>calloc(num, size)</code>: Allocates contiguous memory blocks and fills every byte with <code>0</code>.</li>
      <li><code>realloc(ptr, new_size)</code>: Resizes previously allocated heap memory, moving it if necessary.</li>
      <li><code>free(ptr)</code>: Deallocates memory. Failing to do so causes a memory leak.</li>
    </ol>
    <pre><code class="language-c">#include &lt;stdlib.h&gt;
#include &lt;stdio.h&gt;

void process_data() {
    // Allocate space for 5 floats, zero-initialized
    float *grades = (float*) calloc(5, sizeof(float));
    if (grades == NULL) {
        printf("Memory allocation failed!\\n");
        return;
    }
    
    grades[0] = 95.5;
    
    // Always release memory when finished
    free(grades);
    grades = NULL; // Avoid dangling pointer references
}</code></pre>
  `,
  c_padding: `
    <h4>Structure Padding & Memory Alignment</h4>
    <p>A compiler aligns variables within memory to optimize the number of CPU memory fetch cycles. This inserts empty bytes in structures, known as structure padding.</p>
    <h4>Rules:</h4>
    <p>Variables must align with addresses divisible by their size. A 4-byte integer aligns on a multiple-of-4 address; an 8-byte double aligns on a multiple-of-8 address. A structure's total size is padded to align with the size of its largest member.</p>
    <pre><code class="language-c">#include &lt;stdio.h&gt;

struct Unoptimized {
    char a;      // 1 byte
    // 3 bytes padding here
    int b;       // 4 bytes
    char c;      // 1 byte
    // 3 bytes padding here to align struct with 4-byte boundaries
}; // sizeof = 12 bytes

struct Optimized {
    int b;       // 4 bytes
    char a;      // 1 byte
    char c;      // 1 byte
    // 2 bytes padding here to make total size divisible by 4
}; // sizeof = 8 bytes

int main() {
    printf("Unoptimized size: %lu\\n", sizeof(struct Unoptimized));
    printf("Optimized size: %lu\\n", sizeof(struct Optimized));
}</code></pre>
  `,
  cpp_virtual: `
    <h4>Virtual Functions & Runtime Polymorphism</h4>
    <p>Polymorphism means having multiple behaviors for the same interface. In C++, virtual functions resolve calls dynamically at runtime (dynamic binding).</p>
    <h4>Compiler Mechanism:</h4>
    <ul>
      <li><strong>Vtable (Virtual Table)</strong>: Built at compile time for classes containing virtual functions. It contains pointers to the virtual functions of the class.</li>
      <li><strong>Vptr (Virtual Pointer)</strong>: Embedded in objects during constructor invocation. Points to the class's Vtable.</li>
    </ul>
    <pre><code class="language-cpp">#include &lt;iostream&gt;
using namespace std;

class Animal {
public:
    virtual void makeSound() { cout << "Generic sound\\n"; }
    virtual ~Animal() {} // Virtual destructor is critical for base pointer deletions
};

class Dog : public Animal {
public:
    void makeSound() override { cout << "Woof! Woof!\\n"; }
};

int main() {
    Animal* myPet = new Dog();
    myPet->makeSound(); // Woof! Woof! (Resolved via vptr->vtable reference at runtime)
    delete myPet; // Calls Dog destructor, then Animal destructor
}</code></pre>
  `,
  cpp_smart_pointers: `
    <h4>C++ Smart Pointers & RAII</h4>
    <p>Smart pointers are wrapper classes managing raw pointer lifetimes. They automatically call delete when objects exit scope, implementing RAII.</p>
    <h4>Key Smart Pointers inside <code>&lt;memory&gt;</code>:</h4>
    <ul>
      <li><strong>std::unique_ptr</strong>: Exclusive owner. Copies are illegal. Ownership moves via <code>std::move()</code>. Zero runtime overhead.</li>
      <li><strong>std::shared_ptr</strong>: Shared owner. Uses a control block to track reference counts. Deallocates resources when count reaches 0.</li>
      <li><strong>std::weak_ptr</strong>: Non-owning reference. Does not increment count. Used to break cyclic reference loops.</li>
    </ul>
    <pre><code class="language-cpp">#include &lt;iostream&gt;
#include &lt;memory&gt;

struct Task {
    int id;
    Task(int i) : id(i) {}
    ~Task() { std::cout << "Task " << id << " destroyed\\n"; }
};

void run() {
    std::unique_ptr<Task> t1 = std::make_unique<Task>(1);
    // std::unique_ptr<Task> t2 = t1; // COMPILE ERROR (No copying!)
    std::unique_ptr<Task> t3 = std::move(t1); // OK! Ownership moves to t3
    
    std::shared_ptr<Task> s1 = std::make_shared<Task>(2);
    {
        std::shared_ptr<Task> s2 = s1; // Ref count = 2
        std::cout << "Refs: " << s1.use_count() << "\\n"; // Prints 2
    } // s2 exits scope. Ref count = 1
    std::cout << "Refs: " << s1.use_count() << "\\n"; // Prints 1
} // s1 exits scope. Ref count = 0. Task 2 deallocated!</code></pre>
  `,
  cpp_stl: `
    <h4>C++ Standard Template Library (STL)</h4>
    <p>The STL contains standard collections, algorithms, and iterators. Familiarity with their complexities is highly valued in interviews.</p>
    <h4>Key Containers & Time Complexities:</h4>
    <ul>
      <li><code>std::vector</code>: Dynamic array. Fast index accesses ($O(1)$). Appends are amortized $O(1)$. Middle inserts are $O(N)$.</li>
      <li><code>std::list</code>: Doubly linked list. Fast inserts/removes ($O(1)$) once located. Slow index traversal ($O(N)$).</li>
      <li><code>std::map</code>: Balanced binary search tree (Red-Black Tree). Ordered keys. Search, insert, and delete are $O(\\log N)$.</li>
      <li><code>std::unordered_map</code>: Hash table. Unordered keys. Average search, insert, and delete are $O(1)$ ($O(N)$ worst-case collision state).</li>
    </ul>
    <pre><code class="language-cpp">#include &lt;iostream&gt;
#include &lt;unordered_map&gt;
#include &lt;vector&gt;
#include &lt;algorithm&gt;

int main() {
    std::unordered_map<std::string, int> ages;
    ages["Bob"] = 30;
    ages["Alice"] = 25;
    
    std::vector<int> vals = {5, 2, 8, 1};
    std::sort(vals.begin(), vals.end()); // STL Sorting Algorithm (O(N log N))
    
    for(int val : vals) std::cout << val << " "; // 1 2 5 8
}</code></pre>
  `,
  db_joins: `
    <h4>SQL Joins Explained</h4>
    <p>Joins combine rows from multiple tables based on related columns.</p>
    <ol>
      <li><strong>INNER JOIN</strong>: Returns rows only when keys match in both tables.</li>
      <li><strong>LEFT JOIN</strong>: Returns all rows from the left table and matching rows from the right. Unmatched right rows return <code>NULL</code>.</li>
      <li><strong>RIGHT JOIN</strong>: Opposite of Left Join. Returns all rows from the right table.</li>
      <li><strong>FULL JOIN</strong>: Returns rows from both tables. Merges unmatched entries with <code>NULL</code>.</li>
    </ol>
    <pre><code class="language-sql">-- Tables: Employees (EmpID, Name, DeptID), Departments (DeptID, DeptName)
-- Query list of employees and their departments:
SELECT e.Name, d.DeptName
FROM Employees e
LEFT JOIN Departments d ON e.DeptID = d.DeptID;
-- Alice (HR), Bob (Engineering), Charlie (NULL if no dept exists)</code></pre>
  `,
  db_indexing: `
    <h4>Database Indexing & Performance</h4>
    <p>An index is a structure that speeds up query retrieval at the cost of slower insert/update operations and extra disk usage.</p>
    <h4>Structures:</h4>
    <ul>
      <li><strong>B-Trees (Default)</strong>: Self-balancing search trees. Great for exact lookups, range queries ($&lt;$, $&gt;$, <code>BETWEEN</code>), and sorting operations. Time complexity: $O(\\log N)$.</li>
      <li><strong>Hash Indexes</strong>: Matches keys to array indices. Outstanding for exact lookups ($O(1)$), but does not support range scans.</li>
    </ul>
    <h4>Clustered vs Non-Clustered Indexes:</h4>
    <ul>
      <li><strong>Clustered Index</strong>: Controls the physical storage order of table data. One per table.</li>
      <li><strong>Non-Clustered Index</strong>: A separate structure with pointers pointing to actual rows. Multiple per table.</li>
    </ul>
    <pre><code class="language-sql">-- Create basic index to optimize customer searches:
CREATE INDEX idx_customers_email ON Customers(Email);

-- Explain query execution plans to verify index usage:
EXPLAIN SELECT Name FROM Customers WHERE Email = 'user@test.com';</code></pre>
  `,
  db_normalization: `
    <h4>Database Normalization</h4>
    <p>Normalization structures relational tables to eliminate redundancy and update/delete/insert anomalies.</p>
    <h4>Normal Forms:</h4>
    <ol>
      <li><strong>1st Normal Form (1NF)</strong>: Cell values must be atomic (no lists/comma-separated strings) and every row must have a unique identifier (primary key).</li>
      <li><strong>2nd Normal Form (2NF)</strong>: Meets 1NF, and eliminates partial dependencies (every non-key column must depend on the *entire* primary key, applicable to composite keys).</li>
      <li><strong>3rd Normal Form (3NF)</strong>: Meets 2NF, and eliminates transitive dependencies (columns must depend directly on the primary key, not on other non-key columns).</li>
      <li><strong>Boyce-Codd Normal Form (BCNF)</strong>: A stronger version of 3NF. For every functional dependency $X \rightarrow Y$, $X$ must be a superkey.</li>
    </ol>
  `
};
