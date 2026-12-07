"use client";

import { FormEvent, useState } from "react";
import { LOCAL_REPORT_STORAGE_KEY, PRIVACY_NOTICE_VERSION, toLocalDisplayReport } from "@/lib/privacy";
import {
  ArrowDownRight, ArrowRight, BrainCircuit, BriefcaseBusiness, CheckCircle2,
  FileText, GraduationCap, Link2, LockKeyhole, ShieldCheck, Target,
  UploadCloud, ChartNoAxesCombined, Sparkles, Menu, X, CircleHelp,
} from "lucide-react";

type SubmitState = { kind: "idle" } | { kind: "loading" } | { kind: "success"; message: string } | { kind: "error"; message: string };

const steps = [
  { number: "01", title: "Escolha uma oportunidade", text: "Cole a descrição de uma vaga que representa o próximo passo que procura." },
  { number: "02", title: "Partilhe o seu CV", text: "A análise procura competências e evidências no documento que fornecer." },
  { number: "03", title: "Defina prioridades", text: "Veja correspondências e lacunas que pode explorar no seu desenvolvimento." },
];

const benefits = [
  { icon: BriefcaseBusiness, title: "Partir de oportunidades reais", text: "Comece pelos requisitos que o mercado comunica, em vez de escolher competências ao acaso." },
  { icon: Target, title: "Tornar as lacunas mais claras", text: "Organize os requisitos e aquilo que está documentado no CV para identificar temas a rever." },
  { icon: GraduationCap, title: "Orientar o desenvolvimento", text: "Use o resultado como ponto de partida para melhorar o CV e planear aprendizagem relevante." },
];

const faqs = [
  { q: "O diagnóstico garante que vou conseguir emprego?", a: "Não. A GapSkill é uma ferramenta de apoio ao desenvolvimento profissional. Compara requisitos com evidências no CV, mas não garante entrevistas, contratação ou resultados de recrutamento." },
  { q: "Se uma competência não aparecer no meu CV, significa que não a possuo?", a: "Não. Significa apenas que não foi encontrada evidência suficiente no documento enviado. Pode possuir a competência e não a ter descrito claramente no CV." },
  { q: "Que ficheiros posso enviar?", a: "Pode enviar o CV em PDF ou DOCX, até 8 MB. Um documento legível, com experiências e resultados descritos de forma clara, tende a facilitar a análise." },
  { q: "Posso fornecer apenas o link da vaga?", a: "Ainda não. A leitura automática de páginas externas está desactivada nesta versão. Cole a descrição da oportunidade no campo próprio; o link é opcional e serve como referência." },
  { q: "O que acontece aos meus dados?", a: "O CV e a descrição são enviados para processamento do pedido. O relatório minimizado fica temporariamente no armazenamento de sessão do navegador; não existe ainda uma conta com histórico persistente. Consulte a informação de privacidade antes de continuar." },
];

