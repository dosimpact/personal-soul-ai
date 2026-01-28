import { useState, forwardRef, useMemo, useCallback } from "react";
import type {
  ReactNode,
  ReactElement,
  HTMLAttributes,
  ForwardRefExoticComponent,
} from "react";
import React from "react";

type StackItemName = "preview" | string;

interface StackItemProps {
  name: StackItemName;
  children: ReactNode;
  condition?: boolean;
}

interface StackComponent
  extends ForwardRefExoticComponent<
    {
      children: ReactElement<StackItemProps> | ReactElement<StackItemProps>[];
    } & HTMLAttributes<HTMLDivElement>
  > {
  StackItem: (props: StackItemProps) => ReactElement<any>;
  PreviewItem: (props: { children: ReactNode }) => ReactElement<any>;
}

interface StackActions {
  push: () => void;
  pop: () => void;
  clear: () => void;
  currentIndex: number;
}

export function useStack<T extends StackItemName>(allStackNames: T[] = []) {
  const [currentStackNames, setCurrentStackNames] = useState<T[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const push = useCallback(() => {
    if (currentIndex < allStackNames.length - 1) {
      const name = allStackNames[currentIndex + 1];
      setCurrentStackNames((prev) => [...prev, name]);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, allStackNames]);

  const pop = useCallback(() => {
    setCurrentStackNames((prev) => prev.slice(0, -1));
    setCurrentIndex((prev) => prev - 1);
  }, []);

  const clear = useCallback(() => {
    setCurrentStackNames([]);
    setCurrentIndex(-1);
  }, []);

  const StackItem = useCallback((props: StackItemProps) => {
    return <>{props.children}</>;
  }, []);
  StackItem.displayName = "StackItem";

  const PreviewItem = useCallback(
    (props: { children: ReactNode }) => {
      return <StackItem name="preview">{props.children}</StackItem>;
    },
    [StackItem],
  );

  const Stack = forwardRef<HTMLDivElement, Parameters<StackComponent>[0]>(
    ({ children, ...props }, ref) => {
      const _children = Array.isArray(children) ? children : [children];

      const targetStackItems = useMemo(() => {
        return _children
          .filter((childItem) => {
            const isPreview = childItem.props.name === "preview";
            const isCondition =
              childItem?.props?.condition === undefined
                ? true
                : childItem?.props?.condition;

            const isInStack = currentStackNames.includes(
              childItem.props.name as T,
            );

            return isCondition && (isPreview || isInStack);
          })
          .map((child, index) => {
            const key = `${child.props.name}-${index}`;
            return React.cloneElement(child, { key });
          });
      }, [_children]);

      if (!targetStackItems.length) return null;

      return (
        <div ref={ref} {...props}>
          {targetStackItems}
        </div>
      );
    },
  ) as StackComponent;
  Stack.displayName = "Stack";

  Stack.StackItem = StackItem;
  Stack.PreviewItem = PreviewItem;

  const actions: StackActions = {
    push,
    pop,
    clear,
    currentIndex,
  };

  return [Stack, actions] as const;
}

// 상태 변경 랜더링 -> 최적화 . 배열 key
