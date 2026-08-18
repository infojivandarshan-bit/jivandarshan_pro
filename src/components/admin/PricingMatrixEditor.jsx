import React, { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    ToggleLeft,
    ToggleRight,
    Calendar,
    DollarSign,
    Edit2,
    Check,
    X,
    ChevronDown,
    ChevronUp,
    Copy,
} from 'lucide-react';

const PricingMatrixEditor = ({
    pricingOptions,
    onChange,
    stayTypes,
    activeLang,    // ← Now received from parent
    languages,     // ← Now received from parent (array of {code, label, short})
}) => {
    const [editingPriceId, setEditingPriceId] = useState(null);
    const [expandedBreakdowns, setExpandedBreakdowns] = useState({});

    useEffect(() => {
    const structureKey = pricingOptions
        .map(opt => `${opt.prices?.length || 0}`)
        .join('-');

    setExpandedBreakdowns(prev => {
        const newState = { ...prev };

        Object.keys(newState).forEach(key => {
            const [optIdx] = key.split('-');
            if (!pricingOptions[optIdx]) delete newState[key];
        });

        return newState;
    });
}, [pricingOptions]);

    const toggleBreakdown = (optionIndex, priceIndex) => {
        const key = `${optionIndex}-${priceIndex}`;
        setExpandedBreakdowns(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const addPricingOption = () => {
        const newOption = {
            _id: `temp_${Date.now()}`,
            stayType: stayTypes[0]?.value || 'NON_STAY',
            label: { en: '', hi: '', gu: '' },
            pricingType: 'DAYS',
            stayIncluded: false,
            mealsIncluded: true,
            housekeepingIncluded: true,
            pax: null,
            isAc: false,
            isActive: true,
            prices: [],
        };
        onChange([...pricingOptions, newOption]);
    };

    const duplicatePricingOption = (index) => {
        const optionToClone = pricingOptions[index];
        const newOption = {
            ...optionToClone,
            _id: `temp_${Date.now()}`,
            label: {
                en: `${optionToClone.label?.en || ''} (Copy)`,
                hi: `${optionToClone.label?.hi || ''} (कॉपी)`,
                gu: `${optionToClone.label?.gu || ''} (કૉપી)`
            },
            prices: optionToClone.prices.map(p => ({
                ...p,
                priceBreakdown: p.priceBreakdown ? [...p.priceBreakdown.map(b => ({ ...b }))] : []
            }))
        };

        const updated = [...pricingOptions];
        updated.splice(index + 1, 0, newOption);
        onChange(updated);
    };

    const removePricingOption = (index) => {
        if (window.confirm('Are you sure you want to remove this pricing option?')) {
            onChange(pricingOptions.filter((_, i) => i !== index));
        }
    };

    const updatePricingOption = (index, updates) => {
        const updated = [...pricingOptions];
        updated[index] = { ...updated[index], ...updates };
        onChange(updated);
    };

    const togglePricingOption = (index) => {
        const updated = [...pricingOptions];
        updated[index].isActive = !updated[index].isActive;
        onChange(updated);
    };

    const addPrice = (optionIndex) => {
        const updated = [...pricingOptions];
        updated[optionIndex].prices.push({
            duration: updated[optionIndex].pricingType === 'MINUTES' ? 60 : 7,
            amount: 0,
            priceBreakdown: [],
        });
        onChange(updated);
    };

    const removePrice = (optionIndex, priceIndex) => {
        const updated = [...pricingOptions];
        updated[optionIndex].prices = updated[optionIndex].prices.filter((_, i) => i !== priceIndex);
        onChange(updated);
    };

    const updatePrice = (optionIndex, priceIndex, field, value) => {
        const updated = [...pricingOptions];
        updated[optionIndex].prices[priceIndex][field] = value;
        onChange(updated);
    };

    const addBreakdownItem = (optionIndex, priceIndex) => {
        const updated = [...pricingOptions];
        if (!updated[optionIndex].prices[priceIndex].priceBreakdown) {
            updated[optionIndex].prices[priceIndex].priceBreakdown = [];
        }
        updated[optionIndex].prices[priceIndex].priceBreakdown.push({
            serviceName: { en: '', hi: '', gu: '' },
            amount: 0,
        });
        onChange(updated);
    };

    const removeBreakdownItem = (optionIndex, priceIndex, breakdownIndex) => {
        const updated = [...pricingOptions];
        updated[optionIndex].prices[priceIndex].priceBreakdown =
            updated[optionIndex].prices[priceIndex].priceBreakdown.filter((_, i) => i !== breakdownIndex);
        onChange(updated);
    };

    const updateBreakdownItem = (optionIndex, priceIndex, breakdownIndex, field, value) => {
        const updated = [...pricingOptions];
        const item = updated[optionIndex].prices[priceIndex].priceBreakdown[breakdownIndex];

        if (field === 'serviceName') {
            item.serviceName = { ...item.serviceName, [activeLang]: value };
        } else {
            item[field] = value;
        }

        // Auto-calculate total
        const breakdown = updated[optionIndex].prices[priceIndex].priceBreakdown;
        if (breakdown && breakdown.length > 0) {
            const total = breakdown.reduce((sum, b) => sum + (b.amount || 0), 0);
            updated[optionIndex].prices[priceIndex].amount = total;
        }

        onChange(updated);
    };

    const getStayTypeLabel = (value) => {
        return stayTypes.find(st => st.value === value)?.label || value;
    };

    return (
        <div className="space-y-6">
            {pricingOptions.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    <DollarSign className="mx-auto text-gray-300 mb-4" size={48} />
                    <p className="text-gray-500 font-semibold mb-4">No pricing options yet</p>
                    <button
                        type="button"
                        onClick={addPricingOption}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
                    >
                        Add First Pricing Option
                    </button>
                </div>
            ) : (
                <>
                    {pricingOptions.map((option, optionIndex) => (
                        <div
                            key={option._id || optionIndex}
                            className={`border-2 rounded-2xl p-6 transition-all ${option.isActive
                                ? 'border-indigo-200 bg-indigo-50/30'
                                : 'border-gray-200 bg-gray-50/50 opacity-60'
                                }`}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {/* Stay Type */}
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                            Stay Type
                                        </label>
                                        <select
                                            className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
                                            value={option.stayType}
                                            onChange={(e) => updatePricingOption(optionIndex, { stayType: e.target.value })}
                                        >
                                            {stayTypes.map(st => (
                                                <option key={st.value} value={st.value}>
                                                    {st.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Label – Multilingual */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                                Display Label
                                            </label>
                                            <div className="flex gap-1">
                                                {languages.map(lang => (
                                                    <span
                                                        key={lang.code}
                                                        className={`text-[9px] px-2 py-0.5 rounded font-medium ${
                                                            activeLang === lang.code ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500'
                                                        }`}
                                                    >
                                                        {lang.short}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
                                            value={option.label?.[activeLang] || ''}
                                            onChange={(e) =>
                                                updatePricingOption(optionIndex, {
                                                    label: {
                                                        ...option.label,
                                                        [activeLang]: e.target.value
                                                    }
                                                })
                                            }
                                            placeholder={`e.g., Deluxe Room (${languages.find(l => l.code === activeLang)?.label})`}
                                        />
                                    </div>

                                    {/* Pricing Structure Type */}
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                            Structure Type
                                        </label>
                                        <div className="flex bg-white rounded-xl border-2 border-gray-200 p-1">
                                            <button
                                                type="button"
                                                onClick={() => updatePricingOption(optionIndex, { pricingType: 'DAYS' })}
                                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${option.pricingType === 'DAYS' || !option.pricingType
                                                    ? 'bg-indigo-100 text-indigo-700'
                                                    : 'text-gray-400 hover:text-gray-600'
                                                    }`}
                                            >
                                                Per Day
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => updatePricingOption(optionIndex, { pricingType: 'MINUTES' })}
                                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${option.pricingType === 'MINUTES'
                                                    ? 'bg-indigo-100 text-indigo-700'
                                                    : 'text-gray-400 hover:text-gray-600'
                                                    }`}
                                            >
                                                Time Based
                                            </button>
                                        </div>
                                    </div>

                                    {/* Pax */}
                                    {option.stayType === 'DELUXE' && (
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                                Persons (Pax)
                                            </label>
                                            <input
                                                type="number"
                                                min="1"
                                                className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
                                                value={option.pax || 1}
                                                onChange={(e) => updatePricingOption(optionIndex, { pax: parseInt(e.target.value) || 1 })}
                                            />
                                        </div>
                                    )}

                                    {/* Toggles */}
                                    <div className="space-y-3 lg:col-span-2">
                                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                            Inclusions
                                        </label>
                                        <div className="flex flex-wrap gap-3">
                                            <ToggleButton
                                                label="AC"
                                                checked={option.isAc}
                                                onChange={(val) => updatePricingOption(optionIndex, { isAc: val })}
                                            />
                                            <ToggleButton
                                                label="Stay"
                                                checked={option.stayIncluded}
                                                onChange={(val) => updatePricingOption(optionIndex, { stayIncluded: val })}
                                            />
                                            <ToggleButton
                                                label="Meals"
                                                checked={option.mealsIncluded}
                                                onChange={(val) => updatePricingOption(optionIndex, { mealsIncluded: val })}
                                            />
                                            <ToggleButton
                                                label="Housekeeping"
                                                checked={option.housekeepingIncluded}
                                                onChange={(val) => updatePricingOption(optionIndex, { housekeepingIncluded: val })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 ml-4">
                                    <button
                                        type="button"
                                        onClick={() => togglePricingOption(optionIndex)}
                                        className={`p-2 rounded-lg transition-all ${option.isActive
                                            ? 'text-green-600 hover:bg-green-50'
                                            : 'text-gray-400 hover:bg-gray-100'
                                            }`}
                                        title={option.isActive ? 'Active' : 'Inactive'}
                                    >
                                        {option.isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => duplicatePricingOption(optionIndex)}
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                        title="Duplicate"
                                    >
                                        <Copy size={20} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => removePricingOption(optionIndex)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                        title="Remove"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Prices Table */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
                                        Duration & Pricing
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => addPrice(optionIndex)}
                                        className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all"
                                    >
                                        <Plus size={14} /> Add Duration
                                    </button>
                                </div>

                                {option.prices.length === 0 ? (
                                    <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-gray-200">
                                        <Calendar className="mx-auto text-gray-300 mb-2" size={32} />
                                        <p className="text-gray-400 text-sm font-semibold">No durations added yet</p>
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-xl overflow-hidden border border-gray-200">
                                        <table className="w-full">
                                            <thead className="bg-gray-50 border-b border-gray-200">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                                        {option.pricingType === 'MINUTES' ? 'Duration (Steps)' : 'Duration (Days)'}
                                                    </th>
                                                    <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                                        Duration Value {option.pricingType === 'MINUTES' ? '(min)' : '(days)'}
                                                    </th>
                                                    <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                                        {option.isAc ? 'AC Amount (₹)' : 'Amount (₹)'}
                                                    </th>
                                                    <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                                        Discounted (₹)
                                                    </th>
                                                    <th className="px-4 py-3 w-16"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {option.prices.map((price, priceIndex) => {
                                                    const breakdownKey = `${optionIndex}-${priceIndex}`;
                                                    const isExpanded = expandedBreakdowns[breakdownKey];
                                                    const hasBreakdown = price.priceBreakdown && price.priceBreakdown.length > 0;

                                                    return (
                                                        <React.Fragment key={priceIndex}>
                                                            <tr className="hover:bg-gray-50 transition-colors">
                                                                <td className="px-4 py-3 text-sm text-gray-500 font-medium">
                                                                    {option.pricingType === 'MINUTES' ? (
                                                                        <span>{price.duration || 0} Minutes</span>
                                                                    ) : (
                                                                        <span>{price.duration || 1} Days</span>
                                                                    )}
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <input
                                                                        type="number"
                                                                        min="1"
                                                                        className="w-full px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                                                                        value={price.duration || (option.pricingType === 'MINUTES' ? 60 : 1)}
                                                                        onChange={(e) =>
                                                                            updatePrice(optionIndex, priceIndex, 'duration', parseInt(e.target.value) || 1)
                                                                        }
                                                                    />
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            step="0.01"
                                                                            className="flex-1 px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                                                                            value={price.amount}
                                                                            onChange={(e) =>
                                                                                updatePrice(optionIndex, priceIndex, 'amount', parseFloat(e.target.value) || 0)
                                                                            }
                                                                            disabled={hasBreakdown}
                                                                        />
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => toggleBreakdown(optionIndex, priceIndex)}
                                                                            className={`px-3 py-2 rounded-lg transition-all font-bold text-xs flex items-center gap-1 ${hasBreakdown
                                                                                ? 'text-white bg-indigo-600 hover:bg-indigo-700'
                                                                                : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
                                                                                }`}
                                                                            title="Add Price Breakdown"
                                                                        >
                                                                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                                            <span className="hidden sm:inline">Breakdown</span>
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <input
                                                                        type="number"
                                                                        min="0"
                                                                        step="0.01"
                                                                        placeholder="Optional"
                                                                        className="w-full px-3 py-2 bg-green-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-green-400 transition-all placeholder:text-gray-300"
                                                                        value={price.discountedAmount || ''}
                                                                        onChange={(e) =>
                                                                            updatePrice(optionIndex, priceIndex, 'discountedAmount', e.target.value ? parseFloat(e.target.value) : null)
                                                                        }
                                                                    />
                                                                </td>

                                                                <td className="px-4 py-3">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removePrice(optionIndex, priceIndex)}
                                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </td>
                                                            </tr>

                                                            {/* Breakdown Section */}
                                                            {isExpanded && (
                                                                <tr>
                                                                    <td colSpan="5" className="px-4 py-4 bg-indigo-50/30">
                                                                        <div className="space-y-3">
                                                                            <div className="flex items-center justify-between">
                                                                                <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">
                                                                                    Price Breakdown
                                                                                </label>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => addBreakdownItem(optionIndex, priceIndex)}
                                                                                    className="flex items-center gap-1 px-2 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all"
                                                                                >
                                                                                    <Plus size={12} /> Add Item
                                                                                </button>
                                                                            </div>

                                                                            {price.priceBreakdown && price.priceBreakdown.length > 0 ? (
                                                                                <div className="space-y-2">
                                                                                    {price.priceBreakdown.map((item, breakdownIndex) => (
                                                                                        <div
                                                                                            key={`${optionIndex}-${priceIndex}-${breakdownIndex}`}   
                                                                                            className="flex items-center gap-2 bg-white p-3 rounded-lg"
                                                                                        >
                                                                                            {/* serviceName – multilingual */}
                                                                                            <div className="flex-1">
                                                                                                <div className="flex gap-1 mb-1">
                                                                                                    {languages.map(lang => (
                                                                                                        <span
                                                                                                            key={lang.code}
                                                                                                            className={`text-[9px] px-2 py-0.5 rounded font-medium ${
                                                                                                                activeLang === lang.code ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500'
                                                                                                            }`}
                                                                                                        >
                                                                                                            {lang.short}
                                                                                                        </span>
                                                                                                    ))}
                                                                                                </div>
                                                                                                <input
                                                                                                    type="text"
                                                                                                    placeholder="Service name"
                                                                                                    className="w-full px-3 py-2 bg-gray-50 rounded-lg outline-none font-semibold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                                                                                                    value={item.serviceName?.[activeLang] || ''}
                                                                                                    onChange={(e) =>
                                                                                                        updateBreakdownItem(optionIndex, priceIndex, breakdownIndex, 'serviceName', e.target.value)
                                                                                                    }
                                                                                                />
                                                                                            </div>

                                                                                            <input
                                                                                                type="number"
                                                                                                min="0"
                                                                                                step="0.01"
                                                                                                placeholder="Amount"
                                                                                                className="w-32 px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
                                                                                                value={item.amount}
                                                                                                onChange={(e) =>
                                                                                                    updateBreakdownItem(optionIndex, priceIndex, breakdownIndex, 'amount', parseFloat(e.target.value) || 0)
                                                                                                }
                                                                                            />
                                                                                            <button
                                                                                                type="button"
                                                                                                onClick={() => removeBreakdownItem(optionIndex, priceIndex, breakdownIndex)}
                                                                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                                                            >
                                                                                                <Trash2 size={14} />
                                                                                            </button>
                                                                                        </div>
                                                                                    ))}
                                                                                    <div className="flex justify-end items-center gap-2 pt-2 border-t border-indigo-200">
                                                                                        <span className="text-xs font-black text-gray-500 uppercase tracking-wider">Total:</span>
                                                                                        <span className="text-lg font-black text-indigo-600">
                                                                                            ₹{price.amount.toLocaleString('en-IN')}
                                                                                        </span>
                                                                                    </div>
                                                                                </div>
                                                                            ) : (
                                                                                <p className="text-center text-gray-400 text-sm py-4">
                                                                                    No breakdown items. Click "Add Item" to add services.
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </React.Fragment>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addPricingOption}
                        className="w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-600 font-bold hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/30 transition-all flex items-center justify-center gap-2"
                    >
                        <Plus size={20} />
                        Add Another Pricing Option
                    </button>
                </>
            )}
        </div>
    );
};

// Toggle Button component (unchanged)
const ToggleButton = ({ label, checked, onChange }) => {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-bold text-xs transition-all ${checked
                ? 'bg-green-100 text-green-700 border-2 border-green-300'
                : 'bg-gray-100 text-gray-500 border-2 border-gray-200'
                }`}
        >
            {checked ? <Check size={14} /> : <X size={14} />}
            {label}
        </button>
    );
};

export default PricingMatrixEditor;


// import React, { useState, useEffect } from 'react';
// import {
//     Plus,
//     Trash2,
//     ToggleLeft,
//     ToggleRight,
//     Calendar,
//     DollarSign,
//     Edit2,
//     Check,
//     X,
//     ChevronDown,
//     ChevronUp,
//     Copy,
// } from 'lucide-react';

// const PricingMatrixEditor = ({
//     pricingOptions,
//     onChange,
//     stayTypes,
//     activeLang,    // ← Now received from parent
//     languages,     // ← Now received from parent (array of {code, label, short})
// }) => {
//     const [editingPriceId, setEditingPriceId] = useState(null);
//     const [expandedBreakdowns, setExpandedBreakdowns] = useState({});

//     // Sync local state when prop changes
//     useEffect(() => {
//         setExpandedBreakdowns({});
//     }, [pricingOptions]);

//     const toggleBreakdown = (optionIndex, priceIndex) => {
//         const key = `${optionIndex}-${priceIndex}`;
//         setExpandedBreakdowns(prev => ({
//             ...prev,
//             [key]: !prev[key]
//         }));
//     };

//     const addPricingOption = () => {
//         const newOption = {
//             _id: `temp_${Date.now()}`,
//             stayType: stayTypes[0]?.value || 'NON_STAY',
//             label: { en: '', hi: '', gu: '' },  // ← IMPORTANT: start as multilingual object
//             pricingType: 'DAYS',
//             stayIncluded: false,
//             mealsIncluded: true,
//             housekeepingIncluded: true,
//             pax: null,
//             isAc: false,
//             isActive: true,
//             prices: [],
//         };
//         onChange([...pricingOptions, newOption]);
//     };

//     const duplicatePricingOption = (index) => {
//         const optionToClone = pricingOptions[index];
//         const newOption = {
//             ...optionToClone,
//             _id: `temp_${Date.now()}`,
//             label: {
//                 en: `${optionToClone.label?.en || ''} (Copy)`,
//                 hi: `${optionToClone.label?.hi || ''} (कॉपी)`,
//                 gu: `${optionToClone.label?.gu || ''} (કૉપી)`
//             },
//             prices: optionToClone.prices.map(p => ({
//                 ...p,
//                 priceBreakdown: p.priceBreakdown ? [...p.priceBreakdown.map(b => ({ ...b }))] : []
//             }))
//         };

//         const updated = [...pricingOptions];
//         updated.splice(index + 1, 0, newOption);
//         onChange(updated);
//     };

//     const removePricingOption = (index) => {
//         if (window.confirm('Are you sure you want to remove this pricing option?')) {
//             onChange(pricingOptions.filter((_, i) => i !== index));
//         }
//     };

//     const updatePricingOption = (index, updates) => {
//         const updated = [...pricingOptions];
//         updated[index] = { ...updated[index], ...updates };
//         onChange(updated);
//     };

//     const togglePricingOption = (index) => {
//         const updated = [...pricingOptions];
//         updated[index].isActive = !updated[index].isActive;
//         onChange(updated);
//     };

//     const addPrice = (optionIndex) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices.push({
//             duration: updated[optionIndex].pricingType === 'MINUTES' ? 60 : 7,
//             amount: 0,
//             priceBreakdown: [],
//         });
//         onChange(updated);
//     };

//     const removePrice = (optionIndex, priceIndex) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices = updated[optionIndex].prices.filter((_, i) => i !== priceIndex);
//         onChange(updated);
//     };

//     const updatePrice = (optionIndex, priceIndex, field, value) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices[priceIndex][field] = value;
//         onChange(updated);
//     };

//     const addBreakdownItem = (optionIndex, priceIndex) => {
//         const updated = [...pricingOptions];
//         if (!updated[optionIndex].prices[priceIndex].priceBreakdown) {
//             updated[optionIndex].prices[priceIndex].priceBreakdown = [];
//         }
//         updated[optionIndex].prices[priceIndex].priceBreakdown.push({
//             serviceName: { en: '', hi: '', gu: '' }, // ← also make serviceName multilingual!
//             amount: 0,
//         });
//         onChange(updated);
//     };

//     const removeBreakdownItem = (optionIndex, priceIndex, breakdownIndex) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices[priceIndex].priceBreakdown =
//             updated[optionIndex].prices[priceIndex].priceBreakdown.filter((_, i) => i !== breakdownIndex);
//         onChange(updated);
//     };

//     const updateBreakdownItem = (optionIndex, priceIndex, breakdownIndex, field, value) => {
//         const updated = [...pricingOptions];
//         const item = updated[optionIndex].prices[priceIndex].priceBreakdown[breakdownIndex];

//         if (field === 'serviceName') {
//             // serviceName is now object
//             item.serviceName = { ...item.serviceName, [activeLang]: value };
//         } else {
//             item[field] = value;
//         }

//         // Auto-calculate total
//         const breakdown = updated[optionIndex].prices[priceIndex].priceBreakdown;
//         if (breakdown && breakdown.length > 0) {
//             const total = breakdown.reduce((sum, b) => sum + (b.amount || 0), 0);
//             updated[optionIndex].prices[priceIndex].amount = total;
//         }

//         onChange(updated);
//     };

//     const getStayTypeLabel = (value) => {
//         return stayTypes.find(st => st.value === value)?.label || value;
//     };

//     return (
//         <div className="space-y-6">
//             {pricingOptions.length === 0 ? (
//                 <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
//                     <DollarSign className="mx-auto text-gray-300 mb-4" size={48} />
//                     <p className="text-gray-500 font-semibold mb-4">No pricing options yet</p>
//                     <button
//                         type="button"
//                         onClick={addPricingOption}
//                         className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
//                     >
//                         Add First Pricing Option
//                     </button>
//                 </div>
//             ) : (
//                 <>
//                     {pricingOptions.map((option, optionIndex) => (
//                         <div
//                             key={option._id || optionIndex}
//                             className={`border-2 rounded-2xl p-6 transition-all ${option.isActive
//                                 ? 'border-indigo-200 bg-indigo-50/30'
//                                 : 'border-gray-200 bg-gray-50/50 opacity-60'
//                                 }`}
//                         >
//                             {/* Header */}
//                             <div className="flex items-start justify-between mb-6">
//                                 <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                                     {/* Stay Type */}
//                                     <div className="space-y-2">
//                                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                             Stay Type
//                                         </label>
//                                         <select
//                                             className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
//                                             value={option.stayType}
//                                             onChange={(e) => updatePricingOption(optionIndex, { stayType: e.target.value })}
//                                         >
//                                             {stayTypes.map(st => (
//                                                 <option key={st.value} value={st.value}>
//                                                     {st.label}
//                                                 </option>
//                                             ))}
//                                         </select>
//                                     </div>

//                                     {/* Label – Now Multilingual */}
//                                     <div className="space-y-2">
//                                         <div className="flex items-center justify-between">
//                                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                                 Display Label
//                                             </label>
//                                             <div className="flex gap-1">
//                                                 {languages.map(lang => (
//                                                     <span
//                                                         key={lang.code}
//                                                         className={`text-[9px] px-2 py-0.5 rounded font-medium ${
//                                                             activeLang === lang.code ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500'
//                                                         }`}
//                                                     >
//                                                         {lang.short}
//                                                     </span>
//                                                 ))}
//                                             </div>
//                                         </div>
//                                         <input
//                                             type="text"
//                                             className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
//                                             value={option.label?.[activeLang] || ''}
//                                             onChange={(e) =>
//                                                 updatePricingOption(optionIndex, {
//                                                     label: {
//                                                         ...option.label,
//                                                         [activeLang]: e.target.value
//                                                     }
//                                                 })
//                                             }
//                                             placeholder={`e.g., Deluxe Room (${languages.find(l => l.code === activeLang)?.label})`}
//                                         />
//                                     </div>

//                                     {/* Pricing Structure Type */}
//                                     <div className="space-y-2">
//                                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                             Structure Type
//                                         </label>
//                                         <div className="flex bg-white rounded-xl border-2 border-gray-200 p-1">
//                                             <button
//                                                 type="button"
//                                                 onClick={() => updatePricingOption(optionIndex, { pricingType: 'DAYS' })}
//                                                 className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${option.pricingType === 'DAYS' || !option.pricingType
//                                                     ? 'bg-indigo-100 text-indigo-700'
//                                                     : 'text-gray-400 hover:text-gray-600'
//                                                     }`}
//                                             >
//                                                 Per Day
//                                             </button>
//                                             <button
//                                                 type="button"
//                                                 onClick={() => updatePricingOption(optionIndex, { pricingType: 'MINUTES' })}
//                                                 className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${option.pricingType === 'MINUTES'
//                                                     ? 'bg-indigo-100 text-indigo-700'
//                                                     : 'text-gray-400 hover:text-gray-600'
//                                                     }`}
//                                             >
//                                                 Time Based
//                                             </button>
//                                         </div>
//                                     </div>

//                                     {/* Pax */}
//                                     {option.stayType === 'DELUXE' && (
//                                         <div className="space-y-2">
//                                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                                 Persons (Pax)
//                                             </label>
//                                             <input
//                                                 type="number"
//                                                 min="1"
//                                                 className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
//                                                 value={option.pax || 1}
//                                                 onChange={(e) => updatePricingOption(optionIndex, { pax: parseInt(e.target.value) || 1 })}
//                                             />
//                                         </div>
//                                     )}

//                                     {/* Toggles */}
//                                     <div className="space-y-3 lg:col-span-2">
//                                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                             Inclusions
//                                         </label>
//                                         <div className="flex flex-wrap gap-3">
//                                             <ToggleButton
//                                                 label="AC"
//                                                 checked={option.isAc}
//                                                 onChange={(val) => updatePricingOption(optionIndex, { isAc: val })}
//                                             />
//                                             <ToggleButton
//                                                 label="Stay"
//                                                 checked={option.stayIncluded}
//                                                 onChange={(val) => updatePricingOption(optionIndex, { stayIncluded: val })}
//                                             />
//                                             <ToggleButton
//                                                 label="Meals"
//                                                 checked={option.mealsIncluded}
//                                                 onChange={(val) => updatePricingOption(optionIndex, { mealsIncluded: val })}
//                                             />
//                                             <ToggleButton
//                                                 label="Housekeeping"
//                                                 checked={option.housekeepingIncluded}
//                                                 onChange={(val) => updatePricingOption(optionIndex, { housekeepingIncluded: val })}
//                                             />
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Actions */}
//                                 <div className="flex items-center gap-2 ml-4">
//                                     <button
//                                         type="button"
//                                         onClick={() => togglePricingOption(optionIndex)}
//                                         className={`p-2 rounded-lg transition-all ${option.isActive
//                                             ? 'text-green-600 hover:bg-green-50'
//                                             : 'text-gray-400 hover:bg-gray-100'
//                                             }`}
//                                         title={option.isActive ? 'Active' : 'Inactive'}
//                                     >
//                                         {option.isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
//                                     </button>
//                                     <button
//                                         type="button"
//                                         onClick={() => duplicatePricingOption(optionIndex)}
//                                         className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
//                                         title="Duplicate"
//                                     >
//                                         <Copy size={20} />
//                                     </button>
//                                     <button
//                                         type="button"
//                                         onClick={() => removePricingOption(optionIndex)}
//                                         className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
//                                         title="Remove"
//                                     >
//                                         <Trash2 size={20} />
//                                     </button>
//                                 </div>
//                             </div>

//                             {/* Prices Table */}
//                             <div className="space-y-3">
//                                 <div className="flex items-center justify-between">
//                                     <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                         Duration & Pricing
//                                     </label>
//                                     <button
//                                         type="button"
//                                         onClick={() => addPrice(optionIndex)}
//                                         className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all"
//                                     >
//                                         <Plus size={14} /> Add Duration
//                                     </button>
//                                 </div>

//                                 {option.prices.length === 0 ? (
//                                     <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-gray-200">
//                                         <Calendar className="mx-auto text-gray-300 mb-2" size={32} />
//                                         <p className="text-gray-400 text-sm font-semibold">No durations added yet</p>
//                                     </div>
//                                 ) : (
//                                     <div className="bg-white rounded-xl overflow-hidden border border-gray-200">
//                                         <table className="w-full">
//                                             <thead className="bg-gray-50 border-b border-gray-200">
//                                                 <tr>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         {option.pricingType === 'MINUTES' ? 'Duration (Steps)' : 'Duration (Days)'}
//                                                     </th>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         Duration Value {option.pricingType === 'MINUTES' ? '(min)' : '(days)'}
//                                                     </th>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         {option.isAc ? 'AC Amount (₹)' : 'Amount (₹)'}
//                                                     </th>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         Discounted (₹)
//                                                     </th>
//                                                     <th className="px-4 py-3 w-16"></th>
//                                                 </tr>
//                                             </thead>
//                                             <tbody className="divide-y divide-gray-100">
//                                                 {option.prices.map((price, priceIndex) => {
//                                                     const breakdownKey = `${optionIndex}-${priceIndex}`;
//                                                     const isExpanded = expandedBreakdowns[breakdownKey];
//                                                     const hasBreakdown = price.priceBreakdown && price.priceBreakdown.length > 0;

//                                                     return (
//                                                         <React.Fragment key={priceIndex}>
//                                                             <tr className="hover:bg-gray-50 transition-colors">
//                                                                 <td className="px-4 py-3 text-sm text-gray-500 font-medium">
//                                                                     {option.pricingType === 'MINUTES' ? (
//                                                                         <span>{price.duration || 0} Minutes</span>
//                                                                     ) : (
//                                                                         <span>{price.duration || 1} Days</span>
//                                                                     )}
//                                                                 </td>
//                                                                 <td className="px-4 py-3">
//                                                                     <input
//                                                                         type="number"
//                                                                         min="1"
//                                                                         className="w-full px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                                         value={price.duration || (option.pricingType === 'MINUTES' ? 60 : 1)}
//                                                                         onChange={(e) =>
//                                                                             updatePrice(optionIndex, priceIndex, 'duration', parseInt(e.target.value) || 1)
//                                                                         }
//                                                                     />
//                                                                 </td>
//                                                                 <td className="px-4 py-3">
//                                                                     <div className="flex items-center gap-2">
//                                                                         <input
//                                                                             type="number"
//                                                                             min="0"
//                                                                             step="0.01"
//                                                                             className="flex-1 px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                                             value={price.amount}
//                                                                             onChange={(e) =>
//                                                                                 updatePrice(optionIndex, priceIndex, 'amount', parseFloat(e.target.value) || 0)
//                                                                             }
//                                                                             disabled={hasBreakdown}
//                                                                         />
//                                                                         <button
//                                                                             type="button"
//                                                                             onClick={() => toggleBreakdown(optionIndex, priceIndex)}
//                                                                             className={`px-3 py-2 rounded-lg transition-all font-bold text-xs flex items-center gap-1 ${hasBreakdown
//                                                                                 ? 'text-white bg-indigo-600 hover:bg-indigo-700'
//                                                                                 : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
//                                                                                 }`}
//                                                                             title="Add Price Breakdown"
//                                                                         >
//                                                                             {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
//                                                                             <span className="hidden sm:inline">Breakdown</span>
//                                                                         </button>
//                                                                     </div>
//                                                                 </td>
//                                                                 <td className="px-4 py-3">
//                                                                     <input
//                                                                         type="number"
//                                                                         min="0"
//                                                                         step="0.01"
//                                                                         placeholder="Optional"
//                                                                         className="w-full px-3 py-2 bg-green-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-green-400 transition-all placeholder:text-gray-300"
//                                                                         value={price.discountedAmount || ''}
//                                                                         onChange={(e) =>
//                                                                             updatePrice(optionIndex, priceIndex, 'discountedAmount', e.target.value ? parseFloat(e.target.value) : null)
//                                                                         }
//                                                                     />
//                                                                 </td>

//                                                                 <td className="px-4 py-3">
//                                                                     <button
//                                                                         type="button"
//                                                                         onClick={() => removePrice(optionIndex, priceIndex)}
//                                                                         className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
//                                                                     >
//                                                                         <Trash2 size={16} />
//                                                                     </button>
//                                                                 </td>
//                                                             </tr>

//                                                             {/* Breakdown */}
//                                                             {isExpanded && (
//                                                                 <tr>
//                                                                     <td colSpan="5" className="px-4 py-4 bg-indigo-50/30">
//                                                                         <div className="space-y-3">
//                                                                             <div className="flex items-center justify-between">
//                                                                                 <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">
//                                                                                     Price Breakdown
//                                                                                 </label>
//                                                                                 <button
//                                                                                     type="button"
//                                                                                     onClick={() => addBreakdownItem(optionIndex, priceIndex)}
//                                                                                     className="flex items-center gap-1 px-2 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all"
//                                                                                 >
//                                                                                     <Plus size={12} /> Add Item
//                                                                                 </button>
//                                                                             </div>

//                                                                             {price.priceBreakdown && price.priceBreakdown.length > 0 ? (
//                                                                                 <div className="space-y-2">
//                                                                                     {price.priceBreakdown.map((item, breakdownIndex) => (
//                                                                                         <div key={breakdownIndex} className="flex items-center gap-2 bg-white p-3 rounded-lg">
//                                                                                             {/* serviceName – now multilingual */}
//                                                                                             <div className="flex-1">
//   <div className="flex gap-1 mb-1">
//     {languages.map(lang => (
//       <span
//         key={lang.code}
//         className={`text-[9px] px-2 py-0.5 rounded font-medium ${
//           activeLang === lang.code ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500'
//         }`}
//       >
//         {lang.short}
//       </span>
//     ))}
//   </div>
//   <input
//     type="text"
//     placeholder="Service name"
//     className="w-full px-3 py-2 bg-gray-50 rounded-lg outline-none font-semibold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//     value={item.serviceName?.[activeLang] || ''}
//     onChange={(e) =>
//       updateBreakdownItem(optionIndex, priceIndex, breakdownIndex, 'serviceName', e.target.value)
//     }
//   />
// </div>

//                                                                                             <input
//                                                                                                 type="number"
//                                                                                                 min="0"
//                                                                                                 step="0.01"
//                                                                                                 placeholder="Amount"
//                                                                                                 className="w-32 px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                                                                 value={item.amount}
//                                                                                                 onChange={(e) =>
//                                                                                                     updateBreakdownItem(optionIndex, priceIndex, breakdownIndex, 'amount', parseFloat(e.target.value) || 0)
//                                                                                                 }
//                                                                                             />
//                                                                                             <button
//                                                                                                 type="button"
//                                                                                                 onClick={() => removeBreakdownItem(optionIndex, priceIndex, breakdownIndex)}
//                                                                                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
//                                                                                             >
//                                                                                                 <Trash2 size={14} />
//                                                                                             </button>
//                                                                                         </div>
//                                                                                     ))}
//                                                                                     <div className="flex justify-end items-center gap-2 pt-2 border-t border-indigo-200">
//                                                                                         <span className="text-xs font-black text-gray-500 uppercase tracking-wider">Total:</span>
//                                                                                         <span className="text-lg font-black text-indigo-600">
//                                                                                             ₹{price.amount.toLocaleString('en-IN')}
//                                                                                         </span>
//                                                                                     </div>
//                                                                                 </div>
//                                                                             ) : (
//                                                                                 <p className="text-center text-gray-400 text-sm py-4">
//                                                                                     No breakdown items. Click "Add Item" to add services.
//                                                                                 </p>
//                                                                             )}
//                                                                         </div>
//                                                                     </td>
//                                                                 </tr>
//                                                             )}
//                                                         </React.Fragment>
//                                                     );
//                                                 })}
//                                             </tbody>
//                                         </table>
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     ))}

//                     <button
//                         type="button"
//                         onClick={addPricingOption}
//                         className="w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-600 font-bold hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/30 transition-all flex items-center justify-center gap-2"
//                     >
//                         <Plus size={20} />
//                         Add Another Pricing Option
//                     </button>
//                 </>
//             )}
//         </div>
//     );
// };

// // Toggle Button remains the same
// const ToggleButton = ({ label, checked, onChange }) => {
//     return (
//         <button
//             type="button"
//             onClick={() => onChange(!checked)}
//             className={`flex items-center gap-2 px-3 py-2 rounded-lg font-bold text-xs transition-all ${checked
//                 ? 'bg-green-100 text-green-700 border-2 border-green-300'
//                 : 'bg-gray-100 text-gray-500 border-2 border-gray-200'
//                 }`}
//         >
//             {checked ? <Check size={14} /> : <X size={14} />}
//             {label}
//         </button>
//     );
// };

// export default PricingMatrixEditor;



// import React, { useState } from 'react';
// import {
//     Plus,
//     Trash2,
//     ToggleLeft,
//     ToggleRight,
//     Home,
//     Users,
//     Calendar,
//     DollarSign,
//     Edit2,
//     Check,
//     X,
//     ChevronDown,
//     ChevronUp,
//     Copy,
// } from 'lucide-react';

// const PricingMatrixEditor = ({ pricingOptions, onChange, stayTypes }) => {
//     const [editingPriceId, setEditingPriceId] = useState(null);
//     const [expandedBreakdowns, setExpandedBreakdowns] = useState({});

//     const toggleBreakdown = (optionIndex, priceIndex) => {
//         const key = `${optionIndex}-${priceIndex}`;
//         setExpandedBreakdowns(prev => ({
//             ...prev,
//             [key]: !prev[key]
//         }));
//     };

//     const addPricingOption = () => {
//         const newOption = {
//             _id: `temp_${Date.now()}`, // Temporary ID for frontend
//             stayType: 'NON_STAY',
//             label: 'New Pricing Option',
//             pricingType: 'DAYS',
//             stayIncluded: false,
//             mealsIncluded: true,
//             housekeepingIncluded: true,
//             pax: null,
//             isAc: false,
//             isActive: true,
//             prices: [],
//         };
//         onChange([...pricingOptions, newOption]);
//     };

//     const duplicatePricingOption = (index) => {
//         const optionToClone = pricingOptions[index];
//         const newOption = {
//             ...optionToClone,
//             _id: `temp_${Date.now()}`, // Temporary ID for frontend
//             label: `${optionToClone.label} (Copy)`,
//             prices: optionToClone.prices.map(p => ({
//                 ...p,
//                 priceBreakdown: p.priceBreakdown ? [...p.priceBreakdown.map(b => ({ ...b }))] : []
//             }))
//         };

//         const updated = [...pricingOptions];
//         updated.splice(index + 1, 0, newOption);
//         onChange(updated);
//     };

//     const removePricingOption = (index) => {
//         if (window.confirm('Are you sure you want to remove this pricing option?')) {
//             onChange(pricingOptions.filter((_, i) => i !== index));
//         }
//     };

//     const updatePricingOption = (index, field, value) => {
//         const updated = [...pricingOptions];
//         updated[index] = { ...updated[index], [field]: value };

//         // If stayType changes to DELUXE and pax is null, set default pax
//         if (field === 'stayType' && value === 'DELUXE' && updated[index].pax === null) {
//             updated[index].pax = 1;
//         }

//         // If stayType changes from DELUXE to something else, reset pax
//         if (field === 'stayType' && value !== 'DELUXE') {
//             updated[index].pax = null;
//         }

//         onChange(updated);
//     };

//     const togglePricingOption = (index) => {
//         const updated = [...pricingOptions];
//         updated[index].isActive = !updated[index].isActive;
//         onChange(updated);
//     };

//     const addPrice = (optionIndex) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices.push({
//             duration: updated[optionIndex].pricingType === 'MINUTES' ? 60 : 7, // Default based on type
//             amount: 0,
//             priceBreakdown: [], // Initialize empty breakdown
//         });
//         onChange(updated);
//     };

//     const removePrice = (optionIndex, priceIndex) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices = updated[optionIndex].prices.filter((_, i) => i !== priceIndex);
//         onChange(updated);
//     };

//     const updatePrice = (optionIndex, priceIndex, field, value) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices[priceIndex][field] = value;
//         onChange(updated);
//     };

//     const addBreakdownItem = (optionIndex, priceIndex) => {
//         const updated = [...pricingOptions];
//         if (!updated[optionIndex].prices[priceIndex].priceBreakdown) {
//             updated[optionIndex].prices[priceIndex].priceBreakdown = [];
//         }
//         updated[optionIndex].prices[priceIndex].priceBreakdown.push({
//             serviceName: '',
//             amount: 0,
//         });
//         onChange(updated);
//     };

//     const removeBreakdownItem = (optionIndex, priceIndex, breakdownIndex) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices[priceIndex].priceBreakdown =
//             updated[optionIndex].prices[priceIndex].priceBreakdown.filter((_, i) => i !== breakdownIndex);
//         onChange(updated);
//     };

//     const updateBreakdownItem = (optionIndex, priceIndex, breakdownIndex, field, value) => {
//         const updated = [...pricingOptions];
//         updated[optionIndex].prices[priceIndex].priceBreakdown[breakdownIndex][field] = value;

//         // Auto-calculate total if breakdown items exist
//         const breakdown = updated[optionIndex].prices[priceIndex].priceBreakdown;
//         if (breakdown && breakdown.length > 0) {
//             const total = breakdown.reduce((sum, item) => sum + (item.amount || 0), 0);
//             updated[optionIndex].prices[priceIndex].amount = total;
//         }

//         onChange(updated);
//     };

//     const getStayTypeLabel = (value) => {
//         return stayTypes.find(st => st.value === value)?.label || value;
//     };

//     return (
//         <div className="space-y-6">
//             {pricingOptions.length === 0 ? (
//                 <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
//                     <DollarSign className="mx-auto text-gray-300 mb-4" size={48} />
//                     <p className="text-gray-500 font-semibold mb-4">No pricing options yet</p>
//                     <button
//                         type="button"
//                         onClick={addPricingOption}
//                         className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
//                     >
//                         Add First Pricing Option
//                     </button>
//                 </div>
//             ) : (
//                 <>
//                     {pricingOptions.map((option, optionIndex) => (
//                         <div
//                             key={option._id || optionIndex}
//                             className={`border-2 rounded-2xl p-6 transition-all ${option.isActive
//                                 ? 'border-indigo-200 bg-indigo-50/30'
//                                 : 'border-gray-200 bg-gray-50/50 opacity-60'
//                                 }`}
//                         >
//                             {/* Pricing Option Header */}
//                             <div className="flex items-start justify-between mb-6">
//                                 <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                                     {/* Stay Type */}
//                                     <div className="space-y-2">
//                                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                             Stay Type
//                                         </label>
//                                         <select
//                                             className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
//                                             value={option.stayType}
//                                             onChange={(e) => updatePricingOption(optionIndex, 'stayType', e.target.value)}
//                                         >
//                                             {stayTypes.map(st => (
//                                                 <option key={st.value} value={st.value}>
//                                                     {st.label}
//                                                 </option>
//                                             ))}
//                                         </select>
//                                     </div>

//                                     {/* Label */}
//                                     <div className="space-y-2">
//                                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                             Display Label
//                                         </label>
//                                         <input
//                                             type="text"
//                                             className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
//                                             value={option.label}
//                                             onChange={(e) => updatePricingOption(optionIndex, 'label', e.target.value)}
//                                             placeholder="e.g., Deluxe Room - 2 Persons"
//                                         />
//                                     </div>

//                                     {/* Pricing Structure Type */}
//                                     <div className="space-y-2">
//                                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                             Structure Type
//                                         </label>
//                                         <div className="flex bg-white rounded-xl border-2 border-gray-200 p-1">
//                                             <button
//                                                 type="button"
//                                                 onClick={() => updatePricingOption(optionIndex, 'pricingType', 'DAYS')}
//                                                 className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${option.pricingType === 'DAYS' || !option.pricingType
//                                                     ? 'bg-indigo-100 text-indigo-700'
//                                                     : 'text-gray-400 hover:text-gray-600'
//                                                     }`}
//                                             >
//                                                 Per Day
//                                             </button>
//                                             <button
//                                                 type="button"
//                                                 onClick={() => updatePricingOption(optionIndex, 'pricingType', 'MINUTES')}
//                                                 className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${option.pricingType === 'MINUTES'
//                                                     ? 'bg-indigo-100 text-indigo-700'
//                                                     : 'text-gray-400 hover:text-gray-600'
//                                                     }`}
//                                             >
//                                                 Time Based
//                                             </button>
//                                         </div>
//                                     </div>

//                                     {/* Pax (only for DELUXE) */}
//                                     {option.stayType === 'DELUXE' && (
//                                         <div className="space-y-2">
//                                             <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                                 Persons (Pax)
//                                             </label>
//                                             <input
//                                                 type="number"
//                                                 min="1"
//                                                 className="w-full px-4 py-3 bg-white rounded-xl outline-none font-bold text-sm border-2 border-gray-200 focus:border-indigo-400 transition-all"
//                                                 value={option.pax || 1}
//                                                 onChange={(e) => updatePricingOption(optionIndex, 'pax', parseInt(e.target.value) || 1)}
//                                             />
//                                         </div>
//                                     )}

//                                     {/* Toggles */}
//                                     <div className="space-y-3 lg:col-span-2">
//                                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                             Inclusions
//                                         </label>
//                                         <div className="flex flex-wrap gap-3">
//                                             <ToggleButton
//                                                 label="AC"
//                                                 checked={option.isAc}
//                                                 onChange={(val) => updatePricingOption(optionIndex, 'isAc', val)}
//                                             />
//                                             <ToggleButton
//                                                 label="Stay"
//                                                 checked={option.stayIncluded}
//                                                 onChange={(val) => updatePricingOption(optionIndex, 'stayIncluded', val)}
//                                             />
//                                             <ToggleButton
//                                                 label="Meals"
//                                                 checked={option.mealsIncluded}
//                                                 onChange={(val) => updatePricingOption(optionIndex, 'mealsIncluded', val)}
//                                             />
//                                             <ToggleButton
//                                                 label="Housekeeping"
//                                                 checked={option.housekeepingIncluded}
//                                                 onChange={(val) => updatePricingOption(optionIndex, 'housekeepingIncluded', val)}
//                                             />
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Action Buttons */}
//                                 <div className="flex items-center gap-2 ml-4">
//                                     <button
//                                         type="button"
//                                         onClick={() => togglePricingOption(optionIndex)}
//                                         className={`p-2 rounded-lg transition-all ${option.isActive
//                                             ? 'text-green-600 hover:bg-green-50'
//                                             : 'text-gray-400 hover:bg-gray-100'
//                                             }`}
//                                         title={option.isActive ? 'Active' : 'Inactive'}
//                                     >
//                                         {option.isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
//                                     </button>
//                                     <button
//                                         type="button"
//                                         onClick={() => duplicatePricingOption(optionIndex)}
//                                         className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
//                                         title="Duplicate"
//                                     >
//                                         <Copy size={20} />
//                                     </button>
//                                     <button
//                                         type="button"
//                                         onClick={() => removePricingOption(optionIndex)}
//                                         className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
//                                         title="Remove"
//                                     >
//                                         <Trash2 size={20} />
//                                     </button>
//                                 </div>
//                             </div>

//                             {/* Prices Table */}
//                             <div className="space-y-3">
//                                 <div className="flex items-center justify-between">
//                                     <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">
//                                         Duration & Pricing
//                                     </label>
//                                     <button
//                                         type="button"
//                                         onClick={() => addPrice(optionIndex)}
//                                         className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all"
//                                     >
//                                         <Plus size={14} /> Add Duration
//                                     </button>
//                                 </div>

//                                 {option.prices.length === 0 ? (
//                                     <div className="text-center py-8 bg-white rounded-xl border-2 border-dashed border-gray-200">
//                                         <Calendar className="mx-auto text-gray-300 mb-2" size={32} />
//                                         <p className="text-gray-400 text-sm font-semibold">No durations added yet</p>
//                                     </div>
//                                 ) : (
//                                     <div className="bg-white rounded-xl overflow-hidden border border-gray-200">
//                                         <table className="w-full">
//                                             <thead className="bg-gray-50 border-b border-gray-200">
//                                                 <tr>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         {option.pricingType === 'MINUTES' ? 'Duration (Steps)' : 'Duration (Days)'}
//                                                     </th>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         Duration Value {option.pricingType === 'MINUTES' ? '(min)' : '(days)'}
//                                                     </th>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         {option.isAc ? 'AC Amount (₹)' : 'Amount (₹)'}
//                                                     </th>
//                                                     <th className="px-4 py-3 text-left text-[9px] font-black text-gray-400 uppercase tracking-widest">
//                                                         Discounted (₹)
//                                                     </th>
//                                                     <th className="px-4 py-3 w-16"></th>
//                                                 </tr>
//                                             </thead>
//                                             <tbody className="divide-y divide-gray-100">
//                                                 {option.prices.map((price, priceIndex) => {
//                                                     const breakdownKey = `${optionIndex}-${priceIndex}`;
//                                                     const isExpanded = expandedBreakdowns[breakdownKey];
//                                                     const hasBreakdown = price.priceBreakdown && price.priceBreakdown.length > 0;

//                                                     return (
//                                                         <React.Fragment key={priceIndex}>
//                                                             <tr className="hover:bg-gray-50 transition-colors">
//                                                                 <td className="px-4 py-3 text-sm text-gray-500 font-medium">
//                                                                     {option.pricingType === 'MINUTES' ? (
//                                                                         <span>{price.duration || 0} Minutes</span>
//                                                                     ) : (
//                                                                         <span>{price.duration || 1} Days</span>
//                                                                     )}
//                                                                 </td>
//                                                                 <td className="px-4 py-3">
//                                                                     <input
//                                                                         type="number"
//                                                                         min="1"
//                                                                         className="w-full px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                                         value={price.duration || (option.pricingType === 'MINUTES' ? 60 : 1)}
//                                                                         onChange={(e) =>
//                                                                             updatePrice(optionIndex, priceIndex, 'duration', parseInt(e.target.value) || 1)
//                                                                         }
//                                                                     />
//                                                                 </td>
//                                                                 <td className="px-4 py-3">
//                                                                     <div className="flex items-center gap-2">
//                                                                         <input
//                                                                             type="number"
//                                                                             min="0"
//                                                                             step="0.01"
//                                                                             className="flex-1 px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                                             value={price.amount}
//                                                                             onChange={(e) =>
//                                                                                 updatePrice(optionIndex, priceIndex, 'amount', parseFloat(e.target.value) || 0)
//                                                                             }
//                                                                             disabled={hasBreakdown}
//                                                                         />
//                                                                         <button
//                                                                             type="button"
//                                                                             onClick={() => toggleBreakdown(optionIndex, priceIndex)}
//                                                                             className={`px-3 py-2 rounded-lg transition-all font-bold text-xs flex items-center gap-1 ${hasBreakdown
//                                                                                 ? 'text-white bg-indigo-600 hover:bg-indigo-700'
//                                                                                 : 'text-gray-600 bg-gray-100 hover:bg-gray-200'
//                                                                                 }`}
//                                                                             title="Add Price Breakdown"
//                                                                         >
//                                                                             {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
//                                                                             <span className="hidden sm:inline">Breakdown</span>
//                                                                         </button>
//                                                                     </div>
//                                                                 </td>
//                                                                 <td className="px-4 py-3">
//                                                                     <input
//                                                                         type="number"
//                                                                         min="0"
//                                                                         step="0.01"
//                                                                         placeholder="Optional"
//                                                                         className="w-full px-3 py-2 bg-green-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-green-400 transition-all placeholder:text-gray-300"
//                                                                         value={price.discountedAmount || ''}
//                                                                         onChange={(e) =>
//                                                                             updatePrice(optionIndex, priceIndex, 'discountedAmount', e.target.value ? parseFloat(e.target.value) : null)
//                                                                         }
//                                                                     />
//                                                                 </td>

//                                                                 <td className="px-4 py-3">
//                                                                     <button
//                                                                         type="button"
//                                                                         onClick={() => removePrice(optionIndex, priceIndex)}
//                                                                         className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
//                                                                     >
//                                                                         <Trash2 size={16} />
//                                                                     </button>
//                                                                 </td>
//                                                             </tr>

//                                                             {/* Price Breakdown Section */}
//                                                             {isExpanded && (
//                                                                 <tr>
//                                                                     <td colSpan="5" className="px-4 py-4 bg-indigo-50/30">
//                                                                         <div className="space-y-3">
//                                                                             <div className="flex items-center justify-between">
//                                                                                 <label className="text-[9px] font-black text-indigo-600 uppercase tracking-widest">
//                                                                                     Price Breakdown
//                                                                                 </label>
//                                                                                 <button
//                                                                                     type="button"
//                                                                                     onClick={() => addBreakdownItem(optionIndex, priceIndex)}
//                                                                                     className="flex items-center gap-1 px-2 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all"
//                                                                                 >
//                                                                                     <Plus size={12} /> Add Item
//                                                                                 </button>
//                                                                             </div>

//                                                                             {price.priceBreakdown && price.priceBreakdown.length > 0 ? (
//                                                                                 <div className="space-y-2">
//                                                                                     {price.priceBreakdown.map((item, breakdownIndex) => (
//                                                                                         <div key={breakdownIndex} className="flex items-center gap-2 bg-white p-3 rounded-lg">
//                                                                                             <input
//                                                                                                 type="text"
//                                                                                                 placeholder="Service name (e.g., नेचरल रिपोर्ट)"
//                                                                                                 className="flex-1 px-3 py-2 bg-gray-50 rounded-lg outline-none font-semibold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                                                                 value={item.serviceName}
//                                                                                                 onChange={(e) =>
//                                                                                                     updateBreakdownItem(optionIndex, priceIndex, breakdownIndex, 'serviceName', e.target.value)
//                                                                                                 }
//                                                                                             />
//                                                                                             <input
//                                                                                                 type="number"
//                                                                                                 min="0"
//                                                                                                 step="0.01"
//                                                                                                 placeholder="Amount"
//                                                                                                 className="w-32 px-3 py-2 bg-gray-50 rounded-lg outline-none font-bold text-sm border-2 border-transparent focus:border-indigo-400 transition-all"
//                                                                                                 value={item.amount}
//                                                                                                 onChange={(e) =>
//                                                                                                     updateBreakdownItem(optionIndex, priceIndex, breakdownIndex, 'amount', parseFloat(e.target.value) || 0)
//                                                                                                 }
//                                                                                             />
//                                                                                             <button
//                                                                                                 type="button"
//                                                                                                 onClick={() => removeBreakdownItem(optionIndex, priceIndex, breakdownIndex)}
//                                                                                                 className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
//                                                                                             >
//                                                                                                 <Trash2 size={14} />
//                                                                                             </button>
//                                                                                         </div>
//                                                                                     ))}
//                                                                                     <div className="flex justify-end items-center gap-2 pt-2 border-t border-indigo-200">
//                                                                                         <span className="text-xs font-black text-gray-500 uppercase tracking-wider">Total:</span>
//                                                                                         <span className="text-lg font-black text-indigo-600">
//                                                                                             ₹{price.amount.toLocaleString('en-IN')}
//                                                                                         </span>
//                                                                                     </div>
//                                                                                 </div>
//                                                                             ) : (
//                                                                                 <p className="text-center text-gray-400 text-sm py-4">
//                                                                                     No breakdown items. Click "Add Item" to add services.
//                                                                                 </p>
//                                                                             )}
//                                                                         </div>
//                                                                     </td>
//                                                                 </tr>
//                                                             )}
//                                                         </React.Fragment>
//                                                     );
//                                                 })}
//                                             </tbody>
//                                         </table>
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     ))}

//                     <button
//                         type="button"
//                         onClick={addPricingOption}
//                         className="w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-600 font-bold hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/30 transition-all flex items-center justify-center gap-2"
//                     >
//                         <Plus size={20} />
//                         Add Another Pricing Option
//                     </button>
//                 </>
//             )}
//         </div>
//     );
// };

// // Toggle Button Component
// const ToggleButton = ({ label, checked, onChange }) => {
//     return (
//         <button
//             type="button"
//             onClick={() => onChange(!checked)}
//             className={`flex items-center gap-2 px-3 py-2 rounded-lg font-bold text-xs transition-all ${checked
//                 ? 'bg-green-100 text-green-700 border-2 border-green-300'
//                 : 'bg-gray-100 text-gray-500 border-2 border-gray-200'
//                 }`}
//         >
//             {checked ? <Check size={14} /> : <X size={14} />}
//             {label}
//         </button>
//     );
// };

// export default PricingMatrixEditor;
