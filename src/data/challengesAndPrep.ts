export type GameModeId =
  | 'predict_output'
  | 'find_error'
  | 'complete_code'
  | 'loop_challenge'
  | 'variable_challenge'
  | 'debugging_challenge';

export interface GameQuestion {
  id: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  xp: number;
  prompt: string;
  code: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GameMode {
  id: GameModeId;
  name: string;
  tagline: string;
  guestAllowed: boolean;
  guestQuestionLimit: number;
  questions: GameQuestion[];
}

export const CODE_GAMES: GameMode[] = [
  {
    id: 'predict_output',
    name: 'Predict the Output',
    tagline: 'Trace Python code mentally and pick the exact console output.',
    guestAllowed: true,
    guestQuestionLimit: 2,
    questions: [
      {
        id: 'po_1',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'What does this snippet print?',
        code: `x = 10\ny = 3\nprint(x // y, x % y)`,
        options: ['3.33 1', '3 1', '3 3', '4 1'],
        correctIndex: 1,
        explanation: '10 // 3 performs floor division (3) and 10 % 3 returns the remainder (1).',
      },
      {
        id: 'po_2',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'What is printed by this string slice?',
        code: `word = "CodePath"\nprint(word[0:4] + word[-2:])`,
        options: ['CodePa', 'CodeTh', 'Codeth', 'Codeat'],
        correctIndex: 2,
        explanation: 'word[0:4] is "Code" and word[-2:] is "th" (lowercase), yielding "Codeth".',
      },
      {
        id: 'po_3',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'What does the following list aliasing snippet output?',
        code: `a = [1, 2, 3]\nb = a\nb.append(4)\nprint(len(a), len(b))`,
        options: ['3 4', '4 4', '3 3', 'Error'],
        correctIndex: 1,
        explanation: 'b = a points both variables to the exact same list object, so both have length 4.',
      },
      {
        id: 'po_4',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'What is printed when this comprehension runs?',
        code: `nums = [n * 2 for n in range(1, 5) if n % 2 != 0]\nprint(nums)`,
        options: ['[2, 4, 6, 8]', '[2, 6]', '[1, 3]', '[4, 8]'],
        correctIndex: 1,
        explanation: 'range(1, 5) yields 1, 2, 3, 4. Odd values are 1 and 3; doubled they become [2, 6].',
      },
      {
        id: 'po_5',
        difficulty: 'Hard',
        xp: 25,
        prompt: 'What does this default-argument function print on the second call?',
        code: `def add(val, bucket=[]):\n    bucket.append(val)\n    return bucket\n\nadd(1)\nprint(add(2))`,
        options: ['[2]', '[1, 2]', '[2, 1]', 'None'],
        correctIndex: 1,
        explanation: 'Default mutable arguments are created once at definition time, so [1] persists into the second call.',
      },
    ],
  },
  {
    id: 'find_error',
    name: 'Find the Error',
    tagline: 'Spot the exact bug or exception hidden in broken Python snippets.',
    guestAllowed: true,
    guestQuestionLimit: 2,
    questions: [
      {
        id: 'fe_1',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'Which exception occurs when running this code?',
        code: `age = 20\nprint("Age is: " + age)`,
        options: ['SyntaxError', 'TypeError', 'ValueError', 'NameError'],
        correctIndex: 1,
        explanation: 'You cannot concatenate str and int with +; Python raises TypeError.',
      },
      {
        id: 'fe_2',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'Why does this code fail?',
        code: `if score >= 50\n    print("Pass")`,
        options: ['Missing parentheses around score >= 50', 'Missing colon (:) after the if condition', 'score must be a float', 'print needs a semicolon'],
        correctIndex: 1,
        explanation: 'Python requires a colon (:) at the end of if, elif, else, for, while, and def headers.',
      },
      {
        id: 'fe_3',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'What exception will line 2 raise?',
        code: `coords = (10, 20)\ncoords[0] = 99`,
        options: ['IndexError', 'KeyError', 'TypeError', 'AttributeError'],
        correctIndex: 2,
        explanation: 'Tuples are immutable, so item assignment raises TypeError.',
      },
      {
        id: 'fe_4',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'Which line causes a runtime KeyError?',
        code: `user = {"name": "Amit"}\nprint(user.get("age", 20))\nprint(user["email"])`,
        options: ['Line 1', 'Line 2', 'Line 3', 'No error'],
        correctIndex: 2,
        explanation: 'user.get("age", 20) safely returns 20, whereas user["email"] raises KeyError.',
      },
      {
        id: 'fe_5',
        difficulty: 'Hard',
        xp: 25,
        prompt: 'Why does this class method fail when called as c.inc()?',
        code: `class Counter:\n    def __init__(self):\n        self.n = 0\n    def inc():\n        self.n += 1`,
        options: ['__init__ cannot set self.n', 'inc() is missing the self parameter', 'Classes cannot use +=', 'Counter needs inheritance'],
        correctIndex: 1,
        explanation: 'Instance methods must declare self as their first parameter; otherwise TypeError is raised.',
      },
    ],
  },
  {
    id: 'complete_code',
    name: 'Complete the Code',
    tagline: 'Choose the right Python expression to complete working algorithms.',
    guestAllowed: false,
    guestQuestionLimit: 0,
    questions: [
      {
        id: 'cc_1',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'Complete the code to reverse the string s.',
        code: `s = "Python"\nrev = ____\nprint(rev)  # nohtyP`,
        options: ['s.reverse()', 's[::-1]', 'reverse(s)', 's[-1:0]'],
        correctIndex: 1,
        explanation: 'Slicing with step -1 (s[::-1]) returns a reversed copy of any sequence.',
      },
      {
        id: 'cc_2',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'Fill in the blank to remove duplicates from nums.',
        code: `nums = [1, 2, 2, 3, 1]\nunique = list(____(nums))`,
        options: ['dict', 'tuple', 'set', 'unique'],
        correctIndex: 2,
        explanation: 'Converting a list to a set removes all duplicate elements.',
      },
      {
        id: 'cc_3',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'Complete the frequency counter safely.',
        code: `counts = {}\nfor ch in "banana":\n    counts[ch] = ____ + 1`,
        options: ['counts[ch]', 'counts.get(ch, 0)', 'counts.pop(ch, 0)', 'counts.find(ch)'],
        correctIndex: 1,
        explanation: 'counts.get(ch, 0) returns 0 the first time a character is seen.',
      },
      {
        id: 'cc_4',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'Sort students by score descending.',
        code: `students = [("A", 70), ("B", 95), ("C", 85)]\nranked = sorted(students, ____, reverse=True)`,
        options: ['key=lambda x: x[1]', 'key=x[1]', 'sort=1', 'by=lambda x: x[0]'],
        correctIndex: 0,
        explanation: 'Pass key=lambda x: x[1] so sorted() compares each tuple’s score.',
      },
      {
        id: 'cc_5',
        difficulty: 'Hard',
        xp: 25,
        prompt: 'Complete the generator that yields squares lazily.',
        code: `def gen_squares(n):\n    for i in range(n):\n        ____ i * i`,
        options: ['return', 'emit', 'yield', 'pass'],
        correctIndex: 2,
        explanation: 'yield turns the function into a lazy generator.',
      },
    ],
  },
  {
    id: 'loop_challenge',
    name: 'Loop Challenge',
    tagline: 'Master range bounds, nested loops, break, and continue behavior.',
    guestAllowed: false,
    guestQuestionLimit: 0,
    questions: [
      {
        id: 'lc_1',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'How many times does "Hi" print?',
        code: `for i in range(2, 10, 3):\n    print("Hi")`,
        options: ['2', '3', '4', '8'],
        correctIndex: 1,
        explanation: 'range(2, 10, 3) produces 2, 5, 8 — exactly 3 iterations.',
      },
      {
        id: 'lc_2',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'What is the final value of total?',
        code: `total = 0\nfor n in range(1, 6):\n    if n == 3:\n        continue\n    total += n`,
        options: ['15', '12', '3', '6'],
        correctIndex: 1,
        explanation: '1 + 2 + 4 + 5 = 12 because continue skips 3.',
      },
      {
        id: 'lc_3',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'What does this loop print?',
        code: `for n in [2, 4, 6, 7, 8]:\n    if n % 2 != 0:\n        break\n    print(n, end=" ")`,
        options: ['2 4 6', '2 4 6 8', '7', '2 4 6 7'],
        correctIndex: 0,
        explanation: 'The loop prints 2, 4, 6 and immediately exits when it encounters 7.',
      },
      {
        id: 'lc_4',
        difficulty: 'Hard',
        xp: 25,
        prompt: 'When does a Python for-else block execute its else clause?',
        code: `for x in [2, 4, 6]:\n    if x == 5:\n        break\nelse:\n    print("Not found")`,
        options: ['Always after the loop', 'Only if the loop finished without hitting break', 'Only if the list is empty', 'SyntaxError: for cannot have else'],
        correctIndex: 1,
        explanation: 'A loop’s else block runs only when the loop completes normally without executing break.',
      },
      {
        id: 'lc_5',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'How many total stars are printed?',
        code: `for i in range(1, 4):\n    for j in range(i):\n        print("*", end="")`,
        options: ['3', '6', '9', '10'],
        correctIndex: 1,
        explanation: '1 + 2 + 3 = 6 stars printed across the nested iterations.',
      },
    ],
  },
  {
    id: 'variable_challenge',
    name: 'Variable Challenge',
    tagline: 'Test your grasp of types, mutability, truthiness, and LEGB scope.',
    guestAllowed: false,
    guestQuestionLimit: 0,
    questions: [
      {
        id: 'vc_1',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'What is type((5)) in Python?',
        code: `val = (5)\nprint(type(val).__name__)`,
        options: ['tuple', 'int', 'list', 'set'],
        correctIndex: 1,
        explanation: 'Without a trailing comma, (5) is just the integer 5.',
      },
      {
        id: 'vc_2',
        difficulty: 'Easy',
        xp: 15,
        prompt: 'What is the output of bool([]) and bool("False")?',
        code: `print(bool([]), bool("False"))`,
        options: ['False False', 'False True', 'True False', 'True True'],
        correctIndex: 1,
        explanation: 'An empty list is falsy (False), while any non-empty string—even "False"—is truthy (True).',
      },
      {
        id: 'vc_3',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'What does this scope snippet print?',
        code: `x = 10\ndef change():\n    x = 50\nchange()\nprint(x)`,
        options: ['50', '10', 'None', 'UnboundLocalError'],
        correctIndex: 1,
        explanation: 'Assigning x = 50 creates a local variable inside change(); the global x remains 10.',
      },
      {
        id: 'vc_4',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'What are the values of a, b, c after unpacking?',
        code: `a, *b, c = [10, 20, 30, 40, 50]\nprint(b)`,
        options: ['20', '[20, 30, 40]', '(20, 30, 40)', 'SyntaxError'],
        correctIndex: 1,
        explanation: 'Starred unpacking captures all middle elements into a list: [20, 30, 40].',
      },
      {
        id: 'vc_5',
        difficulty: 'Hard',
        xp: 25,
        prompt: 'What is printed for == vs is?',
        code: `a = [1, 2]\nb = [1, 2]\nprint(a == b, a is b)`,
        options: ['True True', 'True False', 'False True', 'False False'],
        correctIndex: 1,
        explanation: '== checks value equality (True); is checks whether both names point to the same object in memory (False).',
      },
    ],
  },
  {
    id: 'debugging_challenge',
    name: 'Debugging Challenge',
    tagline: 'Diagnose subtle logical bugs and pick the cleanest fix.',
    guestAllowed: false,
    guestQuestionLimit: 0,
    questions: [
      {
        id: 'dc_1',
        difficulty: 'Easy',
        xp: 20,
        prompt: 'This function always prints None instead of the sorted list. Why?',
        code: `nums = [4, 1, 3]\nresult = nums.sort()\nprint(result)`,
        options: ['Use sorted(nums) instead of nums.sort()', 'sort() only works on strings', 'nums must be a tuple', 'Add reverse=True'],
        correctIndex: 0,
        explanation: 'list.sort() sorts in place and returns None; use sorted(nums) to return a new list.',
      },
      {
        id: 'dc_2',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'Why does this loop skip checking element 4?',
        code: `nums = [2, 4, 6]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)\nprint(nums)  # Prints [4]!`,
        options: ['remove() only deletes index 0', 'Mutating a list while iterating shifts indices', '4 % 2 is not 0', 'print runs before the loop'],
        correctIndex: 1,
        explanation: 'Removing elements shifts subsequent items left; iterate over a copy or use a list comprehension.',
      },
      {
        id: 'dc_3',
        difficulty: 'Medium',
        xp: 20,
        prompt: 'Why does average([10, 20]) return 20.0 instead of 15.0?',
        code: `def average(vals):\n    return sum(vals) / len(vals) + 5 if False else vals[0] + vals[1] / 2`,
        options: ['Division / has higher precedence than +', 'sum() ignores index 0', 'len() returns 1', 'if False runs the first branch'],
        correctIndex: 0,
        explanation: 'vals[0] + vals[1] / 2 evaluates as 10 + (20 / 2) = 20.0; parentheses (vals[0] + vals[1]) / 2 are needed.',
      },
      {
        id: 'dc_4',
        difficulty: 'Hard',
        xp: 25,
        prompt: 'This check always prints "Admin!" even for role="guest". Why?',
        code: `role = "guest"\nif role == "admin" or "owner":\n    print("Admin!")`,
        options: ['or is invalid with strings', '"owner" is a non-empty string, which is always truthy', 'role must be uppercase', 'Missing parentheses around role'],
        correctIndex: 1,
        explanation: 'Python parses it as (role == "admin") or ("owner"). Write role in ("admin", "owner") instead.',
      },
      {
        id: 'dc_5',
        difficulty: 'Hard',
        xp: 25,
        prompt: 'Why does this generator return an empty list on the second print?',
        code: `evens = (x for x in range(6) if x % 2 == 0)\nprint(sum(evens))\nprint(list(evens))`,
        options: ['sum() consumes and exhausts the generator', 'list() does not accept generators', 'range(6) has no even numbers', 'Generators only work with strings'],
        correctIndex: 0,
        explanation: 'Generators are single-pass iterators; sum(evens) consumes all items, leaving evens empty.',
      },
    ],
  },
];

export interface PracticeMCQ {
  id: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  question: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PRACTICE_MCQS: PracticeMCQ[] = [
  // Easy (8)
  {
    id: 'mcq_1',
    difficulty: 'Easy',
    topic: 'Operators',
    question: 'What is the result of 2 ** 3 ** 2 in Python?',
    options: ['64', '512', '36', '12'],
    correctIndex: 1,
    explanation: 'Exponentiation (**) is right-associative: 2 ** (3 ** 2) = 2 ** 9 = 512.',
  },
  {
    id: 'mcq_2',
    difficulty: 'Easy',
    topic: 'Data Types',
    question: 'Which of the following creates an empty set in Python?',
    options: ['{}', '[]', 'set()', 'empty_set()'],
    correctIndex: 2,
    explanation: '{} creates an empty dictionary; set() creates an empty set.',
  },
  {
    id: 'mcq_3',
    difficulty: 'Easy',
    topic: 'Strings',
    question: 'What does "python".capitalize() return?',
    options: ['PYTHON', 'Python', 'pYTHON', 'python'],
    correctIndex: 1,
    explanation: 'capitalize() uppercases the first character and lowercases the rest.',
  },
  {
    id: 'mcq_4',
    difficulty: 'Easy',
    topic: 'Loops',
    question: 'What values does list(range(3)) contain?',
    options: ['[1, 2, 3]', '[0, 1, 2]', '[0, 1, 2, 3]', '[3]'],
    correctIndex: 1,
    explanation: 'range(3) starts at 0 by default and stops before 3: [0, 1, 2].',
  },
  {
    id: 'mcq_5',
    difficulty: 'Easy',
    topic: 'Lists',
    question: 'Which method adds a single item to the end of a list?',
    options: ['push()', 'add()', 'append()', 'insert_end()'],
    correctIndex: 2,
    explanation: 'list.append(item) adds a single element to the end of a list.',
  },
  {
    id: 'mcq_6',
    difficulty: 'Easy',
    topic: 'Conditionals',
    question: 'Which keyword is used for "else if" in Python?',
    options: ['elseif', 'elif', 'else if', 'elsif'],
    correctIndex: 1,
    explanation: 'Python uses elif for chained conditional checks.',
  },
  {
    id: 'mcq_7',
    difficulty: 'Easy',
    topic: 'Tuples',
    question: 'Which statement about Python tuples is true?',
    options: ['Tuples are mutable', 'Tuples cannot store mixed types', 'Tuples are immutable', 'Tuples do not support indexing'],
    correctIndex: 2,
    explanation: 'Tuples are ordered and immutable once created.',
  },
  {
    id: 'mcq_8',
    difficulty: 'Easy',
    topic: 'Dictionaries',
    question: 'How do you safely read key "age" from dict d with fallback 0?',
    options: ['d["age", 0]', 'd.get("age", 0)', 'd.fetch("age", 0)', 'd.find("age", 0)'],
    correctIndex: 1,
    explanation: 'dict.get(key, default) returns the default value when the key is absent.',
  },

  // Medium (8)
  {
    id: 'mcq_9',
    difficulty: 'Medium',
    topic: 'Strings',
    question: 'What is the output of "-".join(["2026", "05", "10"])?',
    options: ['2026-05-10', '-2026-05-10-', '["2026-05-10"]', 'TypeError'],
    correctIndex: 0,
    explanation: 'str.join() inserts the separator strictly between consecutive string elements.',
  },
  {
    id: 'mcq_10',
    difficulty: 'Medium',
    topic: 'Functions',
    question: 'What does a Python function return if it has no return statement?',
    options: ['0', 'False', 'None', '""'],
    correctIndex: 2,
    explanation: 'Every Python function implicitly returns None unless another value is returned.',
  },
  {
    id: 'mcq_11',
    difficulty: 'Medium',
    topic: 'Sets',
    question: 'What is {1, 2, 3} & {2, 3, 4}?',
    options: ['{1, 2, 3, 4}', '{2, 3}', '{1, 4}', '{1}'],
    correctIndex: 1,
    explanation: 'The & operator computes set intersection—elements common to both sets.',
  },
  {
    id: 'mcq_12',
    difficulty: 'Medium',
    topic: 'File Handling',
    question: 'Why is `with open("a.txt") as f:` preferred over `f = open("a.txt")`?',
    options: ['It reads files 10x faster', 'It automatically closes the file even if an exception occurs', 'It encrypts file contents', 'It converts text to JSON'],
    correctIndex: 1,
    explanation: 'The context manager invokes f.__exit__() automatically, guaranteeing file closure.',
  },
  {
    id: 'mcq_13',
    difficulty: 'Medium',
    topic: 'Exceptions',
    question: 'In try / except / else / finally, when does the else block run?',
    options: ['Always', 'Only when an exception is caught', 'Only when the try block succeeds without exceptions', 'Never in Python 3'],
    correctIndex: 2,
    explanation: 'The else clause executes strictly if no exception was raised in try.',
  },
  {
    id: 'mcq_14',
    difficulty: 'Medium',
    topic: 'OOP',
    question: 'What does super() do inside a subclass method?',
    options: ['Deletes the parent class', 'Calls methods from the parent/superclass cleanly', 'Makes attributes private', 'Converts a class into a module'],
    correctIndex: 1,
    explanation: 'super() returns a proxy object that delegates method calls to the parent class in MRO order.',
  },
  {
    id: 'mcq_15',
    difficulty: 'Medium',
    topic: 'Built-ins',
    question: 'What does zip([1, 2, 3], ["a", "b"]) produce when converted to a list?',
    options: ['[(1, "a"), (2, "b"), (3, None)]', '[(1, "a"), (2, "b")]', 'ValueError', '[1, "a", 2, "b"]'],
    correctIndex: 1,
    explanation: 'zip() stops as soon as the shortest input iterable is exhausted.',
  },
  {
    id: 'mcq_16',
    difficulty: 'Medium',
    topic: 'Variables',
    question: 'What is the output of this code?',
    code: `a = [1, 2]\nb = a[:]\nb.append(3)\nprint(a)`,
    options: ['[1, 2, 3]', '[1, 2]', '[3]', 'Error'],
    correctIndex: 1,
    explanation: 'a[:] creates a shallow copy of the list, so mutating b does not change a.',
  },

  // Hard (8)
  {
    id: 'mcq_17',
    difficulty: 'Hard',
    topic: 'Generators',
    question: 'What is the primary memory advantage of `(x*x for x in range(10**7))` over `[x*x for x in range(10**7)]`?',
    options: ['Uses O(1) constant memory by computing lazily', 'Runs on GPU automatically', 'Allows random indexing by position', 'Caches values to disk'],
    correctIndex: 0,
    explanation: 'Generator expressions yield one item at a time instead of allocating a 10-million-element list.',
  },
  {
    id: 'mcq_18',
    difficulty: 'Hard',
    topic: 'Decorators',
    question: 'Why should decorators use `@functools.wraps(func)` on their inner wrapper?',
    options: ['To speed up recursion', 'To preserve the wrapped function’s __name__ and docstring', 'To make arguments immutable', 'To allow async execution'],
    correctIndex: 1,
    explanation: '@wraps copies metadata (__name__, __doc__, __wrapped__) from the original function onto the wrapper.',
  },
  {
    id: 'mcq_19',
    difficulty: 'Hard',
    topic: 'Regex',
    question: 'What is the difference between re.match() and re.search()?',
    options: ['No difference', 're.match() checks only at the start of the string; re.search() scans anywhere', 're.search() returns all matches', 're.match() is case-insensitive'],
    correctIndex: 1,
    explanation: 're.match() anchors at index 0, while re.search() locates the first match anywhere in the string.',
  },
  {
    id: 'mcq_20',
    difficulty: 'Hard',
    topic: 'SQLite',
    question: 'Which sqlite3 query safely prevents SQL injection?',
    options: [
      'cur.execute(f"SELECT * FROM users WHERE email=\'{e}\'")',
      'cur.execute("SELECT * FROM users WHERE email=" + e)',
      'cur.execute("SELECT * FROM users WHERE email = ?", (e,))',
      'cur.execute("SELECT * FROM users WHERE email = %s" % e)',
    ],
    correctIndex: 2,
    explanation: 'Parameterized queries with ? bind values separately from SQL syntax.',
  },
  {
    id: 'mcq_21',
    difficulty: 'Hard',
    topic: 'Scope',
    question: 'What order does Python use to resolve variable names (LEGB)?',
    options: ['Local → Enclosing → Global → Built-in', 'Local → External → Global → Base', 'Library → Enclosing → Global → Built-in', 'Global → Local → Enclosing → Built-in'],
    correctIndex: 0,
    explanation: 'LEGB stands for Local, Enclosing (nested functions), Global (module), and Built-in.',
  },
  {
    id: 'mcq_22',
    difficulty: 'Hard',
    topic: 'JSON',
    question: 'Which Python function serializes a dict directly into a JSON string?',
    options: ['json.parse()', 'json.dumps()', 'json.loads()', 'json.stringify()'],
    correctIndex: 1,
    explanation: 'json.dumps() converts Python objects to a JSON-formatted string.',
  },
  {
    id: 'mcq_23',
    difficulty: 'Hard',
    topic: 'Advanced',
    question: 'What happens when a mutable object is used as a dictionary key?',
    options: ['Python freezes it automatically', 'Raises TypeError: unhashable type', 'Converts it to a string', 'Works only in Python 3.12+'],
    correctIndex: 1,
    explanation: 'Dictionary keys must implement a stable __hash__, which mutable lists/dicts intentionally omit.',
  },
  {
    id: 'mcq_24',
    difficulty: 'Hard',
    topic: 'Recursion',
    question: 'What is the time complexity of naive recursive Fibonacci without memoization?',
    options: ['O(n)', 'O(n log n)', 'O(2^n)', 'O(log n)'],
    correctIndex: 2,
    explanation: 'Each call branches into two overlapping calls, creating exponential O(2^n) work unless memoized.',
  },
];

export type InterviewCategory =
  | 'Basic Python'
  | 'Intermediate'
  | 'Advanced'
  | 'Coding Problems';

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  question: string;
  tags: string[];
  answer: string;
  codeSnippet?: string;
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // Basic Python (6)
  {
    id: 'iq_1',
    category: 'Basic Python',
    question: 'What is the difference between a list and a tuple in Python?',
    tags: ['lists', 'tuples', 'mutability'],
    answer: 'Lists are mutable (items can be added, removed, or changed) and use square brackets []. Tuples are immutable, use parentheses (), consume less memory, and can be used as dictionary keys if all elements are hashable.',
    codeSnippet: `my_list = [1, 2, 3]\nmy_list.append(4)       # Valid\nmy_tuple = (1, 2, 3)    # Immutable & hashable`,
  },
  {
    id: 'iq_2',
    category: 'Basic Python',
    question: 'Explain the difference between == and is.',
    tags: ['operators', 'identity', 'memory'],
    answer: '== compares values (calls __eq__), while is compares object identity (whether both references point to the exact same object in memory). Always use `is None` for None checks.',
    codeSnippet: `a = [1, 2]\nb = [1, 2]\nprint(a == b)  # True (same content)\nprint(a is b)  # False (distinct objects)`,
  },
  {
    id: 'iq_3',
    category: 'Basic Python',
    question: 'How is Python memory managed and garbage collected?',
    tags: ['memory', 'gc', 'internals'],
    answer: 'CPython uses primary reference counting (deallocating objects as soon as their reference count drops to 0) combined with a cyclic garbage collector that periodically cleans up reference cycles.',
  },
  {
    id: 'iq_4',
    category: 'Basic Python',
    question: 'What are mutable vs immutable types in Python?',
    tags: ['types', 'mutability'],
    answer: 'Immutable types cannot change after creation: int, float, bool, str, tuple, frozenset. Mutable types can be modified in place: list, dict, set, bytearray, and custom class instances.',
  },
  {
    id: 'iq_5',
    category: 'Basic Python',
    question: 'What is the difference between / and // operators?',
    tags: ['operators', 'math'],
    answer: '/ always performs floating-point true division (7 / 2 == 3.5), while // performs floor division that rounds down toward negative infinity (7 // 2 == 3, -7 // 2 == -4).',
  },
  {
    id: 'iq_6',
    category: 'Basic Python',
    question: 'What does negative indexing do in Python sequences?',
    tags: ['strings', 'lists', 'slicing'],
    answer: 'Negative indices count backward from the end of the sequence: -1 refers to the last element, -2 to the second-to-last, making tail access clean without computing len(seq) - 1.',
  },

