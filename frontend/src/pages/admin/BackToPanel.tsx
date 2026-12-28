import { LuArrowLeft } from "react-icons/lu";
import { Link } from "react-router";

export default function BackToPanel() {
  return (
    <Link to="/admin" className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4">
      <LuArrowLeft aria-hidden="true" /> Panel
    </Link>
  );
}
