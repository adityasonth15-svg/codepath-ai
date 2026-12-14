export interface PlaygroundTemplate {
  id: string;
  name: string;
  description: string;
  code: string;
}

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'hello',
    name: 'Hello CodePath',
    description: 'Variables, f-strings, and simple loop',
    code: `# Welcome to the CodePath AI Python Playground!
# Press Ctrl+Enter (or Cmd+Enter) to run your code.

student = "Python Explorer"
skills = ["Variables", "Loops", "Functions", "AI"]

print(f"Hello, {student}!")
for i, skill in enumerate(skills, start=1):
    print(f"  Step {i}: Master {skill}")
`,
  },
  {
    id: 'fibonacci',
    name: 'Fibonacci Sequence',
    description: 'Iterative generator up to N terms',
    code: `def fibonacci(n):
    seq = [0, 1]
    for _ in range(2, n):
        seq.append(seq[-1] + seq[-2])
    return seq[:n]

terms = fibonacci(12)
print("First 12 Fibonacci numbers:")
print(terms)
print("Sum of terms:", sum(terms))
`,
  },
  {
    id: 'calculator',
    name: 'Calculator Functions',
    description: 'Clean functional dispatch dictionary',
    code: `def add(a, b): return a + b
def sub(a, b): return a - b
def mul(a, b): return a * b
def div(a, b): return a / b if b != 0 else "Undefined (div by 0)"

ops = {"+": add, "-": sub, "*": mul, "/": div}

tests = [(18, "+", 7), (45, "-", 19), (6, "*", 8), (25, "/", 4), (10, "/", 0)]
for x, op, y in tests:
    result = ops[op](x, y)
    print(f"{x} {op} {y} = {result}")
`,
  },
  {
    id: 'primes',
    name: 'Prime Extractor',
    description: 'Efficient primality check + list comprehension',
    code: `def is_prime(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True

primes = [n for n in range(2, 60) if is_prime(n)]
print(f"Found {len(primes)} primes below 60:")
print(primes)
`,
  },
  {
    id: 'dict_manager',
    name: 'Dictionary Manager',
    description: 'Inventory tracker with .get() and sorting',
    code: `inventory = {
    "Laptops": 12,
    "Keyboards": 25,
    "Monitors": 9,
    "USB-C Hubs": 18,
}

# Restock & update
inventory["Monitors"] = inventory.get("Monitors", 0) + 6
inventory["Headsets"] = 14

print("Lab Inventory Report:")
for item, qty in sorted(inventory.items(), key=lambda pair: pair[1], reverse=True):
    status = "Low" if qty < 15 else "Stocked"
    print(f"  {item:12s} | Qty: {qty:2d} | {status}")
`,
  },
  {
    id: 'oop_student',
    name: 'OOP Student Class',
    description: 'Classes, methods, GPA calculation, and __str__',
    code: `class Student:
    def __init__(self, name, usn, marks):
        self.name = name
        self.usn = usn
        self.marks = marks

    def average(self):
        return sum(self.marks.values()) / len(self.marks)

    def grade(self):
        avg = self.average()
        if avg >= 85: return "Distinction"
        if avg >= 70: return "First Class"
        return "Second Class"

    def __str__(self):
        return f"{self.name} ({self.usn}) -> Avg: {self.average():.1f}% [{self.grade()}]"

s1 = Student("Aditya Sonth", "3GN24CS007", {"Python": 94, "DSA": 88, "DBMS": 86})
s2 = Student("Amit", "3GN24CS016", {"Python": 90, "DSA": 92, "DBMS": 84})
s3 = Student("Aditya Patil", "3GN24CS008", {"Python": 91, "DSA": 89, "DBMS": 87})
print(s1)
print(s2)
print(s3)
`,
  },
];

export interface VisualizerPreset {
  id: string;
  title: string;
  description: string;
  guestAllowed: boolean;
  code: string;
}

