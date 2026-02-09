# Research: Task Filtering and View Management

**Feature**: 001-task-filters
**Date**: 2026-02-09
**Status**: Completed

## Overview

This document captures technical research and decisions for implementing task filtering functionality in the Next.js dashboard. All decisions prioritize simplicity, performance, and compatibility with the existing stack (Next.js 16, React 19, Tailwind CSS 4).

---

## 1. Filter State Management Pattern

### Decision: Custom Hook with Local Component State

**Chosen Approach**: Implement a custom `useTaskFilter` hook that manages filter state using React's `useState` and persists to localStorage.

### Rationale

- **Simplicity**: No additional dependencies or complex state management libraries needed
- **Performance**: Local state updates are immediate and don't trigger unnecessary re-renders
- **Encapsulation**: Hook pattern keeps filter logic reusable and testable
- **Persistence**: Easy integration with localStorage for preference saving
- **SSR Compatible**: Works seamlessly with Next.js App Router and Server Components

### Alternatives Considered

| Approach | Pros | Cons | Why Rejected |
|----------|------|------|--------------|
| URL Search Params | Browser back/forward support, shareable URLs | Clutters URL, requires router navigation, slower updates | Overkill for simple UI state; filter preference is personal, not shareable |
| React Context | Global state access, no prop drilling | Unnecessary complexity for single-page feature, potential performance issues | Filter state only needed in dashboard page; no deep component tree |
| Zustand/Redux | Powerful state management, dev tools | Heavy dependency, learning curve, over-engineering | Feature is too simple to justify state management library |

### Implementation Notes

```typescript
// Hook signature
function useTaskFilter(tasks: Task[]) {
  const [filter, setFilter] = useState<FilterType>('all');
  const filteredTasks = useMemo(() => filterTasks(tasks, filter), [tasks, filter]);
  const counts = useMemo(() => calculateCounts(tasks), [tasks]);

  return { filter, setFilter, filteredTasks, counts };
}
```

---

## 2. LocalStorage Best Practices

### Decision: localStorage with Error Handling and SSR Safety

**Chosen Approach**: Use localStorage for filter preference persistence with proper error handling, SSR checks, and fallback to default state.

### Rationale

- **Persistence**: Survives page refreshes and browser restarts
- **Simplicity**: Native browser API, no dependencies
- **Privacy**: Data stays on user's device
- **Performance**: Synchronous access, no network latency
- **Compatibility**: Supported by all modern browsers

### Alternatives Considered

| Approach | Pros | Cons | Why Rejected |
|----------|------|------|--------------|
| sessionStorage | Same API as localStorage | Clears on tab close | Users expect filter preference to persist across sessions |
| Cookies | Works with SSR, sent to server | 4KB limit, sent with every request (overhead) | Unnecessary server communication for client-only preference |
| IndexedDB | Large storage capacity, async | Complex API, overkill for simple key-value | Filter preference is tiny (<100 bytes); localStorage is sufficient |

### Implementation Notes

```typescript
// Safe localStorage access with SSR check
function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue; // SSR safety

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setStoredValue = (newValue: T) => {
    try {
      setValue(newValue);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(newValue));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [value, setStoredValue] as const;
}
```

**Storage Key**: `task-filter-preference` (stores: `"all" | "active" | "completed"`)

**Error Handling**:
- Quota exceeded: Gracefully fail, use in-memory state
- Private browsing: localStorage may throw; catch and fallback
- SSR: Check `typeof window !== 'undefined'` before access

---

## 3. Drag-and-Drop Library Selection (Optional - P3)

### Decision: @dnd-kit/core

**Chosen Approach**: Use `@dnd-kit/core` for drag-and-drop functionality if P3 feature is implemented.

### Rationale

- **React 19 Compatible**: Actively maintained, works with latest React
- **Accessibility**: Built-in keyboard navigation and screen reader support
- **Performance**: Uses CSS transforms, 60fps animations
- **Modular**: Core package is lightweight (~30KB), add features as needed
- **Touch Support**: Works on mobile and tablet devices
- **Customizable**: Full control over drag preview and drop zones

### Alternatives Considered

| Library | Pros | Cons | Why Rejected |
|---------|------|------|--------------|
| react-beautiful-dnd | Popular, good docs | Not maintained, React 18 only, no React 19 support | Incompatible with React 19; project is archived |
| react-dnd | Mature, flexible | Complex API, larger bundle, HTML5 backend limitations | Steeper learning curve; @dnd-kit is simpler for our use case |
| Native HTML5 | No dependencies | Poor mobile support, limited customization, accessibility issues | Requires significant custom code for touch and a11y |

### Implementation Notes

**Installation**: `npm install @dnd-kit/core @dnd-kit/sortable`

**Bundle Size**: ~30KB (core) + ~10KB (sortable) = 40KB total

**Key Features Used**:
- `DndContext` for drag-and-drop provider
- `useSortable` hook for sortable list items
- `SortableContext` for sortable container
- Custom drag overlay for visual feedback

