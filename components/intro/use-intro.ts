"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "tc:intro-complete";

interface IntroActions {
  complete: () => void;
  skip: () => void;
}

/** Session-scoped intro flag. Returns false on the server and first client render, then the real value. */
export function useIntroComplete(): [boolean, IntroActions] {
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const v = window.sessionStorage.getItem(KEY);
      setDone(Boolean(v));
    } catch {
      setDone(false);
    }
  }, []);

  const complete = useCallback(() => {
    try {
      window.sessionStorage.setItem(KEY, "1");
    } catch {
      /* storage blocked */
    }
    setDone(true);
  }, []);

  const skip = useCallback(() => {
    try {
      window.sessionStorage.setItem("tc:intro-skipped", "1");
      window.sessionStorage.setItem(KEY, "1");
    } catch {
      /* storage blocked */
    }
    setDone(true);
  }, []);

  return [done, { complete, skip }];
}