// Display names and highlighting rules for each snippet language.

export const LANG_LABEL: Record<string, string> = {
  node: "Node.js",
  js: "JavaScript",
  ts: "TypeScript",
  cpp: "C++",
  go: "Go",
  react: "React",
  java: "Java",
  python: "Python",
  nginx: "Nginx",
  browser: "Browser JS",
  http: "HTTP",
  yaml: "YAML",
  shell: "Shell",
  hcl: "Terraform",
  sql: "SQL",
  docker: "Dockerfile",
};

export const langLabel = (lang: string, override?: string): string => override ?? LANG_LABEL[lang] ?? lang;

type Family = "js" | "java" | "python" | "cpp" | "go" | "conf";

const FAMILY: Record<string, Family> = {
  node: "js",
  js: "js",
  ts: "js",
  react: "js",
  browser: "js",
  java: "java",
  python: "python",
  cpp: "cpp",
  go: "go",
};

const KEYWORDS: Record<Family, string> = {
  js: "const|let|var|function|return|if|else|for|of|in|while|await|async|import|from|export|new|try|catch|throw|class|extends|true|false|null|undefined|typeof|type|interface|number|string|boolean",
  java: "public|private|protected|static|final|class|new|return|if|else|for|while|try|catch|throw|throws|import|package|void|null|true|false|this|var",
  python: "def|return|if|else|elif|for|in|while|import|from|as|try|except|raise|with|class|None|True|False|and|or|not|pass|continue",
  cpp: "auto|bool|break|case|class|const|continue|do|double|else|false|for|if|include|int|long|namespace|new|nullptr|private|public|return|size_t|static|std|struct|switch|template|true|typename|using|vector|void|while",
  go: "break|case|chan|const|continue|default|defer|else|false|for|func|go|if|import|int|interface|map|nil|package|range|return|select|string|struct|switch|true|type|var",
  conf: "server|location|upstream|listen|proxy_pass|return|root|include|resource|variable|module|FROM|RUN|COPY|CMD|WORKDIR|EXPOSE|ENV|USER|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|ON|AND|OR|JOIN|ORDER|BY|LIMIT|BEGIN|COMMIT|ROLLBACK|FOR|VALUES|PRIMARY|KEY|NOT|NULL|ALTER|ADD|COLUMN",
};

// Comment syntax: Java snippets may be application.yml, so they accept both.
const COMMENT: Record<Family, string> = {
  js: String.raw`\/\/.*$`,
  java: String.raw`\/\/.*$|(?:^|\s)#.*$`,
  python: String.raw`(?:^|\s)#.*$`,
  cpp: String.raw`\/\/.*$`,
  go: String.raw`\/\/.*$`,
  conf: String.raw`(?:^|\s)#.*$|--\s.*$`,
};

const STRING = String.raw`"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|` + "`(?:[^`\\\\]|\\\\.)*`";

/** One regex per language; capture groups: 1 comment, 2 string, 3 keyword, 4 annotation, 5 number. */
export const tokenPattern = (lang: string): RegExp => {
  const family = FAMILY[lang] ?? "conf";
  return new RegExp(
    `(${COMMENT[family]})|(${STRING})|\\b(${KEYWORDS[family]})\\b|(@\\w+)|\\b(\\d[\\d_.]*)\\b`,
    "g"
  );
};