  // Intermediate (6)
  {
    id: 'iq_7',
    category: 'Intermediate',
    question: 'Explain *args and **kwargs in function definitions.',
    tags: ['functions', 'parameters'],
    answer: '*args collects extra positional arguments into a tuple, while **kwargs collects extra keyword arguments into a dictionary. They allow writing flexible wrapper and utility functions.',
    codeSnippet: `def log_event(event, *args, **kwargs):\n    print(event, args, kwargs)\n\nlog_event("click", 10, 20, user="amit")`,
  },
  {
    id: 'iq_8',
    category: 'Intermediate',
    question: 'What is the difference between shallow copy and deep copy?',
    tags: ['copy', 'lists', 'memory'],
    answer: 'A shallow copy (list.copy() or copy.copy()) creates a new outer container but still shares references to nested mutable objects. copy.deepcopy() recursively duplicates all nested objects.',
    codeSnippet: `import copy\norig = [[1, 2], [3, 4]]\ndeep = copy.deepcopy(orig)\ndeep[0].append(99)  # orig stays unchanged`,
  },
  {
    id: 'iq_9',
    category: 'Intermediate',
    question: 'Why are mutable default arguments considered a bug pattern?',
    tags: ['functions', 'pitfalls'],
    answer: 'Default parameter expressions are evaluated once when the def statement executes, not on each function call. Use None as the default and instantiate a fresh list/dict inside the function.',
  },
  {
    id: 'iq_10',
    category: 'Intermediate',
    question: 'Explain Python’s LEGB scope resolution rule.',
    tags: ['scope', 'closures'],
    answer: 'Python searches for variable names in four scopes in strict order: Local (inside current function), Enclosing (outer nested functions), Global (module level), and Built-in (len, print, etc.).',
  },
  {
    id: 'iq_11',
    category: 'Intermediate',
    question: 'What is the purpose of if __name__ == "__main__":?',
    tags: ['modules', 'scripts'],
    answer: 'When a file runs directly, Python sets __name__ to "__main__". When imported as a module, __name__ is the module name. This guard prevents demo/test code from executing on import.',
  },
  {
    id: 'iq_12',
    category: 'Intermediate',
    question: 'How do @classmethod and @staticmethod differ from regular instance methods?',
    tags: ['oop', 'methods'],
    answer: 'Instance methods receive self (the object), @classmethod receives cls (the class—ideal for alternative constructors), and @staticmethod receives neither (a namespaced helper function).',
  },