export default function HomePage() {
  const [jobUrl, setJobUrl] = useState("");
  const [jobText, setJobText] = useState("");
  const [cv, setCv] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<SubmitState>({ kind: "idle" });
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent) {
      setState({ kind: "error", message: "Confirme que compreende como os seus dados serão utilizados nesta análise." });
      return;
    }
    if (!jobText.trim()) {
      setState({ kind: "error", message: "Insira a descrição da oportunidade. A leitura automática do link ainda não está disponível." });
      return;
    }
    if (jobText.length > 30000) {
      setState({ kind: "error", message: "A descrição excede o limite de 30.000 caracteres." });
      return;
    }
    if (!cv) {
      setState({ kind: "error", message: "Carregue o seu CV em PDF ou DOCX." });
      return;
    }
    const allowedTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    const hasAllowedExtension = /\.(pdf|docx)$/i.test(cv.name);
    if (!hasAllowedExtension || (cv.type && !allowedTypes.includes(cv.type))) {
      setState({ kind: "error", message: "Formato não suportado. Utilize um ficheiro PDF ou DOCX." });
      return;
    }
    if (cv.size > 8 * 1024 * 1024) {
      setState({ kind: "error", message: "O ficheiro excede o limite de 8 MB. Escolha um CV mais pequeno." });
      return;
    }

    try { sessionStorage.removeItem(LOCAL_REPORT_STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
    setState({ kind: "loading" });
    const formData = new FormData();
    formData.set("jobUrl", jobUrl);
    formData.set("jobText", jobText);
    formData.set("cv", cv);
    formData.set("consent", PRIVACY_NOTICE_VERSION);

    try {
      const response = await fetch("/api/analyze", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Não foi possível concluir a análise.");
      if (data.status === "completed" && data.report) {
        const displayReport = toLocalDisplayReport(data.report);
        sessionStorage.setItem(LOCAL_REPORT_STORAGE_KEY, JSON.stringify(displayReport));
        window.location.assign("/resultado");
        return;
      }
      setState({ kind: "success", message: data.message ?? "Submissão recebida." });
    } catch (error) {
      setState({ kind: "error", message: error instanceof Error ? error.message : "Ocorreu um erro inesperado." });
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f8fa] text-[#17263c]">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#f7f8fa]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#inicio" className="group flex items-center gap-3" aria-label="GapSkill — página inicial">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#183d72] text-white shadow-lg shadow-blue-950/10 transition group-hover:-rotate-3"><BrainCircuit size={23} strokeWidth={1.8}/></span>
            <span><span className="block text-xl font-bold tracking-[-.04em] text-[#183d72]">GapSkill<span className="text-[#e7a33e]">.</span></span><span className="block text-[10px] font-semibold uppercase tracking-[.18em] text-slate-500">Competências em contexto</span></span>
          </a>
          <nav aria-label="Navegação principal" className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#como-funciona" className="transition hover:text-[#183d72]">Como funciona</a>
            <a href="#beneficios" className="transition hover:text-[#183d72]">Para que serve</a>
            <a href="#perguntas" className="transition hover:text-[#183d72]">Perguntas</a>
            <a href="#analise" className="inline-flex items-center gap-2 rounded-full bg-[#183d72] px-5 py-3 font-semibold text-white shadow-md shadow-blue-950/10 transition hover:bg-[#2458a6]">Experimentar diagnóstico <ArrowRight size={16}/></a>
          </nav>
          <button type="button" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#183d72] md:hidden">{menuOpen ? <X size={20}/> : <Menu size={20}/>}</button>
        </div>
        {menuOpen && <nav aria-label="Navegação móvel" className="grid gap-1 border-t border-slate-200 bg-white px-5 py-4 text-sm md:hidden"><a onClick={() => setMenuOpen(false)} href="#como-funciona" className="rounded-lg px-3 py-3 hover:bg-slate-50">Como funciona</a><a onClick={() => setMenuOpen(false)} href="#beneficios" className="rounded-lg px-3 py-3 hover:bg-slate-50">Para que serve</a><a onClick={() => setMenuOpen(false)} href="#perguntas" className="rounded-lg px-3 py-3 hover:bg-slate-50">Perguntas frequentes</a><a onClick={() => setMenuOpen(false)} href="#analise" className="mt-1 rounded-xl bg-[#183d72] px-3 py-3 font-semibold text-white">Iniciar diagnóstico <ArrowRight className="ml-1 inline" size={16}/></a></nav>}
      </header>

      <section id="inicio" className="relative isolate">
        <div aria-hidden="true" className="absolute inset-0 -z-10"><div className="absolute -right-40 -top-24 h-[34rem] w-[34rem] rounded-full bg-[#e5edf8] blur-3xl"/><div className="absolute -left-40 top-72 h-72 w-72 rounded-full bg-[#f9ebd7]/70 blur-3xl"/><div className="absolute inset-0 opacity-[.22]" style={{backgroundImage:"radial-gradient(#8da3bf 0.7px, transparent 0.7px)",backgroundSize:"18px 18px"}}/></div>
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:pt-20 lg:grid-cols-[1.04fr_.96fr] lg:px-8 lg:pb-28 lg:pt-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d7e2f1] bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#315780] shadow-sm"><Sparkles size={14} className="text-[#d5962e}"/> O próximo passo começa com clareza</div>
            <h1 className="mt-7 max-w-3xl text-[2.8rem] font-semibold leading-[1.04] tracking-[-.055em] text-[#172b49] sm:text-6xl lg:text-[4.4rem]">O que uma vaga pede. <span className="text-[#4775b3]">O que o seu CV demonstra.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">Descubra como as competências descritas no seu CV se relacionam com uma oportunidade profissional — e identifique o que merece a sua atenção a seguir.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#analise" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#183d72] px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-[#2458a6]">Analisar uma oportunidade <ArrowRight size={17}/></a>
              <a href="/metodologia" className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white/80 px-6 py-4 text-sm font-semibold text-[#183d72] transition hover:border-[#9db6d6] hover:bg-white">Conhecer a metodologia <ArrowDownRight size={17}/></a>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3 text-xs font-medium text-slate-600 sm:text-sm"><span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-700"/> Dados tratados com cuidado</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-emerald-700"/> Resultados explicáveis</span><span className="inline-flex items-center gap-2"><FileText size={17} className="text-emerald-700"/> PDF ou DOCX</span></div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
            <div aria-hidden="true" className="absolute -right-4 top-12 h-32 w-32 rounded-full border border-[#cbd8e8] sm:-right-8"/>
            <div aria-hidden="true" className="absolute -bottom-7 -left-7 h-36 w-36 rounded-full bg-[#f5e7d2]/70"/>
            <div className="relative rounded-[1.75rem] border border-white/90 bg-white/90 p-4 shadow-[0_30px_90px_rgba(24,61,114,.14)] backdrop-blur sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3fb] text-[#2458a6]"><ChartNoAxesCombined size={21}/></span><div><p className="text-sm font-bold text-[#172b49]">Mapa de competências</p><p className="mt-0.5 text-xs text-slate-500">Exemplo ilustrativo de resultado</p></div></div>
                <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">Demonstração</span>
              </div>
              <div className="grid grid-cols-2 gap-3 py-5">
                <div className="rounded-2xl bg-[#f5f7fa] p-4"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">Requisitos</p><p className="mt-2 text-3xl font-semibold tracking-tight text-[#183d72]">01</p><p className="mt-1 text-xs text-slate-500">Descrição da vaga</p></div>
                <div className="rounded-2xl bg-[#f5f7fa] p-4"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">Evidências</p><p className="mt-2 text-3xl font-semibold tracking-tight text-[#183d72]">CV</p><p className="mt-1 text-xs text-slate-500">Documento submetido</p></div>
              </div>
              <div className="space-y-4">
                {[{name:"Preparação de relatórios",status:"Evidência identificada",width:"82%",color:"bg-emerald-500",badge:"bg-emerald-50 text-emerald-800"},{name:"Folhas de cálculo",status:"Correspondência parcial",width:"54%",color:"bg-amber-400",badge:"bg-amber-50 text-amber-800"},{name:"Análise de dados",status:"Sem evidência no CV",width:"18%",color:"bg-slate-300",badge:"bg-slate-100 text-slate-600"}].map(item=><div key={item.name}><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold text-[#263a54]">{item.name}</span><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.badge}`}>{item.status}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${item.color}`} style={{width:item.width}}/></div></div>)}
              </div>
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#e1e9f3] bg-[#f6f9fd] p-4"><Target className="mt-0.5 shrink-0 text-[#4775b3]" size={19}/><p className="text-xs leading-5 text-slate-600">“Sem evidência” não significa “não sabe”. Significa que o documento pode não demonstrar essa competência.</p></div>
            </div>
            <p className="mt-4 text-center text-[10px] font-medium uppercase tracking-[.13em] text-slate-400">Interface demonstrativa · Não representa um candidato real</p>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8">
          <div className="flex items-center gap-4 py-5 sm:px-6 sm:first:pl-0"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eef3fa] text-[#315d93]"><BriefcaseBusiness size={20}/></span><div><p className="text-sm font-bold text-[#203653]">Orientado por uma vaga</p><p className="mt-1 text-xs text-slate-500">Requisitos no contexto certo</p></div></div>
          <div className="flex items-center gap-4 py-5 sm:px-6"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eef3fa] text-[#315d93]"><Target size={20}/></span><div><p className="text-sm font-bold text-[#203653]">Focado em evidências</p><p className="mt-1 text-xs text-slate-500">Não em suposições sobre si</p></div></div>
          <div className="flex items-center gap-4 py-5 sm:px-6 sm:last:pr-0"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eef3fa] text-[#315d93]"><LockKeyhole size={20}/></span><div><p className="text-sm font-bold text-[#203653]">Sem conta nesta versão</p><p className="mt-1 text-xs text-slate-500">Fluxo de diagnóstico directo</p></div></div>
        </div>
      </section>

      <section id="como-funciona" className="scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#4775b3]">Como funciona</p><h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-.04em] text-[#172b49] sm:text-4xl">Menos adivinhação. Mais clareza sobre o próximo passo.</h2></div><p className="max-w-md text-sm leading-7 text-slate-600">Um percurso simples para estruturar a comparação entre a oportunidade que procura e o perfil que apresenta.</p></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">{steps.map((step,index)=><article key={step.number} className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-8"><div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[.16em] text-[#4775b3]">ETAPA {step.number}</span>{index===0?<BriefcaseBusiness className="text-[#4775b3]" size={22}/>:index===1?<FileText className="text-[#4775b3]" size={22}/>:<Target className="text-[#4775b3]" size={22}/>}</div><h3 className="mt-8 text-lg font-bold tracking-tight text-[#203653]">{step.title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{step.text}</p></article>)}</div>
        </div>
      </section>

      <section id="beneficios" className="scroll-mt-24 bg-[#edf2f8] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-8">
          <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#4775b3]">Para que serve</p><h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-.04em] text-[#172b49] sm:text-4xl">Transforme informação dispersa em prioridades concretas.</h2><p className="mt-5 text-sm leading-7 text-slate-600">A GapSkill foi concebida para ajudar a interpretar os requisitos de uma oportunidade e perceber como o seu perfil profissional os documenta. O resultado é um ponto de partida, não um veredicto.</p><a href="/metodologia" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#183d72] hover:underline">Ver metodologia <ArrowRight size={16}/></a></div>
          <div className="space-y-3">{benefits.map(({icon:Icon,title,text},i)=><article key={title} className="flex gap-4 rounded-2xl border border-white bg-white p-5 shadow-sm sm:p-6"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf3fb] text-[#315d93]"><Icon size={22}/></span><div><p className="text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">0{i+1}</p><h3 className="mt-1 font-bold text-[#203653]">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div></article>)}</div>
        </div>
      </section>

      <section id="perguntas" className="scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#4775b3] shadow-sm"><CircleHelp size={23}/></span><p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-[#4775b3]">Perguntas frequentes</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-[#172b49] sm:text-4xl">O essencial antes de começar.</h2></div>
          <div className="mt-9 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-5 sm:px-7">{faqs.map(({q,a})=><details key={q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#203653] marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4775b3]">{q}<span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#edf3fb] text-[#315d93] transition group-open:rotate-45">+</span></summary><p className="max-w-3xl pt-3 pr-8 text-sm leading-7 text-slate-600">{a}</p></details>)}</div>
        </div>
      </section>

      <section id="analise" className="scroll-mt-20 bg-[#172f51] py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.78fr_1.22fr] lg:gap-16 lg:px-8">
          <div className="lg:sticky lg:top-28 lg:self-start"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#b9d0ef]">O seu próximo passo</p><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-.04em] sm:text-4xl">Comece com uma vaga e o seu CV.</h2><p className="mt-5 text-sm leading-7 text-slate-300">Partilhe os requisitos de uma oportunidade que lhe interessa. A análise procura organizar as evidências do seu documento e mostrar áreas que pode rever.</p><div className="mt-8 space-y-4">{[{icon:FileText,text:"CV em PDF ou DOCX, até 8 MB"},{icon:LockKeyhole,text:"Consentimento explícito antes do envio"},{icon:ShieldCheck,text:"Relatório minimizado no navegador"}].map(({icon:Icon,text})=><p key={text} className="flex items-center gap-3 text-sm text-slate-200"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#b9d0ef]"><Icon size={17}/></span>{text}</p>)}</div><p className="mt-8 border-l-2 border-[#e7a33e] pl-4 text-xs leading-6 text-slate-300">Nota: a leitura automática de links ainda não está disponível. Cole a descrição da vaga no formulário.</p></div>

          <div className="rounded-[1.75rem] bg-white p-5 text-[#17263c] shadow-[0_28px_90px_rgba(0,0,0,.25)] sm:p-8 lg:p-9">
            <div className="mb-7 border-b border-slate-100 pb-6"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#4775b3]">Formulário de análise</p><h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#172b49]">Dados da oportunidade</h3><p className="mt-2 text-sm leading-6 text-slate-500">Os campos assinalados com * são obrigatórios.</p></div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div><label htmlFor="jobUrl" className="mb-2 block text-sm font-semibold text-[#203653]">Link da oportunidade <span className="font-normal text-slate-400">(opcional)</span></label><div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#fbfcfe] px-3.5 transition focus-within:border-[#7c9bc5] focus-within:ring-4 focus-within:ring-blue-50"><Link2 size={18} className="shrink-0 text-slate-400"/><input id="jobUrl" type="url" value={jobUrl} onChange={e=>setJobUrl(e.target.value)} placeholder="https://empresa.com/vaga" className="min-w-0 flex-1 bg-transparent py-3.5 text-sm outline-none placeholder:text-slate-400"/></div></div>
              <div><div className="mb-2 flex items-center justify-between gap-3"><label htmlFor="jobText" className="text-sm font-semibold text-[#203653]">Descrição da oportunidade <span className="text-red-600">*</span></label><span className="text-[11px] text-slate-400">Máx. 30.000 caracteres</span></div><textarea id="jobText" required value={jobText} onChange={e=>setJobText(e.target.value)} rows={5} maxLength={30000} placeholder="Cole aqui responsabilidades, requisitos e qualificações indicados no anúncio..." className="w-full resize-y rounded-xl border border-slate-200 bg-[#fbfcfe] px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-[#7c9bc5] focus:ring-4 focus:ring-blue-50"/><p className="mt-1.5 text-right text-xs text-slate-400">{jobText.length.toLocaleString("pt-PT")} / 30.000</p></div>
              <div><label htmlFor="cv" className="mb-2 block text-sm font-semibold text-[#203653]">Curriculum Vitae <span className="text-red-600">*</span></label><label htmlFor="cv" className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-[#f8fafc] p-4 transition hover:border-[#7c9bc5] hover:bg-[#f0f5fb]"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#315d93] shadow-sm"><UploadCloud size={21}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#203653]">{cv?cv.name:"Escolher ficheiro do CV"}</span><span className="mt-1 block text-xs text-slate-500">PDF ou DOCX · Máximo 8 MB</span></span><span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#315d93]">Procurar</span><input id="cv" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={e=>{setCv(e.target.files?.[0]??null);setState({kind:"idle"});}}/></label></div>
              <label className="flex items-start gap-3 rounded-xl bg-[#f7f8fa] p-4 text-xs leading-5 text-slate-600"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#2458a6]"/><span>Autorizo o tratamento temporário do CV e da descrição da vaga exclusivamente para gerar este diagnóstico. Nesta versão, o relatório não é guardado numa conta; fica temporariamente neste navegador. Consulte a <a href="/privacidade" className="font-semibold text-[#183d72] underline underline-offset-2">informação de privacidade</a>. Qualquer utilização para inteligência agregada exige consentimento separado.</span></label>
              <button type="submit" disabled={state.kind==="loading"} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#183d72] px-5 py-4 text-sm font-semibold text-white shadow-md shadow-blue-950/10 transition hover:bg-[#2458a6] disabled:cursor-wait disabled:opacity-60">{state.kind==="loading"?"A processar submissão...":"Gerar diagnóstico"} <ArrowRight size={17}/></button>
              {state.kind==="success"&&<div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">{state.message}</div>}
              {state.kind==="error"&&<div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">{state.message}</div>}
              <p className="text-xs leading-5 text-slate-400">A análise é preliminar. A ausência de uma competência no CV não prova que não a possui. Não existe ainda uma conta ou histórico persistente nesta versão.</p>
            </form>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <a href="#inicio" className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183d72] text-white"><BrainCircuit size={19}/></span><span><span className="block text-sm font-bold text-[#183d72]">GapSkill</span><span className="block text-xs text-slate-500">Competências em contexto</span></span></a>
          <p className="max-w-md text-xs leading-5 text-slate-500">Uma ferramenta de apoio à reflexão e ao desenvolvimento profissional. Não substitui a avaliação humana nem garante resultados de recrutamento.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-600"><a href="/metodologia" className="hover:text-[#183d72]">Metodologia</a><a href="/privacidade" className="hover:text-[#183d72]">Privacidade</a><a href="#perguntas" className="hover:text-[#183d72]">Perguntas frequentes</a></div>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-[11px] text-slate-400">© {new Date().getFullYear()} GapSkill. Informação para decisões profissionais mais conscientes.</div>
      </footer>
    </main>
  );
}
