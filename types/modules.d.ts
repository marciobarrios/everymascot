declare module "page-mascot" {
  import type { JSX } from "react";

  export function Mascot(props: {
    directions: string;
    reactions: string;
    size?: number;
    label?: string;
    className?: string;
  }): JSX.Element;
}

declare module "@dicebear/styles/*.json" {
  const value: {
    meta?: { license?: { name?: string; text?: string; url?: string } };
    colors?: Record<string, unknown>;
    components?: Record<string, unknown>;
  };
  export default value;
}
