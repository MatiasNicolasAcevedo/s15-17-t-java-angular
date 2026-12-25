import { useEffect } from "react";
import { useLocation } from "react-router";

/** On a new page, also of results, go to the top; or to the section that the address names. */
export default function ScrollToPlace() {
  const { pathname, hash, search } = useLocation();
  const page = new URLSearchParams(search).get("page");
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, page]);
  return null;
}
