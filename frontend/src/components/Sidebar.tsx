
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  Database,
  AlertTriangle,
  ClipboardList,
  LockKeyhole,
} from 'lucide-react';

const menuItems = [
  {
    name: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    name: 'Consent',
    path: '/consent',
    icon: ShieldCheck,
  },
  {
    name: 'Erasure',
    path: '/erasure',
    icon: Database,
  },
  {
    name: 'Breach',
    path: '/breach',
    icon: AlertTriangle,
  },
  {
    name: 'Audit Logs',
    path: '/audit-logs',
    icon: ClipboardList,
  },
];

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white flex flex-col shrink-0">

      {/* Logo and Branding */}
      <div className="px-6 py-6">
        <div className="flex items-center gap-3">
          <LockKeyhole size={30} className="text-cyan-400" />

          <div>
            <h1 className="text-xl font-bold">
              ConsentGuard
            </h1>
            <p className="text-xs text-slate-400">
              Privacy Governance
            </p>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="px-5 mt-5">
        <p className="text-xs uppercase tracking-wider text-slate-500 mb-5">
          Main Menu
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-400 border-l-4 border-cyan-400'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon size={20} />
                <span className="font-medium">
                  {item.name}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Project Information */}
      <div className="mt-12 mx-5 border-t border-slate-800 pt-5">
        <p className="text-xs uppercase tracking-wider text-slate-500 mb-3">
          Project
        </p>

        <h2 className="text-sm font-medium text-slate-200">
          The Consent Paradox
        </h2>

        <p className="text-xs text-slate-500 mt-2">
          CodeBharat 2026
        </p>
      </div>

      <div className="flex-1" />

      {/* Footer */}
      <div className="px-6 py-5 border-t border-slate-800">
        <p className="text-xs text-slate-500">
          Privacy Governance System
        </p>
      </div>

    </aside>
  );
}

export default Sidebar;