**Persistence**: Store task order as array of task IDs in localStorage (`task-order-preference`)

---

## 4. Dark Mode Implementation (Optional - P3)

### Decision: Tailwind CSS dark: class with next-themes

**Chosen Approach**: Use Tailwind's `dark:` variant with `next-themes` package for theme management and persistence.

### Rationale

- **Zero Flash**: next-themes prevents theme flash on page load (SSR-safe)
- **System Preference**: Automatically detects user's OS theme preference
- **Persistence**: Stores theme choice in localStorage
- **Tailwind Integration**: Works seamlessly with Tailwind's dark mode utilities
- **Lightweight**: ~2KB package, minimal overhead
- **Maintained**: Active development, Next.js 13+ compatible

### Alternatives Considered

| Approach | Pros | Cons | Why Rejected |
|----------|------|------|--------------|
| Tailwind dark: class (manual) | No dependencies | Requires custom SSR flash prevention, manual persistence | next-themes solves these problems elegantly |
| CSS Variables | Full control, no dependencies | Complex setup, manual theme switching logic | More code to maintain; next-themes is battle-tested |
| Tailwind dark: media | Automatic system detection | No manual toggle, can't override system preference | Users want explicit control, not just system preference |

### Implementation Notes

**Installation**: `npm install next-themes`

**Setup**:
```tsx
// app/layout.tsx
import { ThemeProvider } from 'next-themes'

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

**Theme Toggle Component**:
```tsx
import { useTheme } from 'next-themes'

function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}
```

**Tailwind Config**:
```js
// tailwind.config.js
module.exports = {
  darkMode: 'class', // Enable class-based dark mode
  // ... rest of config
}
```

**Color Scheme**: Adapt existing gradient colors for dark mode with sufficient contrast (WCAG AA compliance)

---

## 5. Animation Performance

### Decision: CSS Transitions with Tailwind Utilities

**Chosen Approach**: Use Tailwind's built-in transition utilities and CSS animations for smooth, performant filter transitions.

### Rationale

- **Performance**: CSS transitions are GPU-accelerated, 60fps by default
- **Simplicity**: No JavaScript animation libraries needed
- **Bundle Size**: Zero additional dependencies
- **Tailwind Integration**: Consistent with existing styling approach
- **Declarative**: Easy to read and maintain

### Alternatives Considered

| Approach | Pros | Cons | Why Rejected |
|----------|------|------|--------------|
| Framer Motion | Powerful, spring physics, gesture support | 50KB+ bundle size, overkill for simple transitions | Too heavy for basic fade/slide animations |
| React Spring | Physics-based, smooth | 30KB bundle, complex API | Unnecessary complexity for filter transitions |
| GSAP | Industry standard, powerful | 50KB+, commercial license for some features | Overkill; CSS transitions are sufficient |

### Implementation Notes

**Filter Button Transitions**:
```tsx
<button className="transition-all duration-200 hover:scale-105 active:scale-95">
  Filter
</button>
```

**Task List Fade-In**:
```tsx
<div className="animate-in fade-in duration-300">
  {filteredTasks.map(task => <TaskItem key={task.id} task={task} />)}
</div>
```

**Count Badge Updates**:
```tsx
<span className="transition-all duration-200 ease-in-out">
  {count}
</span>
```

**Performance Targets**:
- Filter switch: <300ms total (state update + re-render + animation)
- Count updates: <200ms (immediate state update + smooth number transition)
- Drag-and-drop (optional): 60fps during drag operation

**Optimization Techniques**:
- Use `transform` and `opacity` for animations (GPU-accelerated)
- Avoid animating `width`, `height`, `top`, `left` (causes layout reflow)
- Use `will-change` sparingly for complex animations
- Memoize filtered task lists with `useMemo`
- Memoize count calculations with `useMemo`

---

## Summary of Decisions

| Area | Decision | Dependency | Bundle Impact |
|------|----------|------------|---------------|
| Filter State | Custom hook with useState | None | 0 KB |
| Persistence | localStorage with error handling | None | 0 KB |
| Drag-and-Drop (P3) | @dnd-kit/core + sortable | @dnd-kit | ~40 KB |
| Dark Mode (P3) | Tailwind dark: class + next-themes | next-themes | ~2 KB |
| Animations | CSS transitions via Tailwind | None | 0 KB |

**Total Bundle Impact**:
- Core feature (P1-P2): 0 KB (no new dependencies)
- With optional features (P3): ~42 KB (dnd-kit + next-themes)

**Performance Profile**:
- Filter switching: <300ms (target: <1s) ✓
- Count updates: <200ms (target: <200ms) ✓
- Animations: 60fps (GPU-accelerated) ✓

---

## Implementation Readiness

✅ All technical decisions finalized
✅ No additional research required
✅ Dependencies identified and justified
✅ Performance targets achievable
✅ Ready to proceed to Phase 1 (Data Model & Contracts)

**Next Step**: Create `data-model.md` with filter types and data structures