  // Advanced (6)
  {
    id: 'iq_13',
    category: 'Advanced',
    question: 'How do Python generators work under the hood?',
    tags: ['generators', 'yield', 'memory'],
    answer: 'Calling a function with yield returns a generator object without running its body. Each next() call runs until the next yield, suspends the frame (keeping local variables and instruction pointer), and returns the yielded value.',
  },
  {
    id: 'iq_14',
    category: 'Advanced',
    question: 'What is a Python decorator and how do you write one properly?',
    tags: ['decorators', 'higher-order'],
    answer: 'A decorator is a callable that takes a function and returns a wrapped version with extended behavior. Always apply @functools.wraps(func) so introspection metadata is preserved.',
    codeSnippet: `from functools import wraps\ndef trace(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper`,
  },
  {
    id: 'iq_15',
    category: 'Advanced',
    question: 'What is the GIL (Global Interpreter Lock) in CPython?',
    tags: ['concurrency', 'threading', 'internals'],
    answer: 'The GIL is a mutex allowing only one thread to execute Python bytecode at a time in standard CPython. Use threading/asyncio for I/O-bound workloads and multiprocessing for CPU-bound parallelism.',
  },
  {
    id: 'iq_16',
    category: 'Advanced',
    question: 'How do context managers work?',
    tags: ['with', 'resources'],
    answer: 'Objects implementing __enter__() and __exit__(exc_type, exc_val, exc_tb) support the with statement. __exit__ runs deterministically when leaving the block, ensuring files, locks, or DB connections close cleanly.',
  },
  {
    id: 'iq_17',
    category: 'Advanced',
    question: 'What is Method Resolution Order (MRO) in multiple inheritance?',
    tags: ['oop', 'inheritance'],
    answer: 'Python uses C3 linearization to compute a deterministic order (Class.__mro__) in which base classes are searched for attributes and super() calls, avoiding the diamond problem.',
  },
  {
    id: 'iq_18',
    category: 'Advanced',
    question: 'When should you prefer dataclasses over regular classes?',
    tags: ['dataclasses', 'typing'],
    answer: '@dataclass automatically generates __init__, __repr__, and __eq__ from typed fields, eliminating boilerplate for data-holding objects while keeping full class flexibility.',
  },

