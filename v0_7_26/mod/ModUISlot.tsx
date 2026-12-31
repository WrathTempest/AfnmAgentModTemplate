import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { InjectPlacement } from '../types/mod';
import { modUIRegistry, ModUIInjectHelper, type RegisteredUIGenerator } from './modUIRegistry';
import { useModReduxAPI } from './useModReduxAPI';

interface ModUISlotProps {
  name: string;
  element?: HTMLElement | null;
}

// Handles all placements except 'wrapElement'.
// Creates a container div at the target position and portals content into it.
const InjectionPortal: React.FC<{
  target: Element;
  content: React.ReactNode;
  placement: Exclude<InjectPlacement, 'wrapElement'>;
}> = ({ target, content, placement }) => {
  const [container] = useState<HTMLDivElement>(() => document.createElement('div'));

  useEffect(() => {
    if (placement === 'before') {
      target.insertAdjacentElement('beforebegin', container);
      return () => container.remove();
    }

    if (placement === 'after') {
      target.insertAdjacentElement('afterend', container);
      return () => container.remove();
    }

    if (placement === 'prependChild') {
      target.prepend(container);
      return () => container.remove();
    }

    if (placement === 'appendChild') {
      target.append(container);
      return () => container.remove();
    }

    if (typeof placement === 'object' && 'insertAt' in placement) {
      const ref = target.children[placement.insertAt] ?? null;
      target.insertBefore(container, ref);
      return () => container.remove();
    }

    if (placement === 'overlay') {
      const el = target as HTMLElement;
      const computed = window.getComputedStyle(el).position;
      const needsRelative = !['relative', 'absolute', 'fixed', 'sticky'].includes(computed);
      if (needsRelative) el.style.position = 'relative';
      container.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
      target.append(container);
      return () => {
        container.remove();
        if (needsRelative) el.style.position = '';
      };
    }

    if (placement === 'replaceContents') {
      const saved = document.createDocumentFragment();
      while (target.firstChild) saved.appendChild(target.firstChild);
      target.appendChild(container);
      return () => {
        container.remove();
        target.appendChild(saved);
      };
    }

    if (placement === 'replaceElement') {
      const parent = target.parentNode;
      const next = target.nextSibling;
      parent?.insertBefore(container, target);
      target.remove();
      return () => {
        container.remove();
        parent?.insertBefore(target, next);
      };
    }

    return () => container.remove();
  }, [target, container, placement]);

  return createPortal(content, container);
};

// Handles 'wrapElement': the user's outermost rendered element becomes the DOM parent of target.
//
// Strategy: portal content into a detached staging div. After React commits (useEffect),
// stage.firstElementChild is the user's wrapper element. We lift it into the real DOM at
// target's original position and move target inside it.
//
// The content should have a single outermost container element (e.g. a div with a border).
// Target is appended inside that element after any React-rendered children.
const WrapElementPortal: React.FC<{
  target: Element;
  content: React.ReactNode;
}> = ({ target, content }) => {
  // Detached staging area: never inserted into the document.
  // React renders content here; we lift the element out in useEffect.
  const [stage] = useState<HTMLDivElement>(() => document.createElement('div'));

  useEffect(() => {
    const wrapper = stage.firstElementChild as HTMLElement | null;
    if (!wrapper) return;

    const parent = target.parentNode;

    parent?.insertBefore(wrapper, target);
    wrapper.appendChild(target);

    return () => {
      parent?.insertBefore(target, wrapper);
      wrapper.remove();
    };
  }, [target, stage]);

  return createPortal(content, stage);
};

