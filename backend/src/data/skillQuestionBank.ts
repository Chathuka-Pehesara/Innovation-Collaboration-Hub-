export interface QuestionItem {
  question: string;
  options: string[];
  answer: number;
}

const QUESTION_BANK: Record<string, QuestionItem[]> = {
  react: [
    {
      question: 'Which hook should you use to persist a mutable value across renders without triggering a re-render?',
      options: ['useRef', 'useState', 'useEffect', 'useMemo'],
      answer: 0,
    },
    {
      question: 'Why does React require a stable `key` prop when rendering lists?',
      options: [
        'To help React identify which items changed, were added, or were removed',
        'To automatically sort the array alphabetically',
        'To bind CSS classes to each DOM element',
        'To prevent TypeScript compilation errors',
      ],
      answer: 0,
    },
    {
      question: 'What happens if you pass an empty dependency array `[]` to `useEffect`?',
      options: [
        'The effect runs once after the initial mount (and cleanup on unmount)',
        'The effect runs on every state change',
        'The effect never executes',
        'The effect runs only before the component unmounts',
      ],
      answer: 0,
    },
    {
      question: 'Which hook is specifically designed to memoize a callback function reference between renders?',
      options: ['useCallback', 'useMemo', 'useReducer', 'useLayoutEffect'],
      answer: 0,
    },
    {
      question: 'In React, what is "lifting state up"?',
      options: [
        'Moving shared state to the closest common ancestor of components that need it',
        'Storing all component state inside `localStorage`',
        'Replacing `useState` with `window` global variables',
        'Moving JSX markup into a parent component',
      ],
      answer: 0,
    },
    {
      question: 'What is the main purpose of `React.memo`?',
      options: [
        'Skipping re-renders of a functional component when its props are unchanged',
        'Caching HTTP responses from `fetch` calls',
        'Managing global authentication state',
        'Creating portal containers outside the root DOM node',
      ],
      answer: 0,
    },
    {
      question: 'Which pattern lets a component pass data deeply down the tree without prop drilling?',
      options: ['Context API (`createContext` / `useContext`)', 'JSX Fragments', 'Error Boundaries', 'StrictMode'],
      answer: 0,
    },
    {
      question: 'What is a "controlled component" in React forms?',
      options: [
        'An input element whose value is driven by React state via `value` and `onChange`',
        'An input element that reads its value only via a DOM ref on submit',
        'A component wrapped inside `React.StrictMode`',
        'A component that cannot accept props',
      ],
      answer: 0,
    },
  ],
  javascript: [
    {
      question: 'What is a closure in JavaScript?',
      options: [
        'A function that retains access to its lexical scope even when executed outside that scope',
        'A block statement that automatically closes open network sockets',
        'A syntax error caused by missing curly braces',
        'A method for freezing object properties',
      ],
      answer: 0,
    },
    {
      question: 'Which array method returns a new array containing only elements that pass a predicate test?',
      options: ['Array.prototype.filter', 'Array.prototype.forEach', 'Array.prototype.reduce', 'Array.prototype.find'],
      answer: 0,
    },
    {
      question: 'What is the difference between `===` and `==` in JavaScript?',
      options: [
        '`===` checks both value and type without type coercion, while `==` performs type coercion',
        '`==` is faster because it skips object prototypes',
        '`===` only works on numbers and booleans',
        'There is no difference in modern ES6+',
      ],
      answer: 0,
    },
    {
      question: 'Which Promise combinator settles as soon as ANY of the input promises fulfills?',
      options: ['Promise.any', 'Promise.all', 'Promise.allSettled', 'Promise.resolve'],
      answer: 0,
    },
    {
      question: 'What does the nullish coalescing operator `??` check for?',
      options: [
        'Only `null` and `undefined`',
        'Any falsy value including `0`, `""`, and `false`',
        'Only empty arrays and objects',
        'Whether a variable is declared with `const`',
      ],
      answer: 0,
    },
    {
      question: 'In the JavaScript event loop, which queue has higher priority after the current call stack clears?',
      options: [
        'Microtask queue (e.g., Promise callbacks)',
        'Macrotask queue (e.g., `setTimeout`)',
        'Animation frame queue',
        'Network I/O thread pool',
      ],
      answer: 0,
    },
    {
      question: 'What does `Object.freeze(obj)` do?',
      options: [
        'Prevents adding, removing, or modifying top-level properties of `obj`',
        'Deep-clones the object into JSON',
        'Deletes all undefined keys on `obj`',
        'Converts the object into an immutable `Map`',
      ],
      answer: 0,
    },
    {
      question: 'Which statement about `const` declarations is true?',
      options: [
        'The variable binding cannot be reassigned, though properties of an object it holds can still mutate',
        'Objects assigned to `const` are deeply immutable',
        '`const` variables are hoisted and initialized to `undefined`',
        '`const` can only hold primitive values',
      ],
      answer: 0,
    },
  ],
  typescript: [
    {
      question: 'What is the safest TypeScript type for an unknown external JSON value before narrowing?',
      options: ['unknown', 'any', 'object', 'never'],
      answer: 0,
    },
    {
      question: 'What does the `Pick<T, K>` utility type produce?',
      options: [
        'A new type containing only the specified keys `K` from `T`',
        'A type with all properties of `T` made optional',
        'A union of all property values in `T`',
        'A type excluding null and undefined from `T`',
      ],
      answer: 0,
    },
    {
      question: 'How does `never` behave in TypeScript?',
      options: [
        'It represents values that never occur (e.g., a function that always throws or exhaustive switch checks)',
        'It is an alias for `void | undefined`',
        'It disables type checking for a single variable',
        'It matches any non-null primitive',
      ],
      answer: 0,
    },
    {
      question: 'What is a "discriminated union" in TypeScript?',
      options: [
        'A union of object types sharing a common literal property used for type narrowing',
        'A generic class that extends `Array`',
        'An intersection of two incompatible interfaces',
        'A runtime enum compiled to a WeakMap',
      ],
      answer: 0,
    },
    {
      question: 'What does `Readonly<T>` do to an interface `T`?',
      options: [
        'Marks all top-level properties of `T` as `readonly`',
        'Removes all optional modifiers from `T`',
        'Makes `T` usable only inside `namespace` blocks',
        'Freezes the object at runtime',
      ],
      answer: 0,
    },
    {
      question: 'Which keyword defines a custom user-defined type guard return type?',
      options: ['`arg is Type`', '`arg typeof Type`', '`arg instanceof Type`', '`arg as Type`'],
      answer: 0,
    },
    {
      question: 'What is the purpose of `tsconfig.json` `"strict": true`?',
      options: [
        'Enables strict type-checking options such as `strictNullChecks` and `noImplicitAny`',
        'Minifies the compiled JavaScript output',
        'Forces all files to use CommonJS modules',
        'Disables `async`/`await` syntax',
      ],
      answer: 0,
    },
    {
      question: 'What does `Omit<User, "password">` create?',
      options: [
        'A type with all properties of `User` except `"password"`',
        'A type containing only the `"password"` property',
        'A tuple of `[User, string]`',
        'A nullable version of `User`',
      ],
      answer: 0,
    },
  ],
  python: [
    {
      question: 'What is the primary difference between a `list` and a `tuple` in Python?',
      options: [
        'Lists are mutable while tuples are immutable',
        'Tuples can only store integers',
        'Lists cannot contain duplicate values',
        'Tuples are always sorted automatically',
      ],
      answer: 0,
    },
    {
      question: 'What does a Python generator function use to produce values lazily?',
      options: ['yield', 'return', 'await', 'lambda'],
      answer: 0,
    },
    {
      question: 'What is the purpose of a `with` statement (context manager) in Python?',
      options: [
        'To guarantee setup and cleanup (such as closing files) even if an exception occurs',
        'To run loops in parallel across CPU cores',
        'To define private class attributes',
        'To import modules conditionally at compile time',
      ],
      answer: 0,
    },
    {
      question: 'Which built-in data structure guarantees unique elements and O(1) average membership checks?',
      options: ['set', 'list', 'tuple', 'deque'],
      answer: 0,
    },
    {
      question: 'What does `*args` allow in a Python function definition?',
      options: [
        'Accepting a variable number of positional arguments as a tuple',
        'Accepting keyword-only arguments as a dictionary',
        'Marking all parameters as optional',
        'Enabling tail-call optimization',
      ],
      answer: 0,
    },
    {
      question: 'Why is a Python virtual environment (`venv`) used in projects?',
      options: [
        'To isolate project dependencies and package versions from the global Python installation',
        'To compile Python code to native C binaries',
        'To bypass the Global Interpreter Lock (GIL)',
        'To host static HTML files',
      ],
      answer: 0,
    },
    {
      question: 'What does `[x * 2 for x in nums if x > 0]` represent?',
      options: [
        'A list comprehension that doubles positive items in `nums`',
        'A generator that mutates `nums` in place',
        'A dictionary comprehension',
        'A syntax error in Python 3',
      ],
      answer: 0,
    },
    {
      question: 'In Python, what does `dict.get("key", default)` do if `"key"` is missing?',
      options: [
        'Returns `default` instead of raising a `KeyError`',
        'Inserts `"key": default` into the dictionary and raises `KeyError`',
        'Returns `False` regardless of `default`',
        'Deletes the last key in the dictionary',
      ],
      answer: 0,
    },
  ],
  'node.js': [
    {
      question: 'How does Node.js handle concurrent I/O operations on a single JavaScript thread?',
      options: [
        'Using the non-blocking event loop and libuv asynchronous I/O',
        'By spawning a full OS process for every incoming HTTP request',
        'By pausing execution until each file read completes',
        'By requiring a separate browser tab per request',
      ],
      answer: 0,
    },
    {
      question: 'What is Express middleware?',
      options: [
        'A function with access to `req`, `res`, and `next` that can inspect, modify, or terminate the request-response cycle',
        'A SQL database driver built into Node.js',
        'A frontend CSS bundler',
        'A replacement for `package.json`',
      ],
      answer: 0,
    },
    {
      question: 'Why should you avoid `fs.readFileSync` inside an Express route handler?',
      options: [
        'It blocks the event loop and prevents other requests from being served until the file read finishes',
        'It automatically deletes the file after reading',
        'It only works on Windows systems',
        'It bypasses HTTPS encryption',
      ],
      answer: 0,
    },
    {
      question: 'Which Node.js built-in feature is best for processing very large files without loading them completely into memory?',
      options: ['Streams (`fs.createReadStream`)', 'JSON.parse', 'Buffer.allocUnsafe', 'process.exit'],
      answer: 0,
    },
    {
      question: 'What is stored in `package-lock.json`?',
      options: [
        'The exact resolved dependency tree versions for deterministic installs',
        'Encrypted database passwords',
        'Compiled TypeScript `.d.ts` files',
        'Server TLS certificates',
      ],
      answer: 0,
    },
    {
      question: 'What does `process.env` contain in Node.js?',
      options: [
        'An object containing the user environment variables',
        'All currently active TCP sockets',
        'The AST of the entry script',
        'A list of installed global npm packages',
      ],
      answer: 0,
    },
    {
      question: 'In Express, how do you define an error-handling middleware?',
      options: [
        'With four parameters: `(err, req, res, next)`',
        'With two parameters: `(err, res)`',
        'By naming the function `onError`',
        'By calling `app.catch()`',
      ],
      answer: 0,
    },
    {
      question: 'Which HTTP status code is most appropriate for a newly created resource in a REST API?',
      options: ['201 Created', '200 OK', '204 No Content', '304 Not Modified'],
      answer: 0,
    },
  ],
  sql: [
    {
      question: 'Which SQL clause filters grouped rows AFTER `GROUP BY` aggregation?',
      options: ['HAVING', 'WHERE', 'ORDER BY', 'DISTINCT'],
      answer: 0,
    },
    {
      question: 'What does a `LEFT JOIN` return?',
      options: [
        'All rows from the left table and matching rows from the right table (or NULL if no match)',
        'Only rows that exist in both tables',
        'Only rows that exist in the right table',
        'A Cartesian product of both tables',
      ],
      answer: 0,
    },
    {
      question: 'What is the primary purpose of a database index?',
      options: [
        'To speed up read/lookup queries at the cost of extra storage and slightly slower writes',
        'To encrypt column values at rest',
        'To automatically back up the database daily',
        'To enforce foreign key cascades without constraints',
      ],
      answer: 0,
    },
    {
      question: 'What do the ACID properties in relational databases stand for?',
      options: [
        'Atomicity, Consistency, Isolation, Durability',
        'Availability, Caching, Indexing, Distribution',
        'Authentication, Compression, Integrity, Deployment',
        'Asynchronous, Concurrent, Immutable, Distributed',
      ],
      answer: 0,
    },
    {
      question: 'Which SQL constraint ensures a column value matches a primary key in another table?',
      options: ['FOREIGN KEY', 'UNIQUE', 'CHECK', 'DEFAULT'],
      answer: 0,
    },
    {
      question: 'What is the difference between `DELETE` and `TRUNCATE`?',
      options: [
        '`DELETE` removes rows individually (supporting `WHERE` and row triggers), whereas `TRUNCATE` quickly deallocates all table pages',
        '`TRUNCATE` can filter rows using `WHERE`',
        '`DELETE` drops the table schema completely',
        'There is no difference in PostgreSQL',
      ],
      answer: 0,
    },
    {
      question: 'Which aggregate function counts non-NULL values in a column?',
      options: ['COUNT(column)', 'SUM(column)', 'AVG(column)', 'MAX(column)'],
      answer: 0,
    },
    {
      question: 'Why do we normalize relational database tables?',
      options: [
        'To reduce data redundancy and prevent update/insert/delete anomalies',
        'To convert SQL tables into JSON documents',
        'To disable foreign key checks',
        'To store images directly inside primary keys',
      ],
      answer: 0,
    },
  ],
  html: [
    {
      question: 'Which HTML5 element is semantically intended for the primary navigation links of a page?',
      options: ['<nav>', '<section>', '<aside>', '<div>'],
      answer: 0,
    },
    {
      question: 'Why is the `alt` attribute important on `<img>` elements?',
      options: [
        'It provides accessible text for screen readers and displays fallback text if the image fails to load',
        'It sets the image resolution in DPI',
        'It compresses the image file size',
        'It prevents the image from being cached',
      ],
      answer: 0,
    },
    {
      question: 'What is the purpose of the `<main>` landmark element?',
      options: [
        'To wrap the dominant, unique content of the document body',
        'To define the browser tab title',
        'To hold external CSS stylesheets',
        'To create a modal dialog backdrop',
      ],
      answer: 0,
    },
    {
      question: 'Which attribute associates a `<label>` directly with a specific `<input>` element?',
      options: ['for (matching the input `id`)', 'name', 'placeholder', 'aria-role'],
      answer: 0,
    },
    {
      question: 'What does `defer` do on a `<script>` tag in the `<head>`?',
      options: [
        'Downloads the script in parallel and executes it in order after HTML parsing completes',
        'Blocks HTML parsing until the script executes',
        'Prevents the script from ever running',
        'Converts the script into WebAssembly',
      ],
      answer: 0,
    },
    {
      question: 'Which HTML element should wrap self-contained content such as a blog post or news card?',
      options: ['<article>', '<span>', '<footer>', '<small>'],
      answer: 0,
    },
    {
      question: 'What is the default `type` of a `<button>` inside a `<form>` if `type` is omitted?',
      options: ['submit', 'button', 'reset', 'none'],
      answer: 0,
    },
  ],
  css: [
    {
      question: 'Which CSS layout system is designed primarily for two-dimensional (rows AND columns) layouts?',
      options: ['CSS Grid (`display: grid`)', 'Flexbox (`display: flex`)', 'Float (`float: left`)', 'Inline-block'],
      answer: 0,
    },
    {
      question: 'What does `box-sizing: border-box` change about element sizing?',
      options: [
        'Padding and border are included inside the declared `width` and `height`',
        'Margin is added inside the border',
        'Borders become transparent',
        'Width automatically becomes 100%',
      ],
      answer: 0,
    },
    {
      question: 'Which CSS selector has the highest specificity among these?',
      options: ['#header', '.header', 'header', '*'],
      answer: 0,
    },
    {
      question: 'In Flexbox, which property aligns items along the cross axis?',
      options: ['align-items', 'justify-content', 'flex-direction', 'order'],
      answer: 0,
    },
    {
      question: 'What does `position: sticky` do?',
      options: [
        'Treats the element as relative until it crosses a scroll threshold, then sticks like fixed within its parent',
        'Locks the element to the bottom of the entire HTML document',
        'Removes the element from the page permanently',
        'Forces `z-index` to 9999',
      ],
      answer: 0,
    },
    {
      question: 'How are CSS Custom Properties (variables) declared and referenced?',
      options: [
        'Declared with `--name` and referenced with `var(--name)`',
        'Declared with `$name` and referenced with `@name`',
        'Declared with `@var` and referenced with `get(--name)`',
        'Declared with `let` inside `<style>`',
      ],
      answer: 0,
    },
  ],
  git: [
    {
      question: 'What is the difference between `git merge` and `git rebase`?',
      options: [
        '`merge` preserves branch history with a merge commit, while `rebase` replays commits linearly onto a new base',
        '`rebase` deletes the remote repository',
        '`merge` only works on a single file',
        'They produce identical commit graphs in all cases',
      ],
      answer: 0,
    },
    {
      question: 'What does `git stash` do?',
      options: [
        'Temporarily saves uncommitted working-directory and staged changes so you can switch context cleanly',
        'Permanently deletes untracked files',
        'Pushes tags to GitHub',
        'Creates a new remote branch',
      ],
      answer: 0,
    },
    {
      question: 'Which command downloads remote changes without modifying your local working files?',
      options: ['git fetch', 'git pull', 'git push', 'git reset --hard'],
      answer: 0,
    },
    {
      question: 'What is the safest way to undo a commit that has already been pushed to a shared branch?',
      options: ['git revert <commit>', 'git reset --hard HEAD~1 && git push --force', 'Deleting `.git`', 'git clean -fd'],
      answer: 0,
    },
    {
      question: 'What does `git cherry-pick <hash>` accomplish?',
      options: [
        'Applies the changes from a specific commit onto the current branch as a new commit',
        'Deletes all commits except `<hash>`',
        'Renames a branch',
        'Squashes the entire repository into one commit',
      ],
      answer: 0,
    },
    {
      question: 'Which file specifies patterns of files that Git should not track?',
      options: ['.gitignore', '.gitkeep', '.gitconfig', '.gitattributes'],
      answer: 0,
    },
  ],
  docker: [
    {
      question: 'What is the difference between a Docker image and a Docker container?',
      options: [
        'An image is an immutable read-only template, while a container is a runnable instance of an image',
        'A container is stored in a Dockerfile, while an image only runs in Kubernetes',
        'Images are mutable at runtime, containers are not',
        'They are identical terms for the same object',
      ],
      answer: 0,
    },
    {
      question: 'Why are multi-stage builds used in a `Dockerfile`?',
      options: [
        'To separate build-time dependencies from the final runtime image and keep images small and secure',
        'To run multiple databases in a single process',
        'To disable layer caching',
        'To convert Linux containers into Windows VMs',
      ],
      answer: 0,
    },
    {
      question: 'What is the purpose of Docker Volumes?',
      options: [
        'To persist data outside a container’s writable layer across container restarts and removals',
        'To increase CPU clock speed',
        'To expose container ports to the internet automatically',
        'To replace `docker-compose.yml`',
      ],
      answer: 0,
    },
    {
      question: 'Which file prevents unnecessary files (like `node_modules`) from being sent to the Docker build context?',
      options: ['.dockerignore', '.gitignore', 'docker-compose.yml', 'Dockerfile.lock'],
      answer: 0,
    },
    {
      question: 'What does `-p 8080:3000` do in `docker run`?',
      options: [
        'Maps port 8080 on the host machine to port 3000 inside the container',
        'Sets the container memory limit to 8080 MB',
        'Starts 3000 replicas of the container',
        'Limits CPU usage to 80%',
      ],
      answer: 0,
    },
  ],
  default: [
    {
      question: 'Which practice best ensures a software change does not break existing behavior?',
      options: [
        'Writing automated unit and integration tests and running them in CI',
        'Skipping code reviews to deploy faster',
        'Hardcoding production credentials in source control',
        'Disabling error logging',
      ],
      answer: 0,
    },
    {
      question: 'What is the primary goal of separation of concerns in software architecture?',
      options: [
        'Dividing a system into distinct modules with clear responsibilities so code is easier to maintain and test',
        'Putting all database, UI, and routing logic into a single file',
        'Removing all function parameters',
        'Using only global variables for state',
      ],
      answer: 0,
    },
    {
      question: 'Why are environment variables used for API keys and database URLs?',
      options: [
        'To keep secrets out of source code and allow different configurations per environment',
        'To make the frontend bundle larger',
        'To bypass HTTPS',
        'Because JSON files cannot store strings',
      ],
      answer: 0,
    },
    {
      question: 'What does RESTful idempotency mean for an HTTP `PUT` or `DELETE` request?',
      options: [
        'Making the same request multiple times produces the same server state as making it once',
        'The request can never return a 200 status code',
        'The request automatically caches in the browser forever',
        'The server restarts after every request',
      ],
      answer: 0,
    },
    {
      question: 'Which approach helps prevent SQL injection vulnerabilities?',
      options: [
        'Using parameterized queries / prepared statements or an ORM',
        'Concatenating raw user input directly into SQL strings',
        'Hiding error messages in CSS',
        'Validating input only on the frontend',
      ],
      answer: 0,
    },
    {
      question: 'What is the purpose of a Pull Request (PR) code review?',
      options: [
        'Catching bugs early, sharing knowledge, and verifying code quality before merging',
        'Deleting git commit history',
        'Bypassing automated tests',
        'Deploying directly without version control',
      ],
      answer: 0,
    },
  ],
};

