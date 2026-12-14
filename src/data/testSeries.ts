export type TestDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface CodingTestCase {
  id: string;
  isSample: boolean;
  args: unknown[];
  expected: unknown;
  inputDisplay: string;
  explanation?: string;
}

export interface CodingProblem {
  id: string;
  title: string;
  difficulty: TestDifficulty;
  points: number;
  functionName: string;
  description: string;
  paramSpec: string;
  returnSpec: string;
  constraints: string[];
  starterCode: string;
  referenceSolution: string;
  testCases: CodingTestCase[];
}

export interface CodingTestTrack {
  id: string;
  title: string;
  subtitle: string;
  tier: TestDifficulty;
  durationMinutes: number;
  xpReward: number;
  guestAllowed: boolean;
  problems: CodingProblem[];
}

export const CODING_TEST_TRACKS: CodingTestTrack[] = [
  // ── GUEST PREVIEW WARM-UP (Beginner | 10 mins | 2 Problems) ───────────────
  {
    id: 'guest_warmup',
    title: 'Beginner Warm-Up Assessment',
    subtitle: 'Free preview test covering loops, conditionals, and string traversal.',
    tier: 'Beginner',
    durationMinutes: 10,
    xpReward: 60,
    guestAllowed: true,
    problems: [
      {
        id: 'wu_sum_evens',
        title: 'Sum of Even Numbers',
        difficulty: 'Beginner',
        points: 30,
        functionName: 'sum_evens',
        description:
          'Given a list of integers nums, return the sum of all even integers in the list. If there are no even numbers, return 0.',
        paramSpec: 'nums: list[int] — list of positive, negative, or zero integers',
        returnSpec: 'int — sum of all values where n % 2 == 0',
        constraints: ['0 <= len(nums) <= 10,000', '-10^5 <= nums[i] <= 10^5'],
        starterCode: `def sum_evens(nums):
    # Write your solution here
    pass
`,
        referenceSolution: `def sum_evens(nums):
    return sum(n for n in nums if n % 2 == 0)`,
        testCases: [
          {
            id: 'wu1_s1',
            isSample: true,
            args: [[1, 2, 3, 4, 5, 6]],
            expected: 12,
            inputDisplay: 'nums = [1, 2, 3, 4, 5, 6]',
            explanation: '2 + 4 + 6 = 12.',
          },
          {
            id: 'wu1_s2',
            isSample: true,
            args: [[1, 3, 5]],
            expected: 0,
            inputDisplay: 'nums = [1, 3, 5]',
            explanation: 'No even numbers present, so return 0.',
          },
          {
            id: 'wu1_h1',
            isSample: false,
            args: [[]],
            expected: 0,
            inputDisplay: 'nums = []',
          },
          {
            id: 'wu1_h2',
            isSample: false,
            args: [[-4, -3, -2, 0, 7, 10]],
            expected: 4,
            inputDisplay: 'nums = [-4, -3, -2, 0, 7, 10]',
          },
          {
            id: 'wu1_h3',
            isSample: false,
            args: [[100, 200, 301]],
            expected: 300,
            inputDisplay: 'nums = [100, 200, 301]',
          },
        ],
      },
      {
        id: 'wu_count_vowels',
        title: 'Count Vowels in String',
        difficulty: 'Beginner',
        points: 30,
        functionName: 'count_vowels',
        description:
          'Given a string text, count and return the total number of English vowels (a, e, i, o, u), ignoring uppercase/lowercase differences.',
        paramSpec: 'text: str — input string containing letters, spaces, or punctuation',
        returnSpec: 'int — total number of vowel characters',
        constraints: ['0 <= len(text) <= 50,000', 'Case-insensitive: treat A, E, I, O, U as vowels'],
        starterCode: `def count_vowels(text):
    # Write your solution here
    pass
`,
        referenceSolution: `def count_vowels(text):
    vowels = set("aeiouAEIOU")
    return sum(1 for ch in text if ch in vowels)`,
        testCases: [
          {
            id: 'wu2_s1',
            isSample: true,
            args: ['CodePath AI'],
            expected: 5,
            inputDisplay: 'text = "CodePath AI"',
            explanation: 'o, e, a, A, I -> 5 vowels.',
          },
          {
            id: 'wu2_s2',
            isSample: true,
            args: ['rhythm'],
            expected: 0,
            inputDisplay: 'text = "rhythm"',
            explanation: 'No a, e, i, o, u characters.',
          },
          {
            id: 'wu2_h1',
            isSample: false,
            args: [''],
            expected: 0,
            inputDisplay: 'text = ""',
          },
          {
            id: 'wu2_h2',
            isSample: false,
            args: ['AEIOUaeiou'],
            expected: 10,
            inputDisplay: 'text = "AEIOUaeiou"',
          },
          {
            id: 'wu2_h3',
            isSample: false,
            args: ['Python 3.12 is awesome!'],
            expected: 6,
            inputDisplay: 'text = "Python 3.12 is awesome!"',
          },
        ],
      },
    ],
  },

  // ── TEST 1 — PYTHON FOUNDATIONS SPRINT (Beginner | 15 mins | 3 Problems | +100 XP)
  {
    id: 'foundations_sprint',
    title: 'Test 1 — Python Foundations Sprint',
    subtitle: 'Core arithmetic, string analysis, and list scanning under timed exam conditions.',
    tier: 'Beginner',
    durationMinutes: 15,
    xpReward: 100,
    guestAllowed: false,
    problems: [
      {
        id: 't1_analyze_num',
        title: 'Even/Odd & Sum of Digits',
        difficulty: 'Beginner',
        points: 30,
        functionName: 'analyze_number',
        description:
          'Given an integer n (which may be negative or zero), return a 2-element list [parity, digit_sum] where parity is "Even" if n is even else "Odd", and digit_sum is the sum of the digits of abs(n).',
        paramSpec: 'n: int — any integer',
        returnSpec: 'list — [str ("Even" | "Odd"), int (sum of digits)]',
        constraints: ['-10^9 <= n <= 10^9', 'Ignore the minus sign when summing digits'],
        starterCode: `def analyze_number(n):
    # Return ["Even" or "Odd", sum_of_digits]
    pass
`,
        referenceSolution: `def analyze_number(n):
    parity = "Even" if n % 2 == 0 else "Odd"
    digit_sum = sum(int(d) for d in str(abs(n)))
    return [parity, digit_sum]`,
        testCases: [
          {
            id: 't1p1_s1',
            isSample: true,
            args: [248],
            expected: ['Even', 14],
            inputDisplay: 'n = 248',
            explanation: '248 is Even and 2 + 4 + 8 = 14.',
          },
          {
            id: 't1p1_s2',
            isSample: true,
            args: [135],
            expected: ['Odd', 9],
            inputDisplay: 'n = 135',
            explanation: '135 is Odd and 1 + 3 + 5 = 9.',
          },
          {
            id: 't1p1_h1',
            isSample: false,
            args: [0],
            expected: ['Even', 0],
            inputDisplay: 'n = 0',
          },
          {
            id: 't1p1_h2',
            isSample: false,
            args: [-451],
            expected: ['Odd', 10],
            inputDisplay: 'n = -451',
          },
          {
            id: 't1p1_h3',
            isSample: false,
            args: [9999],
            expected: ['Odd', 36],
            inputDisplay: 'n = 9999',
          },
          {
            id: 't1p1_h4',
            isSample: false,
            args: [-2026],
            expected: ['Even', 10],
            inputDisplay: 'n = -2026',
          },
        ],
      },
      {
        id: 't1_palindrome_vowels',
        title: 'Palindrome & Vowel Counter',
        difficulty: 'Beginner',
        points: 35,
        functionName: 'analyze_text',
        description:
          'Given a string s, check whether its alphanumeric characters form a palindrome (ignoring case and spaces/punctuation), and count how many vowels (a, e, i, o, u, case-insensitive) appear in s. Return [is_palindrome, vowel_count].',
        paramSpec: 's: str — input sentence or word',
        returnSpec: 'list — [bool, int]',
        constraints: ['0 <= len(s) <= 20,000', 'An empty string counts as a palindrome with 0 vowels'],
        starterCode: `def analyze_text(s):
    # Return [is_palindrome_bool, vowel_count]
    pass
`,
        referenceSolution: `def analyze_text(s):
    cleaned = "".join(ch.lower() for ch in s if ch.isalnum())
    is_pal = cleaned == cleaned[::-1]
    vowel_count = sum(1 for ch in cleaned if ch in "aeiou")
    return [is_pal, vowel_count]`,
        testCases: [
          {
            id: 't1p2_s1',
            isSample: true,
            args: ['Race car'],
            expected: [true, 3],
            inputDisplay: 's = "Race car"',
            explanation: 'Cleaned "racecar" is a palindrome with 3 vowels (a, e, a).',
          },
          {
            id: 't1p2_s2',
            isSample: true,
            args: ['Python'],
            expected: [false, 1],
            inputDisplay: 's = "Python"',
            explanation: 'Not a palindrome; 1 vowel (o).',
          },
          {
            id: 't1p2_h1',
            isSample: false,
            args: ['A man, a plan, a canal: Panama'],
            expected: [true, 10],
            inputDisplay: 's = "A man, a plan, a canal: Panama"',
          },
          {
            id: 't1p2_h2',
            isSample: false,
            args: [''],
            expected: [true, 0],
            inputDisplay: 's = ""',
          },
          {
            id: 't1p2_h3',
            isSample: false,
            args: ['Madam'],
            expected: [true, 2],
            inputDisplay: 's = "Madam"',
          },
          {
            id: 't1p2_h4',
            isSample: false,
            args: ['CodePath'],
            expected: [false, 3],
            inputDisplay: 's = "CodePath"',
          },
        ],
      },
      {
        id: 't1_second_largest',
        title: 'Find Second Largest Number in List',
        difficulty: 'Beginner',
        points: 35,
        functionName: 'second_largest',
        description:
          'Given a list of integers nums, return the second largest DISTINCT integer. If fewer than two distinct values exist, return None.',
        paramSpec: 'nums: list[int] — list of integers (may contain duplicates or negatives)',
        returnSpec: 'int | None — second largest distinct integer, or None',
        constraints: ['0 <= len(nums) <= 50,000', 'Duplicate maximums must not be counted twice'],
        starterCode: `def second_largest(nums):
    # Return the second largest distinct integer, or None
    pass
`,
        referenceSolution: `def second_largest(nums):
    first = second = None
    for n in nums:
        if first is None or n > first:
            if first != n:
                second = first
            first = n
        elif n != first and (second is None or n > second):
            second = n
    return second`,
        testCases: [
          {
            id: 't1p3_s1',
            isSample: true,
            args: [[10, 20, 4, 45, 99]],
            expected: 45,
            inputDisplay: 'nums = [10, 20, 4, 45, 99]',
            explanation: 'Largest is 99; second largest is 45.',
          },
          {
            id: 't1p3_s2',
            isSample: true,
            args: [[5, 5, 5]],
            expected: null,
            inputDisplay: 'nums = [5, 5, 5]',
            explanation: 'Only one distinct value exists, so return None.',
          },
          {
            id: 't1p3_h1',
            isSample: false,
            args: [[10, 10, 9, 8]],
            expected: 9,
            inputDisplay: 'nums = [10, 10, 9, 8]',
          },
          {
            id: 't1p3_h2',
            isSample: false,
            args: [[-10, -2, -5, -2]],
            expected: -5,
            inputDisplay: 'nums = [-10, -2, -5, -2]',
          },
          {
            id: 't1p3_h3',
            isSample: false,
            args: [[42]],
            expected: null,
            inputDisplay: 'nums = [42]',
          },
          {
            id: 't1p3_h4',
            isSample: false,
            args: [[]],
            expected: null,
            inputDisplay: 'nums = []',
          },
        ],
      },
    ],
  },

  // ── TEST 2 — CONTROL FLOW & DATA STRUCTURES (Intermediate | 25 mins | 4 Problems | +175 XP)
  {
    id: 'control_ds',
    title: 'Test 2 — Control Flow & Data Structures',
    subtitle: 'Hash maps, deduplication, two-pointer/hash lookups, and frequency counting.',
    tier: 'Intermediate',
    durationMinutes: 25,
    xpReward: 175,
    guestAllowed: false,
    problems: [
      {
        id: 't2_freq_counter',
        title: 'Frequency Counter Dictionary',
        difficulty: 'Intermediate',
        points: 40,
        functionName: 'word_frequency',
        description:
          'Given a sentence string, split it on whitespace, normalize every word to lowercase, strip leading/trailing punctuation (.,!?;:), ignore empty tokens, and return a dictionary mapping each word to its occurrence count.',
        paramSpec: 'sentence: str — text string with words and basic punctuation',
        returnSpec: 'dict[str, int] — lowercase word -> count mapping',
        constraints: ['0 <= len(sentence) <= 30,000'],
        starterCode: `def word_frequency(sentence):
    # Return a dict mapping each cleaned lowercase word to its count
    pass
`,
        referenceSolution: `def word_frequency(sentence):
    freq = {}
    for raw in sentence.split():
        word = raw.strip(".,!?;:").lower()
        if word:
            freq[word] = freq.get(word, 0) + 1
    return freq`,
        testCases: [
          {
            id: 't2p1_s1',
            isSample: true,
            args: ['Python is fun, and Python is fast!'],
            expected: { python: 2, is: 2, fun: 1, and: 1, fast: 1 },
            inputDisplay: 'sentence = "Python is fun, and Python is fast!"',
            explanation: 'Punctuation stripped and words lowercased.',
          },
          {
            id: 't2p1_s2',
            isSample: true,
            args: ['   '],
            expected: {},
            inputDisplay: 'sentence = "   "',
            explanation: 'Whitespace-only string yields an empty dict.',
          },
          {
            id: 't2p1_h1',
            isSample: false,
            args: ['AI, ai; AI!'],
            expected: { ai: 3 },
            inputDisplay: 'sentence = "AI, ai; AI!"',
          },
          {
            id: 't2p1_h2',
            isSample: false,
            args: ['one two two three three three'],
            expected: { one: 1, two: 2, three: 3 },
            inputDisplay: 'sentence = "one two two three three three"',
          },
          {
            id: 't2p1_h3',
            isSample: false,
            args: ['Hello.'],
            expected: { hello: 1 },
            inputDisplay: 'sentence = "Hello."',
          },
        ],
      },
      {
        id: 't2_dedupe_order',
        title: 'Remove Duplicates Preserving Order',
        difficulty: 'Intermediate',
        points: 40,
        functionName: 'dedupe_preserve_order',
        description:
          'Given a list of items (integers or strings), return a new list containing only the first occurrence of each element while strictly preserving the original order.',
        paramSpec: 'items: list — list of hashable items',
        returnSpec: 'list — deduplicated list in original first-seen order',
        constraints: ['0 <= len(items) <= 50,000', 'Target O(n) time complexity'],
        starterCode: `def dedupe_preserve_order(items):
    # Return a new list without duplicates, keeping original order
    pass
`,
        referenceSolution: `def dedupe_preserve_order(items):
    return list(dict.fromkeys(items))`,
        testCases: [
          {
            id: 't2p2_s1',
            isSample: true,
            args: [[3, 1, 2, 3, 2, 4, 1]],
            expected: [3, 1, 2, 4],
            inputDisplay: 'items = [3, 1, 2, 3, 2, 4, 1]',
            explanation: 'First appearances are 3, 1, 2, 4 in order.',
          },
          {
            id: 't2p2_s2',
            isSample: true,
            args: [['py', 'js', 'py', 'sql']],
            expected: ['py', 'js', 'sql'],
            inputDisplay: 'items = ["py", "js", "py", "sql"]',
          },
          {
            id: 't2p2_h1',
            isSample: false,
            args: [[]],
            expected: [],
            inputDisplay: 'items = []',
          },
          {
            id: 't2p2_h2',
            isSample: false,
            args: [[7, 7, 7, 7]],
            expected: [7],
            inputDisplay: 'items = [7, 7, 7, 7]',
          },
          {
            id: 't2p2_h3',
            isSample: false,
            args: [['z', 'a', 'm', 'a', 'z']],
            expected: ['z', 'a', 'm'],
            inputDisplay: 'items = ["z", "a", "m", "a", "z"]',
          },
          {
            id: 't2p2_h4',
            isSample: false,
            args: [[0, -1, 0, 2, -1]],
            expected: [0, -1, 2],
            inputDisplay: 'items = [0, -1, 0, 2, -1]',
          },
        ],
      },
      {
        id: 't2_two_sum',
        title: 'Two-Sum Pair Finder',
        difficulty: 'Intermediate',
        points: 50,
        functionName: 'two_sum',
        description:
          'Given a list of integers nums and an integer target, find two distinct indices [i, j] (with i < j) such that nums[i] + nums[j] == target. Return the pair [i, j] for the first match found while scanning left to right, or [] if no valid pair exists.',
        paramSpec: 'nums: list[int], target: int',
        returnSpec: 'list[int] — [i, j] with i < j, or [] if none exists',
        constraints: ['0 <= len(nums) <= 50,000', 'Do not use the same index twice'],
        starterCode: `def two_sum(nums, target):
    # Return [i, j] where nums[i] + nums[j] == target, or []
    pass
`,
        referenceSolution: `def two_sum(nums, target):
    seen = {}
    for idx, val in enumerate(nums):
        need = target - val
        if need in seen:
            return [seen[need], idx]
        if val not in seen:
            seen[val] = idx
    return []`,
        testCases: [
          {
            id: 't2p3_s1',
            isSample: true,
            args: [[2, 7, 11, 15], 9],
            expected: [0, 1],
            inputDisplay: 'nums = [2, 7, 11, 15], target = 9',
            explanation: 'nums[0] + nums[1] = 2 + 7 = 9.',
          },
          {
            id: 't2p3_s2',
            isSample: true,
            args: [[3, 2, 4], 6],
            expected: [1, 2],
            inputDisplay: 'nums = [3, 2, 4], target = 6',
            explanation: 'nums[1] + nums[2] = 2 + 4 = 6.',
          },
          {
            id: 't2p3_h1',
            isSample: false,
            args: [[3, 3], 6],
            expected: [0, 1],
            inputDisplay: 'nums = [3, 3], target = 6',
          },
          {
            id: 't2p3_h2',
            isSample: false,
            args: [[1, 2, 3], 10],
            expected: [],
            inputDisplay: 'nums = [1, 2, 3], target = 10',
          },
          {
            id: 't2p3_h3',
            isSample: false,
            args: [[-3, 4, 3, 90], 0],
            expected: [0, 2],
            inputDisplay: 'nums = [-3, 4, 3, 90], target = 0',
          },
          {
            id: 't2p3_h4',
            isSample: false,
            args: [[5], 10],
            expected: [],
            inputDisplay: 'nums = [5], target = 10',
          },
        ],
      },
      {
        id: 't2_anagram',
        title: 'Anagram Checker',
        difficulty: 'Intermediate',
        points: 45,
        functionName: 'are_anagrams',
        description:
          'Given two strings a and b, return True if they are anagrams of each other (contain the exact same letters with identical frequencies), ignoring spaces and letter case; otherwise return False.',
        paramSpec: 'a: str, b: str',
        returnSpec: 'bool — True if anagrams, else False',
        constraints: ['0 <= len(a), len(b) <= 50,000', 'Ignore whitespace and letter casing'],
        starterCode: `def are_anagrams(a, b):
    # Return True if a and b are anagrams (case & space insensitive)
    pass
`,
        referenceSolution: `from collections import Counter

def are_anagrams(a, b):
    clean_a = a.replace(" ", "").lower()
    clean_b = b.replace(" ", "").lower()
    return Counter(clean_a) == Counter(clean_b)`,
        testCases: [
          {
            id: 't2p4_s1',
            isSample: true,
            args: ['Listen', 'Silent'],
            expected: true,
            inputDisplay: 'a = "Listen", b = "Silent"',
          },
          {
            id: 't2p4_s2',
            isSample: true,
            args: ['Python', 'TyphonX'],
            expected: false,
            inputDisplay: 'a = "Python", b = "TyphonX"',
          },
          {
            id: 't2p4_h1',
            isSample: false,
            args: ['Dormitory', 'Dirty room'],
            expected: true,
            inputDisplay: 'a = "Dormitory", b = "Dirty room"',
          },
          {
            id: 't2p4_h2',
            isSample: false,
            args: ['aabb', 'abbb'],
            expected: false,
            inputDisplay: 'a = "aabb", b = "abbb"',
          },
          {
            id: 't2p4_h3',
            isSample: false,
            args: ['', '   '],
            expected: true,
            inputDisplay: 'a = "", b = "   "',
          },
          {
            id: 't2p4_h4',
            isSample: false,
            args: ['Astronomer', 'Moon starer'],
            expected: true,
            inputDisplay: 'a = "Astronomer", b = "Moon starer"',
          },
        ],
      },
    ],
  },

  // ── TEST 3 — PLACEMENT CODING MOCK TEST (Advanced | 35 mins | 4 Problems | +250 XP)
  {
    id: 'placement_mock',
    title: 'Test 3 — Placement Coding Mock Test',
    subtitle: 'Interview-grade stack, interval merging, binary search, and dynamic programming.',
    tier: 'Advanced',
    durationMinutes: 35,
    xpReward: 250,
    guestAllowed: false,
    problems: [
      {
        id: 't3_valid_brackets',
        title: 'Valid Parentheses Stack',
        difficulty: 'Advanced',
        points: 60,
        functionName: 'is_valid_brackets',
        description:
          'Given a string s containing bracket characters (), [], {} (and possibly other non-bracket characters), return True if all brackets are properly closed in the exact matching nesting order, and False otherwise.',
        paramSpec: 's: str — string containing brackets',
        returnSpec: 'bool — True if all brackets are validly balanced',
        constraints: ['0 <= len(s) <= 50,000', 'Ignore non-bracket characters if present'],
        starterCode: `def is_valid_brackets(s):
    # Use a stack to verify balanced (), [], {}
    pass
`,
        referenceSolution: `def is_valid_brackets(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    openings = set(pairs.values())
    stack = []
    for ch in s:
        if ch in openings:
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0`,
        testCases: [
          {
            id: 't3p1_s1',
            isSample: true,
            args: ['({[]})'],
            expected: true,
            inputDisplay: 's = "({[]})"',
          },
          {
            id: 't3p1_s2',
            isSample: true,
            args: ['([)]'],
            expected: false,
            inputDisplay: 's = "([)]"',
            explanation: 'Brackets close out of nesting order.',
          },
          {
            id: 't3p1_h1',
            isSample: false,
            args: [''],
            expected: true,
            inputDisplay: 's = ""',
          },
          {
            id: 't3p1_h2',
            isSample: false,
            args: ['((({})))[]'],
            expected: true,
            inputDisplay: 's = "((({})))[]"',
          },
          {
            id: 't3p1_h3',
            isSample: false,
            args: ['{[]'],
            expected: false,
            inputDisplay: 's = "{[]"',
          },
          {
            id: 't3p1_h4',
            isSample: false,
            args: [')('],
            expected: false,
            inputDisplay: 's = ")("',
          },
        ],
      },
      {
        id: 't3_merge_intervals',
        title: 'Merge Overlapping Intervals',
        difficulty: 'Advanced',
        points: 65,
        functionName: 'merge_intervals',
        description:
          'Given a list of intervals where each interval is [start, end], merge all overlapping or touching intervals (e.g. [1, 4] and [4, 5] merge to [1, 5]) and return the merged list sorted by start time.',
        paramSpec: 'intervals: list[list[int]] — possibly unsorted list of [start, end] pairs',
        returnSpec: 'list[list[int]] — sorted, non-overlapping merged intervals',
        constraints: ['0 <= len(intervals) <= 10,000', 'start <= end for each interval'],
        starterCode: `def merge_intervals(intervals):
    # Sort and merge overlapping [start, end] intervals
    pass
`,
        referenceSolution: `def merge_intervals(intervals):
    if not intervals:
        return []
    ordered = sorted(intervals, key=lambda x: x[0])
    merged = [list(ordered[0])]
    for start, end in ordered[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
        testCases: [
          {
            id: 't3p2_s1',
            isSample: true,
            args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
            expected: [[1, 6], [8, 10], [15, 18]],
            inputDisplay: 'intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]',
            explanation: '[1, 3] and [2, 6] overlap and merge into [1, 6].',
          },
          {
            id: 't3p2_s2',
            isSample: true,
            args: [[[1, 4], [4, 5]]],
            expected: [[1, 5]],
            inputDisplay: 'intervals = [[1, 4], [4, 5]]',
          },
          {
            id: 't3p2_h1',
            isSample: false,
            args: [[]],
            expected: [],
            inputDisplay: 'intervals = []',
          },
          {
            id: 't3p2_h2',
            isSample: false,
            args: [[[5, 7], [1, 3], [2, 6]]],
            expected: [[1, 7]],
            inputDisplay: 'intervals = [[5, 7], [1, 3], [2, 6]]',
          },
          {
            id: 't3p2_h3',
            isSample: false,
            args: [[[1, 10], [2, 3], [4, 8]]],
            expected: [[1, 10]],
            inputDisplay: 'intervals = [[1, 10], [2, 3], [4, 8]]',
          },
          {
            id: 't3p2_h4',
            isSample: false,
            args: [[[1, 2], [4, 5], [7, 8]]],
            expected: [[1, 2], [4, 5], [7, 8]],
            inputDisplay: 'intervals = [[1, 2], [4, 5], [7, 8]]',
          },
        ],
      },
      {
        id: 't3_binary_search_first',
        title: 'Binary Search First Occurrence',
        difficulty: 'Advanced',
        points: 65,
        functionName: 'binary_search_first',
        description:
          'Given a sorted list of integers nums (which may contain duplicates) and an integer target, return the FIRST (lowest) index where target appears, or -1 if target is not present. Aim for O(log n) binary search.',
        paramSpec: 'nums: list[int] (sorted ascending), target: int',
        returnSpec: 'int — lowest index of target, or -1',
        constraints: ['0 <= len(nums) <= 100,000', 'List is sorted in non-decreasing order'],
        starterCode: `def binary_search_first(nums, target):
    # Return the leftmost index of target in sorted nums, or -1
    pass
`,
        referenceSolution: `def binary_search_first(nums, target):
    lo, hi = 0, len(nums) - 1
    ans = -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            ans = mid
            hi = mid - 1
        elif nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return ans`,
        testCases: [
          {
            id: 't3p3_s1',
            isSample: true,
            args: [[1, 2, 2, 2, 3, 5], 2],
            expected: 1,
            inputDisplay: 'nums = [1, 2, 2, 2, 3, 5], target = 2',
            explanation: '2 appears at indices 1, 2, 3 -> leftmost is 1.',
          },
          {
            id: 't3p3_s2',
            isSample: true,
            args: [[1, 3, 5, 7], 4],
            expected: -1,
            inputDisplay: 'nums = [1, 3, 5, 7], target = 4',
          },
          {
            id: 't3p3_h1',
            isSample: false,
            args: [[], 1],
            expected: -1,
            inputDisplay: 'nums = [], target = 1',
          },
          {
            id: 't3p3_h2',
            isSample: false,
            args: [[5, 5, 5, 5], 5],
            expected: 0,
            inputDisplay: 'nums = [5, 5, 5, 5], target = 5',
          },
          {
            id: 't3p3_h3',
            isSample: false,
            args: [[-10, -5, 0, 4, 9, 9], 9],
            expected: 4,
            inputDisplay: 'nums = [-10, -5, 0, 4, 9, 9], target = 9',
          },
          {
            id: 't3p3_h4',
            isSample: false,
            args: [[7], 7],
            expected: 0,
            inputDisplay: 'nums = [7], target = 7',
          },
        ],
      },
      {
        id: 't3_fib_memo',
        title: 'Memoized Fibonacci Term',
        difficulty: 'Advanced',
        points: 60,
        functionName: 'fib_memo',
        description:
          'Given a non-negative integer n, return the n-th Fibonacci number where fib_memo(0) = 0, fib_memo(1) = 1, and fib_memo(n) = fib_memo(n - 1) + fib_memo(n - 2). Your solution must use memoization or iterative DP so inputs like n = 45 compute instantaneously without timing out.',
        paramSpec: 'n: int — non-negative integer index',
        returnSpec: 'int — the n-th Fibonacci number',
        constraints: ['0 <= n <= 70', 'Naive uncached recursion will hit Time Limit Exceeded'],
        starterCode: `def fib_memo(n):
    # Return the n-th Fibonacci number efficiently (n up to 70)
    pass
`,
        referenceSolution: `from functools import lru_cache

@lru_cache(maxsize=None)
def fib_memo(n):
    if n < 2:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)`,
        testCases: [
          {
            id: 't3p4_s1',
            isSample: true,
            args: [6],
            expected: 8,
            inputDisplay: 'n = 6',
            explanation: 'Sequence: 0, 1, 1, 2, 3, 5, 8.',
          },
          {
            id: 't3p4_s2',
            isSample: true,
            args: [10],
            expected: 55,
            inputDisplay: 'n = 10',
          },
          {
            id: 't3p4_h1',
            isSample: false,
            args: [0],
            expected: 0,
            inputDisplay: 'n = 0',
          },
          {
            id: 't3p4_h2',
            isSample: false,
            args: [1],
            expected: 1,
            inputDisplay: 'n = 1',
          },
          {
            id: 't3p4_h3',
            isSample: false,
            args: [35],
            expected: 9227465,
            inputDisplay: 'n = 35',
          },
          {
            id: 't3p4_h4',
            isSample: false,
            args: [50],
            expected: 12586269025,
            inputDisplay: 'n = 50',
          },
        ],
      },
    ],
  },
];

export const ALL_CODING_PROBLEMS: (CodingProblem & { trackTitle: string; trackId: string })[] =
  CODING_TEST_TRACKS.flatMap((track) =>
    track.problems.map((p) => ({
      ...p,
      trackTitle: track.title,
      trackId: track.id,
    }))
  );
