import { forwardRef, version, type ReactElement, type ReactNode, type Ref } from 'react';

/**
 * Passes a `ref` on to a function component in React 18 as well as 19. React 19 hands `ref` over as a prop; React 18
 * strips it from the props unless the component is made with `forwardRef`. The component keeps its own signature and
 * reads `ref` from its props in both versions.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withRef<C extends (props: any) => ReactNode>(render: C): C {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component = forwardRef((props: any, ref) => render(ref === null ? props : { ...props, ref }));
  component.displayName = render.name;
  return component as unknown as C;
}

const REF_IS_A_PROP = Number(version.split('.')[0]) >= 19;

/** The `ref` given to an element (a trigger to clone): a prop in React 19, `element.ref` in React 18. */
export function elementRef<T>(element: ReactElement): Ref<T> | undefined {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return REF_IS_A_PROP ? (element.props as any).ref : (element as any).ref;
}
