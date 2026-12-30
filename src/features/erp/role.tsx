'use client';

import { createContext, useContext } from 'react';

const RoleContext = createContext('nonaktif');

/** UI only: hides what RLS already forbids. */
export const RoleProvider = ({ role, children }: { role: string; children: React.ReactNode }) => (
  <RoleContext value={role}>{children}</RoleContext>
);

export const useRole = () => useContext(RoleContext);
