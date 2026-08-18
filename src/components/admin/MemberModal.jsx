// // components/admin/MemberModal.jsx
// import React, { useState, useEffect } from 'react';
// import { X, User, Mail, Check, Upload, RefreshCcw, Briefcase, FileText } from 'lucide-react';

// const MemberModal = ({ isOpen, onClose, member, onSave }) => {
//     const isEdit = !!member;

//     const [name, setName] = useState('');
//     const [email, setEmail] = useState('');
//     const [status, setStatus] = useState('active');
//     const [designation, setDesignation] = useState('');
//     const [description, setDescription] = useState(''); // ← NEW: Description
//     const [order, setOrder] = useState(0); // ← NEW: Order
//     const [avatarPreview, setAvatarPreview] = useState(null);
//     const [isSubmitting, setIsSubmitting] = useState(false);

//     // Populate form when modal opens or member changes
//     useEffect(() => {
//         if (isOpen && member) {
//             setName(member.name || '');
//             setEmail(member.email || '');
//             setStatus(member.status || 'active');
//             setDesignation(member.designation || '');
//             setDescription(member.description || ''); // ← Load description
//             setOrder(member.order || 0); // ← Load order
//             setAvatarPreview(member.avatar || null);
//         } else if (isOpen && !member) {
//             // Reset for "Add New"
//             setName('');
//             setEmail('');
//             setStatus('active');
//             setDesignation('');
//             setDescription('');
//             setOrder(0);
//             setAvatarPreview(null);
//         }
//     }, [isOpen, member]);

//     const handleImageChange = (e) => {
//         const file = e.target.files[0];
//         if (file) {
//             const reader = new FileReader();
//             reader.onloadend = () => {
//                 setAvatarPreview(reader.result);
//             };
//             reader.readAsDataURL(file);
//         }
//     };

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         if (!name.trim() || !email.trim()) return;

//         setIsSubmitting(true);

//         setTimeout(() => {
//             const savedMember = {
//                 name: name.trim(),
//                 email: email.trim().toLowerCase(),
//                 status,
//                 designation: designation.trim() || 'Team Member',
//                 description: description.trim(), // ← Save description
//                 order: parseInt(order) || 0, // ← Save order
//                 avatar: avatarPreview || null
//             };

//             // Include _id when editing
//             if (isEdit && member?._id) {
//                 savedMember._id = member._id;
//             }

//             onSave(savedMember);

//             // Reset form
//             setName('');
//             setEmail('');
//             setStatus('active');
//             setDesignation('');
//             setDescription('');
//             setOrder(0);
//             setAvatarPreview(null);
//             setIsSubmitting(false);
//             onClose();
//         }, 800);
//     };

//     if (!isOpen) return null;

//     return (
//         <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
//             <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

//             <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
//                 <div className="flex items-center justify-between p-6 border-b border-gray-100">
//                     <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">
//                         {isEdit ? 'Edit Member' : 'Add New Member'}
//                     </h2>
//                     <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-all">
//                         <X size={20} className="text-gray-500" />
//                     </button>
//                 </div>

//                 <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
//                     {/* Avatar Upload */}
//                     <div className="flex flex-col items-center">
//                         <label
//                             htmlFor="avatar-upload"
//                             className="relative w-28 h-28 rounded-full overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 mb-4 cursor-pointer group transition-all hover:border-gray-400 hover:bg-gray-50"
//                         >
//                             {avatarPreview ? (
//                                 <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
//                             ) : (
//                                 <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
//                                     <User size={40} />
//                                     <p className="text-xs mt-2 font-medium">Click to upload</p>
//                                 </div>
//                             )}
//                             <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
//                                 <Upload size={24} className="text-white" />
//                             </div>
//                         </label>
//                         <input
//                             id="avatar-upload"
//                             type="file"
//                             accept="image/*"
//                             onChange={handleImageChange}
//                             className="hidden"
//                         />
//                         {avatarPreview && (
//                             <p className="text-xs text-gray-500">Click image to change photo</p>
//                         )}
//                     </div>

//                     {/* Full Name */}
//                     <div className="space-y-2">
//                         <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
//                             Full Name
//                         </label>
//                         <div className="relative">
//                             <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
//                             <input
//                                 type="text"
//                                 required
//                                 value={name}
//                                 onChange={(e) => setName(e.target.value)}
//                                 placeholder="Enter full name"
//                                 className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none text-sm focus:bg-white focus:border-gray-200 transition-all"
//                             />
//                         </div>
//                     </div>

