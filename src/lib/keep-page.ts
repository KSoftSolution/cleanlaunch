import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";

type State = { error?: string; values?: Record<string, string> };

/** Why a form didn't get an answer, in words a visitor can act on. */
export function noAnswer(error: unknown): string {
  if (unstable_isUnrecognizedActionError(error)) return "We just updated the site. Reload this page and try again.";
  return "We couldn't reach the server. Check your connection and try again.";
}

/**
 * Wraps a server action for useActionState. When a phone loses its connection mid-request the call rejects, and
 * React then replaces the whole page with the error screen. This keeps the form, its text and a clear message instead.
 * Redirects from the action still go through.
 */
export function keepPage<S extends object>(action: (prev: S, formData: FormData) => Promise<S>) {
  return async (prev: S, formData: FormData): Promise<S> => {
    try {
      return await action(prev, formData);
    } catch (error) {
      unstable_rethrow(error);
      console.error(error);
      const values: Record<string, string> = {};
      for (const key of new Set(formData.keys())) {
        const all = formData.getAll(key).filter((v): v is string => typeof v === "string");
        if (all.length && !key.startsWith("$") && !/password/i.test(key)) values[key] = all.join(",");
      }
      return { error: noAnswer(error), values } satisfies State as S;
    }
  };
}
