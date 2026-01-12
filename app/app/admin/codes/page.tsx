/**
 * Admin Access Codes Page
 * 
 * Manage access codes for the platform.
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface AccessCode {
    id: string;
    code: string;
    is_active: boolean;
    client_id: string | null;
    client_name?: string;
    books_count?: number;
    created_at: string;
}

export default function AdminCodesPage() {
    const [codes, setCodes] = useState<AccessCode[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchCodes();
    }, []);

    const fetchCodes = async () => {
        try {
            const response = await fetch('/api/admin/codes');
            const data = await response.json();
            if (data.success) {
                setCodes(data.codes);
            }
        } catch (error) {
            console.error('Failed to fetch codes:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleCodeStatus = async (id: string, isActive: boolean) => {
        try {
            await fetch(`/api/admin/codes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_active: !isActive }),
            });
            setCodes(codes.map(c => c.id === id ? { ...c, is_active: !isActive } : c));
        } catch (error) {
            console.error('Failed to update code:', error);
        }
    };

    const deleteCode = async (id: string) => {
        if (!confirm('Are you sure you want to delete this code?')) return;

        try {
            await fetch(`/api/admin/codes/${id}`, { method: 'DELETE' });
            setCodes(codes.filter(c => c.id !== id));
        } catch (error) {
            console.error('Failed to delete code:', error);
        }
    };

    return (
        <div className="p-4 lg:p-8">
            {/* Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="font-serif text-2xl lg:text-3xl mb-1">Access Codes</h1>
                    <p className="text-gray-400 text-sm">{codes.length} total codes</p>
                </div>
                <Link href="/admin/codes/new">
                    <button className="px-4 py-2 rounded-lg font-medium text-black flex items-center gap-2"
                        style={{ background: 'linear-gradient(45deg, #C5A059, #E5C375)' }}>
                        <i className="fas fa-plus"></i>
                        New Code
                    </button>
                </Link>
            </header>

            {/* Codes Table */}
            {isLoading ? (
                <div className="text-center py-12">
                    <i className="fas fa-spinner animate-spin text-2xl" style={{ color: '#C5A065' }}></i>
                </div>
            ) : codes.length > 0 ? (
                <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left p-4 text-xs uppercase tracking-wider text-gray-400">Code</th>
                                    <th className="text-left p-4 text-xs uppercase tracking-wider text-gray-400">Client</th>
                                    <th className="text-left p-4 text-xs uppercase tracking-wider text-gray-400">Books</th>
                                    <th className="text-left p-4 text-xs uppercase tracking-wider text-gray-400">Status</th>
                                    <th className="text-right p-4 text-xs uppercase tracking-wider text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {codes.map((code, index) => (
                                    <motion.tr
                                        key={code.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="border-b border-white/5 hover:bg-white/5"
                                    >
                                        <td className="p-4">
                                            <code className="text-sm font-mono bg-white/10 px-2 py-1 rounded">{code.code}</code>
                                        </td>
                                        <td className="p-4 text-sm text-gray-400">
                                            {code.client_name || '-'}
                                        </td>
                                        <td className="p-4 text-sm">
                                            <span style={{ color: '#C5A065' }}>{code.books_count || 0}</span> books
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => toggleCodeStatus(code.id, code.is_active)}
                                                className={`text-xs px-2 py-1 rounded-full ${code.is_active
                                                        ? 'bg-green-500/20 text-green-400'
                                                        : 'bg-red-500/20 text-red-400'
                                                    }`}
                                            >
                                                {code.is_active ? 'Active' : 'Inactive'}
                                            </button>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Link href={`/admin/codes/${code.id}`}>
                                                    <button className="p-2 text-sm rounded-lg hover:bg-white/10">
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                </Link>
                                                <button
                                                    onClick={() => deleteCode(code.id)}
                                                    className="p-2 text-sm rounded-lg text-red-400 hover:bg-red-500/20"
                                                >
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 bg-white/5 rounded-xl">
                    <i className="fas fa-key text-4xl mb-4"></i>
                    <p>No access codes yet</p>
                    <Link href="/admin/codes/new">
                        <button className="mt-4 px-4 py-2 rounded-lg border border-white/20 hover:bg-white/10">
                            Create your first code
                        </button>
                    </Link>
                </div>
            )}
        </div>
    );
}
