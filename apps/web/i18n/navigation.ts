import { createNavigation } from 'next-intl/navigation';

import { routing } from './routing.ts';

/** Locale-aware Link, redirect, usePathname and useRouter: switching keeps the same page. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
