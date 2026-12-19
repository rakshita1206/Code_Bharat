
import {
  ShieldCheck,
  Database,
  AlertTriangle,
  ClipboardCheck,
  RefreshCw,
  Activity
} from 'lucide-react';

const cards = [
  {
    title: 'Consent Overview',
    description: 'Granted and withdrawn consent states',
    icon: ShieldCheck,
    color: 'text-cyan-600',
    bg: 'bg-cyan-50'
  },
  {
    title: 'Erasure Requests',
    description: 'Pending and completed data erasures',
    icon: Database,
    color: 'text-blue-600',
    bg: 'bg-blue-50'
  },
  {
    title: 'Breach Incidents',
    description: 'Detected security incidents',
    icon: AlertTriangle,
    color: 'text-orange-600',
    bg: 'bg-orange-50'
  },
  {
    title: 'Audit Verification',
    description: 'Hash-chain verification status',
    icon: ClipboardCheck,
    color: 'text-purple-600',
    bg: 'bg-purple-50'
  }
];

function Dashboard() {
  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Privacy Dashboard
          </h1>

          <p className="text-slate-500 mt-2">
            Monitor consent, data erasure and security incidents.
          </p>
        </div>

        <button
          disabled
          title="Available after backend integration"
          className="flex items-center gap-2 bg-slate-200 text-slate-500 px-4 py-2 rounded-lg cursor-not-allowed"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
            >

              <div className="flex items-center gap-3">

                <div className={`${card.bg} p-3 rounded-lg`}>
                  <Icon size={25} className={card.color} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-800">
                    {card.title}
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    {card.description}
                  </p>
                </div>

              </div>

              <div className="mt-6 border-t pt-4">
                <span className="text-sm text-amber-600">
                  Awaiting backend integration
                </span>
              </div>

            </div>
          );
        })}

      </div>

      {/* Activity Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">

        <div className="flex items-center gap-2">
          <Activity className="text-cyan-600" size={22} />

          <h2 className="text-lg font-semibold text-slate-800">
            System Activity
          </h2>
        </div>

        <p className="text-sm text-slate-500 mt-3">
          Audit events and security incidents will appear here
          after connecting the backend APIs.
        </p>

      </div>

    </div>
  );
}

export default Dashboard;
