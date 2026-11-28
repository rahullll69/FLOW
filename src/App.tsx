import { Link } from 'react-router-dom';
import { HalftoneField } from './components/HalftoneField';

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-white text-[#0A0A0A] relative overflow-x-hidden">
      <HalftoneField showClouds fadeOnScroll />

      {/* 1. Hero */}
      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-5 pt-24 pb-20">
        <div className="max-w-4xl mx-auto">
          <h1
            className="font-display font-extrabold text-[clamp(44px,8vw,112px)] leading-[0.92] tracking-[-0.045em] text-[#0A0A0A] max-w-[11ch] mx-auto"
            style={{ textShadow: '0 0 28px #fff, 0 0 12px #fff' }}
          >
            Know what’s coming{' '}
            <span className="block w-fit mx-auto">before the paper does.</span>
          </h1>

          <p
            className="text-[17px] text-[#2B2B2B] max-w-[44ch] mx-auto mt-7 mb-8 leading-relaxed"
            style={{ textShadow: '0 0 14px #fff, 0 0 6px #fff' }}
          >
            Flow reads your UTU notes and past papers, finds the questions that keep returning, and
            teaches each one from your own syllabus.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link to="/library" className="flow-pill">
              Find my expected questions
            </Link>
            <Link to="/tutor" className="flow-pill-glass">
              Try the tutor
            </Link>
          </div>
        </div>

        {/* 4 Floating Glass Cards (Desktop) */}
        <div className="hidden xl:block flow-glass animate-flow-float absolute left-[5vw] top-[24%] w-[230px] p-4 text-left">
          <span className="inline-block flow-hi text-[12px] px-2.5 py-0.5 rounded-full mb-2">
            High chance
          </span>
          <b className="block font-semibold text-[14.5px] mb-1">Explain Banker’s Algorithm</b>
          <span className="block text-[13.5px] text-[#4B4B4B]">Operating Systems · Unit 3</span>
          <div className="flex gap-1.5 mt-2">
            {['2019', '2021', '2023'].map((y) => (
              <span key={y} className="text-[12px] px-2.5 py-0.5 rounded-full bg-[#F0F1F6] text-[#0A0A0A]">
                {y}
              </span>
            ))}
          </div>
        </div>

        <div
          className="hidden xl:block flow-glass animate-flow-float absolute right-[5vw] top-[30%] w-[230px] p-4 text-left"
          style={{ animationDelay: '-2.5s' }}
        >
          <b className="block font-semibold text-[14.5px] mb-1">Ask in plain words</b>
          <span className="block text-[13.5px] text-[#4B4B4B]">
            “Give me the 10-mark answer for 3NF vs BCNF.”
          </span>
          <span className="block text-[12.5px] text-[#4B4B4B] mt-2">Cited from DBMS_Notes p. 22</span>
        </div>

        <div
          className="hidden xl:block flow-glass animate-flow-float absolute left-[11vw] bottom-[10%] w-[230px] p-4 text-left"
          style={{ animationDelay: '-4.5s' }}
        >
          <b className="block font-semibold text-[14.5px] mb-1">Readiness · 64/100</b>
          <span className="block text-[13.5px] text-[#4B4B4B]">Weakest: Deadlocks, TCP Slow Start</span>
        </div>

        <div
          className="hidden xl:block flow-glass animate-flow-float absolute right-[12vw] bottom-[9%] w-[230px] p-4 text-left"
          style={{ animationDelay: '-1s' }}
        >
          <b className="block font-semibold text-[14.5px] mb-1">CSE-5-A is on a roll</b>
          <span className="block text-[13.5px] text-[#4B4B4B]">72% finished today’s challenge</span>
        </div>

        {/* Hero Foot */}
        <div className="hidden md:flex justify-between items-center absolute left-10 right-10 bottom-6 text-[13.5px] text-[#4B4B4B]">
          <span>Built for UTU students.</span>
          <a href="#how" className="hover:text-[#0A0A0A]">
            Scroll
          </a>
        </div>
      </section>

      {/* 2. Metrics Band */}
      <section className="relative z-10 mx-5 md:mx-16 lg:mx-24 grid grid-cols-1 md:grid-cols-3 border-y border-black/12">
        <div className="py-8 md:pr-6">
          <b className="block font-display font-extrabold text-[clamp(48px,7vw,92px)] leading-none tracking-[-0.05em]">
            6
          </b>
          <span className="text-[#4B4B4B] text-[15px]">years of papers read</span>
        </div>
        <div className="py-8 md:pl-7 md:border-l border-t md:border-t-0 border-black/12">
          <b className="block font-display font-extrabold text-[clamp(48px,7vw,92px)] leading-none tracking-[-0.05em]">
            5
          </b>
          <span className="text-[#4B4B4B] text-[15px]">answer styles, from 5-mark to cheat sheet</span>
        </div>
        <div className="py-8 md:pl-7 md:border-l border-t md:border-t-0 border-black/12">
          <b className="block font-display font-extrabold text-[clamp(48px,7vw,92px)] leading-none tracking-[-0.05em]">
            0
          </b>
          <span className="text-[#4B4B4B] text-[15px]">made-up citations</span>
        </div>
      </section>

      {/* 3. How It Works */}
      <section id="how" className="relative z-10 py-28 px-5 md:px-16 lg:px-24">
        <p className="font-display font-extrabold text-[clamp(30px,4.6vw,64px)] leading-none tracking-[-0.045em] max-w-[22ch]">
          Six years of papers, read in seconds.{' '}
          <span className="text-[#4B4B4B]">
            Repeats grouped by meaning, ranked by how likely they are to appear again.
          </span>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16">
          <Link to="/library" className="flow-glass p-7 min-h-[240px] flex flex-col justify-between hover:scale-[1.01] transition-transform">
            <h3 className="text-[34px]">Find</h3>
            <p className="text-[#4B4B4B] max-w-[30ch]">
              See which questions repeat and in which years, then skip what never comes.
            </p>
          </Link>

          <Link to="/tutor" className="flow-glass p-7 min-h-[240px] flex flex-col justify-between hover:scale-[1.01] transition-transform">
            <h3 className="text-[34px]">Learn</h3>
            <p className="text-[#4B4B4B] max-w-[30ch]">
              Answers from your own uploaded notes, with the page cited. Upload PDFs or photos with OCR.
            </p>
          </Link>

          <Link to="/quiz" className="flow-glass p-7 min-h-[240px] flex flex-col justify-between hover:scale-[1.01] transition-transform">
            <h3 className="text-[34px]">Test</h3>
            <p className="text-[#4B4B4B] max-w-[30ch]">
              Timed mocks in the real paper pattern, with AI explanations and notes for every mistake.
            </p>
          </Link>
        </div>
      </section>

      {/* 4. Closing CTA */}
      <section className="relative z-10 text-center py-28 px-5">
        <h2 className="font-display font-extrabold text-[clamp(40px,7vw,92px)] leading-[0.92] tracking-[-0.045em] max-w-[12ch] mx-auto mb-8">
          Less panic. More paper.
        </h2>
        <Link to="/login" className="flow-pill">
          Create my account
        </Link>
      </section>

      <footer className="relative z-10 px-5 sm:px-10 py-6 flex flex-col sm:flex-row gap-2 justify-between text-[#4B4B4B] text-[13.5px] border-t border-black/12">
        <span>Flow · Team Prism · OVERCLOCK ’26</span>
        <span>Uttarakhand Technical University</span>
      </footer>
    </div>
  );
}
