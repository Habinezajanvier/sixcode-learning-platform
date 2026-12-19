import { Link } from "react-router";
import { Logo } from "@/app/components/ui/logo";

export function HomeLogoLink() {
  return (
    <Link to="/" aria-label="SixCode home" className="inline-flex">
      <Logo />
    </Link>
  );
}
