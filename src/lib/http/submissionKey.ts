import { useRef } from "react";

export function useSubmissionKey() {
  const current = useRef<{ payload: string; key: string } | undefined>(
    undefined,
  );
  return {
    for(data: unknown) {
      const payload = JSON.stringify(data);
      if (current.current?.payload !== payload) {
        const key = Array.from(
          crypto.getRandomValues(new Uint8Array(16)),
          (byte) => byte.toString(16).padStart(2, "0"),
        ).join("");
        current.current = { payload, key };
      }
      return current.current.key;
    },
    clear() {
      current.current = undefined;
    },
  };
}