//                     {/* Email */}
//                     <div className="space-y-2">
//                         <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
//                             Email Address
//                         </label>
//                         <div className="relative">
//                             <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
//                             <input
//                                 type="email"
//                                 required
//                                 value={email}
//                                 onChange={(e) => setEmail(e.target.value)}
//                                 placeholder="member@example.com"
//                                 className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none text-sm focus:bg-white focus:border-gray-200 transition-all"
//                             />
//                         </div>
//                     </div>

//                     {/* Designation */}
//                     <div className="space-y-2">
//                         <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
//                             Designation
//                         </label>
//                         <div className="relative">
//                             <Briefcase size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
//                             <input
//                                 type="text"
//                                 value={designation}
//                                 onChange={(e) => setDesignation(e.target.value)}
//                                 placeholder="e.g. Co-founder, Yoga Wing Leader"
//                                 className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none text-sm focus:bg-white focus:border-gray-200 transition-all"
//                             />
//                         </div>
//                     </div>

//                     {/* Description - NEW TEXTAREA */}
//                     <div className="space-y-2">
//                         <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
//                             <FileText size={16} />
//                             Description (Bio)
//                         </label>
//                         <textarea
//                             value={description}
//                             onChange={(e) => setDescription(e.target.value)}
//                             placeholder="Write a short bio about this team member..."
//                             rows="4"
//                             className="w-full px-4 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none text-sm resize-none focus:bg-white focus:border-gray-200 transition-all"
//                         />
//                         <p className="text-xs text-gray-500">Optional — will appear on public team page</p>
//                     </div>

//                     {/* Order - NEW INPUT */}
//                     <div className="space-y-2">
//                         <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
//                             Display Order
//                         </label>
//                         <div className="relative">
//                             <RefreshCcw size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
//                             <input
//                                 type="number"
//                                 value={order}
//                                 onChange={(e) => setOrder(e.target.value)}
//                                 placeholder="0"
//                                 className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl outline-none text-sm focus:bg-white focus:border-gray-200 transition-all"
//                             />
//                         </div>
//                         <p className="text-xs text-gray-500">Lower numbers appear first (e.g., 1 comes before 2)</p>
//                     </div>

//                     {/* Status */}
//                     <div className="space-y-2">
//                         <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
//                             Status
//                         </label>
//                         <div className="grid grid-cols-3 gap-3">
//                             {['active', 'pending', 'inactive'].map((option) => (
//                                 <button
//                                     key={option}
//                                     type="button"
//                                     onClick={() => setStatus(option)}
//                                     className={`py-3 rounded-2xl font-bold text-sm uppercase tracking-wider transition-all ${status === option
//                                         ? 'bg-green-900 text-white shadow-lg'
//                                         : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
//                                         }`}
//                                 >
//                                     {option}
//                                 </button>
//                             ))}
//                         </div>
//                     </div>

//                     {/* Action Buttons */}
//                     <div className="flex items-center justify-end gap-3 pt-4">
//                         <button
//                             type="button"
//                             onClick={onClose}
//                             className="px-6 py-3.5 bg-white border border-gray-200 text-gray-700 rounded-2xl font-bold text-sm uppercase tracking-wider hover:bg-gray-50 transition-all"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             type="submit"
//                             disabled={isSubmitting || !name.trim() || !email.trim()}
//                             className="flex items-center gap-2 px-6 py-3.5 bg-green-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-green-800 transition-all shadow-xl shadow-green-100 disabled:opacity-50 disabled:cursor-not-allowed"
//                         >
//                             {isSubmitting ? (
//                                 <RefreshCcw size={18} className="animate-spin" />
//                             ) : (
//                                 <>
//                                     <Check size={18} strokeWidth={3} />
//                                     {isEdit ? 'Update' : 'Add'} Member
//                                 </>
//                             )}
//                         </button>
//                     </div>
//                 </form>
//             </div >
//         </div >
//     );
// };

// export default MemberModal;












import React, { useState, useEffect } from 'react';
import { X, User, Mail, Check, Upload, RefreshCcw, Briefcase, FileText } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'hi', label: 'हिन्दी', short: 'HI' },
  { code: 'gu', label: 'ગુજરાતી', short: 'GU' }
];

