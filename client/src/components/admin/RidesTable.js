import React, { useEffect, useState } from 'react';
import axios from 'axios';

const RidesTable = () => {
  const [rides, setRides] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/admin/rides?page=${p}&limit=10`);
      setRides(res.data.items);
      setPage(res.data.page);
      setPages(res.data.pages);
    } catch (err) {
      // noop
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-white dark:bg-secondary-800 rounded-lg shadow overflow-hidden">
      <div className="p-4 border-b border-gray-100 dark:border-secondary-700">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Rides</h3>
      </div>
      <div className="p-4">
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 dark:text-gray-300">
                  <th className="px-4 py-2">ID</th>
                  <th className="px-4 py-2">Passenger</th>
                  <th className="px-4 py-2">Driver</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Price</th>
                </tr>
              </thead>
              <tbody>
                {rides.map((r) => (
                  <tr key={r._id} className="border-t border-gray-100 dark:border-secondary-700">
                    <td className="px-4 py-3 text-gray-900 dark:text-white">{r._id}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{r.passenger?.firstName} {r.passenger?.lastName}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{r.driver?.firstName} {r.driver?.lastName}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{r.status}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">${r.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="p-4 border-t border-gray-100 dark:border-secondary-700 flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-300">Page {page} of {pages}</div>
        <div className="space-x-2">
          <button disabled={page <= 1} onClick={() => { const np = page - 1; setPage(np); load(np); }} className="px-3 py-1 rounded bg-gray-100 dark:bg-secondary-700 text-gray-700">Prev</button>
          <button disabled={page >= pages} onClick={() => { const np = page + 1; setPage(np); load(np); }} className="px-3 py-1 rounded bg-gray-100 dark:bg-secondary-700 text-gray-700">Next</button>
        </div>
      </div>
    </div>
  );
};

export default RidesTable;
