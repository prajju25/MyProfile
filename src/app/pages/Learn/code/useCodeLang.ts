import { usePersistentState } from "../../../hooks/usePersistentState";
import { CodeBlock } from "../model/learnTypes";

/** The reader's preferred snippet language, remembered across steps and visits. */
export const useCodeLang = (block?: CodeBlock) => {
  const [preferred, setPreferred] = usePersistentState<string>("pk-learn-lang", "node");
  const available = block?.snippets.map((s) => s.lang) ?? [];
  const lang = available.includes(preferred) ? preferred : available[0];
  return { lang, choose: setPreferred };
};
