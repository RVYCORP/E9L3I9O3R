import React, { useEffect, useState } from 'react';

const VerificationSuccessScreen: React.FC = () => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Animate in
        const timer = setTimeout(() => setVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div 
            className={`fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[200] transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}
        >
            <div className="bg-green-500 text-white p-6 rounded-lg shadow-2xl text-center">
                <h2 className="text-2xl font-bold mb-2">Email Verified!</h2>
                <p>Thank you for verifying your email. You can now access all features.</p>
            </div>
        </div>
    );
};

export default VerificationSuccessScreen;