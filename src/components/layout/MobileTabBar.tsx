import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, Edit3, PenTool, Camera, Grid } from 'lucide-react';

export const MobileTabBar: React.FC = () => {
  const tabs = [
    { label: 'Organize', path: '/organize', icon: LayoutGrid },
    { label: 'Edit', path: '/editor', icon: Edit3 },
    { label: 'Sign', path: '/sign', icon: PenTool },
    { label: 'Scan', path: '/scanner', icon: Camera },
    { label: 'Toolbox', path: '/tools', icon: Grid },
  ];

  return (
    <div aria-label="Primary mobile navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-[#fffdf9]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl dark:border-brand-400/15 dark:bg-[#171410]/95">
      <div className="mx-auto flex h-16 max-w-xl items-stretch justify-around px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold transition-colors ${
                  isActive
                    ? 'my-1 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                    : 'my-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[.04] dark:hover:text-slate-200'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
};
