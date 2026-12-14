import type { RoadmapTopic } from '../types';

export const ROADMAP_TOPICS: RoadmapTopic[] = [
  // ── BEGINNER (1–10) ────────────────────────────────────────────────────────
  {
    id: 1,
    title: 'Introduction to Python',
    tier: 'Beginner',
    duration: '10 min',
    xpReward: 50,
    summary: 'Learn how Python executes statements line by line, how indentation defines blocks, and how to print formatted output.',
    keyTakeaways: [
      'Python is interpreted, high-level, and prioritizes readable syntax.',
      'Comments start with # and are ignored at runtime.',
      'print() displays text, numbers, and formatted f-strings to stdout.',
    ],
    conceptMarkdown: `Python executes your script from top to bottom. Unlike C or Java, Python does not use semicolons or curly braces to organize code—clean newlines and 4-space indentation define structure.\n\nUse the built-in \`print()\` function to output values, and f-strings (\`f"Hello, {name}"\`) to embed expressions directly inside strings.`,
    syntaxExample: `# Single-line comment
course = "CodePath AI"
version = 3
print(f"Welcome to {course} — Python {version}!")`,
    pitfalls: [
      {
        title: 'Forgetting quotes around text literals',
        wrongCode: 'print(Hello Python)',
        rightCode: 'print("Hello Python")',
        why: 'Unquoted words are treated as variable names, causing a SyntaxError or NameError.',
      },
      {
        title: 'Unexpected leading spaces',
        wrongCode: '  print("Indented top-level line")',
        rightCode: 'print("Starts at column 0")',
        why: 'Top-level statements must start without leading spaces, or Python raises IndentationError.',
      },
    ],
    exercise: {
      prompt: 'Complete the statement to display "Hello, Python!" in the console.',
      codeTemplate: '____("Hello, Python!")',
      blankPlaceholder: 'function name',
      acceptedAnswers: ['print'],
      hint: 'Python uses a 5-letter lowercase built-in function to write to standard output.',
      explanation: 'print() sends text or values directly to the console.',
    },
    starterCode: `# Topic 1: Introduction to Python
student = "Learner"
language = "Python 3"

print("Welcome to CodePath AI!")
print(f"{student} is starting {language}.")
print("2 + 3 =", 2 + 3)
`,
  },
  {
    id: 2,
    title: 'Variables & Data Types',
    tier: 'Beginner',
    duration: '12 min',
    xpReward: 50,
    summary: 'Store numbers, text, and booleans in variables, inspect types with type(), and convert between types safely.',
    keyTakeaways: [
      'Variables are dynamically typed—no explicit type declaration is needed.',
      'Core primitive types: int, float, str, bool, and NoneType.',
      'Use int(), float(), and str() for explicit type casting.',
    ],
    conceptMarkdown: `A variable binds a descriptive name (using \`snake_case\`) to an object in memory. Python infers the type automatically when you assign a value with \`=\`.\n\nYou can inspect any value's runtime type with \`type(x)\` and convert between compatible types using constructor functions like \`int("42")\` or \`str(99)\`.`,
    syntaxExample: `name = "Ananya"
age = 20
cgpa = 8.75
is_enrolled = True

print(type(age), type(cgpa), type(is_enrolled))
print(name + " is " + str(age) + " years old.")`,
    pitfalls: [
      {
        title: 'Concatenating a string and an integer with +',
        wrongCode: 'score = 95\nprint("Score: " + score)',
        rightCode: 'score = 95\nprint(f"Score: {score}")',
        why: 'Python does not implicitly convert int to str in + expressions; use f-strings or str().',
      },
      {
        title: 'Using Python keywords or starting names with a digit',
        wrongCode: '1st_place = "Amit"\nclass = "CSE"',
        rightCode: 'first_place = "Amit"\ncourse_class = "CSE"',
        why: 'Variable names cannot begin with digits or reuse reserved keywords like class, def, or for.',
      },
    ],
    exercise: {
      prompt: 'Convert the string "42" into an integer so arithmetic works.',
      codeTemplate: 'total = ____("42") + 8',
      blankPlaceholder: 'conversion function',
      acceptedAnswers: ['int'],
      hint: 'Use the 3-letter integer constructor.',
      explanation: 'int("42") converts the numeric string into the integer 42, giving 50.',
    },
    starterCode: `# Topic 2: Variables & Data Types
student_name = "Aditya"
semester = 5
gpa = 8.9
passed = True

print(f"Student: {student_name} ({type(student_name).__name__})")
print(f"Semester: {semester} ({type(semester).__name__})")
print(f"GPA: {gpa} ({type(gpa).__name__})")
print(f"Passed: {passed} ({type(passed).__name__})")

raw_marks = "88"
bonus = 7
print("Final Marks:", int(raw_marks) + bonus)
`,
  },
  {
    id: 3,
    title: 'Operators',
    tier: 'Beginner',
    duration: '12 min',
    xpReward: 50,
    summary: 'Master arithmetic, floor division, modulo, comparison, and boolean logical operators with operator precedence.',
    keyTakeaways: [
      '/ always returns float; // performs floor division; % returns the remainder; ** computes powers.',
      'Comparison operators (==, !=, <, <=, >, >=) evaluate to True or False.',
      'Logical operators use English keywords: and, or, not.',
    ],
    conceptMarkdown: `Python separates true division (\`/\`) from floor division (\`//\`), making numeric math predictable. The modulo operator (\`%\`) is essential for checking even/odd numbers or cycling through indices.\n\nBoolean logic reads like English: combine conditions using \`and\`, \`or\`, and \`not\`. Remember \`=\` assigns while \`==\` compares equality.`,
    syntaxExample: `a, b = 17, 5
print("True div:", a / b)
print("Floor div:", a // b)
print("Remainder:", a % b)
print("Power:", 2 ** 8)
print("Chained check:", 10 < a < 20)`,
    pitfalls: [
      {
        title: 'Using = instead of == in comparisons',
        wrongCode: 'if x = 10:\n    print("Ten")',
        rightCode: 'if x == 10:\n    print("Ten")',
        why: '= is assignment; == tests whether two values are equal.',
      },
      {
        title: 'Confusing ^ with exponentiation',
        wrongCode: 'square = 5 ^ 2  # Bitwise XOR -> 7!',
        rightCode: 'square = 5 ** 2  # Power -> 25',
        why: '^ is bitwise XOR in Python; always use ** for powers.',
      },
    ],
    exercise: {
      prompt: 'Fill in the operator to check if a number is evenly divisible by 2.',
      codeTemplate: 'is_even = (num ____ 2) == 0',
      blankPlaceholder: 'operator',
      acceptedAnswers: ['%'],
      hint: 'Which operator gives the division remainder?',
      explanation: 'The modulo operator % returns 0 when num is evenly divisible by 2.',
    },
    starterCode: `# Topic 3: Operators
total_seconds = 135
minutes = total_seconds // 60
seconds = total_seconds % 60
print(f"{total_seconds}s = {minutes}m {seconds}s")

score = 78
attendance = 85
eligible = score >= 60 and attendance >= 75
print("Eligible for exam:", eligible)
print("2 raised to 10 =", 2 ** 10)
`,
  },
  {
    id: 4,
    title: 'Conditional Statements',
    tier: 'Beginner',
    duration: '15 min',
    xpReward: 50,
    summary: 'Branch program execution cleanly with if, elif, else, truthiness rules, and inline conditional expressions.',
    keyTakeaways: [
      'Every if/elif/else header ends with a colon (:) followed by an indented block.',
      'Only the first matching branch in an if-elif-else chain runs.',
      'Empty containers ("", [], {}), 0, and None evaluate to False in conditions.',
    ],
    conceptMarkdown: `Conditionals let programs make decisions based on runtime values. Python evaluates each condition top-to-bottom and executes only the first branch whose condition is truthy.\n\nFor concise single-value assignments, Python also supports ternary expressions: \`label = "Pass" if marks >= 40 else "Fail"\`.`,
    syntaxExample: `marks = 84
if marks >= 90:
    grade = "S"
elif marks >= 75:
    grade = "A"
elif marks >= 60:
    grade = "B"
else:
    grade = "C"
print("Grade:", grade)`,
    pitfalls: [
      {
        title: 'Using else if instead of elif',
        wrongCode: 'else if score > 50:\n    print("Pass")',
        rightCode: 'elif score > 50:\n    print("Pass")',
        why: 'Python uses the concise keyword elif.',
      },
      {
        title: 'Ordering broad conditions before narrow ones',
        wrongCode: 'if marks >= 50:\n    grade = "Pass"\nelif marks >= 90:\n    grade = "Distinction"',
        rightCode: 'if marks >= 90:\n    grade = "Distinction"\nelif marks >= 50:\n    grade = "Pass"',
        why: 'A score of 95 matches >= 50 first, making the >= 90 branch unreachable.',
      },
    ],
    exercise: {
      prompt: 'Enter the Python keyword used for an additional conditional branch after if.',
      codeTemplate: 'if temp > 35:\n    print("Hot")\n____ temp > 20:\n    print("Warm")',
      blankPlaceholder: 'keyword',
      acceptedAnswers: ['elif'],
      hint: 'Short for "else if" in Python.',
      explanation: 'elif checks another condition only when previous if/elif checks were False.',
    },
    starterCode: `# Topic 4: Conditional Statements
temperature = 28
is_raining = False

if temperature >= 35:
    advice = "Stay hydrated indoors"
elif temperature >= 22 and not is_raining:
    advice = "Great weather for campus walk"
elif is_raining:
    advice = "Carry an umbrella"
else:
    advice = "Bring a light jacket"

print(f"Temp: {temperature}C -> {advice}")
status = "Warm" if temperature >= 25 else "Cool"
print("Summary:", status)
`,
  },
  {
    id: 5,
    title: 'Loops (for & while)',
    tier: 'Beginner',
    duration: '15 min',
    xpReward: 50,
    summary: 'Iterate over ranges and collections with for loops, repeat until a condition changes with while, and control flow with break/continue.',
    keyTakeaways: [
      'for loops iterate directly over any iterable (range, list, string, dict).',
      'range(start, stop, step) stops before the stop value.',
      'break exits the loop immediately; continue skips to the next iteration.',
    ],
    conceptMarkdown: `Use a \`for\` loop when iterating over a sequence or a known number of steps with \`range()\`. Use a \`while\` loop when repetition depends on a condition that changes dynamically inside the loop body.\n\nAlways ensure \`while\` loops modify their state toward termination so they never loop infinitely.`,
    syntaxExample: `total = 0
for n in range(1, 6):
    total += n
print("Sum 1..5 =", total)

count = 3
while count > 0:
    print("Countdown:", count)
    count -= 1`,
    pitfalls: [
      {
        title: 'Off-by-one confusion with range()',
        wrongCode: 'for i in range(1, 5):  # Prints 1, 2, 3, 4 (not 5!)',
        rightCode: 'for i in range(1, 6):  # Prints 1, 2, 3, 4, 5',
        why: 'The stop argument in range(start, stop) is exclusive.',
      },
      {
        title: 'Forgetting to update the loop variable in while',
        wrongCode: 'n = 3\nwhile n > 0:\n    print(n)  # Infinite loop!',
        rightCode: 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1',
        why: 'Without decrementing n, n > 0 stays True forever.',
      },
    ],
    exercise: {
      prompt: 'Which keyword immediately exits a loop early when a match is found?',
      codeTemplate: 'for item in items:\n    if item == target:\n        ____',
      blankPlaceholder: 'keyword',
      acceptedAnswers: ['break'],
      hint: 'Starts with b; stops the enclosing loop.',
      explanation: 'break terminates the innermost for or while loop immediately.',
    },
    starterCode: `# Topic 5: Loops (for & while)
print("Multiplication table of 4:")
for i in range(1, 6):
    print(f"4 x {i} = {4 * i}")

print("\\nSkip even numbers using continue:")
for n in range(1, 10):
    if n % 2 == 0:
        continue
    print(n, end=" ")
print()
`,
  },
  {
    id: 6,
    title: 'Strings & Text Processing',
    tier: 'Beginner',
    duration: '15 min',
    xpReward: 50,
    summary: 'Slice, inspect, split, join, clean, and format immutable Python strings effectively.',
    keyTakeaways: [
      'Strings are immutable sequences—methods return a new string.',
      'Slicing syntax text[start:stop:step] supports negative indices and reversing ([::-1]).',
      'Common toolkit: strip(), lower(), split(), join(), replace(), find().',
    ],
    conceptMarkdown: `Strings in Python are Unicode character sequences. Because they are immutable, you cannot mutate a character in place—instead, string methods return transformed copies.\n\nSlicing lets you extract substrings cleanly: \`word[:4]\` grabs the first 4 characters, \`word[-3:]\` grabs the last 3, and \`word[::-1]\` reverses the string.`,
    syntaxExample: `raw = "  python, java, c++  "
langs = [s.strip().title() for s in raw.split(",")]
print(" | ".join(langs))
print("Reversed:", "Python"[::-1])`,
    pitfalls: [
      {
        title: 'Trying to modify a string character by index',
        wrongCode: 's = "cat"\ns[0] = "b"  # TypeError!',
        rightCode: 's = "cat"\ns = "b" + s[1:]',
        why: 'Strings are immutable; build a new string instead.',
      },
      {
        title: 'Calling .lower() without storing its return value',
        wrongCode: 'email = "USER@MAIL.COM"\nemail.lower()\nprint(email)  # Still uppercase!',
        rightCode: 'email = "USER@MAIL.COM".lower()\nprint(email)',
        why: 'String methods do not mutate the original variable.',
      },
    ],
    exercise: {
      prompt: 'Fill in the string method that splits a sentence into a list of words.',
      codeTemplate: 'words = "learn python fast".____()',
      blankPlaceholder: 'method name',
      acceptedAnswers: ['split'],
      hint: '5-letter method that breaks text at whitespace by default.',
      explanation: 'split() divides a string on whitespace (or a given delimiter) and returns a list.',
    },
    starterCode: `# Topic 6: Strings & Text Processing
announcement = "  welcome to python programming lab  "
cleaned = announcement.strip().title()
print("Cleaned:", cleaned)

words = cleaned.split()
print("Word count:", len(words))
print("Joined with hyphen:", "-".join(words))
print("First 7 chars:", cleaned[:7])
print("Palindrome check ('radar'):", "radar" == "radar"[::-1])
`,
  },
  {
    id: 7,
    title: 'Lists & Operations',
    tier: 'Beginner',
    duration: '15 min',
    xpReward: 50,
    summary: 'Create mutable ordered collections, append/remove items, sort cleanly, and iterate with enumerate().',
    keyTakeaways: [
      'Lists are ordered, mutable, and zero-indexed.',
      'append(x) adds one item; extend(iterable) adds multiple items; pop() removes and returns an item.',
      'Use list.copy() or list[:] when you need an independent copy.',
    ],
    conceptMarkdown: `Lists are Python's workhorse collection for ordered data. You can grow, shrink, slice, and sort them dynamically.\n\nRemember that \`nums.sort()\` sorts in place and returns \`None\`, whereas \`sorted(nums)\` returns a brand-new sorted list without modifying the original.`,
    syntaxExample: `scores = [72, 91, 65, 88]
scores.append(95)
scores.sort(reverse=True)
for rank, s in enumerate(scores, start=1):
    print(f"#{rank}: {s}")`,
    pitfalls: [
      {
        title: 'Assigning the return value of list.sort()',
        wrongCode: 'sorted_nums = [3, 1, 2].sort()  # None!',
        rightCode: 'sorted_nums = sorted([3, 1, 2])',
        why: 'list.sort() mutates the list in place and returns None.',
      },
      {
        title: 'Aliasing instead of copying a list',
        wrongCode: 'a = [1, 2]\nb = a\nb.append(3)  # Also mutates a!',
        rightCode: 'a = [1, 2]\nb = a.copy()\nb.append(3)',
        why: 'b = a copies the reference, not the underlying list.',
      },
    ],
    exercise: {
      prompt: 'Add the value 100 to the end of the scores list.',
      codeTemplate: 'scores.____(100)',
      blankPlaceholder: 'list method',
      acceptedAnswers: ['append'],
      hint: '6-letter method to add a single element at the end.',
      explanation: 'append() adds a single element to the end of a list in O(1) amortized time.',
    },
    starterCode: `# Topic 7: Lists & Operations
tasks = ["Install Python", "Learn Loops", "Build Project"]
tasks.append("Prepare Interview")
tasks.insert(1, "Practice Strings")

print("Tasks:", tasks)
finished = tasks.pop(0)
print("Completed:", finished)

for idx, task in enumerate(tasks, start=1):
    print(f"{idx}. {task}")
`,
  },
  {
    id: 8,
    title: 'Tuples & Immutability',
    tier: 'Beginner',
    duration: '12 min',
    xpReward: 50,
    summary: 'Protect fixed records using immutable tuples, unpack multiple values cleanly, and return multiple results from functions.',
    keyTakeaways: [
      'Tuples cannot be modified after creation, making them safer and hashable (usable as dict keys).',
      'Single-element tuples require a trailing comma: (42,).',
      'Tuple unpacking lets you swap values in one line: a, b = b, a.',
    ],
    conceptMarkdown: `Tuples store fixed heterogeneous records—like coordinates \`(x, y)\`, RGB colors, or database rows. Because they are immutable, Python can optimize their memory footprint and allow them as dictionary keys or set elements.\n\nTuple unpacking makes Python code remarkably expressive: \`lat, lng = (17.91, 77.52)\`.`,
    syntaxExample: `point = (17.91, 77.52)
lat, lng = point
print(f"Lat: {lat}, Lng: {lng}")

# Swap values cleanly
a, b = 10, 20
a, b = b, a
print(a, b)`,
    pitfalls: [
      {
        title: 'Creating a 1-item tuple without a trailing comma',
        wrongCode: 'single = (42)  # This is just an int!',
        rightCode: 'single = (42,)  # Now it is a tuple',
        why: 'Parentheses alone group expressions; the comma creates the tuple.',
      },
      {
        title: 'Attempting to mutate a tuple element',
        wrongCode: 'coords = (10, 20)\ncoords[0] = 99  # TypeError!',
        rightCode: 'coords = (99, coords[1])',
        why: 'Tuples do not support item assignment.',
      },
    ],
    exercise: {
      prompt: 'Write the exact syntax for a single-element tuple holding the number 7.',
      codeTemplate: 'only_seven = ____',
      blankPlaceholder: 'tuple literal',
      acceptedAnswers: ['(7,)', '7,'],
      hint: 'Do not forget the trailing comma!',
      explanation: '(7,) has a trailing comma so Python constructs a 1-element tuple rather than an int.',
    },
    starterCode: `# Topic 8: Tuples & Immutability
campus = ("GNDEC Bidar", "VTU", 1980)
name, university, founded = campus
print(f"{name} ({university}) — est. {founded}")

single_val = (42,)
print("Type of (42,):", type(single_val).__name__)

x, y = "Python", "CodePath"
x, y = y, x
print("After swap:", x, y)
`,
  },
  {
    id: 9,
    title: 'Sets & Set Operations',
    tier: 'Beginner',
    duration: '12 min',
    xpReward: 50,
    summary: 'Deduplicate data instantly and perform fast O(1) membership checks plus mathematical union, intersection, and difference.',
    keyTakeaways: [
      'Sets store unique, unordered, hashable elements.',
      'Create an empty set with set(), NOT {} (which creates an empty dict).',
      'Use | (union), & (intersection), - (difference), and ^ (symmetric difference).',
    ],
    conceptMarkdown: `Sets mirror mathematical set theory. Checking \`item in my_set\` runs in average O(1) constant time—dramatically faster than scanning a large list.\n\nUse sets whenever you want to remove duplicates or compare two groups (such as common skills between two resumes).`,
    syntaxExample: `backend = {"Python", "SQL", "Docker", "Git"}
ml = {"Python", "NumPy", "PyTorch", "Git"}

print("Common skills:", backend & ml)
print("All skills:", backend | ml)
print("Backend only:", backend - ml)`,
    pitfalls: [
      {
        title: 'Creating an empty set with {}',
        wrongCode: 'unique_ids = {}  # Actually a dict!',
        rightCode: 'unique_ids = set()',
        why: 'Empty curly braces always create an empty dictionary in Python.',
      },
      {
        title: 'Indexing a set like a list',
        wrongCode: 's = {10, 20, 30}\nprint(s[0])  # TypeError!',
        rightCode: 's = {10, 20, 30}\nprint(sorted(s)[0])',
        why: 'Sets are unordered and do not support positional indexing.',
      },
    ],
    exercise: {
      prompt: 'Create an empty set safely in Python.',
      codeTemplate: 'visited = ____',
      blankPlaceholder: 'expression',
      acceptedAnswers: ['set()'],
      hint: 'Call the set constructor with empty parentheses.',
      explanation: 'set() creates an empty set, whereas {} creates an empty dictionary.',
    },
    starterCode: `# Topic 9: Sets & Set Operations
raw_tags = ["python", "ai", "python", "web", "ai", "sql"]
unique_tags = set(raw_tags)
print("Unique tags:", sorted(unique_tags))

team_a = {"Python", "SQL", "React", "Git"}
team_b = {"Python", "PyTorch", "Git", "Linux"}
print("Shared skills:", team_a & team_b)
print("Only in Team A:", team_a - team_b)
`,
  },
  {
    id: 10,
    title: 'Dictionaries (Key-Value Pairs)',
    tier: 'Beginner',
    duration: '15 min',
    xpReward: 50,
    summary: 'Model structured records using hash-mapped key-value pairs, safe lookups with .get(), and .items() iteration.',
    keyTakeaways: [
      'Dictionaries map unique immutable keys to any Python value in O(1) average time.',
      'Use d.get(key, default) to avoid KeyError when a key might be missing.',
      'Iterate over pairs cleanly with for key, value in d.items().',
    ],
    conceptMarkdown: `Dictionaries (\`dict\`) are Python's built-in hash maps—essential for JSON payloads, frequency counters, caches, and configuration objects. Since Python 3.7, dictionaries preserve insertion order.\n\nPrefer \`.get()\` whenever a key is optional, and use \`.items()\` to unpack keys and values together inside a loop.`,
    syntaxExample: `student = {"name": "Aditya", "branch": "CSE", "cgpa": 8.8}
student["year"] = 3
print("Email:", student.get("email", "Not provided"))

for key, value in student.items():
    print(f"{key}: {value}")`,
    pitfalls: [
      {
        title: 'Accessing a missing key directly with []',
        wrongCode: 'user = {"name": "Amit"}\nprint(user["phone"])  # KeyError!',
        rightCode: 'user = {"name": "Amit"}\nprint(user.get("phone", "N/A"))',
        why: 'Using .get() returns a fallback instead of crashing with KeyError.',
      },
      {
        title: 'Using a mutable list as a dictionary key',
        wrongCode: 'grid = {[0, 1]: "wall"}  # TypeError: unhashable type',
        rightCode: 'grid = {(0, 1): "wall"}  # Tuples are hashable!',
        why: 'Dictionary keys must be hashable (immutable like str, int, tuple).',
      },
    ],
    exercise: {
      prompt: 'Safely retrieve "role" from profile with a default of "Student".',
      codeTemplate: 'role = profile.____("role", "Student")',
      blankPlaceholder: 'dict method',
      acceptedAnswers: ['get'],
      hint: '3-letter dictionary method that never raises KeyError.',
      explanation: 'dict.get(key, default) returns the key value if present, otherwise returns the default.',
    },
    starterCode: `# Topic 10: Dictionaries (Key-Value Pairs)
text = "python is fun and python is powerful"
freq = {}
for word in text.split():
    freq[word] = freq.get(word, 0) + 1

print("Word frequencies:")
for word, count in freq.items():
    print(f"  {word:10s} -> {count}")
`,
  },

  // ── INTERMEDIATE (11–16) ───────────────────────────────────────────────────
  {
    id: 11,
    title: 'Functions & Scope',
    tier: 'Intermediate',
    duration: '18 min',
    xpReward: 75,
    summary: 'Write reusable modular functions with default arguments, *args/**kwargs, return values, and LEGB lexical scope.',
    keyTakeaways: [
      'Define functions with def name(params): and return values explicitly with return.',
      'Python resolves names using LEGB: Local → Enclosing → Global → Built-in.',
      'Never use a mutable object (like []) as a default parameter value.',
    ],
    conceptMarkdown: `Functions decompose complex logic into testable, reusable blocks. Parameters can have default values, accept variable positional arguments (\`*args\`), or keyword arguments (\`**kwargs\`).\n\nVariables assigned inside a function live in its Local scope and disappear once the function returns, keeping your global state clean.`,
    syntaxExample: `def summarize_scores(name, *scores, bonus=0):
    avg = (sum(scores) / len(scores)) + bonus
    return f"{name}: {avg:.1f}%"

print(summarize_scores("Aarav", 82, 90, 86, bonus=2))`,
    pitfalls: [
      {
        title: 'Mutable default arguments persist across calls',
        wrongCode: 'def add_item(x, items=[]):\n    items.append(x)\n    return items',
        rightCode: 'def add_item(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items',
        why: 'Default arguments are evaluated once at function definition time, not on each call.',
      },
      {
        title: 'Printing instead of returning a value',
        wrongCode: 'def double(n):\n    print(n * 2)\nres = double(5) + 1  # TypeError (None + 1)!',
        rightCode: 'def double(n):\n    return n * 2\nres = double(5) + 1',
        why: 'Functions without a return statement implicitly return None.',
      },
    ],
    exercise: {
      prompt: 'Complete the function header keyword to define greet.',
      codeTemplate: '____ greet(name="Student"):\n    return f"Hi, {name}!"',
      blankPlaceholder: 'keyword',
      acceptedAnswers: ['def'],
      hint: '3-letter keyword short for "define".',
      explanation: 'def defines a named function in Python.',
    },
    starterCode: `# Topic 11: Functions & Scope
def calculate_grade(scores, curve=0):
    if not scores:
        return "N/A"
    avg = sum(scores) / len(scores) + curve
    if avg >= 85:
        return f"Distinction ({avg:.1f})"
    if avg >= 60:
        return f"First Class ({avg:.1f})"
    return f"Pass ({avg:.1f})"

print(calculate_grade([80, 88, 92]))
print(calculate_grade([58, 62, 60], curve=5))
`,
  },
  {
    id: 12,
    title: 'Recursion',
    tier: 'Intermediate',
    duration: '18 min',
    xpReward: 75,
    summary: 'Solve self-similar problems with base cases, recursive steps, call-stack frames, and memoization.',
    keyTakeaways: [
      'Every recursive function needs a base case that stops recursion and a recursive case that shrinks the problem.',
      'Each recursive call adds a new stack frame to Python’s call stack.',
      'Use @functools.lru_cache to memoize overlapping subproblems like Fibonacci.',
    ],
    conceptMarkdown: `Recursion occurs when a function calls itself on a smaller subproblem—ideal for factorials, tree traversals, divide-and-conquer algorithms, and backtracking.\n\nTry clicking **Visualize This Code** in the lab to watch the Call Stack grow and unwind step-by-step!`,
    syntaxExample: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print("5! =", factorial(5))`,
    pitfalls: [
      {
        title: 'Missing or unreachable base case',
        wrongCode: 'def countdown(n):\n    print(n)\n    countdown(n - 1)  # RecursionError!',
        rightCode: 'def countdown(n):\n    if n <= 0:\n        return\n    print(n)\n    countdown(n - 1)',
        why: 'Without a stopping condition, Python hits the recursion limit (~1000 frames).',
      },
      {
        title: 'Exponential slowdown on uncached Fibonacci',
        wrongCode: 'def fib(n): return n if n < 2 else fib(n-1) + fib(n-2)  # Slow for n=40',
        rightCode: 'from functools import lru_cache\n@lru_cache(maxsize=None)\ndef fib(n): return n if n < 2 else fib(n-1) + fib(n-2)',
        why: 'Memoization caches computed results, turning O(2^n) into O(n).',
      },
    ],
    exercise: {
      prompt: 'Fill in the base-case return value for factorial(0) or factorial(1).',
      codeTemplate: 'def fact(n):\n    if n <= 1:\n        return ____\n    return n * fact(n - 1)',
      blankPlaceholder: 'number',
      acceptedAnswers: ['1'],
      hint: 'What is 0! and 1! mathematically?',
      explanation: 'Returning 1 stops the recursion and serves as the multiplicative identity.',
    },
    starterCode: `# Topic 12: Recursion
from functools import lru_cache

def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print("6! =", factorial(6))
print("First 10 Fibonacci:", [fib(i) for i in range(10)])
`,
  },
  {
    id: 13,
    title: 'File Handling',
    tier: 'Intermediate',
    duration: '15 min',
    xpReward: 75,
    summary: 'Read, write, and append text files safely using context managers (with open(...)) and line iteration.',
    keyTakeaways: [
      'Always use with open(path, mode) as f: so files close automatically even if an error occurs.',
      'Common modes: "r" (read), "w" (write/overwrite), "a" (append).',
      'Iterating line-by-line (for line in f:) handles large files with tiny memory.',
    ],
    conceptMarkdown: `Working with files lets programs persist logs, CSV data, and reports. Python's \`with\` context manager guarantees the file handle is flushed and closed as soon as the block finishes.\n\nIn CodePath AI, Pyodide provides a real in-browser virtual filesystem so you can write and read files right inside the console!`,
    syntaxExample: `with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Python File I/O\\nContext managers are safe!\\n")

with open("notes.txt", "r", encoding="utf-8") as f:
    for i, line in enumerate(f, 1):
        print(f"Line {i}: {line.strip()}")`,
    pitfalls: [
      {
        title: 'Accidentally wiping a file with mode "w"',
        wrongCode: 'with open("log.txt", "w") as f:  # Overwrites existing file!\n    f.write("New entry\\n")',
        rightCode: 'with open("log.txt", "a") as f:  # Appends safely\n    f.write("New entry\\n")',
        why: 'Mode "w" truncates the file to zero bytes; use "a" to preserve existing lines.',
      },
      {
        title: 'Forgetting to close a manually opened file',
        wrongCode: 'f = open("data.txt", "w")\nf.write("hi")',
        rightCode: 'with open("data.txt", "w") as f:\n    f.write("hi")',
        why: 'Unclosed files can leak descriptors or leave buffered writes unflushed.',
      },
    ],
    exercise: {
      prompt: 'Which file mode appends new text to the end of a file without erasing existing content?',
      codeTemplate: 'with open("journal.txt", "____") as f:\n    f.write("Day 2\\n")',
      blankPlaceholder: 'mode letter',
      acceptedAnswers: ['a', '"a"', "'a'"],
      hint: 'First letter of "append".',
      explanation: 'Mode "a" opens the file for appending at the end and creates it if it does not exist.',
    },
    starterCode: `# Topic 13: File Handling (works in-browser via Pyodide VFS!)
with open("study_log.txt", "w", encoding="utf-8") as f:
    f.write("1. Mastered Variables\\n")
    f.write("2. Built Loops\\n")

with open("study_log.txt", "a", encoding="utf-8") as f:
    f.write("3. Learned File Handling\\n")

with open("study_log.txt", "r", encoding="utf-8") as f:
    print("Contents of study_log.txt:")
    for line in f:
        print(" ->", line.strip())
`,
  },
  {
    id: 14,
    title: 'Exception Handling',
    tier: 'Intermediate',
    duration: '15 min',
    xpReward: 75,
    summary: 'Handle runtime errors gracefully using try, except, else, finally, and custom raised exceptions.',
    keyTakeaways: [
      'Catch specific exception classes (ValueError, ZeroDivisionError) rather than bare except:.',
      'else runs only if no exception occurred; finally always runs for cleanup.',
      'Use raise ValueError("message") to reject invalid inputs early.',
    ],
    conceptMarkdown: `Real-world input is messy—missing files, invalid numbers, or division by zero happen constantly. Exception handling isolates recovery logic so your program responds helpfully instead of crashing.\n\nKeep \`try\` blocks small and catch only the exceptions you genuinely know how to recover from.`,
    syntaxExample: `def safe_divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        return "Cannot divide by zero"
    else:
        return f"Result = {result:.2f}"

print(safe_divide(10, 2))
print(safe_divide(10, 0))`,
    pitfalls: [
      {
        title: 'Using a bare except: that hides real bugs',
        wrongCode: 'try:\n    val = int(user_input)\nexcept:\n    val = 0',
        rightCode: 'try:\n    val = int(user_input)\nexcept ValueError:\n    val = 0',
        why: 'Bare except catches NameError, KeyboardInterrupt, and typos, making debugging hard.',
      },
      {
        title: 'Catching Exception before a more specific subclass',
        wrongCode: 'except Exception:\n    ...\nexcept ZeroDivisionError:\n    ...',
        rightCode: 'except ZeroDivisionError:\n    ...\nexcept Exception:\n    ...',
        why: 'Python checks except clauses in order; put specific exceptions first.',
      },
    ],
    exercise: {
      prompt: 'Which block in a try/except structure always executes, whether an error occurred or not?',
      codeTemplate: 'try:\n    process()\nexcept ValueError:\n    print("Bad value")\n____:\n    print("Cleanup complete")',
      blankPlaceholder: 'keyword',
      acceptedAnswers: ['finally'],
      hint: '7-letter keyword used for guaranteed cleanup.',
      explanation: 'The finally block always runs, making it ideal for releasing resources.',
    },
    starterCode: `# Topic 14: Exception Handling
def parse_positive_age(raw):
    try:
        age = int(raw)
        if age <= 0:
            raise ValueError("Age must be positive")
    except ValueError as err:
        print(f"Invalid input ({raw!r}): {err}")
        return None
    else:
        print(f"Accepted age: {age}")
        return age
    finally:
        print("--- validation step done ---")

parse_positive_age("21")
parse_positive_age("-5")
parse_positive_age("abc")
`,
  },
  {
    id: 15,
    title: 'Object-Oriented Programming',
    tier: 'Intermediate',
    duration: '20 min',
    xpReward: 75,
    summary: 'Design clean classes with __init__, instance methods, inheritance, encapsulation, and dunder methods like __repr__.',
    keyTakeaways: [
      'A class is a blueprint; objects are instances created by calling ClassName(...).',
      'self refers to the current instance inside methods.',
      'Inheritance lets subclasses extend parent behavior using super().',
    ],
    conceptMarkdown: `Object-Oriented Programming (OOP) bundles related state (attributes) and behavior (methods) into cohesive classes. Special "dunder" methods like \`__init__\` and \`__str__\` let your classes integrate naturally with Python's \`print()\`, \`len()\`, and operators.\n\nUse inheritance when there is a true "is-a" relationship (e.g., \`GraduateStudent\` is a \`Student\`).`,
    syntaxExample: `class Student:
    def __init__(self, name, branch):
        self.name = name
        self.branch = branch
        self.xp = 0

    def earn_xp(self, points):
        self.xp += points

    def __str__(self):
        return f"{self.name} ({self.branch}) — {self.xp} XP"

s = Student("Amit", "CSE")
s.earn_xp(150)
print(s)`,
    pitfalls: [
      {
        title: 'Forgetting self as the first parameter of an instance method',
        wrongCode: 'class Counter:\n    def inc():\n        self.n += 1',
        rightCode: 'class Counter:\n    def inc(self):\n        self.n += 1',
        why: 'Python automatically passes the instance as the first argument to methods.',
      },
      {
        title: 'Sharing a mutable class attribute across all instances',
        wrongCode: 'class Team:\n    members = []  # Shared by every Team!',
        rightCode: 'class Team:\n    def __init__(self):\n        self.members = []',
        why: 'Per-instance mutable collections must be initialized inside __init__.',
      },
    ],
    exercise: {
      prompt: 'What is the special constructor method name called when a new object is created?',
      codeTemplate: 'class Book:\n    def ____(self, title):\n        self.title = title',
      blankPlaceholder: 'method name',
      acceptedAnswers: ['__init__'],
      hint: 'Double underscores around "init".',
      explanation: '__init__ initializes the newly created object’s attributes.',
    },
    starterCode: `# Topic 15: Object-Oriented Programming
class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance

    def deposit(self, amount):
        if amount > 0:
            self._balance += amount

    def withdraw(self, amount):
        if amount <= self._balance:
            self._balance -= amount
            return True
        return False

    def __str__(self):
        return f"Account({self.owner}): INR {self._balance}"

class SavingsAccount(BankAccount):
    def add_interest(self, rate_pct):
        interest = round(self._balance * (rate_pct / 100), 2)
        self.deposit(interest)

acc = SavingsAccount("Aditya Patil", 5000)
acc.deposit(1500)
acc.add_interest(4)
print(acc)
`,
  },
  {
    id: 16,
    title: 'Modules & Packages',
    tier: 'Intermediate',
    duration: '15 min',
    xpReward: 75,
    summary: 'Organize growing projects with imports, aliases, Python’s standard library (math, datetime, collections), and __name__ guards.',
    keyTakeaways: [
      'A .py file is a module; a folder of modules is a package.',
      'Use import mod, from mod import fn, or import mod as alias.',
      'Guard executable script code with if __name__ == "__main__": so importing it does not trigger side effects.',
    ],
    conceptMarkdown: `Python follows a "batteries included" philosophy: its standard library ships with production-tested modules like \`math\`, \`random\`, \`datetime\`, \`statistics\`, \`collections\`, and \`itertools\`.\n\nPrefer explicit imports (\`from math import sqrt\`) over wildcard imports (\`from math import *\`) so readers always know where every symbol comes from.`,
    syntaxExample: `import math
from collections import Counter
from datetime import date

counts = Counter("codepath")
print("Top letters:", counts.most_common(3))
print("Hypotenuse(3, 4):", math.hypot(3, 4))
print("Today:", date.today())`,
    pitfalls: [
      {
        title: 'Shadowing a standard library module with your filename',
        wrongCode: '# Naming your file random.py breaks `import random`!',
        rightCode: '# Name it dice_roller.py instead',
        why: 'Python checks the current directory first when resolving imports.',
      },
      {
        title: 'Using wildcard imports (from math import *)',
        wrongCode: 'from math import *',
        rightCode: 'from math import pi, sqrt',
        why: 'Wildcard imports pollute the namespace and can silently overwrite variables.',
      },
    ],
    exercise: {
      prompt: 'Import only the sqrt function from the built-in math module.',
      codeTemplate: '____ math import sqrt',
      blankPlaceholder: 'keyword',
      acceptedAnswers: ['from'],
      hint: '4-letter keyword used before the module name.',
      explanation: 'from <module> import <name> imports a specific attribute directly into your namespace.',
    },
    starterCode: `# Topic 16: Modules & Packages
import math
import statistics
from collections import Counter

marks = [78, 85, 92, 85, 88, 95]
print("Mean:", round(statistics.mean(marks), 2))
print("Median:", statistics.median(marks))
print("Circle area (r=5):", round(math.pi * 5 ** 2, 2))
print("Letter frequency:", Counter("banana").most_common())
`,
  },

  // ── ADVANCED (17–22) ───────────────────────────────────────────────────────
  {
    id: 17,
    title: 'Iterators & Generators',
    tier: 'Advanced',
    duration: '18 min',
    xpReward: 100,
    summary: 'Stream massive datasets lazily with yield, generator expressions, iter(), and next() using constant memory.',
    keyTakeaways: [
      'A function containing yield returns a lazy generator iterator instead of building a full list.',
      'Generators pause execution at yield and resume right where they left off on next().',
      'Generator expressions (x*x for x in range(1000)) use O(1) memory.',
    ],
    conceptMarkdown: `When processing millions of log lines or infinite streams, loading everything into a list wastes RAM. Generators compute one item on demand via \`yield\`, suspending their local state between steps.\n\nEvery generator automatically implements the iterator protocol (\`__iter__\` and \`__next__\`), so it works seamlessly with \`for\`, \`sum()\`, \`any()\`, and \`itertools\`.`,
    syntaxExample: `def fib_stream(limit):
    a, b = 0, 1
    while a <= limit:
        yield a
        a, b = b, a + b

print(list(fib_stream(50)))`,
    pitfalls: [
      {
        title: 'Iterating over an exhausted generator twice',
        wrongCode: 'g = (x * 2 for x in [1, 2, 3])\nprint(list(g))\nprint(list(g))  # Empty []!',
        rightCode: 'nums = [x * 2 for x in [1, 2, 3]]  # Materialize if reusing',
        why: 'Generators are single-pass streams; once exhausted, they yield no more values.',
      },
      {
        title: 'Mixing return value with yield expectations',
        wrongCode: 'def gen():\n    yield 1\n    return 2  # 2 is NOT yielded by a for loop!',
        rightCode: 'def gen():\n    yield 1\n    yield 2',
        why: 'Inside a generator, return raises StopIteration rather than emitting an item.',
      },
    ],
    exercise: {
      prompt: 'Which keyword turns a regular Python function into a lazy generator?',
      codeTemplate: 'def count_up(n):\n    for i in range(n):\n        ____ i',
      blankPlaceholder: 'keyword',
      acceptedAnswers: ['yield'],
      hint: '5-letter keyword that produces a value and pauses execution.',
      explanation: 'yield emits the next value to the caller and preserves local state until resumed.',
    },
    starterCode: `# Topic 17: Iterators & Generators
def even_squares(limit):
    for n in range(limit):
        if n % 2 == 0:
            yield n * n

gen = even_squares(12)
print("First value via next():", next(gen))
print("Remaining values:", list(gen))

total = sum(x * x for x in range(1, 101))
print("Sum of squares 1..100 (lazy generator):", total)
`,
  },
  {
    id: 18,
    title: 'Python Decorators',
    tier: 'Advanced',
    duration: '20 min',
    xpReward: 100,
    summary: 'Wrap functions cleanly with higher-order decorators for logging, timing, caching, and access checks using functools.wraps.',
    keyTakeaways: [
      'Functions are first-class objects: they can be passed as arguments and returned from other functions.',
      '@decorator above def fn is shorthand for fn = decorator(fn).',
      'Always decorate wrapper functions with @functools.wraps(func) to preserve metadata.',
    ],
    conceptMarkdown: `Decorators add cross-cutting behavior—like execution timing, authentication checks, or retry logic—without cluttering a function's core code.\n\nA decorator accepts a function, defines an inner \`wrapper(*args, **kwargs)\` that runs extra logic around calling it, and returns that wrapper.`,
    syntaxExample: `from functools import wraps

def log_call(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        print(f"Calling {func.__name__}{args}")
        return func(*args, **kwargs)
    return wrapper

@log_call
def multiply(a, b):
    return a * b

print("Output:", multiply(6, 7))`,
    pitfalls: [
      {
        title: 'Forgetting to return the inner result from wrapper',
        wrongCode: 'def wrapper(*args):\n    func(*args)  # Result lost -> returns None!',
        rightCode: 'def wrapper(*args, **kwargs):\n    return func(*args, **kwargs)',
        why: 'Always forward and return the wrapped function’s return value.',
      },
      {
        title: 'Omitting @wraps(func)',
        wrongCode: 'def dec(f):\n    def wrapper(*a): return f(*a)\n    return wrapper',
        rightCode: 'def dec(f):\n    @wraps(f)\n    def wrapper(*a, **kw): return f(*a, **kw)\n    return wrapper',
        why: 'Without @wraps, func.__name__ and docstrings get overwritten with "wrapper".',
      },
    ],
    exercise: {
      prompt: 'Which symbol applies a decorator cleanly above a function definition?',
      codeTemplate: '____timer\ndef compute():\n    pass',
      blankPlaceholder: 'symbol',
      acceptedAnswers: ['@'],
      hint: 'Single symbol also used in email addresses.',
      explanation: '@timer applies timer(compute) automatically at definition time.',
    },
    starterCode: `# Topic 18: Python Decorators
import time
from functools import wraps

def measure_time(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = (time.perf_counter() - start) * 1000
        print(f"[{func.__name__}] completed in {elapsed:.3f} ms")
        return result
    return wrapper

@measure_time
def sum_range(n):
    return sum(range(1, n + 1))

print("Sum:", sum_range(50000))
`,
  },
  {
    id: 19,
    title: 'Regular Expressions (re)',
    tier: 'Advanced',
    duration: '18 min',
    xpReward: 100,
    summary: 'Validate emails, extract tokens, and transform structured text using raw regex strings and the re module.',
    keyTakeaways: [
      'Always write patterns with raw strings (r"\\d+") so backslashes are not interpreted by Python.',
      're.search() finds the first match anywhere; re.findall() extracts all matches; re.sub() replaces matches.',
      'Common tokens: \\d (digit), \\w (word char), + (1 or more), * (0 or more), ^/$ (anchors).',
    ],
    conceptMarkdown: `Regular expressions describe search patterns concisely. They shine when validating user input formats, scraping numbers from logs, or redacting sensitive fields.\n\nRemember: \`re.match()\` only checks the very start of the string, whereas \`re.search()\` scans the entire text.`,
    syntaxExample: `import re

log = "Order #4821 shipped to user@college.edu on 2026-11-15"
print("Numbers:", re.findall(r"\\d+", log))
print("Email:", re.search(r"[\\w.-]+@[\\w.-]+\\.\\w+", log).group())`,
    pitfalls: [
      {
        title: 'Forgetting raw string r"..." prefix',
        wrongCode: 're.findall("\\bcat\\b", text)  # \\b becomes backspace!',
        rightCode: 're.findall(r"\\bcat\\b", text)',
        why: 'Raw strings prevent Python from interpreting \\b, \\n, or \\d before regex sees them.',
      },
      {
        title: 'Calling .group() without checking for None',
        wrongCode: 'm = re.search(r"\\d+", "no digits").group()  # AttributeError!',
        rightCode: 'm = re.search(r"\\d+", "no digits")\nif m:\n    print(m.group())',
        why: 're.search() returns None when no match exists.',
      },
    ],
    exercise: {
      prompt: 'Which re function returns a list of ALL non-overlapping matches in a string?',
      codeTemplate: 'digits = re.____(r"\\d+", "A12 B34 C56")',
      blankPlaceholder: 'function name',
      acceptedAnswers: ['findall'],
      hint: '7 letters: find + all.',
      explanation: 're.findall() scans the entire string and returns every match in a list.',
    },
    starterCode: `# Topic 19: Regular Expressions (re)
import re

report = "Contacts: aditya@gndec.ac.in, amit.cse@vtu.in | Roll Nos: 101, 204, 309"

emails = re.findall(r"[\\w.-]+@[\\w.-]+\\.\\w+", report)
rolls = re.findall(r"\\b\\d{3}\\b", report)
masked = re.sub(r"\\b\\d{3}\\b", "XXX", report)

print("Emails found:", emails)
print("Roll numbers:", rolls)
print("Masked text:", masked)
`,
  },
  {
    id: 20,
    title: 'Database Connectivity (sqlite3)',
    tier: 'Advanced',
    duration: '20 min',
    xpReward: 100,
    summary: 'Create relational tables, run parameterized SQL queries safely, and fetch rows with Python’s built-in sqlite3 module.',
    keyTakeaways: [
      'Python ships with sqlite3 built in—no external database server required.',
      'ALWAYS use parameterized placeholders (?) instead of string formatting to prevent SQL injection.',
      'Commit write transactions with conn.commit() or a with conn: context manager.',
    ],
    conceptMarkdown: `SQLite is a lightweight, ACID-compliant SQL engine embedded directly in Python. You can prototype full relational schemas in memory (\`:memory:\`) or on disk.\n\nNever interpolate user input directly into SQL strings—always pass values as a tuple to \`cursor.execute("... WHERE id = ?", (val,))\`.`,
    syntaxExample: `import sqlite3

conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.execute("CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, gpa REAL)")
cur.execute("INSERT INTO students (name, gpa) VALUES (?, ?)", ("Aditya", 9.1))
conn.commit()
print(cur.execute("SELECT * FROM students").fetchall())`,
    pitfalls: [
      {
        title: 'Formatting user input into SQL strings (SQL Injection risk)',
        wrongCode: 'cur.execute(f"SELECT * FROM users WHERE name = \'{name}\'")',
        rightCode: 'cur.execute("SELECT * FROM users WHERE name = ?", (name,))',
        why: 'Parameterized placeholders bind data safely and block SQL injection.',
      },
      {
        title: 'Passing a single value without a 1-tuple comma',
        wrongCode: 'cur.execute("SELECT * FROM users WHERE id = ?", (user_id))  # ValueError!',
        rightCode: 'cur.execute("SELECT * FROM users WHERE id = ?", (user_id,))',
        why: 'The second argument to execute() must be a sequence like a 1-element tuple.',
      },
    ],
    exercise: {
      prompt: 'What placeholder character does Python’s sqlite3 use for safe parameterized queries?',
      codeTemplate: 'cur.execute("SELECT * FROM users WHERE email = ____", (email,))',
      blankPlaceholder: 'character',
      acceptedAnswers: ['?'],
      hint: 'A single punctuation mark used for questions.',
      explanation: 'sqlite3 uses ? placeholders to bind parameters safely.',
    },
    starterCode: `# Topic 20: Database Connectivity (sqlite3)
import sqlite3

with sqlite3.connect(":memory:") as conn:
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            credits INTEGER NOT NULL
        )
    """)
    rows = [("Python Programming", 4), ("Data Structures", 4), ("DBMS", 3)]
    cur.executemany("INSERT INTO courses (title, credits) VALUES (?, ?)", rows)

    print("Courses with 4 credits:")
    for cid, title, credits in cur.execute(
        "SELECT id, title, credits FROM courses WHERE credits = ?", (4,)
    ):
        print(f"  #{cid}: {title} ({credits} credits)")
`,
  },
  {
    id: 21,
    title: 'Working with APIs & JSON',
    tier: 'Advanced',
    duration: '18 min',
    xpReward: 100,
    summary: 'Serialize and parse JSON payloads, navigate nested REST API responses safely, and validate API structures.',
    keyTakeaways: [
      'json.loads() parses a JSON string into Python dicts/lists; json.dumps() serializes Python data to JSON.',
      'REST APIs exchange JSON over HTTP status codes (200 OK, 201 Created, 400 Bad Request, 404 Not Found).',
      'Always handle missing keys defensively with .get() when parsing external API responses.',
    ],
    conceptMarkdown: `Modern software connects services via JSON APIs. Python's built-in \`json\` module bridges JSON text and native Python dictionaries/lists effortlessly.\n\nUse \`indent=2\` in \`json.dumps()\` for readable output, and validate nested keys cleanly before accessing them.`,
    syntaxExample: `import json

payload = '{"student": "Amit", "skills": ["Python", "FastAPI"], "active": true}'
data = json.loads(payload)
print(data["student"], "->", ", ".join(data["skills"]))
print(json.dumps(data, indent=2))`,
    pitfalls: [
      {
        title: 'Confusing json.load() with json.loads()',
        wrongCode: 'json.load(\'{"a": 1}\')  # Expects a file object, not str!',
        rightCode: 'json.loads(\'{"a": 1}\')  # The "s" stands for string',
        why: 'load/dump operate on files; loads/dumps operate on strings.',
      },
      {
        title: 'Using single quotes in raw JSON strings',
        wrongCode: 'json.loads("{\'a\': 1}")  # JSONDecodeError!',
        rightCode: 'json.loads(\'{"a": 1}\')',
        why: 'The JSON standard strictly requires double quotes around keys and strings.',
      },
    ],
    exercise: {
      prompt: 'Fill in the json module function that parses a JSON string into a Python dictionary.',
      codeTemplate: 'obj = json.____(\'{"status": "ok"}\')',
      blankPlaceholder: 'function name',
      acceptedAnswers: ['loads'],
      hint: 'load + s (for string).',
      explanation: 'json.loads() deserializes a JSON-formatted string into Python objects.',
    },
    starterCode: `# Topic 21: Working with APIs & JSON
import json

api_response_text = """
{
  "status": 200,
  "project": "CodePath AI",
  "modules": [
    {"name": "Pyodide Runner", "ready": true},
    {"name": "Visualizer", "ready": true},
    {"name": "AI Tutor", "ready": true}
  ]
}
"""

payload = json.loads(api_response_text)
print(f"Status {payload['status']} — {payload['project']}")
for mod in payload.get("modules", []):
    state = "Ready" if mod.get("ready") else "Pending"
    print(f"  - {mod['name']}: {state}")

summary = {"total_modules": len(payload["modules"]), "ok": True}
print("\\nSerialized JSON:", json.dumps(summary))
`,
  },
  {
    id: 22,
    title: 'Advanced Python Concepts',
    tier: 'Advanced',
    duration: '22 min',
    xpReward: 100,
    summary: 'Write idiomatic Pythonic code with comprehensions, lambda functions, type hints, dataclasses, and custom context managers.',
    keyTakeaways: [
      'List/dict/set comprehensions express map+filter transformations concisely.',
      'Type hints (def add(a: int, b: int) -> int) document contracts for IDEs and static checkers.',
      'Context managers (@contextmanager or __enter__/__exit__) guarantee deterministic setup and teardown.',
    ],
    conceptMarkdown: `Pythonic engineering combines clarity with expressive standard-library tools: comprehensions eliminate boilerplate loops, \`lambda\` creates quick sort keys, type hints make large codebases self-documenting, and \`@contextmanager\` lets you build clean \`with\` blocks in a few lines.`,
    syntaxExample: `from dataclasses import dataclass

@dataclass
class Task:
    title: str
    priority: int

tasks = [Task("Exam Prep", 2), Task("Finish Lab", 1), Task("Mock Interview", 3)]
ordered = sorted(tasks, key=lambda t: t.priority)
titles: list[str] = [t.title for t in ordered]
print(titles)`,
    pitfalls: [
      {
        title: 'Nesting overly complex comprehensions',
        wrongCode: '[f(x,y) for x in a if p(x) for y in b if q(y) if r(x,y)]',
        rightCode: '# Prefer a clear multi-line for loop when logic exceeds one filter',
        why: 'Readability beats cleverness—split dense comprehensions into clean loops.',
      },
      {
        title: 'Assigning a lambda to a variable instead of using def',
        wrongCode: 'square = lambda x: x * x',
        rightCode: 'def square(x: int) -> int:\n    return x * x',
        why: 'PEP 8 recommends def for named functions so tracebacks show clear function names.',
      },
    ],
    exercise: {
      prompt: 'Complete the list comprehension to produce squares of even numbers from 0 to 9.',
      codeTemplate: 'even_sq = [x * x ____ x in range(10) if x % 2 == 0]',
      blankPlaceholder: 'keyword',
      acceptedAnswers: ['for'],
      hint: '3-letter iteration keyword inside a comprehension.',
      explanation: 'Comprehensions follow [expression for item in iterable if condition].',
    },
    starterCode: `# Topic 22: Advanced Python Concepts
from contextlib import contextmanager
from dataclasses import dataclass

@dataclass
class Problem:
    name: str
    points: int

@contextmanager
def section(label: str):
    print(f"=== Start: {label} ===")
    yield
    print(f"=== End: {label} ===")

problems: list[Problem] = [
    Problem("Two Sum", 20),
    Problem("LRU Cache", 50),
    Problem("Binary Search", 30),
]

with section("Pythonic Pipeline"):
    ranked = sorted(problems, key=lambda p: p.points, reverse=True)
    score_map: dict[str, int] = {p.name: p.points for p in ranked if p.points >= 25}
    print("High-value problems:", score_map)
`,
  },
];
