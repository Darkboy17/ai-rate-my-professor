"use client"

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FaArrowRight, FaBookOpen, FaCheck, FaEnvelope, FaEye, FaEyeSlash, FaLock, FaSpinner, FaUserGraduate } from 'react-icons/fa';

import { loginUser, registerUser } from '@/lib/api/auth';

const modes = {
    login: {
        eyebrow: 'Sign in',
        title: 'Welcome back',
        subtitle: 'Access your professor review workspace and continue evaluating indexed teaching data.',
        submit: 'Sign in',
        switchCopy: 'Need an account?',
        switchAction: 'Create one',
    },
    register: {
        eyebrow: 'Create account',
        title: 'Start your review workspace',
        subtitle: 'Create an account to manage indexed professor data and keep your research workflow secure.',
        submit: 'Create account',
        switchCopy: 'Already registered?',
        switchAction: 'Sign in',
    },
};

export default function AuthPage() {
    const [mode, setMode] = useState('login');
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [redirecting, setRedirecting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();
    const content = modes[mode];
    const isRegister = mode === 'register';

    const passwordHelp = useMemo(() => {
        if (!isRegister) return 'Use the password associated with your account.';
        return 'Use at least 8 characters.';
    }, [isRegister]);

    const updateField = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
    };

    const toggleMode = () => {
        setMode((current) => (current === 'login' ? 'register' : 'login'));
        setForm({ name: '', email: '', password: '' });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);

        try {
            if (isRegister) {
                await registerUser(form);
                toast.success('Account created successfully.');
            } else {
                await loginUser({ email: form.email, password: form.password });
                toast.success('Signed in successfully.');
            }
            setRedirecting(true);
            router.push('/');
        } catch (error) {
            toast.error(error.message || 'Authentication failed.');
            setLoading(false);
        }
    };

    if (redirecting) {
        return (
            <main className="grid min-h-screen place-items-center bg-neutral-100 px-5 text-neutral-950">
                <div className="flex w-full max-w-sm flex-col items-center rounded-lg border border-neutral-200 bg-white px-8 py-9 text-center shadow-[0_18px_60px_rgba(23,23,23,0.08)]">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950 text-white">
                        <FaSpinner className="h-5 w-5 animate-spin" />
                    </div>
                    <h1 className="text-xl font-semibold">Redirecting to dashboard</h1>
                    <p className="mt-2 text-sm leading-6 text-neutral-600">
                        Your credentials are verified. Preparing your review workspace.
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen overflow-y-auto bg-neutral-100 text-neutral-950">
            <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.92fr)_minmax(520px,1.08fr)]">
                <section className="relative hidden overflow-hidden bg-neutral-950 text-white lg:flex lg:flex-col lg:justify-between">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(255,255,255,0.14),transparent_30%),linear-gradient(145deg,rgba(64,64,64,0.72),rgba(10,10,10,1)_58%)]" />
                    <div className="relative px-12 py-10">
                        <Link href="/" className="inline-flex items-center gap-3 text-sm font-semibold text-white">
                            <span className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/10">
                                <FaUserGraduate className="h-4 w-4 text-white" />
                            </span>
                            AI Rate My Professor
                        </Link>
                    </div>

                    <div className="relative px-12 pb-16">
                        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-200">
                            <FaBookOpen className="h-3 w-3" />
                            Education intelligence
                        </div>
                        <h1 className="max-w-xl text-5xl font-semibold leading-tight tracking-normal">
                            Secure access for professor review analysis.
                        </h1>
                        <p className="mt-5 max-w-lg text-base leading-7 text-neutral-300">
                            Sign in to manage indexed RateMyProfessors data, compare teaching quality, and keep your evaluation workflow connected to the backend API.
                        </p>

                        <div className="mt-10 grid max-w-lg gap-3 text-sm text-neutral-100">
                            {['Compare professors using indexed student reviews', 'Summarize teaching style, grading, and course fit', 'Scrape new professor profiles into your review workspace'].map((item) => (
                                <div key={item} className="flex items-center gap-3">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-neutral-950">
                                        <FaCheck className="h-3 w-3" />
                                    </span>
                                    {item}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
                    <div className="w-full max-w-[440px]">
                        <div className="mb-10 lg:hidden">
                            <Link href="/" className="inline-flex items-center gap-3 text-sm font-semibold text-neutral-950">
                                <span className="flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 bg-white">
                                    <FaUserGraduate className="h-4 w-4 text-neutral-900" />
                                </span>
                                AI Rate My Professor
                            </Link>
                        </div>

                        <div className="rounded-lg border border-neutral-200 bg-white px-6 py-7 shadow-[0_18px_60px_rgba(23,23,23,0.08)] sm:px-8">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-600">{content.eyebrow}</p>
                            <h2 className="text-3xl font-semibold tracking-normal text-neutral-950">{content.title}</h2>
                            <p className="mt-3 text-sm leading-6 text-neutral-600">{content.subtitle}</p>

                            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                                {isRegister && (
                                    <label className="block">
                                        <span className="mb-1.5 block text-sm font-medium text-neutral-800">Full name</span>
                                        <div className="relative">
                                            <FaUserGraduate className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                            <input
                                                type="text"
                                                value={form.name}
                                                onChange={updateField('name')}
                                                className="h-12 w-full rounded-md border border-neutral-300 bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-200"
                                                placeholder="Jane Student"
                                                required
                                            />
                                        </div>
                                    </label>
                                )}

                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-neutral-800">Email address</span>
                                    <div className="relative">
                                        <FaEnvelope className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                        <input
                                            type="email"
                                            value={form.email}
                                            onChange={updateField('email')}
                                            className="h-12 w-full rounded-md border border-neutral-300 bg-white pl-10 pr-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-200"
                                            placeholder="you@university.edu"
                                            required
                                        />
                                    </div>
                                </label>

                                <label className="block">
                                    <span className="mb-1.5 block text-sm font-medium text-neutral-800">Password</span>
                                    <div className="relative">
                                        <FaLock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={form.password}
                                            onChange={updateField('password')}
                                            className="h-12 w-full rounded-md border border-neutral-300 bg-white pl-10 pr-11 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-200"
                                            placeholder="Enter your password"
                                            minLength={isRegister ? 8 : undefined}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((current) => !current)}
                                            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        >
                                            {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                    <span className="mt-1.5 block text-xs text-neutral-500">{passwordHelp}</span>
                                </label>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`flex h-12 w-full items-center justify-center gap-2 rounded-md text-sm font-semibold text-white transition ${loading ? 'cursor-not-allowed bg-neutral-400' : 'bg-neutral-950 hover:bg-neutral-800'}`}
                                >
                                    {loading ? 'Please wait' : content.submit}
                                    {!loading && <FaArrowRight className="h-3.5 w-3.5" />}
                                </button>
                            </form>

                            <div className="mt-6 border-t border-neutral-200 pt-5 text-center text-sm text-neutral-600">
                                {content.switchCopy}{' '}
                                <button
                                    type="button"
                                    onClick={toggleMode}
                                    className="font-semibold text-neutral-950 hover:text-neutral-700"
                                >
                                    {content.switchAction}
                                </button>
                            </div>
                        </div>

                        <p className="mt-6 text-center text-xs leading-5 text-neutral-500">
                            By continuing, you agree to use professor review data responsibly and verify course decisions with official academic sources.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