// normalize helper
const normalizeLangField = (value) => {
  if (value && typeof value === 'object') {
    return {
      en: value.en || '',
      hi: value.hi || '',
      gu: value.gu || ''
    };
  }
  return { en: value || '', hi: '', gu: '' };
};

const MemberModal = ({ isOpen, onClose, member, onSave }) => {
  const isEdit = !!member;

  const [activeLang, setActiveLang] = useState('en');

  const [formData, setFormData] = useState({
    name: { en: '', hi: '', gu: '' },
    email: '',
    status: 'active',
    designation: { en: '', hi: '', gu: '' },
    description: { en: '', hi: '', gu: '' },
    order: 0
  });

  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && member) {
      setFormData({
        name: normalizeLangField(member.name),
        email: member.email || '',
        status: member.status || 'active',
        designation: normalizeLangField(member.designation),
        description: normalizeLangField(member.description),
        order: member.order || 0
      });

      setAvatarPreview(member.avatar || null);
    } else if (isOpen && !member) {
      setFormData({
        name: { en: '', hi: '', gu: '' },
        email: '',
        status: 'active',
        designation: { en: '', hi: '', gu: '' },
        description: { en: '', hi: '', gu: '' },
        order: 0
      });
      setAvatarPreview(null);
    }
  }, [isOpen, member]);

  const handleLangChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [activeLang]: value
      }
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.en.trim() || !formData.email.trim()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const payload = {
        name: formData.name,
        email: formData.email.trim().toLowerCase(),
        status: formData.status,
        designation: formData.designation,
        description: formData.description,
        order: parseInt(formData.order) || 0,
        avatar: avatarPreview || null
      };

      if (isEdit && member?._id) {
        payload._id = member._id;
      }

      onSave(payload);

      setIsSubmitting(false);
      onClose();
    }, 800);
  };

  if (!isOpen) return null;

  const LangTab = ({ lang }) => (
    <button
      type="button"
      onClick={() => setActiveLang(lang.code)}
      className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition ${
        activeLang === lang.code
          ? 'bg-gray-900 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      {lang.short}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">
            {isEdit ? 'Edit Member' : 'Add New Member'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">

          {/* Language Tabs */}
          <div className="flex justify-center gap-3">
            {LANGUAGES.map(lang => (
              <LangTab key={lang.code} lang={lang} />
            ))}
          </div>

          {/* Avatar */}
          <div className="flex flex-col items-center">
            <label className="relative w-28 h-28 rounded-full overflow-hidden bg-gray-100 border-2 border-dashed border-gray-300 cursor-pointer group">
              {avatarPreview ? (
                <img src={avatarPreview} className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  <User size={40} />
                </div>
              )}
              <input type="file" className="hidden" onChange={handleImageChange} />
            </label>
          </div>

          {/* Name */}
          <input
            required
            value={formData.name[activeLang]}
            onChange={(e) => handleLangChange('name', e.target.value)}
            placeholder="Full Name"
            className="w-full px-4 py-4 bg-gray-50 rounded-2xl"
          />

          {/* Email */}
          <input
            required
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData(prev => ({ ...prev, email: e.target.value }))
            }
            placeholder="Email"
            className="w-full px-4 py-4 bg-gray-50 rounded-2xl"
          />

          {/* Designation */}
          <input
            value={formData.designation[activeLang]}
            onChange={(e) => handleLangChange('designation', e.target.value)}
            placeholder="Designation"
            className="w-full px-4 py-4 bg-gray-50 rounded-2xl"
          />

          {/* Description */}
          <textarea
            value={formData.description[activeLang]}
            onChange={(e) => handleLangChange('description', e.target.value)}
            placeholder="Description"
            rows={4}
            className="w-full px-4 py-4 bg-gray-50 rounded-2xl"
          />

          {/* Order */}
          <input
            type="number"
            value={formData.order}
            onChange={(e) =>
              setFormData(prev => ({ ...prev, order: e.target.value }))
            }
            className="w-full px-4 py-4 bg-gray-50 rounded-2xl"
          />

          {/* Status */}
          <div className="grid grid-cols-3 gap-3">
            {['active', 'pending', 'inactive'].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, status: s }))}
                className={`py-3 rounded-2xl font-bold ${
                  formData.status === s ? 'bg-green-900 text-white' : 'bg-gray-100'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-900 text-white py-4 rounded-2xl font-black"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update Member' : 'Add Member'}
          </button>

        </form>
      </div>
    </div>
  );
};

export default MemberModal;