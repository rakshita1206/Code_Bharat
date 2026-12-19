
import { useState } from 'react';
import {
  ShieldCheck,
  ShieldX,

  Info
} from 'lucide-react';

interface ConsentItem {
  id: number;
  field: string;
  purpose: string;
  status: 'Granted' | 'Withdrawn';
}

const initialConsents: ConsentItem[] = [
  {
    id: 1,
    field: 'Email Address',
    purpose: 'Account communication',
    status: 'Granted'
  },
  {
    id: 2,
    field: 'Phone Number',
    purpose: 'SMS notifications',
    status: 'Granted'
  },
  {
    id: 3,
    field: 'Location',
    purpose: 'Location-based services',
    status: 'Withdrawn'
  },
  {
    id: 4,
    field: 'Purchase History',
    purpose: 'Personalized recommendations',
    status: 'Granted'
  },
  {
    id: 5,
    field: 'Profile Information',
    purpose: 'Profile personalization',
    status: 'Withdrawn'
  }
];

function Consent() {
  const [consents, setConsents] = useState(initialConsents);

  const toggleConsent = (id: number) => {
    setConsents((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === 'Granted'
                  ? 'Withdrawn'
                  : 'Granted'
            }
          : item
      )
    );
  };

  const grantedCount = consents.filter(
    (item) => item.status === 'Granted'
  ).length;

  const withdrawnCount = consents.length - grantedCount;

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Consent Management
        </h1>

        <p className="text-slate-500 mt-2">
          Manage individual data permissions purpose by purpose.
        </p>
      </div>

      {/* Information Notice */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
        <Info className="text-blue-600 mt-1" size={20} />

        <p className="text-sm text-blue-800">
          Preview mode: These are sample consent records.
          Changes are temporary and will reset when the page
          reloads. Backend integration is pending.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Total Data Fields
          </p>

          <h2 className="text-3xl font-bold mt-2">
            {consents.length}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Granted
          </p>

          <h2 className="text-3xl font-bold text-green-600 mt-2">
            {grantedCount}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Withdrawn
          </p>

          <h2 className="text-3xl font-bold text-red-600 mt-2">
            {withdrawnCount}
          </h2>
        </div>

      </div>

      {/* Consent Table */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">

        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-slate-800">
            Purpose-wise Permissions
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Each data field has its own independent permission.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-slate-50 text-slate-500 text-sm">
              <tr>
                <th className="p-4">Data Field</th>
                <th className="p-4">Purpose</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {consents.map((item) => (
                <tr key={item.id} className="border-t">

                  <td className="p-4 font-medium text-slate-800">
                    {item.field}
                  </td>

                  <td className="p-4 text-slate-600">
                    {item.purpose}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        item.status === 'Granted'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => toggleConsent(item.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
                        item.status === 'Granted'
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-green-50 text-green-600 hover:bg-green-100'
                      }`}
                    >
                      {item.status === 'Granted' ? (
                        <>
                          <ShieldX size={16} />
                          Withdraw
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={16} />
                          Grant
                        </>
                      )}
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
}

export default Consent;