const SKILL_ALIASES: Record<string, string> = {
  js: 'javascript',
  ts: 'typescript',
  node: 'node.js',
  nodejs: 'node.js',
  'node js': 'node.js',
  reactjs: 'react',
  'react.js': 'react',
  nextjs: 'react',
  'next.js': 'react',
  postgres: 'sql',
  postgresql: 'sql',
  mysql: 'sql',
  github: 'git',
  html5: 'html',
  css3: 'css',
  'tailwind css': 'css',
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildRandomizedQuiz(skillName: string, count = 5): QuestionItem[] {
  const normalized = skillName.trim().toLowerCase();
  const mappedKey = SKILL_ALIASES[normalized] || normalized;
  const pool = QUESTION_BANK[mappedKey] || QUESTION_BANK.default;

  const selected = shuffleArray(pool).slice(0, Math.min(count, pool.length));

  // Shuffle answer options for every question so option positions vary per user & attempt
  return selected.map((q) => {
    const indexedOptions = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.answer,
    }));
    const shuffledOptions = shuffleArray(indexedOptions);
    const newAnswerIndex = shuffledOptions.findIndex((opt) => opt.isCorrect);

    return {
      question: q.question,
      options: shuffledOptions.map((opt) => opt.text),
      answer: newAnswerIndex,
    };
  });
}
