
import {
  ArrowRight,
  AudioLines,
  BrainCircuit,
  CheckCircle2,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: AudioLines,
    title: "Real-time voice interviews",
    description:
      "Practice speaking naturally with an AI interviewer that listens and responds in real time.",
  },
  {
    icon: BrainCircuit,
    title: "AI-powered evaluation",
    description:
      "Get feedback on your answers, communication, confidence, and technical understanding.",
  },
  {
    icon: Target,
    title: "Personalized questions",
    description:
      "Practice technical and HR questions designed for your experience level.",
  },
];

const steps = [
  "Choose your interview type",
  "Start your voice interview",
  "Receive your performance report",
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080B16] text-white">
      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <a href="#" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600">
            <AudioLines size={21} />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Intervue<span className="text-violet-400">AI</span>
          </span>
        </a>

        <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          <a href="#features" className="transition hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="transition hover:text-white">
            How it works
          </a>
          <a href="#why-intervue" className="transition hover:text-white">
            Why Intervue AI
          </a>
        </div>

        <a
          href="#get-started"
          className="rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium transition hover:border-violet-400 hover:bg-violet-500/10"
        >
          Get started <ArrowRight className="ml-1 inline" size={15} />
        </a>
      </nav>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-20 lg:grid-cols-2 lg:px-10 lg:pt-28">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-600/10 blur-[120px]" />

        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
            <Sparkles size={15} />
            Your personal AI interview partner
          </div>

          <h1 className="max-w-2xl text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
            Don't just prepare.
            <span className="mt-2 block bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              Perform.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
            Experience realistic voice-based interviews with AI. Improve
            your answers, build confidence, and get actionable feedback
            before your next real interview.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#get-started"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 font-semibold transition hover:bg-violet-500"
            >
              Start practicing <ArrowRight size={18} />
            </a>
            <a
              href="#how-it-works"
              className="rounded-xl border border-white/15 px-6 py-3.5 font-semibold text-slate-200 transition hover:bg-white/5"
            >
              See how it works
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-400">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400" />
              Practice anytime
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400" />
              Instant feedback
            </span>
          </div>
        </div>

        {/* Interview preview card */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-5 rounded-[2rem] bg-violet-600/20 blur-3xl" />

          <div className="relative rounded-3xl border border-white/10 bg-[#111729] p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-sm text-slate-400">INTERVIEW SESSION</p>
                <h3 className="mt-1 font-semibold">Technical Interview</h3>
              </div>
              <span className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Preview
              </span>
            </div>

            <div className="py-9 text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/15 shadow-[0_0_50px_rgba(139,92,246,0.2)]">
                <BrainCircuit size={43} className="text-violet-300" />
              </div>
              <p className="mt-6 text-lg font-semibold">
                AI Interviewer
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Listen carefully. Take your time.
              </p>

              <div className="mt-8 flex h-16 items-center justify-center gap-1.5">
                {[20, 34, 48, 28, 58, 38, 65, 30, 48, 22, 56, 35, 46, 25, 60, 32, 45].map(
                  (height, index) => (
                    <div
                      key={index}
                      className="w-1.5 rounded-full bg-gradient-to-t from-violet-600 to-blue-400"
                      style={{ height: `${height}px` }}
                    />
                  )
                )}
              </div>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Mic size={14} />
                Voice interaction preview
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-violet-300">
                Sample interview question
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                "Can you explain the difference between a process and a
                thread?"
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-white/10 bg-[#0B1020] px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
              Features
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Everything you need to ace your interview
            </h2>
            <p className="mt-4 leading-7 text-slate-400">
              More than just question practice. Build the skills and
              confidence required to perform under pressure.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition hover:-translate-y-1 hover:border-violet-400/40"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-6 text-lg font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
              Simple process
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Three steps to better interviews
            </h2>
          </div>

          <div className="mx-auto mt-14 grid max-w-4xl gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step}
                className="rounded-2xl border border-white/10 bg-[#111729] p-6 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-600/20 font-bold text-violet-300">
                  0{index + 1}
                </div>
                <h3 className="mt-5 font-semibold">{step}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Intervue */}
      <section id="why-intervue" className="border-t border-white/10 bg-[#0B1020] px-6 py-20 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-violet-400">
              Practice with purpose
            </p>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Turn every practice session into progress.
            </h2>
            <p className="mt-5 leading-7 text-slate-400">
              Identify what you do well, understand where you need
              improvement, and approach your next interview with a
              clearer strategy.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <ShieldCheck className="text-violet-300" size={27} />
              <h3 className="mt-4 font-semibold">Private practice</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Practice in a comfortable environment at your own pace.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <Zap className="text-violet-300" size={27} />
              <h3 className="mt-4 font-semibold">Actionable feedback</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Understand your performance and work on specific gaps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="get-started" className="px-6 py-24">
        <div className="mx-auto max-w-4xl rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 to-blue-600/10 px-6 py-14 text-center sm:px-12">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Your next interview starts here.
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-300">
            Start building your interview skills with realistic AI-powered
            practice.
          </p>
          <a
            href="#features"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 font-semibold transition hover:bg-violet-500"
          >
            Explore features <ArrowRight size={18} />
          </a>
          <p className="mt-5 text-xs text-slate-500">
            Interview functionality will be connected in a later development step.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm text-slate-500 sm:flex-row">
          <p>
            © 2026 Intervue AI. All rights reserved.
          </p>
          <p>Practice smarter. Interview better.</p>
        </div>
      </footer>
    </main>
  );
}
