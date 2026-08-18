import React, { useState, useEffect, useMemo } from 'react';
import programApi from '../../services/programApi';
import {
  Search,
  RefreshCcw,
  Plus,
  Settings2,
  ToggleLeft,
  ToggleRight,
  Ban,
  BookOpen,
  Calendar,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
} from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

const AdminPrograms = () => {
  const { user } = useAuth();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      const response = await programApi.getAllPrograms();
      setPrograms(response.data || []);
    } catch (error) {
      console.error('Failed to fetch programs:', error);
      alert('Failed to load programs');
    } finally {
      setLoading(false);
    }
  };

  const toggleProgramStatus = async (program) => {
    const action = program.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} this program?`)) return;

    try {
      await programApi.toggleProgramStatus(program._id);
      fetchPrograms();
    } catch (error) {
      console.error('Failed to update program status:', error);
      alert('Failed to update program status');
    }
  };

  const handleEdit = (programId) => {
    navigate(`/admin/programs/edit/${programId}`);
  };

  const handleCreate = () => {
    navigate('/admin/programs/create');
  };

  const columns = useMemo(
    () => [
      {
        header: 'Program',
        accessorKey: 'name',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 overflow-hidden">
              {row.original.thumbnail ? (
                <img
                  src={`${import.meta.env.VITE_API_URL}${row.original.thumbnail}`}
                  alt={row.original.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <BookOpen size={24} />
              )}
            </div>
            <div>
              <div className="font-bold text-gray-900">{row.original.name}</div>
              <div className="text-xs text-gray-500 font-semibold bg-gray-100 px-2 py-1 rounded-md inline-block mt-1">
                {row.original.code}
              </div>
            </div>
          </div>
        ),
      },
      {
        header: 'Description',
        accessorKey: 'description',
        cell: ({ row }) => (
          <span className="text-gray-600 text-sm truncate max-w-xs block">
            {row.original.description || '—'}
          </span>
        ),
      },
      {
        header: 'Price Range',
        accessorKey: 'pricingOptions',
        cell: ({ row }) => {
          const activeOptions = row.original.pricingOptions?.filter(opt => opt.isActive) || [];
          let minObj = null;

          activeOptions.forEach(opt => {
            opt.prices?.forEach(p => {
              const price = p.discountedAmount || p.amount;
              if (!minObj || price < minObj.current) {
                minObj = {
                  current: price,
                  original: p.amount,
                  hasDiscount: !!p.discountedAmount && p.discountedAmount < p.amount,
                  maxPrice: price,
                };
              }
              if (minObj && price > minObj.maxPrice) minObj.maxPrice = price;
            });
          });

          if (!minObj) return <span className="text-gray-400 text-sm">No pricing</span>;

          return (
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <DollarSign size={16} className="text-green-600" />
                <span className="font-bold text-gray-900">
                  ₹{minObj.current.toLocaleString('en-IN')}
                </span>
                {minObj.hasDiscount && (
                  <span className="text-xs text-gray-400 line-through">
                    ₹{minObj.original.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              {minObj.maxPrice > minObj.current && (
                <span className="text-xs text-gray-500 ml-6">
                  – ₹{minObj.maxPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: 'Durations',
        id: 'durations',
        cell: ({ row }) => {
          const groups = { DAYS: new Set(), MINUTES: new Set() };

          row.original.pricingOptions?.forEach(opt => {
            if (opt.isActive) {
              const type = opt.pricingType || 'DAYS';
              opt.prices?.forEach(p => {
                const val = p.duration || p.durationDays;
                if (val) groups[type]?.add(val);
              });
            }
          });

          const parts = [];
          ['MINUTES', 'DAYS'].forEach(type => {
            if (groups[type]?.size > 0) {
              const sorted = [...groups[type]].sort((a, b) => a - b);
              const label = sorted.length > 1
                ? `${sorted[0]}–${sorted.at(-1)} ${type.toLowerCase()}`
                : `${sorted[0]} ${type.toLowerCase()}`;
              parts.push(label);
            }
          });

          return (
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-blue-600" />
              <span className="text-gray-700 text-sm font-semibold">
                {parts.length ? parts.join(', ') : '—'}
              </span>
            </div>
          );
        },
      },
      {
        header: 'Status',
        accessorKey: 'isActive',
        cell: ({ row }) => {
          const isActive = row.original.isActive;
          return (
            <div className="flex items-center gap-2">
              {isActive ? (
                <ToggleRight className="text-green-600" size={20} />
              ) : (
                <ToggleLeft className="text-gray-400" size={20} />
              )}
              <span className={`font-bold text-sm ${isActive ? 'text-green-700' : 'text-gray-500'}`}>
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          );
        },
      },
      {
        header: '',
        id: 'actions',
        cell: ({ row }) => {
          const program = row.original;
          const isActive = program.isActive;
          return (
            <div className="flex items-center justify-end gap-2 pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
              {hasPermission(user, 'programs:update') && (
                <>
                  <button
                    onClick={() => handleEdit(program._id)}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    title="Edit"
                  >
                    <Settings2 size={18} />
                  </button>
                  <button
                    onClick={() => toggleProgramStatus(program)}
                    className={`p-2 rounded-lg transition-all ${
                      isActive ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'
                    }`}
                    title={isActive ? 'Deactivate' : 'Activate'}
                  >
                    {isActive ? <Ban size={18} /> : <ToggleRight size={18} />}
                  </button>
                </>
              )}
            </div>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data: programs,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, columnId, filterValue) => {
      const val = (filterValue || '').toLowerCase();
      return (
        row.original.name?.toLowerCase().includes(val) ||
        row.original.code?.toLowerCase().includes(val)
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 10 },
    },
  });

  return (
    <div className="space-y-8 py-6 max-w-[1600px] mx-auto px-4 md:px-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <button
            onClick={fetchPrograms}
            disabled={loading}
            className="p-4 bg-white border border-gray-200 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm disabled:opacity-60"
          >
            <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
          </button>

          {hasPermission(user, 'programs:create') && (
            <button
              onClick={handleCreate}
              className="flex items-center gap-3 px-7 py-4 bg-gray-900 text-white rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg shadow-gray-200 hover:bg-gray-800 transition-all"
            >
              <Plus size={18} strokeWidth={3} /> Create Program
            </button>
          )}
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden flex flex-col min-h-[70vh]">
        {/* Search Bar */}
        <div className="p-8 border-b border-gray-100 bg-gray-50/50">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search programs by name or code..."
              className="w-full pl-16 pr-6 py-5 bg-white border border-gray-200 rounded-3xl outline-none text-base font-medium focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 transition-all placeholder:text-gray-400"
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value || undefined)}
            />
          </div>
        </div>

        {/* Scrollable Table Area */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full border-collapse min-w-[1000px]">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id} className="bg-gray-50 border-b border-gray-100">
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-8 py-6 text-left cursor-pointer select-none group"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <span className="text-xs font-black uppercase tracking-wider text-gray-500 group-hover:text-gray-900 transition-colors">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </span>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center text-gray-500">
                    Loading programs...
                  </td>
                </tr>
              ) : table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map(row => (
                  <tr
                    key={row.id}
                    className="group hover:bg-gray-50/70 transition-colors duration-150"
                  >
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-8 py-6 whitespace-nowrap">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-24 text-center">
                    <h3 className="text-xl font-bold text-gray-800">No programs found</h3>
                    <p className="text-gray-500 mt-2">Create your first program to get started.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {!loading && programs.length > 0 && (
          <div className="px-8 py-5 border-t border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
            <div className="text-gray-600">
              Showing{' '}
              <span className="font-semibold text-gray-900">
                {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}–
                {Math.min(
                  (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                  programs.length
                )}
              </span>{' '}
              of <span className="font-semibold text-gray-900">{programs.length}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
                className="p-2.5 rounded-lg border bg-white disabled:opacity-40 hover:bg-gray-100 transition-colors"
              >
                <ChevronsLeft size={18} />
              </button>
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="p-2.5 rounded-lg border bg-white disabled:opacity-40 hover:bg-gray-100 transition-colors"
              >
                <ChevronLeft size={18} />
              </button>

              <span className="px-5 py-2 font-medium bg-white border rounded-lg">
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
              </span>

              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="p-2.5 rounded-lg border bg-white disabled:opacity-40 hover:bg-gray-100 transition-colors"
              >
                <ChevronRight size={18} />
              </button>
              <button
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
                className="p-2.5 rounded-lg border bg-white disabled:opacity-40 hover:bg-gray-100 transition-colors"
              >
                <ChevronsRight size={18} />
              </button>
            </div>

            <select
              value={table.getState().pagination.pageSize}
              onChange={e => table.setPageSize(Number(e.target.value))}
              className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 bg-white"
            >
              {[5, 10, 15, 20, 30, 50].map(size => (
                <option key={size} value={size}>
                  {size} per page
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPrograms;

