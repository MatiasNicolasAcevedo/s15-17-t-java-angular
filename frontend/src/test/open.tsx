import { render } from "@testing-library/react";
import App from "../App";

/** The whole app, at that address. */
export const open = (path: string) => {
  window.history.pushState(null, "", path);
  return render(<App />);
};