  // Coding Problems (6)
  {
    id: 'iq_19',
    category: 'Coding Problems',
    question: 'Two Sum: Return indices of two numbers that add up to target in O(n) time.',
    tags: ['hash-map', 'arrays', 'placements'],
    answer: 'Iterate once while storing seen value -> index in a dictionary. For each number, check if (target - num) already exists in the map.',
    codeSnippet: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        need = target - n\n        if need in seen:\n            return [seen[need], i]\n        seen[n] = i\n    return []`,
  },
  {
    id: 'iq_20',
    category: 'Coding Problems',
    question: 'Check if two strings are anagrams of each other.',
    tags: ['strings', 'Counter', 'hashing'],
    answer: 'Use collections.Counter (O(n) time) to compare character frequencies after normalizing case and whitespace.',
    codeSnippet: `from collections import Counter\ndef is_anagram(a: str, b: str) -> bool:\n    return Counter(a.lower().replace(" ", "")) == Counter(b.lower().replace(" ", ""))`,
  },
  {
    id: 'iq_21',
    category: 'Coding Problems',
    question: 'Find the first non-repeating character in a string.',
    tags: ['strings', 'dict'],
    answer: 'Count frequencies in one pass with Counter, then scan the string in order and return the first character with count 1.',
    codeSnippet: `from collections import Counter\ndef first_unique(s: str):\n    freq = Counter(s)\n    for ch in s:\n        if freq[ch] == 1:\n            return ch\n    return None`,
  },
  {
    id: 'iq_22',
    category: 'Coding Problems',
    question: 'Check if a string of brackets (), [], {} is balanced.',
    tags: ['stack', 'placements'],
    answer: 'Push opening brackets onto a list stack; when seeing a closing bracket, verify the top of the stack matches its pair.',
    codeSnippet: `def is_valid_brackets(s: str) -> bool:\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in s:\n        if ch in pairs.values():\n            stack.append(ch)\n        elif ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n    return not stack`,
  },
  {
    id: 'iq_23',
    category: 'Coding Problems',
    question: 'Remove duplicates from a list while preserving original order.',
    tags: ['lists', 'dict'],
    answer: 'Since Python 3.7+ dictionaries preserve insertion order, list(dict.fromkeys(items)) deduplicates in O(n) while keeping order intact.',
    codeSnippet: `def dedupe_keep_order(items):\n    return list(dict.fromkeys(items))`,
  },
  {
    id: 'iq_24',
    category: 'Coding Problems',
    question: 'Flatten a nested list of arbitrary depth recursively.',
    tags: ['recursion', 'generators'],
    answer: 'Yield items recursively whenever an element is a list, otherwise yield the element itself.',
    codeSnippet: `def flatten(nested):\n    for item in nested:\n        if isinstance(item, list):\n            yield from flatten(item)\n        else:\n            yield item`,
  },
];

export interface CareerTrack {
  id: string;
  title: string;
  guestAllowed: boolean;
  overview: string;
  steps: { phase: string; focus: string }[];
  technologies: string[];
  projectIdeas: string[];
  possibleRoles: string[];
}

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'web_dev',
    title: 'Web Development',
    guestAllowed: true,
    overview: 'Build full-stack web applications, REST/GraphQL APIs, and scalable server backends using Python’s mature web frameworks alongside modern frontend tools.',
    steps: [
      { phase: '1. HTTP & Web Fundamentals', focus: 'Understand HTTP methods, status codes, JSON, HTML/CSS, and relational SQL basics.' },
      { phase: '2. Pick a Python Web Framework', focus: 'Build REST APIs with FastAPI (modern async + Pydantic) or full-featured apps with Django.' },
      { phase: '3. Databases & Authentication', focus: 'Use PostgreSQL/SQLite with SQLAlchemy or Django ORM, plus secure password hashing and session auth.' },
      { phase: '4. Testing & Deployment', focus: 'Write automated tests with pytest, containerize with Docker, and deploy to cloud platforms.' },
    ],
    technologies: ['FastAPI', 'Django', 'Flask', 'SQLAlchemy', 'PostgreSQL', 'Pydantic', 'pytest', 'Docker'],
    projectIdeas: [
      'Campus Notes & Past-Papers Portal with user accounts and search',
      'URL Shortener & Click Analytics REST API with FastAPI + SQLite',
      'Issue Tracker Kanban Board with role-based permissions',
    ],
    possibleRoles: ['Junior Python Backend Developer', 'Full-Stack Web Developer', 'API Engineer'],
  },
  {
    id: 'ai_ml',
    title: 'AI & Machine Learning',
    guestAllowed: true,
    overview: 'Python is the primary language of modern machine learning, deep learning, and applied generative AI—powering everything from tabular models to neural networks.',
    steps: [
      { phase: '1. Numerical Foundations', focus: 'Master NumPy arrays, vectorized operations, Pandas DataFrames, and core linear algebra/probability.' },
      { phase: '2. Classical Machine Learning', focus: 'Train regression, classification, and clustering models with scikit-learn and evaluate with cross-validation.' },
      { phase: '3. Deep Learning', focus: 'Build neural networks, CNNs, and transformers using PyTorch or TensorFlow/Keras.' },
      { phase: '4. Applied LLM Engineering', focus: 'Build retrieval-augmented apps (RAG), structured tool-calling agents, and evaluation pipelines.' },
    ],
    technologies: ['NumPy', 'Pandas', 'scikit-learn', 'PyTorch', 'Hugging Face', 'Jupyter', 'OpenCV'],
    projectIdeas: [
      'Student Exam Performance Predictor using scikit-learn pipelines',
      'Handwritten Digit or Plant Leaf Classifier with PyTorch CNN',
      'PDF Study Assistant with embeddings and semantic search',
    ],
    possibleRoles: ['Machine Learning Engineer', 'Applied AI Developer', 'NLP / Computer Vision Engineer'],
  },
  {
    id: 'data_science',
    title: 'Data Science & Analytics',
    guestAllowed: false,
    overview: 'Turn raw datasets into clear visual insights, statistical models, and interactive executive dashboards for decision-makers.',
    steps: [
      { phase: '1. Data Wrangling', focus: 'Clean missing values, reshape tables, and join multi-source CSV/SQL datasets with Pandas.' },
      { phase: '2. Exploratory Visualization', focus: 'Communicate distributions and trends clearly using Matplotlib, Seaborn, and Plotly.' },
      { phase: '3. Statistics & SQL', focus: 'Apply hypothesis testing, A/B experimentation, and complex SQL window functions.' },
      { phase: '4. Interactive Reporting', focus: 'Publish reproducible notebooks and interactive dashboards with Streamlit.' },
    ],
    technologies: ['Pandas', 'Polars', 'Matplotlib', 'Seaborn', 'Plotly', 'SQL', 'SciPy', 'Streamlit'],
    projectIdeas: [
      'E-Commerce Cohort & Sales Trend Dashboard in Streamlit',
      'Public Weather & Air Quality Time-Series Explorer',
      'College Placement Statistics & Skill Correlation Report',
    ],
    possibleRoles: ['Data Analyst', 'Junior Data Scientist', 'Business Intelligence Analyst'],
  },
  {
    id: 'automation',
    title: 'Automation & Scripting',
    guestAllowed: false,
    overview: 'Eliminate repetitive manual tasks by writing reliable Python CLI utilities, browser bots, document processors, and scheduled workflows.',
    steps: [
      { phase: '1. OS & File Automation', focus: 'Master pathlib, shutil, subprocess, and regex for batch file and log processing.' },
      { phase: '2. Document & Spreadsheet Scripting', focus: 'Automate Excel reports (openpyxl), PDFs (pypdf), and CSV pipelines.' },
      { phase: '3. Web & API Automation', focus: 'Use httpx/requests, BeautifulSoup, and Playwright for automated checks and workflows.' },
      { phase: '4. Packaging CLI Tools', focus: 'Build polished command-line interfaces with argparse or Typer and schedule with cron.' },
    ],
    technologies: ['pathlib', 'Playwright', 'BeautifulSoup', 'openpyxl', 'Typer', 'httpx', 'Schedule'],
    projectIdeas: [
      'Smart Downloads Folder Organizer & Duplicate Finder CLI',
      'Automated Attendance Sheet Merger & PDF Summary Generator',
      'Price-Drop & Website Uptime Monitor with Email Alerts',
    ],
    possibleRoles: ['Automation Engineer', 'QA / SDET Engineer', 'DevOps Scripting Specialist'],
  },
  {
    id: 'backend_cloud',
    title: 'Backend & Cloud Engineering',
    guestAllowed: false,
    overview: 'Architect resilient microservices, event-driven workers, and cloud-native infrastructure backed by Python services and observability.',
    steps: [
      { phase: '1. Async Python & Concurrency', focus: 'Master asyncio, background queues (Celery/Redis), and connection pooling.' },
      { phase: '2. Containers & Linux', focus: 'Package Python services with multi-stage Dockerfiles and Linux networking basics.' },
      { phase: '3. Cloud Services & IaC', focus: 'Deploy to Cloud Run, Kubernetes, or AWS/GCP serverless with Terraform.' },
      { phase: '4. Observability & Reliability', focus: 'Implement structured logging, health checks, rate limiting, and CI/CD pipelines.' },
    ],
    technologies: ['FastAPI', 'asyncio', 'Redis', 'Celery', 'Docker', 'Kubernetes', 'Linux', 'GitHub Actions'],
    projectIdeas: [
      'Async Background Image Thumbnail Worker using Redis + FastAPI',
      'Rate-Limited API Gateway with Structured Request Logging',
      'Containerized Multi-Service URL Health Checker',
    ],
    possibleRoles: ['Backend Software Engineer', 'Cloud / Platform Engineer', 'Site Reliability Engineer (SRE)'],
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity & Ethical Hacking',
    guestAllowed: false,
    overview: 'Use Python to analyze network traffic, automate security audits, inspect logs for anomalies, and build defensive tooling responsibly.',
    steps: [
      { phase: '1. Networking & OS Internals', focus: 'Understand TCP/IP, DNS, HTTP headers, Linux permissions, and Python’s socket library.' },
      { phase: '2. Defensive Cryptography & Auth', focus: 'Learn hashing (PBKDF2/Argon2), TLS basics, and OWASP Top 10 vulnerability patterns.' },
      { phase: '3. Security Automation', focus: 'Parse firewall/auth logs, inspect packets with Scapy, and automate vulnerability checks.' },
      { phase: '4. Authorized Labs & CTFs', focus: 'Practice ethically in sandboxed Capture-The-Flag platforms and defensive blue-team labs.' },
    ],
    technologies: ['socket', 'Scapy', 'cryptography', 'hashlib', 'Wireshark', 'Linux', 'OWASP'],
    projectIdeas: [
      'Password Policy & Entropy Auditor CLI Tool',
      'Server Auth-Log Brute-Force Anomaly Detector',
      'HTTP Security Headers Inspector for Authorized Domains',
    ],
    possibleRoles: ['Security Analyst (SOC)', 'Application Security Engineer', 'Junior Penetration Tester'],
  },
];

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  requirement: string;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_run',
    name: 'First Execution',
    description: 'Ran your first Python script in the live Python runtime.',
    requirement: 'Run 1 script',
  },
  {
    id: 'roadmap_starter',
    name: 'Pathfinder',
    description: 'Completed your very first Python roadmap lesson.',
    requirement: 'Complete 1 topic',
  },
  {
    id: 'beginner_finisher',
    name: 'Foundation Builder',
    description: 'Completed 4+ Beginner topics and unlocked the Intermediate tier.',
    requirement: '4 Beginner topics',
  },
  {
    id: 'intermediate_master',
    name: 'Systems Crafter',
    description: 'Completed 3+ Intermediate topics and unlocked the Advanced tier.',
    requirement: '3 Intermediate topics',
  },
  {
    id: 'python_graduate',
    name: 'CodePath Graduate',
    description: 'Mastered all 22 structured Python lessons from basics to advanced.',
    requirement: 'All 22 topics',
  },
  {
    id: 'quiz_ace',
    name: 'Arena Ace',
    description: 'Achieved 80% or higher in a Practice Arena assessment.',
    requirement: '80%+ quiz score',
  },
  {
    id: 'game_champion',
    name: 'Code Challenger',
    description: 'Completed a Code Games challenge and logged your score.',
    requirement: 'Play 1 Code Game',
  },
  {
    id: 'snippet_keeper',
    name: 'Code Curator',
    description: 'Saved a reusable Python script to your private account library.',
    requirement: 'Save 1 snippet',
  },
  {
    id: 'speed_coder',
    name: 'Speed Coder',
    description: 'Completed a timed Python coding test with over 80% accuracy.',
    requirement: '>80% on a Coding Test',
  },
  {
    id: 'perfect_test',
    name: '100% All Cases Passed',
    description: 'Passed every visible and hidden grading test case in a Coding Test Series.',
    requirement: '100% on a Coding Test',
  },
  {
    id: 'xp_500',
    name: 'Rising Coder',
    description: 'Accumulated 500+ total XP across lessons, labs, and challenges.',
    requirement: '500 XP',
  },
  {
    id: 'xp_1000',
    name: 'Python Architect',
    description: 'Reached 1,000+ total XP and Architect mastery status.',
    requirement: '1,000 XP',
  },
];