// Handles 'wrapContents': target's existing children are moved inside the content's
// outermost element, which is then appended to target. Target itself stays in place.
//
// Before: <target><child1 /><child2 /></target>
// After:  <target><user-content-div><child1 /><child2 /></user-content-div></target>
const WrapContentsPortal: React.FC<{
  target: Element;
  content: React.ReactNode;
}> = ({ target, content }) => {
  const [stage] = useState<HTMLDivElement>(() => document.createElement('div'));

  useEffect(() => {
    const wrapper = stage.firstElementChild as HTMLElement | null;
    if (!wrapper) return;

    const saved = document.createDocumentFragment();
    while (target.firstChild) saved.appendChild(target.firstChild);
    target.appendChild(wrapper);
    wrapper.appendChild(saved);

    return () => {
      const restored = document.createDocumentFragment();
      while (wrapper.firstChild) restored.appendChild(wrapper.firstChild);
      wrapper.remove();
      target.appendChild(restored);
    };
  }, [target, stage]);

  return createPortal(content, stage);
};

const ModUIInjections: React.FC<ModUISlotProps & { generators: RegisteredUIGenerator[] }> = ({
  name,
  element,
  generators,
}) => {
  const api = useModReduxAPI('mod-ui');
  const nodes = useMemo(() => {
    return generators.map(({ key, generator }) => {
      const portals: React.ReactNode[] = [];
      // A mod may register an injectUI handler that is not a function (e.g. a
      // typo or a corrupt save). Calling it would throw "n is not a function"
      // out of this map callback and crash the surrounding screen. Skip with a
      // diagnostic instead.
      if (typeof generator !== 'function') {
        console.error(
          `ModUISlot: registered generator for slot '${name}' is not a function (got ${typeof generator}); skipping.`,
        );
        return { key, portals };
      }
      const inject: ModUIInjectHelper = (selector, content, placement) => {
        const resolvedPlacement: InjectPlacement =
          placement ?? (selector === '' ? 'appendChild' : 'after');
        let target: Element | null = null;
        if (selector instanceof HTMLElement) {
          target = selector;
        } else if (selector === '') {
          target = element ?? null;
        } else {
          try {
            target = element?.querySelector(selector) ?? null;
          } catch {
            console.error('ModUISlot: Invalid selector', selector);
            return;
          }
        }
        if (!target) return;
        if (
          selector === '' &&
          (resolvedPlacement === 'replaceElement' || resolvedPlacement === 'wrapElement')
        ) {
          console.error(
            `ModUISlot: placement '${resolvedPlacement}' cannot be used on the slot root (selector ''). Use a child selector instead.`,
          );
          return;
        }
        if (resolvedPlacement === 'wrapElement') {
          portals.push(
            React.createElement(WrapElementPortal, { key: portals.length, target, content }),
          );
        } else if (resolvedPlacement === 'wrapContents') {
          portals.push(
            React.createElement(WrapContentsPortal, { key: portals.length, target, content }),
          );
        } else {
          portals.push(
            React.createElement(InjectionPortal, {
              key: portals.length,
              target,
              content,
              placement: resolvedPlacement,
            }),
          );
        }
      };
      try {
        generator(api, inject);
      } catch (error) {
        portals.length = 0;
        console.error(
          `ModUISlot: generator for slot '${name}' failed while creating its UI.`,
          error,
        );
      }
      return { key, portals };
    });
  }, [generators, api, element, name]);

  if (nodes.every(({ portals }) => portals.length === 0)) return null;

  return (
    <>
      {nodes.map(({ key, portals }) => (
        <ErrorBoundary
          key={key}
          fallback={null}
          onError={(error) =>
            console.error(`ModUISlot: injected UI for slot '${name}' failed to render.`, error)
          }
        >
          {portals}
        </ErrorBoundary>
      ))}
    </>
  );
};

export const ModUISlot: React.FC<ModUISlotProps> = React.memo(({ name, element }) => {
  const [generators, setGenerators] = useState(() => modUIRegistry.getGenerators(name));

  useEffect(() => {
    setGenerators(modUIRegistry.getGenerators(name));
    return modUIRegistry.subscribe(name, () => {
      setGenerators(modUIRegistry.getGenerators(name));
    });
  }, [name]);

  if (generators.length === 0) return null;
  return <ModUIInjections name={name} element={element} generators={generators} />;
});