export const VISUALIZER_PRESETS: VisualizerPreset[] = [
  {
    id: 'if_else',
    title: 'If-Else Statements',
    description: 'Watch conditional branches evaluate and assign variables step-by-step.',
    guestAllowed: true,
    code: `marks = 82
attendance = 90
grade = "Pending"

if marks >= 90:
    grade = "S"
elif marks >= 75 and attendance >= 80:
    grade = "A"
else:
    grade = "B"

print("Final grade:", grade)`,
  },
  {
    id: 'for_loops',
    title: 'For Loops',
    description: 'Trace loop counters and running sums updating on every iteration.',
    guestAllowed: true,
    code: `numbers = [4, 7, 2, 9]
total = 0

for n in numbers:
    total = total + n
    print(f"Added {n}, total is {total}")

average = total / len(numbers)
print("Average:", average)`,
  },
  {
    id: 'while_loops',
    title: 'While Loops',
    description: 'See a while condition converge toward termination.',
    guestAllowed: false,
    code: `power = 1
step = 0

while power < 20:
    print(f"2^{step} = {power}")
    power = power * 2
    step = step + 1

print("Stopped at:", power)`,
  },
  {
    id: 'functions_default',
    title: 'Functions & Default Args',
    description: 'Inspect call stack frames opening and returning values.',
    guestAllowed: false,
    code: `def apply_discount(price, pct=10):
    saved = price * (pct / 100)
    final_price = price - saved
    return final_price

item_a = apply_discount(500)
item_b = apply_discount(800, 25)
print("Totals:", item_a, item_b)`,
  },
  {
    id: 'list_mutation',
    title: 'List Mutation',
    description: 'Observe how append, pop, and in-place updates mutate a list.',
    guestAllowed: false,
    code: `stack = ["HTML", "CSS"]
stack.append("Python")
stack.append("SQL")
removed = stack.pop()
stack[0] = "React"
print("Removed:", removed)
print("Stack:", stack)`,
  },
  {
    id: 'variables_casting',
    title: 'Variables & Casting',
    description: 'Track type changes as strings convert to int, float, and bool.',
    guestAllowed: false,
    code: `raw_price = "249"
tax_rate = "0.18"
price = int(raw_price)
tax = float(tax_rate)
total = round(price * (1 + tax), 2)
is_affordable = total < 350
print("Total:", total, "Affordable:", is_affordable)`,
  },
];

export type CheatsheetCategory =
  | 'Built-ins'
  | 'String Methods'
  | 'List Methods'
  | 'Dict Methods'
  | 'Keywords';

export interface CheatsheetEntry {
  id: string;
  category: CheatsheetCategory;
  syntax: string;
  description: string;
  exampleOutput: string;
  tryCode: string;
}

