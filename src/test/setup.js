import '@testing-library/jest-dom';
import React from 'react';
import { vi } from 'vitest';

const MOTION_PROPS = new Set(['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap']);

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }) => React.createElement(React.Fragment, null, children),
  MotionConfig: ({ children }) => React.createElement(React.Fragment, null, children),
  motion: new Proxy({}, {
    get: (_, tag) => {
      const Tag = typeof tag === 'string' ? tag : 'div';
      return ({ children, ...props }) => {
        const cleanProps = Object.fromEntries(
          Object.entries(props).filter(([key]) => !MOTION_PROPS.has(key))
        );
        return React.createElement(Tag, cleanProps, children);
      };
    },
  }),
}));
