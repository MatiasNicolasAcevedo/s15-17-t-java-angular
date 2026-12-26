import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

/** On a new page, also of results, go to the top; or to the section that the address names. */
export default function ScrollToPlace() {
  const { pathname, hash, search, key } = useLocation();
  const isBack = useNavigationType() === "POP";
  const page = new URLSearchParams(search).get("page");
  useEffect(() => {
    // Going back, the browser returns to where the person was
    if (!isBack && !hash) window.scrollTo({ top: 0, behavior: "instant" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on a new page
  }, [pathname, hash, page]);
  // Also when the same section is asked for again
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);
  return null;
}
