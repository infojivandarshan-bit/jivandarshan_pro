import React from 'react';
import MediaLibrary from '../../components/admin/MediaLibrary';

const AdminPdfLibrary = () => {
    return (
        <div className="p-8 max-w-[1600px] mx-auto">
            <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">PDF Library</h1>
            <div className="h-[800px]">
                <MediaLibrary type="pdf" />
            </div>
        </div>
    );
};

export default AdminPdfLibrary;
