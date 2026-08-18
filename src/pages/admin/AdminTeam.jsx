import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Plus,
  RefreshCcw,
  ChevronDown,
  ChevronUp,
  User,
  Mail,
  Trash2,
  Edit3,
  Briefcase,
  FileText,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import MemberModal from "../../components/admin/MemberModal";
import { useAuth } from "../../context/AuthContext";
import { hasPermission } from "../../utils/permissions";

const API_URL = import.meta.env.VITE_API_URL;

const API_BASE = `${API_URL}/api/v1/admin/team`;

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  if (!token) {
    console.error("No auth token found");
    return { "Content-Type": "application/json" };
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

const TeamMemberRow = ({ member, onRemove, onUpdateStatus, onEdit }) => {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);


  const getText = (field) => {
    if (!field) return "";
    if (typeof field === "object") return field.en || "";
    return field;
  };

  const nextStatus = {
    active: "pending",
    pending: "inactive",
    inactive: "active",
  };

  const getStatusColors = (status) => {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700";
      case "pending":
        return "bg-yellow-50 text-yellow-700";
      case "inactive":
        return "bg-gray-100 text-gray-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const handleStatusClick = () => {
    onUpdateStatus(member._id, nextStatus[member.status]);
  };

  return (
    <>
      <tr className={`group hover:bg-gray-50 transition-colors`}>
        <td className="px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center">
              {member.avatar ? (
                <img
                  src={member.avatar}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User size={20} className="text-gray-400" />
              )}
            </div>

            <div>
              <p className="font-bold text-gray-900">{getText(member.name)}</p>
              <p className="text-xs text-gray-400">{member.email}</p>
            </div>
          </div>
        </td>

        <td className="px-6 py-4">
          <button
            onClick={hasPermission(user, 'team:update') ? handleStatusClick : () => {}}
            className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColors(member.status)}`}
            disabled={!hasPermission(user, 'team:update')}
          >
            {member.status}
          </button>
        </td>

        <td className="px-6 py-4 text-right">
          <div className="flex justify-end gap-2">
            <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 hover:bg-gray-100 rounded-lg transition-all text-gray-400">
              {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {hasPermission(user, 'team:update') && (
              <button onClick={() => onEdit(member)} className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-all">
                <Edit3 size={18} />
              </button>
            )}
            {hasPermission(user, 'team:delete') && (
              <button onClick={() => onRemove(member._id)} className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-all">
                <Trash2 size={18} />
              </button>
            )}
          </div>
        </td>
      </tr>

      {isExpanded && (
        <tr>
          <td colSpan="3" className="bg-gray-50 px-6 py-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-gray-400">Full Name</p>
                <p className="font-medium">{getText(member.name)}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p>{member.email}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Designation</p>
                <p>{getText(member.designation) || "Team Member"}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Status</p>
                <p>{member.status}</p>
              </div>
            </div>

            {getText(member.description) && (
              <div className="mt-6">
                <p className="text-xs text-gray-400 mb-2">Description</p>
                <p className="text-sm text-gray-700">
                  {getText(member.description)}
                </p>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
};

const AdminTeam = () => {
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  const fetchTeamMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_BASE, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`HTTP ${res.status}: ${errorText}`);
      }
      const data = await res.json();
      setTeamMembers(data);
    } catch (err) {
      console.error("Error fetching team:", err);
      alert("Failed to load team members. Check token, network, or server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const handleAddMember = async (newMember) => {
    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(newMember),
      });
      if (!res.ok) throw new Error();
      await fetchTeamMembers(); // Refetch to get sorted list
    } catch (err) {
      alert("Failed to add member");
    }
  };

  const handleEditMember = async (updatedMember) => {
    if (!updatedMember._id) {
      console.error("Cannot update: missing _id", updatedMember);
      alert("Update failed: Member ID missing");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/${updatedMember._id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedMember),
      });
      if (!res.ok) throw new Error();
      await fetchTeamMembers(); // Refetch to get sorted list
    } catch (err) {
      alert("Failed to update member");
    }
  };

  const handleRemoveMember = async (id) => {
    if (!window.confirm("Are you sure you want to remove this team member?"))
      return;

    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error();
      setTeamMembers((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      alert("Failed to delete member");
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setTeamMembers((prev) =>
        prev.map((m) => (m._id === updated._id ? updated : m)),
      );
    } catch (err) {
      console.error("Status update failed");
    }
  };

  const openAddModal = () => {
    setEditingMember(null);
    setIsModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };

  // Search by name, email, designation, or description
  const getText = (field, lang = "en") => {
    if (!field) return "";
    if (typeof field === "object") {
      return field[lang] || field.en || "";
    }
    return field;
  };

  const filteredMembers = teamMembers.filter((member) => {
    const text = searchTerm.toLowerCase();

    return (
      getText(member.name).toLowerCase().includes(text) ||
      member.email?.toLowerCase().includes(text) ||
      getText(member.designation).toLowerCase().includes(text) ||
      getText(member.description).toLowerCase().includes(text)
    );
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-1">
            Team
          </h1>
          <p className="text-gray-500 font-medium">Manage your team members.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchTeamMembers}
            className="p-3 bg-white border border-gray-100 text-gray-600 rounded-2xl hover:bg-gray-50 transition-all shadow-sm"
          >
            <RefreshCcw size={20} className={loading ? "animate-spin" : ""} />
          </button>
          {hasPermission(user, 'team:create') && (
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-800 transition-all shadow-xl shadow-gray-100"
            >
              <Plus size={18} strokeWidth={3} />
              Add Member
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search by name, email, designation, or description..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent focus:bg-white focus:border-gray-200 rounded-2xl outline-none text-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-50">
                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  Member
                </th>
                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">
                  Status
                </th>
                <th className="px-6 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array(4)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan="3" className="px-6 py-8">
                        <div className="h-10 bg-gray-50 rounded-xl" />
                      </td>
                    </tr>
                  ))
              ) : filteredMembers.length > 0 ? (
                filteredMembers.map((member) => (
                  <TeamMemberRow
                    key={member._id}
                    member={member}
                    onRemove={handleRemoveMember}
                    onUpdateStatus={handleUpdateStatus}
                    onEdit={openEditModal}
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan="3"
                    className="px-6 py-20 text-center text-gray-400 font-bold"
                  >
                    No team members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <MemberModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        member={editingMember}
        onSave={editingMember ? handleEditMember : handleAddMember}
      />
    </div>
  );
};

export default AdminTeam;
