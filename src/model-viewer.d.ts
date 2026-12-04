import type { DetailedHTMLProps, HTMLAttributes } from "react";

// Tipagem do web component <model-viewer> (Google) para o JSX.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        alt?: string;
        poster?: string;
        loading?: string;
        reveal?: string;
        autoplay?: string;
      };
    }
  }
}
