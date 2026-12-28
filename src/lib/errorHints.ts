import type { LanguageId } from '../types';

interface HintRule {
  languages?: LanguageId[];
  pattern: RegExp;
  hint: string;
}

const HINT_RULES: HintRule[] = [
  // Python
  {
    languages: ['python'],
    pattern: /IndentationError/i,
    hint: 'Python uses spaces at the start of a line to group code blocks. Check that lines inside loops, functions, and if statements are indented evenly (4 spaces is standard).',
  },
  {
    languages: ['python'],
    pattern: /NameError: name '([^']+)' is not defined/i,
    hint: 'You tried to use a variable or function before creating it—or there is a typo in its spelling (Python is case-sensitive).',
  },
  {
    languages: ['python'],
    pattern: /SyntaxError/i,
    hint: 'Python could not read one of your lines. Common causes: a missing colon (:) after if/for/def, an unclosed quote, or a missing closing parenthesis.',
  },
  {
    languages: ['python'],
    pattern: /ZeroDivisionError/i,
    hint: 'You cannot divide a number by zero. Check the divisor before dividing.',
  },
  {
    languages: ['python'],
    pattern: /TypeError/i,
    hint: 'You combined incompatible types (for example, adding text and a number). Try converting with str() or int().',
  },
  {
    languages: ['python'],
    pattern: /IndexError/i,
    hint: 'You tried to access a list item past the end of the list. Remember Python list indexes start at 0.',
  },

  // JavaScript
  {
    languages: ['javascript'],
    pattern: /ReferenceError: .* is not defined/i,
    hint: 'A variable or function name was used before being declared. Check spelling and capitalization.',
  },
  {
    languages: ['javascript'],
    pattern: /SyntaxError/i,
    hint: 'There is a typo in the code structure—check for missing quotes, commas, parentheses (), or curly braces {}.',
  },
  {
    languages: ['javascript'],
    pattern: /TypeError: Cannot read propert/i,
    hint: 'You tried to read a property on something that is null or undefined. Make sure the value exists first.',
  },
  {
    languages: ['javascript'],
    pattern: /TypeError: .* is not a function/i,
    hint: 'You added () after something that is not a function. Double-check the variable name and method spelling.',
  },

  // SQL
  {
    languages: ['sql'],
    pattern: /no such table/i,
    hint: 'That table does not exist yet in this fresh in-memory database. Include your CREATE TABLE statement above the SELECT query.',
  },
  {
    languages: ['sql'],
    pattern: /no such column/i,
    hint: 'A column name in your query does not match your CREATE TABLE definition. Check spelling and quotes.',
  },
  {
    languages: ['sql'],
    pattern: /syntax error/i,
    hint: 'Check your SQL keywords (SELECT, FROM, WHERE), commas between column names, and semicolons (;) at the end of statements.',
  },
  {
    languages: ['sql'],
    pattern: /UNIQUE constraint failed/i,
    hint: 'You tried to insert a duplicate value into a PRIMARY KEY or UNIQUE column.',
  },

  // Java
  {
    languages: ['java'],
    pattern: /cannot find symbol/i,
    hint: 'Java could not find a variable, method, or class you referenced. Check spelling, capitalization, and imports.',
  },
  {
    languages: ['java'],
    pattern: /';' expected/i,
    hint: 'Java requires a semicolon (;) at the end of each statement.',
  },
  {
    languages: ['java'],
    pattern: /class .* is public, should be declared in a file named/i,
    hint: 'In Java, the public class name usually needs to match the filename (try naming your class Main).',
  },

  // C / C++
  {
    languages: ['c', 'cpp'],
    pattern: /expected ';' before/i,
    hint: 'A semicolon (;) is missing on the line right before the reported line.',
  },
  {
    languages: ['c', 'cpp'],
    pattern: /undeclared|was not declared in this scope/i,
    hint: 'Check that the variable or function is declared above where you use it and that you included the right #include header.',
  },
  {
    languages: ['c', 'cpp'],
    pattern: /segmentation fault|SIGSEGV/i,
    hint: 'Your program accessed invalid memory—often caused by an out-of-bounds array index or an uninitialized pointer.',
  },
  {
    languages: ['c', 'cpp'],
    pattern: /undefined reference/i,
    hint: 'The compiler saw a function declaration, but the function body or required library is missing.',
  },
];

export function getErrorHint(language: LanguageId, errorText: string): string | undefined {
  const cleaned = errorText.trim();
  if (!cleaned) return undefined;

  for (const rule of HINT_RULES) {
    if (rule.languages && !rule.languages.includes(language)) continue;
    if (rule.pattern.test(cleaned)) {
      return rule.hint;
    }
  }
  return undefined;
}
