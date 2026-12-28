import type { CodeExample, LanguageId } from '../types';

export const EXAMPLES: CodeExample[] = [
  // HTML
  {
    id: 'html-hello',
    language: 'html',
    title: 'Hello Webpage',
    description: 'A simple page with a heading, paragraph, and interactive button.',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>My First Page</title>
  <style>
    body {
      font-family: system-ui, sans-serif;
      max-width: 560px;
      margin: 40px auto;
      padding: 0 20px;
      color: #0f172a;
      line-height: 1.6;
    }
    button {
      background: #4f46e5;
      color: white;
      border: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 15px;
      cursor: pointer;
    }
    button:hover { background: #4338ca; }
  </style>
</head>
<body>
  <h1>Hello, World!</h1>
  <p>Edit this HTML and click <strong>Run</strong> to see your changes right away.</p>
  <button onclick="document.getElementById('msg').textContent = 'Nice job! You ran your first button.'">
    Click me
  </button>
  <p id="msg"></p>
</body>
</html>`,
  },
  {
    id: 'html-list',
    language: 'html',
    title: 'Simple Study Checklist',
    description: 'Uses headings, an unordered list, and basic styling.',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: system-ui, sans-serif; padding: 24px; background: #f8fafc; }
    .card { background: white; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; max-width: 420px; }
    li { margin: 8px 0; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Today's Coding Goals</h2>
    <ul>
      <li>Write a heading with <code>&lt;h1&gt;</code></li>
      <li>Add a list of favorite hobbies</li>
      <li>Try changing the background color</li>
    </ul>
  </div>
</body>
</html>`,
  },

  // CSS
  {
    id: 'css-starter',
    language: 'css',
    title: 'Style a Starter Card',
    description: 'Customize colors, rounded corners, spacing, and button hover effects.',
    code: `/* Try changing colors, padding, or font sizes, then click Run! */
body {
  font-family: system-ui, sans-serif;
  background-color: #f1f5f9;
  color: #0f172a;
  padding: 32px;
}

.card {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 14px;
  padding: 24px;
  max-width: 460px;
  margin: 0 auto;
}

h1 {
  color: #4f46e5;
  margin-top: 0;
}

.btn {
  background-color: #4f46e5;
  color: #ffffff;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.btn:hover {
  background-color: #3730a3;
}`,
  },
  {
    id: 'css-badge',
    language: 'css',
    title: 'Flexbox Layout',
    description: 'Arrange list items side by side using Flexbox.',
    code: `body {
  font-family: system-ui, sans-serif;
  padding: 28px;
  background: #f8fafc;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e2e8f0;
}

.tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  list-style: none;
  padding: 0;
}

.tags li {
  background: #e0e7ff;
  color: #3730a3;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
}`,
  },

  // JavaScript
  {
    id: 'js-hello',
    language: 'javascript',
    title: 'Hello & Variables',
    description: 'Print messages, do math, and loop through a list.',
    code: `// Welcome to JavaScript! Click Run to see the output.
const name = "Student";
console.log("Hello, " + name + "!");

const scores = [85, 92, 78, 95];
let total = 0;

for (const score of scores) {
  total += score;
}

const average = total / scores.length;
console.log("Scores:", scores.join(", "));
console.log("Average score:", average);`,
  },
  {
    id: 'js-input',
    language: 'javascript',
    title: 'Using User Input',
    description: 'Read a line from the Input tab using input().',
    code: `// Open the "Input" tab in the Output panel and type your name!
const name = input("Enter your name: ") || "Friend";
console.log(\`Nice to meet you, \${name}!\`);

const ageText = input("Enter your age: ");
const age = Number(ageText);

if (!Number.isNaN(age) && ageText !== "") {
  console.log(\`In 5 years, you will be \${age + 5} years old.\`);
}`,
  },

  // Python
  {
    id: 'py-hello',
    language: 'python',
    title: 'Hello & Loops',
    description: 'Basic Python print, variables, and a for loop.',
    code: `# Welcome to Python!
name = "Student"
print(f"Hello, {name}!")

numbers = [1, 2, 3, 4, 5]
total = sum(numbers)
print("Numbers:", numbers)
print("Total:", total)

for i in range(1, 4):
    print(f"Step {i}: Keep practicing!")`,
  },
  {
    id: 'py-input',
    language: 'python',
    title: 'Reading Input',
    description: 'Use input() with values from the Input tab.',
    code: `# Type your name in the "Input" tab before clicking Run!
name = input("What is your name? ") or "Learner"
print(f"Welcome, {name}!")

def square(n):
    return n * n

for x in range(1, 6):
    print(f"{x} squared is {square(x)}")`,
  },

  // SQL
  {
    id: 'sql-students',
    language: 'sql',
    title: 'Students Table & Query',
    description: 'Creates a sample table, inserts rows, and filters results.',
    code: `-- Creates a fresh in-memory SQLite database on every Run
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  course TEXT NOT NULL,
  score INTEGER NOT NULL
);

INSERT INTO students (name, course, score) VALUES
  ('Asha', 'Python', 94),
  ('Ben', 'JavaScript', 81),
  ('Clara', 'Python', 88),
  ('Dev', 'SQL', 96);

SELECT name, course, score
FROM students
WHERE score >= 85
ORDER BY score DESC;`,
  },
  {
    id: 'sql-group',
    language: 'sql',
    title: 'Summary with GROUP BY',
    description: 'Count students and calculate average scores per course.',
    code: `CREATE TABLE grades (
  student TEXT,
  subject TEXT,
  points INTEGER
);

INSERT INTO grades VALUES
  ('Maya', 'Math', 90),
  ('Leo', 'Math', 80),
  ('Maya', 'Science', 95),
  ('Noah', 'Science', 85);

SELECT
  subject,
  COUNT(*) AS students,
  AVG(points) AS average_score
FROM grades
GROUP BY subject;`,
  },

  // Java
  {
    id: 'java-hello',
    language: 'java',
    title: 'Hello World (Java)',
    description: 'Standard Java entry point. Requires backend runner to execute.',
    code: `public class Main {
    public static void main(String[] args) {
        String name = "Student";
        System.out.println("Hello, " + name + "!");

        for (int i = 1; i <= 5; i++) {
            System.out.println("Count: " + i);
        }
    }
}`,
  },
  {
    id: 'java-input',
    language: 'java',
    title: 'Read Input with Scanner',
    description: 'Reads a name from standard input.',
    code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        String name = scanner.hasNextLine() ? scanner.nextLine() : "Friend";
        System.out.println("Hello, " + name + "!");
        scanner.close();
    }
}`,
  },

  // C
  {
    id: 'c-hello',
    language: 'c',
    title: 'Hello World (C)',
    description: 'Basic C program using printf. Requires backend runner to execute.',
    code: `#include <stdio.h>

int main(void) {
    printf("Hello, World!\\n");

    int sum = 0;
    for (int i = 1; i <= 5; i++) {
        sum += i;
    }

    printf("Sum of 1 to 5 is %d\\n", sum);
    return 0;
}`,
  },
  {
    id: 'c-input',
    language: 'c',
    title: 'Add Two Numbers (C)',
    description: 'Reads two integers from standard input.',
    code: `#include <stdio.h>

int main(void) {
    int a = 0, b = 0;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d + %d = %d\\n", a, b, a + b);
    } else {
        printf("Enter two numbers in the Input tab, e.g.: 4 7\\n");
    }
    return 0;
}`,
  },

  // C++
  {
    id: 'cpp-hello',
    language: 'cpp',
    title: 'Hello World (C++)',
    description: 'Modern C++ starter using iostream. Requires backend runner to execute.',
    code: `#include <iostream>
#include <vector>

int main() {
    std::cout << "Hello, C++ Learner!" << std::endl;

    std::vector<int> nums = {2, 4, 6, 8};
    int total = 0;
    for (int n : nums) {
        total += n;
    }

    std::cout << "Total: " << total << std::endl;
    return 0;
}`,
  },
  {
    id: 'cpp-input',
    language: 'cpp',
    title: 'Greeting from Input (C++)',
    description: 'Reads a line of text using std::getline.',
    code: `#include <iostream>
#include <string>

int main() {
    std::string name;
    if (std::getline(std::cin, name) && !name.empty()) {
        std::cout << "Welcome, " << name << "!" << std::endl;
    } else {
        std::cout << "Type your name in the Input tab and run again." << std::endl;
    }
    return 0;
}`,
  },
];

export function getStarterCode(language: LanguageId): string {
  const first = EXAMPLES.find((e) => e.language === language);
  return first ? first.code : '';
}

export function getExamplesByLanguage(language: LanguageId): CodeExample[] {
  return EXAMPLES.filter((e) => e.language === language);
}
