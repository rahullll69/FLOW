import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { HalftoneField } from '../components/HalftoneField';
import { signInWithEmail, signUpWithEmail } from '../lib/flowService';
import { AIML_CURRICULUM, getSemestersForYear } from '../data/aimlCurriculum';

export default function LoginPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState('B.Tech AIML');
  const [year, setYear] = useState<'Year 1' | 'Year 2' | 'Year 3' | 'Year 4'>('Year 1');
  const [semester, setSemester] = useState('Sem 1');
  const [sectionCode, setSectionCode] = useState('A');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const availableSemesters = getSemestersForYear(year);

  const handleYearChange = (nextYear: 'Year 1' | 'Year 2' | 'Year 3' | 'Year 4') => {
    setYear(nextYear);
    const sems = getSemestersForYear(nextYear);
    if (sems.length > 0) setSemester(sems[0].id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = isSignup
        ? await signUpWithEmail({
            name: name || email.split('@')[0],
            email,
            password,
            branch,
            semester,
            sectionCode,
          })
        : await signInWithEmail(email, password);

      if (res.error) {
        setError(res.error);
      } else {
        navigate('/stats');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleDemo = async () => {
    setLoading(true);
    await signInWithEmail('demo.student@utu.ac.in', 'demo1234');
    setLoading(false);
    navigate('/stats');
  };

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] relative overflow-hidden">
      <HalftoneField showClouds={false} fadeOnScroll={false} />

      <div className="relative z-10 flex items-center justify-between px-5 sm:px-10 py-5">
        <Link to="/" className="font-display font-extrabold text-[26px] leading-none tracking-[-0.05em]">
          Flow
        </Link>
        <Link to="/" className="flow-pill-glass text-[14px] py-2 px-5">
          Back home
        </Link>
      </div>

      <div className="relative z-10 min-h-[calc(100vh-80px)] grid place-items-center px-5 pb-12">
        {/* Centered Colour Cloud Halo behind Login Card */}
        <div className="relative w-full max-w-[440px]">
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.06, 1], rotate: [0, 4, -3, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-16 -z-10 pointer-events-none"
          >
            <div
              className="absolute top-0 -left-10 w-72 h-72 rounded-full blur-[64px] opacity-70"
              style={{ background: 'radial-gradient(circle, rgba(79,131,255,0.75) 0%, transparent 72%)' }}
            />
            <div
              className="absolute bottom-0 -right-10 w-72 h-72 rounded-full blur-[64px] opacity-70"
              style={{ background: 'radial-gradient(circle, rgba(255,110,196,0.72) 0%, transparent 72%)' }}
            />
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmit}
            className="flow-glass bg-white/92 w-full p-8 sm:p-10"
          >
            <h1 className="text-[40px] mb-2">{isSignup ? 'Join your section.' : 'Welcome back.'}</h1>
            <p className="text-[#4B4B4B] text-[15px] mb-6">
              {isSignup
                ? 'We’ll add you to your branch and section group.'
                : 'Pick up where you left off.'}
            </p>

            <div className="flex bg-[#F0F1F6] rounded-full p-1 mb-5" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={!isSignup}
                onClick={() => setIsSignup(false)}
                className={`flex-1 py-2 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                  !isSignup ? 'bg-[#0B0B0B] text-white' : 'text-[#4B4B4B]'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSignup}
                onClick={() => setIsSignup(true)}
                className={`flex-1 py-2 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                  isSignup ? 'bg-[#0B0B0B] text-white' : 'text-[#4B4B4B]'
                }`}
              >
                Sign up
              </button>
            </div>

            <button
              type="button"
              onClick={handleGoogleDemo}
              className="flow-pill-glass w-full bg-white text-[14px]"
            >
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2 5-4.3 6.5v5.4h7C42.6 36.6 45 31 45 24.5z" />
                <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7-5.4c-2 1.3-4.5 2.1-7.5 2.1-5.8 0-10.7-3.9-12.4-9.1H4.3v5.6C7.9 41.1 15.4 46 24 46z" />
                <path fill="#FBBC05" d="M11.6 28.3c-.4-1.3-.7-2.7-.7-4.3s.3-2.9.7-4.3v-5.6H4.3C2.8 17.1 2 20.4 2 24s.8 6.9 2.3 9.9l7.3-5.6z" />
                <path fill="#EA4335" d="M24 10.6c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.1 29.9 2 24 2 15.4 2 7.9 6.9 4.3 14.1l7.3 5.6C13.3 14.5 18.2 10.6 24 10.6z" />
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3 text-[#4B4B4B] text-[13px] my-4">
              <span className="flex-1 h-px bg-black/12" />
              <span>or use your email</span>
              <span className="flex-1 h-px bg-black/12" />
            </div>

            {error && (
              <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs">{error}</div>
            )}

            {isSignup && (
              <label className="block mb-3.5">
                <span className="block text-[13.5px] text-[#4B4B4B] mb-1.5">Full name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Himani Pathak"
                  className="w-full px-4 py-3 rounded-[14px] bg-[#F2F3F7] text-sm outline-none focus:ring-2 focus:ring-[#0A0A0A]"
                />
              </label>
            )}

            <label className="block mb-3.5">
              <span className="block text-[13.5px] text-[#4B4B4B] mb-1.5">College email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full px-4 py-3 rounded-[14px] bg-[#F2F3F7] text-sm outline-none focus:ring-2 focus:ring-[#0A0A0A]"
              />
            </label>

            <label className="block mb-3.5">
              <span className="block text-[13.5px] text-[#4B4B4B] mb-1.5">Password</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-3 rounded-[14px] bg-[#F2F3F7] text-sm outline-none focus:ring-2 focus:ring-[#0A0A0A]"
              />
            </label>

            {isSignup && (
              <div className="grid grid-cols-2 gap-2.5 mb-4">
                <label className="block">
                  <span className="block text-[13px] text-[#4B4B4B] mb-1">Branch</span>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-[14px] bg-[#F2F3F7] text-xs outline-none"
                  >
                    <option value="B.Tech AIML">B.Tech AIML</option>
                  </select>
                </label>
                <label className="block">
                  <span className="block text-[13px] text-[#4B4B4B] mb-1">Year</span>
                  <select
                    value={year}
                    onChange={(e) => handleYearChange(e.target.value as 'Year 1' | 'Year 2' | 'Year 3' | 'Year 4')}
                    className="w-full px-3 py-2.5 rounded-[14px] bg-[#F2F3F7] text-xs outline-none"
                  >
                    {AIML_CURRICULUM.map((y) => (
                      <option key={y.id} value={y.id}>{y.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="block text-[13px] text-[#4B4B4B] mb-1">Semester</span>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-[14px] bg-[#F2F3F7] text-xs outline-none"
                  >
                    {availableSemesters.map((s) => (
                      <option key={s.id} value={s.id}>{s.id}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="block text-[13px] text-[#4B4B4B] mb-1">Section</span>
                  <select
                    value={sectionCode}
                    onChange={(e) => setSectionCode(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-[14px] bg-[#F2F3F7] text-xs outline-none"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </label>
              </div>
            )}

            <button type="submit" disabled={loading} className="flow-pill w-full mt-2">
              {loading ? 'Signing in...' : isSignup ? 'Create account' : 'Log in'}
            </button>

            <p className="text-center mt-4 text-[13.5px] text-[#4B4B4B]">
              {isSignup ? 'Have an account? ' : 'New here? '}
              <button
                type="button"
                onClick={() => setIsSignup((v) => !v)}
                className="text-[#0A0A0A] underline cursor-pointer"
              >
                {isSignup ? 'Log in' : 'Create an account'}
              </button>
            </p>
          </motion.form>
        </div>

        {/* Floating Glass Cards */}
        <div className="hidden xl:block flow-glass animate-flow-float absolute left-[5vw] top-[24%] w-[230px] p-4 text-left">
          <span className="inline-block flow-hi text-[12px] px-2.5 py-0.5 rounded-full mb-2">
            Today’s challenge
          </span>
          <b className="block font-semibold text-[14.5px] mb-1">5 questions, 10 minutes</b>
          <span className="block text-[13.5px] text-[#4B4B4B]">72% of CSE-5-A finished</span>
        </div>

        <div
          className="hidden xl:block flow-glass animate-flow-float absolute right-[8vw] bottom-[10%] w-[230px] p-4 text-left"
          style={{ animationDelay: '-1.5s' }}
        >
          <b className="block font-semibold text-[14.5px] mb-1">Keep your streak alive</b>
          <span className="block text-[13.5px] text-[#4B4B4B]">Log in and pick up where you stopped.</span>
        </div>
      </div>
    </div>
  );
}
