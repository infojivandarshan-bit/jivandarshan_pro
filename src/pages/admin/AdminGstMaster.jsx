import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu',
  'Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi'
];

const GstMaster = () => {
  const [gstData, setGstData] = useState({});
  const [saving, setSaving] = useState(false);

  const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  });

  // Fetch GST
  const fetchGst = async () => {
    const res = await axiosInstance.get('/api/v1/admin/gst');
    const map = {};

    INDIAN_STATES.forEach(state => {
      const found = res.data.data.find(g => g.state === state.toUpperCase());
      map[state] = {
        gstPercentage: found?.gstPercentage || '',
        isActive: found?.isActive ?? true,
        _id: found?._id
      };
    });

    setGstData(map);
  };

  useEffect(() => {
    fetchGst();
  }, []);

  // Update local state
  const updateField = (state, field, value) => {
    setGstData(prev => ({
      ...prev,
      [state]: {
        ...prev[state],
        [field]: value
      }
    }));
  };

  // Save all GST
  const saveAll = async () => {
    const payload = Object.keys(gstData)
      .filter(state => gstData[state].gstPercentage !== '')
      .map(state => ({
        state,
        gstPercentage: gstData[state].gstPercentage,
        isActive: gstData[state].isActive
      }));

    if (payload.length === 0) {
      alert('Please enter GST for at least one state');
      return;
    }

    try {
      setSaving(true);
      await axiosInstance.post('/api/v1/admin/gst/bulk', {
        gstList: payload
      });
      await fetchGst();
      alert('GST saved successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving GST');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow border">
      <h1 className="text-2xl font-black mb-1">GST Settings</h1>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 text-left">State</th>
              <th className="p-3 text-left">GST %</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {INDIAN_STATES.map(state => (
              <tr key={state} className="border-t">
                <td className="p-3 font-medium">{state}</td>

                <td className="p-3">
                  <input
                    type="number"
                    value={gstData[state]?.gstPercentage}
                    onChange={e =>
                      updateField(state, 'gstPercentage', e.target.value)
                    }
                    placeholder="18"
                    className="w-24 px-2 py-1 border rounded"
                  />
                </td>

                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={gstData[state]?.isActive}
                    onChange={e =>
                      updateField(state, 'isActive', e.target.checked)
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 text-right">
        <button
          onClick={saveAll}
          disabled={saving}
          className="px-6 py-2 bg-black text-white rounded-lg font-semibold"
        >
          {saving ? 'Saving...' : 'Save All'}
        </button>
      </div>
    </div>
  );
};

export default GstMaster;
