// Display names and highlighting rules for each snippet language.

export const LANG_LABEL: Record<string, string> = {
  node: "Node.js",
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

type Family = "js" | "java" | "python" | "conf";

const FAMILY: Record<string, Family> = { node: "js", react: "js", browser: "js", java: "java", python: "python" };

const KEYWORDS: Record<Family, string> = {
  js: "const|let|var|function|return|if|else|for|of|in|while|await|async|import|from|export|new|try|catch|throw|class|extends|true|false|null|undefined|typeof",
  java: "public|private|protected|static|final|class|new|return|if|else|for|while|try|catch|throw|throws|import|package|void|null|true|false|this|var",
  python: "def|return|if|else|elif|for|in|while|import|from|as|try|except|raise|with|class|None|True|False|and|or|not|pass|continue",
  conf: "server|location|upstream|listen|proxy_pass|return|root|include|resource|variable|module|FROM|RUN|COPY|CMD|WORKDIR|EXPOSE|ENV|USER|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|ON|AND|OR|JOIN|ORDER|BY|LIMIT|BEGIN|COMMIT|ROLLBACK|FOR|VALUES|PRIMARY|KEY|NOT|NULL|ALTER|ADD|COLUMN",
};

// Comment syntax: Java snippets may be application.yml, so they accept both.
const COMMENT: Record<Family, string> = {
  js: String.raw`\/\/.*$`,
  java: String.raw`\/\/.*$|(?:^|\s)#.*$`,
  python: String.raw`(?:^|\s)#.*$`,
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
