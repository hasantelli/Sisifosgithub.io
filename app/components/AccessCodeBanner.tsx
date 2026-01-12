/**
 * AccessCodeBanner Component
 * 
 * Shows the active access code status with security indicator.
 */

'use client';

import { useAuthStore } from '@/store/authStore';

export default function AccessCodeBanner() {
    const { session } = useAuthStore();

    // Mask the access code for display (show as dots)
    const accessCodeLength = session?.accessCode?.length || 6;

    return (
        <section className="glass-card rounded-xl p-4 mb-8 flex items-center justify-between group">
            <div className="flex flex-col gap-1">
                <h2
                    className="font-serif text-sm tracking-widest font-bold"
                    style={{ color: '#C5A065' }}
                >
                    ACTIVE ACCESS CODE
                </h2>
                {/* Masked code dots */}
                <div className="flex mt-1 gap-2">
                    {Array.from({ length: Math.min(accessCodeLength, 6) }).map((_, i) => (
                        <span
                            key={i}
                            className="w-2 h-2 rounded-full bg-gray-500"
                        ></span>
                    ))}
                </div>
            </div>

            {/* Shield icon */}
            <div
                className="w-10 h-10 flex items-center justify-center rounded-full border"
                style={{ borderColor: '#C5A065', color: '#C5A065' }}
            >
                <i className="fa-solid fa-shield-halved text-xl"></i>
            </div>
        </section>
    );
}
