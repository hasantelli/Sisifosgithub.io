/**
 * Admin Clients Page
 * 
 * Manage clients and their book permissions.
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Client {
    id: string;
    name: string;
    email: string | null;
    codes_count?: number;
    created_at: string;
}

export default function AdminClientsPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const response = await fetch('/api/admin/clients');
            const data = await response.json();
            if (data.success) {
                setClients(data.clients);
            }
        } catch (error) {
            console.error('Failed to fetch clients:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteClient = async (id: string) => {
        if (!confirm('Delete this client and all associated access codes?')) return;

        try {
            await fetch(`/api/admin/clients/${id}`, { method: 'DELETE' });
            setClients(clients.filter(c => c.id !== id));
        } catch (error) {
            console.error('Failed to delete client:', error);
        }
    };

    return (
        <div className="p-4 lg:p-8">
            {/* Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="font-serif text-2xl lg:text-3xl mb-1">Clients</h1>
                    <p className="text-gray-400 text-sm">{clients.length} total clients</p>
                </div>
                <Link href="/admin/clients/new">
                    <button className="px-4 py-2 rounded-lg font-medium text-black flex items-center gap-2"
                        style={{ background: 'linear-gradient(45deg, #C5A059, #E5C375)' }}>
                        <i className="fas fa-plus"></i>
                        Add Client
                    </button>
                </Link>
            </header>

            {/* Clients Grid */}
            {isLoading ? (
                <div className="text-center py-12">
                    <i className="fas fa-spinner animate-spin text-2xl" style={{ color: '#C5A065' }}></i>
                </div>
            ) : clients.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {clients.map((client, index) => (
                        <motion.div
                            key={client.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-white/5 border border-white/10 rounded-xl p-5"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-serif"
                                    style={{
                                        background: 'linear-gradient(135deg, rgba(197, 160, 101, 0.3), rgba(197, 160, 101, 0.1))',
                                        color: '#C5A065',
                                    }}>
                                    {client.name.charAt(0)}
                                </div>
                                <span className="text-xs text-gray-500">
                                    {client.codes_count || 0} codes
                                </span>
                            </div>

                            <h3 className="font-medium mb-1">{client.name}</h3>
                            <p className="text-sm text-gray-500 mb-4">{client.email || 'No email'}</p>

                            <div className="flex gap-2">
                                <Link href={`/admin/clients/${client.id}`} className="flex-1">
                                    <button className="w-full py-2 text-xs rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                                        <i className="fas fa-edit mr-1"></i> Edit
                                    </button>
                                </Link>
                                <button
                                    onClick={() => deleteClient(client.id)}
                                    className="py-2 px-3 text-xs rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                >
                                    <i className="fas fa-trash"></i>
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500 bg-white/5 rounded-xl">
                    <i className="fas fa-users text-4xl mb-4"></i>
                    <p>No clients yet</p>
                    <Link href="/admin/clients/new">
                        <button className="mt-4 px-4 py-2 rounded-lg border border-white/20 hover:bg-white/10">
                            Add your first client
                        </button>
                    </Link>
                </div>
            )}
        </div>
    );
}
