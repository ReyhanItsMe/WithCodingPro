import { readLessons } from "../js/kit";

const S = (label: string, url: string) => ({ label, url });

const SOURCES = {
  "py-tutorial": S("Python: Tutorial", "https://docs.python.org/3/tutorial/"),
  "py-data": S("Python: Data structures", "https://docs.python.org/3/tutorial/datastructures.html"),
  "py-fungsi": S("Python: Built-in functions", "https://docs.python.org/3/library/functions.html"),
  "py-intro": S("Python: An Informal Introduction", "https://docs.python.org/3/tutorial/introduction.html"),
  "py-control": S("Python: More on Control Flow", "https://docs.python.org/3/tutorial/controlflow.html"),
  "py-modules": S("Python: Modules", "https://docs.python.org/3/tutorial/modules.html"),
  "py-io": S("Python: Input and Output", "https://docs.python.org/3/tutorial/inputoutput.html"),
  "py-errors": S("Python: Errors and Exceptions", "https://docs.python.org/3/tutorial/errors.html"),
  "py-classes": S("Python: Classes", "https://docs.python.org/3/tutorial/classes.html"),
  "py-stdlib": S("Python: Brief tour of the standard library", "https://docs.python.org/3/tutorial/stdlib.html"),
  "py-pathlib": S("Python: pathlib", "https://docs.python.org/3/library/pathlib.html"),
  "py-json": S("Python: json", "https://docs.python.org/3/library/json.html"),
  "py-typing": S("Python: typing", "https://docs.python.org/3/library/typing.html"),
  "py-collections": S("Python: collections", "https://docs.python.org/3/library/collections.html"),
  "py-random": S("Python: random", "https://docs.python.org/3/library/random.html"),
  "py-venv": S("Python: venv", "https://docs.python.org/3/library/venv.html"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const pythonLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "systems", lang: "python", level: "beginner", category: "python" }, SOURCES));
