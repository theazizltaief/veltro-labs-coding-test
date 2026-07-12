import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import type { ReactNode, KeyboardEvent } from 'react';

// --- Types (from the exercise, unchanged) ---
interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
  registerTrigger: (value: string, ref: React.RefObject<HTMLButtonElement | null>) => void;
  unregisterTrigger: (value: string) => void;
}

interface TabsProps {
  defaultTab?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

interface TabsListProps {
  children: ReactNode;
  className?: string;
}

interface TabsTriggerProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
}

interface TabsContentProps {
  value: string;
  children: ReactNode;
  forceMount?: boolean;
}

// --- Context setup ---
const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error('Tabs compound components must be rendered inside <Tabs>');
  }
  return ctx;
}

// --- Tabs: the parent, holds the active tab state ---
function Tabs({ defaultTab, value, onValueChange, children }: TabsProps) {
  // this is my own internal state, used only if nobody passed a "value" prop (uncontrolled mode)
  const [internalValue, setInternalValue] = useState(defaultTab ?? '');

  // here I check: did the parent pass a "value" prop? if yes, I'm in controlled mode.
  let activeValue: string;
  let handleValueChange: (value: string) => void;

  if (value !== undefined) {
    // controlled mode: the parent owns the state, I just use what they gave me
    activeValue = value;
    if (onValueChange) {
      handleValueChange = onValueChange;
    } else {
      handleValueChange = () => {}; // no-op fallback if they forgot to pass onValueChange
    }
  } else {
    // uncontrolled mode: I manage my own state internally
    activeValue = internalValue;
    handleValueChange = setInternalValue;
  }

  // simplification: registerTrigger/unregisterTrigger are placeholders here.
  // in a fuller implementation, these would track refs of each trigger button
  // so arrow-key navigation could move focus between them. Skipped for time.
  function registerTrigger() {}
  function unregisterTrigger() {}

  return (
    <TabsContext.Provider
      value={{
        value: activeValue,
        onValueChange: handleValueChange,
        registerTrigger,
        unregisterTrigger,
      }}
    >
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

// --- Tabs.List: just a wrapper for layout/accessibility grouping ---
function TabsList({ children, className }: TabsListProps) {
  return (
    <div role="tablist" className={className}>
      {children}
    </div>
  );
}

// --- Tabs.Trigger: the clickable button for one tab ---
function TabsTrigger({ value, children, disabled }: TabsTriggerProps) {
  const context = useTabsContext();

  // check if THIS trigger's value matches the currently active tab
  let isActive: boolean;
  if (context.value === value) {
    isActive = true;
  } else {
    isActive = false;
  }

  function handleClick() {
    context.onValueChange(value);
  }

  return (
    <button role="tab" aria-selected={isActive} disabled={disabled} onClick={handleClick}>
      {children}
    </button>
  );
}

// --- Tabs.Content: only renders if it matches the active tab ---
function TabsContent({ value, children, forceMount }: TabsContentProps) {
  const context = useTabsContext();

  let isActive: boolean;
  if (context.value === value) {
    isActive = true;
  } else {
    isActive = false;
  }

  // if this tab isn't active, and we're not forcing it to stay mounted, render nothing
  if (!isActive && !forceMount) {
    return null;
  }

  return (
    <div role="tabpanel" hidden={!isActive}>
      {children}
    </div>
  );
}

Tabs.List = TabsList;
Tabs.Trigger = TabsTrigger;
Tabs.Content = TabsContent;

export { Tabs };