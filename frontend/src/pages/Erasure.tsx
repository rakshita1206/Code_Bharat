
import { useState } from 'react';
import {
  Search,
  Database,
  FileCheck,
  Trash2,
  Clock,
  Info
} from 'lucide-react';

interface StorageLayer {
  name: string;
  description: string;
  status: string;
}

export default function Erasure() {
  const [userId, setUserId] = useState('user_402');
  const [searched, setSearched] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  const [storageLayers] = useState<StorageLayer[]>([
    {
      name: 'Primary Database',
      description: 'User profile and account records',
      status: 'Pending'
    },
    {
      name: 'Secondary Storage',
      description: 'Application activity and stored records',
      status: 'Pending'
    }
  ]);

  const handleSearch = () => {
    setSearched(userId.trim().length > 0);
    setRequestSubmitted(false);
  };

  const handleErasureRequest = () => {
    setRequestSubmitted(true);
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Data Erasure Management
        </h1>

        <p className="text-slate-500 mt-2">
          Locate user data and manage erasure requests.
        </p>
      </div>

      {/* Preview Notice */}
      <div className="flex gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
        <Info className="text-blue-600 shrink-0" size={20} />

        <p className="text-sm text-blue-800">
          Preview mode: This page uses sample data.
          No real database records are searched or deleted.
          Backend integration is pending.
        </p>
      </div>

      {/* Search Section */}
      <div className="bg-white border rounded-xl p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          Find User Data
        </h2>

        <label className="block text-sm text-slate-600 mb-2">
          User ID
        </label>

        <div className="flex flex-col sm:flex-row gap-3">

          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter user ID"
            className="flex-1 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
          />

          <button
            onClick={handleSearch}
            className="flex items-center justify-center gap-2 bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700"
          >
            <Search size={18} />
            Search User
          </button>

        </div>

        {searched && (
          <div className="mt-5 p-4 bg-slate-50 border rounded-lg">
            <p className="text-sm text-slate-500">
              Sample user record
            </p>

            <p className="font-semibold text-slate-800 mt-1">
              {userId}
            </p>

            <p className="text-sm text-slate-500 mt-1">
              Demonstration record only.
            </p>
          </div>
        )}

      </div>

      {/* Storage Layers */}
      {searched && (
        <>
          <div className="bg-white border rounded-xl p-6 shadow-sm">

            <h2 className="text-lg font-semibold text-slate-800 mb-5">
              Data Storage Mapping
            </h2>

            <div className="space-y-4">

              {storageLayers.map((layer) => (
                <div
                  key={layer.name}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border rounded-lg p-4"
                >
                  <div className="flex items-center gap-3">
                    <Database className="text-cyan-600" size={24} />

                    <div>
                      <h3 className="font-medium text-slate-800">
                        {layer.name}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {layer.description}
                      </p>
                    </div>
                  </div>

                  <span className="text-sm text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                    {layer.status}
                  </span>

                </div>
              ))}

            </div>

          </div>

          {/* Request Erasure */}
          <div className="bg-white border rounded-xl p-6 shadow-sm">

            <div className="flex items-center gap-3 mb-4">
              <Trash2 className="text-red-500" size={24} />

              <h2 className="text-lg font-semibold text-slate-800">
                Request Data Erasure
              </h2>
            </div>

            <p className="text-sm text-slate-500 mb-5">
              Submit a simulated erasure request for the selected user.
            </p>

            <button
              onClick={handleErasureRequest}
              disabled={requestSubmitted}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 disabled:bg-slate-400"
            >
              {requestSubmitted
                ? 'Demo Request Submitted'
                : 'Submit Erasure Request'}
            </button>

            {requestSubmitted && (
              <div className="mt-5 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-700">
                  <FileCheck size={20} />

                  <span className="font-semibold">
                    Demo request submitted successfully!
                  </span>
                </div>

                <p className="text-sm text-green-700 mt-2">
                  User ID: {userId}
                </p>

                <p className="text-sm text-green-700">
                  Status: Awaiting backend processing.
                </p>
              </div>
            )}

          </div>

          {/* Retention Information */}
          <div className="bg-white border rounded-xl p-6 shadow-sm">

            <div className="flex items-center gap-3">
              <Clock className="text-orange-500" size={24} />

              <h2 className="text-lg font-semibold text-slate-800">
                Retention Information
              </h2>
            </div>

            <p className="text-sm text-slate-500 mt-3">
              Retention expiry dates and advance deletion notices
              will be displayed here after backend integration.
            </p>

          </div>
        </>
      )}

    </div>
  );
}
