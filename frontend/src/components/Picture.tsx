import type { ComponentProps } from "react";
import { pictureUrl } from "../services/http";

interface PictureProps extends Omit<ComponentProps<"img">, "src"> {
  path: string | null | undefined;
  alt: string;
}

/** Without a picture, an empty table top holds its place. */
export default function Picture({ path, className = "", ...rest }: PictureProps) {
  const look = `bg-wood-200 object-cover ${className}`;
  return path ? <img src={pictureUrl(path)} className={look} {...rest} /> : <div aria-hidden="true" className={look} />;
}