export const CHEATSHEET_ENTRIES: CheatsheetEntry[] = [
  // Built-ins
  {
    id: 'bi_print',
    category: 'Built-ins',
    syntax: 'print(*values, sep=" ", end="\\n")',
    description: 'Displays values to standard output with custom separators or line endings.',
    exampleOutput: 'A | B | C',
    tryCode: `print("A", "B", "C", sep=" | ")\nprint("Loading", end="... ")\nprint("Done!")`,
  },
  {
    id: 'bi_len',
    category: 'Built-ins',
    syntax: 'len(collection)',
    description: 'Returns the number of items in a string, list, tuple, set, or dict.',
    exampleOutput: '6, 3',
    tryCode: `print("String length:", len("Python"))\nprint("List length:", len([10, 20, 30]))`,
  },
  {
    id: 'bi_type',
    category: 'Built-ins',
    syntax: 'type(obj)',
    description: 'Inspects the runtime class/type of any Python object.',
    exampleOutput: "<class 'int'>",
    tryCode: `for val in [42, 3.14, "CodePath", [1, 2], {"k": "v"}]:\n    print(val, "->", type(val).__name__)`,
  },
  {
    id: 'bi_range',
    category: 'Built-ins',
    syntax: 'range(start, stop, step)',
    description: 'Generates an immutable sequence of integers (stop is exclusive).',
    exampleOutput: '[0, 2, 4, 6, 8]',
    tryCode: `print(list(range(0, 10, 2)))\nprint(list(range(5, 0, -1)))`,
  },
  {
    id: 'bi_enumerate',
    category: 'Built-ins',
    syntax: 'enumerate(iterable, start=0)',
    description: 'Yields (index, value) pairs while iterating over a collection.',
    exampleOutput: '1: Python, 2: SQL',
    tryCode: `langs = ["Python", "SQL", "TypeScript"]\nfor idx, lang in enumerate(langs, start=1):\n    print(f"{idx}: {lang}")`,
  },
  {
    id: 'bi_zip',
    category: 'Built-ins',
    syntax: 'zip(iter1, iter2)',
    description: 'Pairs corresponding elements from multiple iterables side by side.',
    exampleOutput: 'Aditya: 92, Amit: 89',
    tryCode: `names = ["Aditya", "Amit", "Priya"]\nscores = [92, 89, 95]\nfor n, s in zip(names, scores):\n    print(f"{n}: {s}")`,
  },
  {
    id: 'bi_sorted',
    category: 'Built-ins',
    syntax: 'sorted(iterable, key=None, reverse=False)',
    description: 'Returns a new sorted list without mutating the original iterable.',
    exampleOutput: "['c', 'go', 'python']",
    tryCode: `words = ["python", "c", "java", "go"]\nprint("By length:", sorted(words, key=len))\nprint("Reverse alpha:", sorted(words, reverse=True))`,
  },

  // String Methods
  {
    id: 'str_split',
    category: 'String Methods',
    syntax: 's.split(sep=None)',
    description: 'Splits a string into a list of substrings using sep (whitespace by default).',
    exampleOutput: "['a', 'b', 'c']",
    tryCode: `csv_row = "Python,AI,ML,Data"\nprint(csv_row.split(","))\nprint("one two three".split())`,
  },
  {
    id: 'str_join',
    category: 'String Methods',
    syntax: 'sep.join(iterable)',
    description: 'Concatenates an iterable of strings using sep between elements.',
    exampleOutput: '2026-12-13',
    tryCode: `parts = ["2026", "12", "13"]\nprint("-".join(parts))\nprint(" -> ".join(["Learn", "Practice", "Build"]))`,
  },
  {
    id: 'str_replace',
    category: 'String Methods',
    syntax: 's.replace(old, new, count=-1)',
    description: 'Returns a new string with occurrences of old replaced by new.',
    exampleOutput: 'I love Python',
    tryCode: `msg = "I like Java. Java is cool."\nprint(msg.replace("Java", "Python"))`,
  },
  {
    id: 'str_strip',
    category: 'String Methods',
    syntax: 's.strip(chars=None)',
    description: 'Removes leading and trailing whitespace (or specified characters).',
    exampleOutput: "'CodePath AI'",
    tryCode: `dirty = "   CodePath AI \\n\\t "\nprint(repr(dirty.strip()))`,
  },
  {
    id: 'str_starts_ends',
    category: 'String Methods',
    syntax: 's.startswith(prefix) / s.endswith(suffix)',
    description: 'Checks whether a string begins or ends with a given substring or tuple.',
    exampleOutput: 'True, True',
    tryCode: `filename = "report_2026.py"\nprint("Starts with report:", filename.startswith("report"))\nprint("Is Python file:", filename.endswith((".py", ".pyw")))`,
  },

  // List Methods
  {
    id: 'list_append',
    category: 'List Methods',
    syntax: 'lst.append(item)',
    description: 'Appends a single element to the end of the list in place.',
    exampleOutput: '[1, 2, 3]',
    tryCode: `nums = [1, 2]\nnums.append(3)\nprint(nums)`,
  },
  {
    id: 'list_pop',
    category: 'List Methods',
    syntax: 'lst.pop(index=-1)',
    description: 'Removes and returns the element at index (last element by default).',
    exampleOutput: 'Popped 30 -> [10, 20]',
    tryCode: `nums = [10, 20, 30]\nlast = nums.pop()\nprint("Popped:", last, "Remaining:", nums)`,
  },
  {
    id: 'list_extend',
    category: 'List Methods',
    syntax: 'lst.extend(iterable)',
    description: 'Appends all elements from another iterable to the list in place.',
    exampleOutput: '[1, 2, 3, 4]',
    tryCode: `a = [1, 2]\na.extend([3, 4, 5])\nprint(a)`,
  },
  {
    id: 'list_sort',
    category: 'List Methods',
    syntax: 'lst.sort(key=None, reverse=False)',
    description: 'Sorts the list in place (returns None).',
    exampleOutput: '[95, 88, 72]',
    tryCode: `scores = [72, 95, 88]\nscores.sort(reverse=True)\nprint(scores)`,
  },

  // Dict Methods
  {
    id: 'dict_get',
    category: 'Dict Methods',
    syntax: 'd.get(key, default=None)',
    description: 'Returns the value for key if present, else returns default without raising KeyError.',
    exampleOutput: '0',
    tryCode: `cfg = {"theme": "dark"}\nprint("Theme:", cfg.get("theme"))\nprint("Timeout:", cfg.get("timeout", 30))`,
  },
  {
    id: 'dict_items',
    category: 'Dict Methods',
    syntax: 'd.items()',
    description: 'Returns a dynamic view of (key, value) tuples for clean iteration.',
    exampleOutput: 'a=1, b=2',
    tryCode: `grades = {"Python": "A", "DSA": "S"}\nfor subj, g in grades.items():\n    print(f"{subj} => {g}")`,
  },
  {
    id: 'dict_update',
    category: 'Dict Methods',
    syntax: 'd.update(other_dict)',
    description: 'Merges key-value pairs from another dictionary into d in place.',
    exampleOutput: "{'a': 1, 'b': 9, 'c': 3}",
    tryCode: `d = {"a": 1, "b": 2}\nd.update({"b": 9, "c": 3})\nprint(d)`,
  },

  // Keywords
  {
    id: 'kw_in',
    category: 'Keywords',
    syntax: 'item in collection',
    description: 'Tests membership in strings, lists, tuples, sets, or dictionary keys.',
    exampleOutput: 'True',
    tryCode: `print("py" in "python")\nprint(42 in {10, 42, 99})`,
  },
  {
    id: 'kw_is',
    category: 'Keywords',
    syntax: 'x is None',
    description: 'Tests object identity (same memory object). Best used for None checks.',
    exampleOutput: 'True',
    tryCode: `result = None\nprint("Is None:", result is None)\na = [1, 2]; b = [1, 2]\nprint("a == b:", a == b, "| a is b:", a is b)`,
  },
  {
    id: 'kw_lambda',
    category: 'Keywords',
    syntax: 'lambda args: expression',
    description: 'Creates a concise anonymous one-line function (ideal for sort keys).',
    exampleOutput: "[('b', 1), ('a', 3)]",
    tryCode: `pairs = [("a", 3), ("b", 1), ("c", 2)]\nprint(sorted(pairs, key=lambda p: p[1]))`,
  },
  {
    id: 'kw_listcomp',
    category: 'Keywords',
    syntax: '[expr for x in iterable if cond]',
    description: 'Builds a new list concisely by transforming and filtering an iterable.',
    exampleOutput: '[4, 16, 36]',
    tryCode: `even_squares = [n * n for n in range(1, 8) if n % 2 == 0]\nprint(even_squares)`,
  },
];
