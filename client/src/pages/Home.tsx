import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Phone, ChevronRight, ChevronLeft, ChevronDown, MapPin, ArrowRight, Menu, X, Zap, Shield, Truck, Home as HomeIcon, Flame, Box, Thermometer, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import HeatVisualizer from "@/components/HeatVisualizer";
import PresentationForm from "@/components/PresentationForm";

import LeadGate from "@/components/LeadGate";
import logoImg from "@assets/image_1773424882273.png";
import heroImg from "@assets/36D3274D-8694-4276-AB65-29ACECED5A1F_1771621866011.png";
import matPlexiglass from "@assets/4EB0642E-039D-438D-91A7-A10FF160C120_1771620044105.png";
import matAC from "@assets/A6828BC6-7DCD-4CBD-A58E-C60FFCAEADB4_1771620044105.png";
import matGenerator from "@assets/IMG_9113_1771620044105.jpeg";
import matHeat from "@assets/94A902AE-8059-4B27-AB98-E35D6658DC95_1771620044105.png";

interface ContentData {
  banner: { enabled: boolean; text: string };
  contact: { name: string; title: string; phone: string; emails: string[] };
  serviceArea: { label: string; cities: string[] };
  slides: Record<string, any>;
  deploymentDetails: string[];
  equipmentMaterials: Array<{ title: string; caption: string; imagePath: string }>;
  gallery: string[];
  pricing: string;
}

const defaultMaterialImages = [
  matPlexiglass,
  matAC,
  matGenerator,
  matHeat,
];

const SLIDE_LABELS = ["Overview", "Context", "Deployment", "Equipment", "Heat Guide", "Contact"];

