/** @jsxRuntime automatic */
import { createContext, useContext, type ComponentProps, type ComponentType, type ReactNode } from 'react';

type LinkProps = ComponentProps<'a'>;
type LinkComponent = ComponentType<LinkProps>;
function Anchor(props: LinkProps) {
  return <a {...props} />;
}
const LinkContext = createContext<LinkComponent>(Anchor);

export function UiLinkProvider({ component, children }: { component: LinkComponent; children: ReactNode }) {
  return <LinkContext.Provider value={component}>{children}</LinkContext.Provider>;
}

export function UiLink(props: LinkProps) {
  const Component = useContext(LinkContext);
  return <Component {...props} />;
}
