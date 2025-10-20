import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

const LoginPage: React.FC = () => {
    const { login, systemLogoUrl, appName } = useAppContext();
    const [email, setEmail] = useState('demo@stockpilot.com');
    const [password, setPassword] = useState('demopassword');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            await login(email, password);
        } catch (err: any) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="p-8 max-w-sm w-full bg-white/50 dark:bg-slate-800/60 backdrop-blur-lg border border-white/20 dark:border-slate-300/10 rounded-3xl shadow-glass text-center">
                <div className="mb-8 flex flex-col items-center">
                    <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center mb-4">
                        {systemLogoUrl ? (
                            <img src={systemLogoUrl} alt="System Logo" className="w-full h-full object-contain p-2" />
                        ) : (
                            <i className="fa-duotone fa-cube text-4xl"></i>
                        )}
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{appName}</h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">Your Business, In Your Pocket.</p>
                </div>
                <form onSubmit={handleLogin}>
                    <div className="space-y-4">
                         <input 
                            type="email" 
                            placeholder="Email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 bg-white/60 dark:bg-slate-900/50 border border-white/30 dark:border-slate-300/10 text-slate-700 dark:text-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" 
                            required
                        />
                         <input 
                            type="password" 
                            placeholder="Password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-white/60 dark:bg-slate-900/50 border border-white/30 dark:border-slate-300/10 text-slate-700 dark:text-slate-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-none" 
                            required
                        />
                    </div>
                    {error && <p className="text-sm text-red-500 mt-4">{error}</p>}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full mt-6 py-3 bg-gradient-to-br from-primary-gradient-from to-primary-gradient-to text-white font-semibold rounded-lg shadow-md hover:from-primary-gradient-hover-from hover:to-primary-gradient-hover-to transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isLoading && <i className="fa-duotone fa-spinner fa-spin mr-2"></i>}
                        {isLoading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                 <p className="text-xs text-slate-400 dark:text-slate-500 mt-4">Use the dummy credentials to log in.</p>
            </div>
        </div>
    );
};

export default LoginPage;