export default function Home() {
  const [location] = useLocation();
  const isClassic = location === "/classic";
  const [isUnlocked, setIsUnlocked] = useState(() => {
    try { return !!localStorage.getItem("tcdt_access"); } catch { return false; }
  });
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [showDeploymentDetails, setShowDeploymentDetails] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [slide2Card, setSlide2Card] = useState(0);
  const [slide3Card, setSlide3Card] = useState(0);
  const [activeSection, setActiveSection] = useState(0);
  const [contactVisible, setContactVisible] = useState(false);
  const touchStart = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientX;
  };

  const makeSwipeHandler = (current: number, setCurrent: (n: number) => void, max: number) => (e: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && current < max - 1) setCurrent(current + 1);
      if (diff < 0 && current > 0) setCurrent(current - 1);
    }
    touchStart.current = null;
  };
  const scrollRef = useRef<HTMLDivElement>(null);
  const isScrolling = useRef(false);
  const scrollTimeout = useRef<ReturnType<typeof setTimeout>>();

  const { data: content } = useQuery<ContentData>({
    queryKey: ["/api/content"],
  });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setBannerVisible(window.scrollY < 50);
      const sections = Array.from(document.querySelectorAll("[id^='section-']"));
      const scrollPos = window.scrollY + window.innerHeight / 3;
      let active = 0;
      sections.forEach((sec, i) => {
        const top = (sec as HTMLElement).offsetTop;
        if (scrollPos >= top) active = i;
      });
      setActiveSection(active);
      const contactEl = document.getElementById("section-5");
      if (contactEl) {
        const rect = contactEl.getBoundingClientRect();
        setContactVisible(rect.top < window.innerHeight * 0.7);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide2Card(p => (p + 1) % 3), 3500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide3Card(p => (p + 1) % 3), 4000);
    return () => clearInterval(t);
  }, []);

  const useHorizontal = false;

  const scrollToSlide = useCallback((index: number) => {
    if (!scrollRef.current) return;
    const target = index * window.innerWidth;
    scrollRef.current.scrollTo({ left: target, behavior: "smooth" });
    setCurrentSlide(index);
    setMobileMenuOpen(false);
  }, []);

  const scrollToSection = useCallback((index: number) => {
    const el = document.getElementById(`section-${index}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setMobileMenuOpen(false);
    }
  }, []);

  useEffect(() => {
    if (!useHorizontal || !scrollRef.current) return;
    const container = scrollRef.current;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      container.scrollLeft += delta * 1.2;

      if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
      scrollTimeout.current = setTimeout(() => {
        const slideWidth = window.innerWidth;
        const nearestSlide = Math.round(container.scrollLeft / slideWidth);
        setCurrentSlide(Math.max(0, Math.min(5, nearestSlide)));
      }, 100);
    };

    const handleScroll = () => {
      const slideWidth = window.innerWidth;
      const nearestSlide = Math.round(container.scrollLeft / slideWidth);
      setCurrentSlide(Math.max(0, Math.min(5, nearestSlide)));
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("scroll", handleScroll);
    };
  }, [useHorizontal]);

  useEffect(() => {
    if (!useHorizontal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && currentSlide < 5) {
        scrollToSlide(currentSlide + 1);
      } else if (e.key === "ArrowLeft" && currentSlide > 0) {
        scrollToSlide(currentSlide - 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [useHorizontal, currentSlide, scrollToSlide]);

  const c = content || {} as ContentData;
  const slides = c.slides || {};
  const heroImage = slides["1"]?.heroImage || heroImg;
  const materials = c.equipmentMaterials || [];
  const contactInfo = c.contact || { name: "Brittany Richard", title: "Site Manager", phone: "409-540-8249", emails: [] };
  const serviceArea = c.serviceArea || { label: "Gulf Coast Region" };
  const banner = c.banner || { enabled: false, text: "" };
  const gallery = c.gallery || [];
  const deploymentDetails = c.deploymentDetails || [];
  const progress = ((currentSlide + 1) / 6) * 100;

  const scrollToForm = () => {
    if (useHorizontal) {
      scrollToSlide(5);
    } else {
      scrollToSection(5);
    }
  };

  const slideClasses = "w-full";

  const renderSlide1 = () => (
    <section id="section-0" className={`${slideClasses} relative min-h-screen`}>
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Cool Down Trailer"
          className="w-full h-full object-cover"
          style={{ objectPosition: "center 30%" }}
          onError={(e) => { (e.target as HTMLImageElement).src = heroImg; }}
        />
        <div className="absolute inset-0 bg-slate-900/90" />
      </div>

      {isMobile && (
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
          <div className="bg-white/95 rounded-xl px-2 py-1 shadow-sm">
            <img src={logoImg} alt="Texas Cool Down Trailers" className="h-9 w-auto" />
          </div>
          <Button
            size="sm"
            onClick={scrollToForm}
            className="rounded-full text-xs bg-[#1E6CB6] text-white"
            data-testid="button-mobile-header-cta"
          >
            Get Started
          </Button>
        </div>
      )}

      <div className="relative z-10 flex items-center h-full px-6 md:px-16 lg:px-24">
        <div className="max-w-2xl pt-16 md:pt-0">
          <Badge className="mb-6 bg-[#1E6CB6]/20 text-[#1E6CB6] border-[#1E6CB6]/30 rounded-full px-4 py-1.5 text-sm no-default-hover-elevate no-default-active-elevate">
            <MapPin className="w-3.5 h-3.5 mr-1.5" />
            {serviceArea.label}
          </Badge>

          <h1
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight"
            style={{
              textShadow: "0 0 40px rgba(38, 166, 154, 0.3), 0 2px 4px rgba(0,0,0,0.3)"
            }}
            data-testid="text-headline-1"
          >
            {slides["1"]?.headline || "On-Site Cool Down Trailers for Industrial Turnarounds"}
          </h1>

          <p className="text-lg md:text-xl text-slate-300 mb-8 font-light leading-relaxed">
            {slides["1"]?.subhead || "Reduce walk time. Protect crews. Maintain production continuity."}
          </p>

          <ul className="space-y-3 mb-10">
            {(slides["1"]?.bullets || [
              "Gulf Coast deployments",
              "Lease or purchase structures available",
              "Defined production & delivery timelines"
            ]).map((b: string, i: number) => (
              <li key={i} className="flex items-center gap-3 text-slate-200">
                <div className="w-1.5 h-1.5 rounded-full bg-[#1E6CB6]" />
                <span className="text-base">{b}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              onClick={scrollToForm}
              className="rounded-full px-8 py-6 text-base font-semibold bg-[#1E6CB6] text-white gap-2"
              data-testid="button-request-review"
            >
              Request Deployment Review
              <ArrowRight className="w-4 h-4" />
            </Button>
            <a href={`tel:${contactInfo.phone}`}>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-8 py-6 text-base font-semibold border-white/30 text-white bg-white/10 backdrop-blur-sm gap-2 w-full sm:w-auto"
                data-testid="button-call-now"
              >
                <Phone className="w-4 h-4" />
                Call Now
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  );

  const renderSlide2 = () => {
    const bullets = slides["2"]?.bullets || [
      "Extended walk time off tools",
      "Increased exposure during outages",
      "Predictable seasonal demand"
    ];
    const bulletIcons = [
      <Shield className="w-7 h-7 text-amber-500" />,
      <Zap className="w-7 h-7 text-red-400" />,
      <ArrowRight className="w-7 h-7 text-orange-400" />,
    ];
    const bulletColors = [
      "from-amber-500 to-orange-500",
      "from-red-400 to-rose-500",
      "from-orange-400 to-amber-500",
    ];
    return (
      <section id="section-1" className={`${slideClasses} bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900`}>
        <div className="px-4 md:px-16 py-8 md:py-16 lg:flex lg:items-center lg:justify-center lg:min-h-screen">
          <div className="w-full max-w-4xl mx-auto">
            <h2
              className="text-3xl md:text-5xl font-bold text-white mb-1 px-1"
              data-testid="text-headline-2"
            >
              {slides["2"]?.headline || "Heat impacts productivity."}
            </h2>
            <p className="text-slate-400 text-sm mb-5 px-1">Swipe to explore the impact</p>

            <div className="relative overflow-hidden" onTouchStart={handleTouchStart} onTouchEnd={makeSwipeHandler(slide2Card, setSlide2Card, bullets.length)}>
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${slide2Card * 100}%)` }}
              >
                {bullets.map((b: string, i: number) => (
                  <div key={i} className="w-full flex-shrink-0">
                    <div className={`bg-gradient-to-br ${bulletColors[i]} rounded-2xl p-7 md:p-12 shadow-2xl relative overflow-hidden`}>
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                      <div className="relative z-10 flex items-center gap-5">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center shrink-0">
                          {bulletIcons[i]}
                        </div>
                        <div>
                          <span className="text-white/50 text-xs font-bold tracking-widest uppercase block mb-1">{String(i + 1).padStart(2, "0")} / {String(bullets.length).padStart(2, "0")}</span>
                          <p className="text-white font-bold text-lg md:text-2xl leading-tight">{b}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-2 mt-5">
                {bullets.map((_: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setSlide2Card(i)}
                    className={`rounded-full transition-all duration-300 ${
                      slide2Card === i ? "bg-white w-6 h-2" : "bg-white/30 w-2 h-2"
                    }`}
                    aria-label={`Card ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderSlide3 = () => {
    const cards = slides["3"]?.cards || [
      "Placement near active work zones",
      "Generator-compatible units",
      "Scalable multi-unit planning"
    ];
    const cardIcons = [
      <MapPin className="w-7 h-7 text-white" />,
      <Zap className="w-7 h-7 text-white" />,
      <Truck className="w-7 h-7 text-white" />,
    ];
    const cardColors = [
      "from-[#1E6CB6] to-[#1554a0]",
      "from-[#1554a0] to-[#0d3d7a]",
      "from-[#0d3d7a] to-[#1E6CB6]",
    ];
    return (
      <section id="section-2" className={`${slideClasses} bg-gradient-to-br from-white via-slate-50 to-white`}>
        <div className="px-4 md:px-16 py-8 md:py-16 lg:flex lg:items-center lg:justify-center lg:min-h-screen">
          <div className="w-full max-w-4xl mx-auto">
            <h2
              className="text-3xl md:text-5xl font-bold text-slate-800 mb-1 px-1"
              data-testid="text-headline-3"
            >
              {slides["3"]?.headline || "Structured deployment."}
            </h2>
            <p className="text-slate-400 text-sm mb-5 px-1">Swipe to see our approach</p>

            <div className="relative overflow-hidden mb-5" onTouchStart={handleTouchStart} onTouchEnd={makeSwipeHandler(slide3Card, setSlide3Card, cards.length)}>
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${slide3Card * 100}%)` }}
              >
                {cards.map((card: string, i: number) => (
                  <div key={i} className="w-full flex-shrink-0">
                    <div className={`bg-gradient-to-br ${cardColors[i]} rounded-2xl p-7 md:p-12 shadow-2xl relative overflow-hidden`}>
                      <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                      <div className="absolute bottom-0 left-0 w-28 h-28 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                      <div className="relative z-10 flex items-center gap-5">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center shrink-0">
                          {cardIcons[i]}
                        </div>
                        <div>
                          <span className="text-white/50 text-xs font-bold tracking-widest uppercase block mb-1">{String(i + 1).padStart(2, "0")} / {String(cards.length).padStart(2, "0")}</span>
                          <p className="text-white font-bold text-lg md:text-2xl leading-tight">{card}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-2 mt-5">
                {cards.map((_: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setSlide3Card(i)}
                    className={`rounded-full transition-all duration-300 ${
                      slide3Card === i ? "bg-[#1E6CB6] w-6 h-2" : "bg-slate-300 w-2 h-2"
                    }`}
                    aria-label={`Card ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
              <button
                onClick={() => setShowDeploymentDetails(!showDeploymentDetails)}
                className="w-full px-6 py-4 flex items-center gap-3 text-left text-slate-700 font-medium"
                data-testid="button-deployment-details"
              >
                <ChevronDown className={`w-5 h-5 text-[#1E6CB6] transition-transform duration-200 ${showDeploymentDetails ? "rotate-180" : ""}`} />
                View deployment details
              </button>
              {showDeploymentDetails && (
                <div className="px-6 pb-5 border-t border-slate-100">
                  <ul className="space-y-3 pt-4">
                    {deploymentDetails.map((d, i) => (
                      <li key={i} className="flex items-start gap-3 text-slate-600 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#1E6CB6] mt-2 shrink-0" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderSlide4 = () => (
    <section id="section-3" className={`${slideClasses} bg-gradient-to-br from-white via-slate-50 to-white`}>
      <div className="px-4 md:px-16 py-8 md:py-16 lg:flex lg:items-center lg:justify-center lg:min-h-screen">
        <div className="w-full max-w-5xl mx-auto">
          <h2
            className="text-3xl md:text-5xl font-bold text-slate-800 mb-5 px-1"
            data-testid="text-headline-4"
          >
            {slides["4"]?.headline || "Industrial-ready units."}
          </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(materials.length > 0 ? materials : [
            { title: "Enclosed plexiglass design", caption: "Enclosed panels designed for controlled airflow.", imagePath: "" },
            { title: "A/C equipped", caption: "Integrated cooling for high-temp jobsite conditions.", imagePath: "" },
            { title: "Generator compatible", caption: "Compatible with generator or external power.", imagePath: "" },
            { title: "Designed for Gulf Coast heat conditions", caption: "Designed for Gulf Coast seasonal heat cycles.", imagePath: "" },
          ]).map((mat, i) => {
            const imgSrc = mat.imagePath || defaultMaterialImages[i] || "";
            return (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-visible group"
              >
                <div className="aspect-[4/3] bg-slate-100 rounded-t-2xl overflow-hidden">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={mat.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                        (e.target as HTMLImageElement).parentElement!.classList.add("flex", "items-center", "justify-center");
                        const placeholder = document.createElement("span");
                        placeholder.className = "text-slate-400 text-sm font-medium";
                        placeholder.textContent = mat.title;
                        (e.target as HTMLImageElement).parentElement!.appendChild(placeholder);
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-slate-400 text-sm font-medium">{mat.title}</span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-sm font-bold text-slate-800 mb-1">{mat.title}</h3>
                  <p className="text-sm text-slate-500">{mat.caption}</p>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );

  const renderSlide5 = () => (
    <section id="section-4" className={`${slideClasses} bg-gradient-to-br from-slate-50 via-white to-slate-50`}>
      <div className="px-4 md:px-16 py-8 md:py-16 lg:flex lg:items-center lg:justify-center lg:min-h-screen">
        <div className="w-full max-w-4xl mx-auto">
          <h2
            className="text-3xl md:text-5xl font-bold text-slate-800 mb-2 px-1"
            data-testid="text-headline-5"
          >
            {slides["5"]?.headline || "Work/Rest regimen reference."}
          </h2>
          <p className="text-slate-500 text-sm mb-5 px-1">
            {slides["5"]?.subhead || "Interactive planning reference for Gulf Coast conditions."}
          </p>

          <HeatVisualizer />
        </div>
      </div>
    </section>
  );

  const renderSlide6 = () => (
    <section id="section-5" className={`${slideClasses} bg-gradient-to-br from-white via-slate-50 to-white`}>
      <div className="px-4 md:px-16 py-8 md:py-16 lg:flex lg:items-center lg:justify-center lg:min-h-screen">
        <div className="w-full max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div>
            <h2
              className="text-3xl md:text-4xl font-bold text-slate-800 mb-5"
              data-testid="text-headline-6"
            >
              {slides["6"]?.headline || "Planning manpower this season?"}
            </h2>

            <ul className="space-y-3 mb-8">
              {(slides["6"]?.bullets || [
                "Availability review",
                "Unit strategy",
                "Placement alignment",
                "Delivery scheduling",
                "Lease vs purchase alignment"
              ]).map((b: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-slate-600">
                  <div className="w-6 h-6 rounded-full bg-[#1E6CB6]/10 flex items-center justify-center shrink-0">
                    <ChevronRight className="w-3.5 h-3.5 text-[#1E6CB6]" />
                  </div>
                  <span className="text-sm font-medium">{b}</span>
                </li>
              ))}
            </ul>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm mb-6">
              <p className="text-sm text-slate-500 mb-4">
                {c.pricing || "Lease or purchase structures available. Project-specific pricing reviewed during planning call."}
              </p>
              <a href={`tel:${contactInfo.phone}`} className="inline-flex items-center gap-2 text-[#1E6CB6] font-semibold text-sm">
                <Phone className="w-4 h-4" />
                {contactInfo.phone}
              </a>
              <div className="mt-3 text-xs text-slate-400">
                <p>{contactInfo.name} — {contactInfo.title}</p>
                {contactInfo.emails?.map((e, i) => (
                  <p key={i}>{e}</p>
                ))}
              </div>
            </div>

            {gallery.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {gallery.slice(0, 4).map((img, i) => (
                  <button
                    key={i}
                    onClick={() => { setGalleryIndex(i); setShowGalleryModal(true); }}
                    className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-200"
                  >
                    <img src={img} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
                {gallery.length > 4 && (
                  <button
                    onClick={() => { setGalleryIndex(0); setShowGalleryModal(true); }}
                    className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 text-xs text-slate-500 font-medium border border-slate-200"
                  >
                    +{gallery.length - 4}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-slate-200/60 shadow-lg">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Request Deployment Review</h3>
            <PresentationForm page="slide-site" />
          </div>
        </div>
        </div>
      </div>
    </section>
  );

  const gateConfig = content?.gateForm;
  const gateEnabled = gateConfig?.enabled !== false;

  return (
    <div className="relative bg-white overflow-x-hidden">
      {gateEnabled && !isUnlocked && (
        <LeadGate
          formConfig={gateConfig}
          onUnlock={() => {
            try { localStorage.setItem("tcdt_access", "1"); } catch {}
            setIsUnlocked(true);
          }}
        />
      )}

      {banner.enabled && (
        <div
          className={`bg-[#1E6CB6] text-white text-center py-2 px-4 text-sm font-medium z-50 relative transition-all duration-300 ${
            bannerVisible ? "opacity-100 max-h-10" : "opacity-0 max-h-0 py-0 overflow-hidden"
          }`}
          data-testid="banner"
        >
          {banner.text}
        </div>
      )}

      {useHorizontal && (
        <div className="fixed top-0 left-0 right-0 z-40" style={{ top: banner.enabled ? "32px" : "0" }}>
          <div className="h-1 bg-slate-200/50">
            <div
              className="h-full bg-[#1E6CB6] transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {!isMobile && (
        <header
          className="fixed z-40 left-0 right-0 bg-white/80 backdrop-blur-xl border-b border-slate-200/50"
          style={{ top: banner.enabled && bannerVisible ? (useHorizontal ? "36px" : "32px") : (useHorizontal ? "4px" : "0"), transition: "top 0.3s ease" }}
        >
          <div className="flex items-center justify-between px-4 md:px-8 h-14">
            <div className="flex items-center gap-2">
              <img src={logoImg} alt="Texas Cool Down Trailers" className="h-10 w-auto" />
              <span className="text-base font-bold text-slate-800 tracking-tight hidden sm:inline">Texas Cool Down Trailers</span>
            </div>

            <div className="hidden lg:flex items-center gap-1">
              {SLIDE_LABELS.map((label, i) => (
                <button
                  key={i}
                  onClick={() => scrollToSection(i)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    activeSection === i
                      ? "bg-[#1E6CB6]/10 text-[#1E6CB6]"
                      : "text-slate-500"
                  }`}
                  data-testid={`nav-${label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <a href={`tel:${contactInfo.phone}`} className="hidden md:flex">
                <Button size="sm" variant="outline" className="rounded-full text-xs gap-1.5 border-slate-200">
                  <Phone className="w-3.5 h-3.5" />
                  {contactInfo.phone}
                </Button>
              </a>
              <Button
                size="sm"
                onClick={scrollToForm}
                className="rounded-full text-xs bg-[#1E6CB6] text-white"
                data-testid="button-header-cta"
              >
                Get Started
              </Button>
            </div>
          </div>
        </header>
      )}


      {useHorizontal ? (
        <div
          ref={scrollRef}
          className="flex overflow-x-auto overflow-y-hidden h-screen snap-x snap-mandatory"
          style={{
            scrollBehavior: "auto",
            scrollSnapType: "x mandatory",
            paddingTop: banner.enabled ? "80px" : "60px",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {renderSlide1()}
          {renderSlide2()}
          {renderSlide3()}
          {renderSlide4()}
          {renderSlide5()}
          {renderSlide6()}
        </div>
      ) : (
        <div
          className="overflow-y-auto"
          style={{ paddingTop: isMobile ? (banner.enabled && bannerVisible ? "32px" : "0") : (banner.enabled ? "80px" : "56px"), paddingBottom: isMobile ? "64px" : "0" }}
        >
          {renderSlide1()}
          {renderSlide2()}
          {renderSlide3()}
          {renderSlide4()}
          {renderSlide5()}
          {renderSlide6()}
        </div>
      )}

      {useHorizontal && (
        <>
          {currentSlide > 0 && (
            <button
              onClick={() => scrollToSlide(currentSlide - 1)}
              className="fixed left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center border border-slate-200/50"
              data-testid="button-prev-slide"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
          )}
          {currentSlide < 5 && (
            <button
              onClick={() => scrollToSlide(currentSlide + 1)}
              className="fixed right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center border border-slate-200/50"
              data-testid="button-next-slide"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          )}
        </>
      )}

      {isMobile && (
        <div
          className={`fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/50 transition-all duration-500 ${
            contactVisible ? "opacity-0 translate-y-full pointer-events-none" : "opacity-100 translate-y-0"
          }`}
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          data-testid="bottom-tab-bar"
        >
          <div className="flex items-center justify-around px-1 py-1.5">
            {[
              { icon: <HomeIcon className="w-5 h-5" />, label: "Overview", idx: 0 },
              { icon: <Flame className="w-5 h-5" />, label: "Context", idx: 1 },
              { icon: <Truck className="w-5 h-5" />, label: "Deploy", idx: 2 },
              { icon: <Box className="w-5 h-5" />, label: "Equipment", idx: 3 },
              { icon: <Thermometer className="w-5 h-5" />, label: "Heat", idx: 4 },
              { icon: <MessageSquare className="w-5 h-5" />, label: "Contact", idx: 5 },
            ].map((tab) => (
              <button
                key={tab.idx}
                onClick={() => scrollToSection(tab.idx)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-colors min-w-0 ${
                  activeSection === tab.idx
                    ? "text-[#1E6CB6]"
                    : "text-slate-400"
                }`}
                data-testid={`tab-${tab.label.toLowerCase()}`}
              >
                {tab.icon}
                <span className="text-[10px] font-medium leading-tight">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {showGalleryModal && gallery.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowGalleryModal(false)}>
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowGalleryModal(false)}
              className="absolute -top-12 right-0 text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={gallery[galleryIndex]}
              alt={`Gallery ${galleryIndex + 1}`}
              className="w-full rounded-2xl"
            />
            <div className="flex justify-center gap-2 mt-4">
              {gallery.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setGalleryIndex(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${i === galleryIndex ? "bg-white" : "bg-white/40"}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
