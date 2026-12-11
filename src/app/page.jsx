"use client";
import { useState, useEffect, useRef } from "react";

const COLORS = {
  redwood: "#8B3A2A",
  cedar: "#3D2314",
  cream: "#F5EFE0",
  charcoal: "#1C1A17",
  forest: "#2C4A2E",
  sage: "#7A8C6A",
  sand: "#C9B89A",
  gold: "#C8923A",
  linen: "#EDE4D0",
  matte: "#111010",
};

const NAV_LINKS = ["Collection", "About", "Gallery", "Custom Orders", "Contact"];

const PRODUCTS_STANDARD = [
  { dims: "2' × 2'", price: 32 },
  { dims: "3' × 2'", price: 38 },
  { dims: "4' × 2'", price: 48 },
  { dims: "5' × 2'", price: 58 },
  { dims: "6' × 2'", price: 68 },
  { dims: "4' × 3'", price: 78 },
  { dims: "5' × 3'", price: 92 },
  { dims: "4' × 4'", price: 110 },
  { dims: "5' × 4'", price: 128 },
  { dims: "6' × 4'", price: 168 },
];

const PRODUCTS_PREMIUM = [
  { dims: "4' × 2'", price: 68 },
  { dims: "5' × 2'", price: 78 },
  { dims: "6' × 2'", price: 92 },
  { dims: "4' × 3'", price: 118 },
  { dims: "5' × 3'", price: 138 },
  { dims: "6' × 3'", price: 158 },
  { dims: "4' × 4'", price: 188 },
  { dims: "5' × 4'", price: 218 },
  { dims: "6' × 4'", price: 278 },
];

// SVG Trellis component — accurate open-grid construction with diagonal anti-rack braces
function TrellisSVG({ width = 120, height = 160, slat = 3, gap = 10, color = "#8B3A2A", opacity = 1 }) {
  const cols = Math.floor(width / (slat + gap));
  const rows = Math.floor(height / (slat + gap));
  const vSlats = [];
  const hSlats = [];
  for (let i = 0; i < cols; i++) {
    vSlats.push(<rect key={`v${i}`} x={i * (slat + gap)} y={0} width={slat} height={height} fill={color} />);
  }
  for (let j = 0; j < rows; j++) {
    hSlats.push(<rect key={`h${j}`} x={0} y={j * (slat + gap)} width={width} height={slat} fill={color} />);
  }
  // Diagonal anti-rack corner braces
  const braceW = Math.min(width * 0.28, 36);
  const braceThick = slat + 1;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} style={{ opacity }} aria-hidden="true">
      <g opacity="0.18">
        {vSlats}
        {hSlats}
      </g>
      {/* Actual trellis on top with correct opacity */}
      <g>
        {vSlats.map((s, i) => <rect key={`vs${i}`} x={i * (slat + gap)} y={0} width={slat} height={height} fill={color} />)}
        {hSlats.map((s, j) => <rect key={`hs${j}`} x={0} y={j * (slat + gap)} width={width} height={slat} fill={color} />)}
      </g>
      {/* Bottom-left to top-right diagonal brace */}
      <line x1={0} y1={height} x2={braceW} y2={height - braceW} stroke={color} strokeWidth={braceThick} strokeLinecap="round" />
      {/* Top-right to bottom-right */}
      <line x1={width} y1={0} x2={width - braceW} y2={braceW} stroke={color} strokeWidth={braceThick} strokeLinecap="round" />
    </svg>
  );
}

// Decorative trellis panel for backgrounds
function TrellisPanel({ className = "", style = {} }) {
  return (
    <div className={className} style={{ position: "absolute", pointerEvents: "none", ...style }}>
      <TrellisSVG width={200} height={280} slat={4} gap={14} color="#8B3A2A" opacity={0.13} />
    </div>
  );
}

function WoodGrainBg({ style = {} }) {
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...style }} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.07" />
        </feComponentTransfer>
        <feBlend in="SourceGraphic" mode="multiply" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" fill="#C9B89A" />
    </svg>
  );
}

// Scroll-reveal hook
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function RevealSection({ children, delay = 0, className = "", style = {} }) {
  const [ref, visible] = useReveal();
  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(32px)",
      transition: `opacity 0.9s ease ${delay}s, transform 0.9s ease ${delay}s`,
      ...style
    }}>
      {children}
    </div>
  );
}

// Navigation
function Navbar({ activeSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: scrolled ? "rgba(28,26,23,0.97)" : "transparent",
      backdropFilter: scrolled ? "blur(12px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(200,146,58,0.15)" : "none",
      transition: "all 0.5s ease",
      padding: "0 2rem",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
          <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, fontWeight: 600, color: "#F5EFE0", letterSpacing: "0.04em" }}>Dennis Ellis</span>
          <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 13, color: "#C8923A", letterSpacing: "0.18em", textTransform: "uppercase", marginTop: 2 }}>Trellis · Humboldt County</span>
        </div>
        {/* Desktop nav */}
        <div style={{ display: "flex", gap: "2.5rem", alignItems: "center" }}>
          {NAV_LINKS.map(link => (
            <a key={link} href={`#${link.toLowerCase().replace(" ", "-")}`} style={{ fontFamily: "'Manrope', sans-serif", fontSize: 13, color: "rgba(245,239,224,0.78)", letterSpacing: "0.1em", textTransform: "uppercase", textDecoration: "none", transition: "color 0.3s", cursor: "pointer" }}
              onMouseEnter={e => e.target.style.color = "#C8923A"} onMouseLeave={e => e.target.style.color = "rgba(245,239,224,0.78)"}>
              {link}
            </a>
          ))}
          <a href="#contact" style={{ fontFamily: "'Manrope', sans-serif", fontSize: 12, color: "#C8923A", letterSpacing: "0.12em", textTransform: "uppercase", textDecoration: "none", border: "1px solid rgba(200,146,58,0.5)", padding: "8px 20px", borderRadius: 2, transition: "all 0.3s", cursor: "pointer" }}
            onMouseEnter={e => { e.target.style.background = "rgba(200,146,58,0.12)"; e.target.style.borderColor = "#C8923A"; }}
            onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.borderColor = "rgba(200,146,58,0.5)"; }}>
            Request Quote
          </a>
        </div>
      </div>
    </nav>
  );
}

// Hero Section
function HeroSection() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setTimeout(() => setLoaded(true), 100); }, []);

  return (
    <section style={{ position: "relative", minHeight: "100vh", background: "#0E0C09", overflow: "hidden", display: "flex", alignItems: "center" }}>
      {/* Cinematic warm gradient background */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #1C1007 0%, #2C1A0A 35%, #1A1208 60%, #0E0C09 100%)" }} />

      {/* Wood texture overlay */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(92deg, transparent, transparent 3px, rgba(139,58,42,0.03) 3px, rgba(139,58,42,0.03) 6px)", mixBlendMode: "overlay" }} />

      {/* Atmospheric warm glow */}
      <div style={{ position: "absolute", right: "5%", top: "15%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(200,146,58,0.12) 0%, transparent 70%)", filter: "blur(60px)" }} />
      <div style={{ position: "absolute", left: "20%", bottom: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,58,42,0.1) 0%, transparent 70%)", filter: "blur(40px)" }} />

      {/* Large trellis illustration right side */}
      <div style={{
        position: "absolute", right: "4%", top: "50%", transform: "translateY(-50%)",
        opacity: loaded ? 0.22 : 0, transition: "opacity 1.8s ease 0.5s",
      }}>
        <svg viewBox="0 0 320 440" width={320} height={440} aria-hidden="true">
          {/* Vertical slats */}
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19].map(i => (
            <rect key={`v${i}`} x={i * 17} y={0} width={4} height={440} fill="#C8923A" rx={1} />
          ))}
          {/* Horizontal slats */}
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24].map(j => (
            <rect key={`h${j}`} x={0} y={j * 18} width={320} height={4} fill="#C8923A" rx={1} />
          ))}
          {/* Diagonal anti-rack braces */}
          <line x1={0} y1={440} x2={60} y2={380} stroke="#C8923A" strokeWidth={6} strokeLinecap="round" />
          <line x1={0} y1={440} x2={50} y2={390} stroke="#8B3A2A" strokeWidth={3} strokeLinecap="round" />
          <line x1={320} y1={0} x2={260} y2={60} stroke="#C8923A" strokeWidth={6} strokeLinecap="round" />
          <line x1={320} y1={0} x2={270} y2={50} stroke="#8B3A2A" strokeWidth={3} strokeLinecap="round" />
        </svg>
      </div>

      {/* Second decorative trellis — faded behind */}
      <div style={{
        position: "absolute", right: "20%", bottom: "-5%",
        opacity: loaded ? 0.09 : 0, transition: "opacity 2s ease 1s",
      }}>
        <svg viewBox="0 0 200 280" width={200} height={280} aria-hidden="true">
          {[0,1,2,3,4,5,6,7,8,9,10,11].map(i => (
            <rect key={`v${i}`} x={i * 18} y={0} width={4} height={280} fill="#F5EFE0" rx={1} />
          ))}
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(j => (
            <rect key={`h${j}`} x={0} y={j * 20} width={200} height={4} fill="#F5EFE0" rx={1} />
          ))}
        </svg>
      </div>

      {/* Content */}
      <div style={{ position: "relative", zIndex: 2, maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem", width: "100%", paddingTop: 72 }}>
        <div style={{ maxWidth: 640 }}>
          <div style={{
            opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.8s ease 0.2s",
          }}>
            <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 24 }}>
              Humboldt County, California · Est. in the Redwoods
            </span>
          </div>

          <div style={{
            opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0)" : "translateY(30px)",
            transition: "all 1s ease 0.4s",
          }}>
            <h1 style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: "clamp(3rem, 6.5vw, 6rem)",
              fontWeight: 400,
              color: "#F5EFE0",
              lineHeight: 1.05,
              margin: 0,
              letterSpacing: "-0.01em",
            }}>
              Handcrafted<br />
              <span style={{ color: "#C8923A", fontStyle: "italic" }}>Redwood</span><br />
              Trellises
            </h1>
          </div>

          <div style={{
            opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0)" : "translateY(24px)",
            transition: "all 1s ease 0.7s",
          }}>
            <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 17, color: "rgba(245,239,224,0.68)", lineHeight: 1.75, margin: "28px 0 44px", maxWidth: 480, fontWeight: 300, letterSpacing: "0.01em" }}>
              Sustainably sourced. Built with care in Humboldt County, California. Each trellis handcrafted for a lifetime in your garden.
            </p>
          </div>

          <div style={{
            display: "flex", gap: 16, flexWrap: "wrap",
            opacity: loaded ? 1 : 0, transform: loaded ? "translateY(0)" : "translateY(20px)",
            transition: "all 1s ease 1s",
          }}>
            <a href="#collection" style={{
              fontFamily: "'Manrope', sans-serif", fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase",
              background: "#C8923A", color: "#1C1A17", textDecoration: "none",
              padding: "16px 36px", borderRadius: 2, fontWeight: 600,
              transition: "all 0.3s", display: "inline-block", cursor: "pointer",
            }}
              onMouseEnter={e => { e.target.style.background = "#D4A050"; e.target.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.target.style.background = "#C8923A"; e.target.style.transform = "translateY(0)"; }}>
              Shop Collection
            </a>
            <a href="#contact" style={{
              fontFamily: "'Manrope', sans-serif", fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase",
              background: "transparent", color: "#F5EFE0", textDecoration: "none",
              padding: "16px 36px", borderRadius: 2, fontWeight: 400,
              border: "1px solid rgba(245,239,224,0.3)", transition: "all 0.3s", display: "inline-block", cursor: "pointer",
            }}
              onMouseEnter={e => { e.target.style.borderColor = "rgba(245,239,224,0.7)"; e.target.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.target.style.borderColor = "rgba(245,239,224,0.3)"; e.target.style.transform = "translateY(0)"; }}>
              Request a Quote
            </a>
          </div>

          {/* Craftsmanship callouts */}
          <div style={{
            display: "flex", gap: 40, marginTop: 72, paddingTop: 40, borderTop: "1px solid rgba(200,146,58,0.2)",
            opacity: loaded ? 1 : 0, transition: "opacity 1.2s ease 1.4s",
            flexWrap: "wrap",
          }}>
            {["California Redwood", "Open-Grid Construction", "Anti-Rack Bracing", "Custom Sizes"].map(feat => (
              <div key={feat} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#C8923A", flexShrink: 0 }} />
                <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 12, color: "rgba(245,239,224,0.55)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 180, background: "linear-gradient(to top, #F5EFE0 0%, transparent 100%)" }} />

      {/* Scroll indicator */}
      <div style={{
        position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
        opacity: loaded ? 0.5 : 0, transition: "opacity 1.5s ease 2s",
      }}>
        <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 10, letterSpacing: "0.25em", color: "#C8923A", textTransform: "uppercase" }}>Scroll</span>
        <div style={{ width: 1, height: 48, background: "linear-gradient(to bottom, #C8923A, transparent)", animation: "scrollPulse 2s ease infinite" }} />
      </div>
    </section>
  );
}

// Featured Collections
function CollectionsSection() {
  const collections = [
    {
      name: "Open Grid Trellises",
      subtitle: "¾\" Redwood · Classic Construction",
      desc: "Our signature trellis, built with precision-spaced horizontal and vertical slats. Lightweight, beautiful, and engineered to last decades in the California garden.",
      detail: "From $32 — Custom sizes available",
    },
    {
      name: "Premium Trellises",
      subtitle: "1⅛\" Redwood · Heirloom Weight",
      desc: "Heavier stock, deeper character. The 1⅛\" series carries the same open-grid geometry with substantial presence — for gates, focal walls, and statement garden structures.",
      detail: "From $68 — Custom sizes available",
    },
    {
      name: "Custom Redwood Panels",
      subtitle: "Any Dimension · Made to Order",
      desc: "Every garden is different. We build to your exact measurements — same handcrafted joinery, same anti-rack corner bracing, tailored to your space.",
      detail: "Quote by request · No minimums",
    },
  ];

  return (
    <section id="collection" style={{ background: "#F5EFE0", padding: "120px 0 100px", position: "relative", overflow: "hidden" }}>
      {/* Subtle wood grain texture */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(139,58,42,0.025) 2px, rgba(139,58,42,0.025) 4px)", pointerEvents: "none" }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem" }}>
        <RevealSection>
          <div style={{ marginBottom: 72, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 24 }}>
            <div>
              <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 12 }}>Handcrafted in Humboldt County</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.4rem, 4vw, 3.6rem)", fontWeight: 400, color: "#1C1A17", margin: 0, lineHeight: 1.1 }}>The Collection</h2>
            </div>
            <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 15, color: "#7A7060", lineHeight: 1.75, maxWidth: 340, fontWeight: 300, margin: 0 }}>
              Two series of handcrafted redwood trellises. Both use the same open-grid construction. Both built to outlast the garden they support.
            </p>
          </div>
        </RevealSection>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          {collections.map((col, i) => (
            <RevealSection key={col.name} delay={i * 0.15}>
              <CollectionCard col={col} index={i} />
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}

function CollectionCard({ col, index }) {
  const [hovered, setHovered] = useState(false);
  const bgColors = ["#2C1A0A", "#1C1A17", "#2C4A2E"];
  const bg = bgColors[index % bgColors.length];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: bg, borderRadius: 4, overflow: "hidden",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        boxShadow: hovered ? "0 24px 60px rgba(28,26,23,0.22)" : "0 4px 20px rgba(28,26,23,0.1)",
        transition: "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        cursor: "pointer",
      }}>
      {/* Trellis illustration */}
      <div style={{ position: "relative", height: 220, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ transform: hovered ? "scale(1.05)" : "scale(1)", transition: "transform 0.8s ease" }}>
          <svg viewBox="0 0 180 220" width={180} height={220} aria-hidden="true">
            {[0,1,2,3,4,5,6,7,8,9].map(i => (
              <rect key={`v${i}`} x={i * 20} y={0} width={4} height={220} fill={index === 2 ? "#7A8C6A" : "#C8923A"} rx={1} opacity={0.7} />
            ))}
            {[0,1,2,3,4,5,6,7,8,9,10].map(j => (
              <rect key={`h${j}`} x={0} y={j * 22} width={180} height={4} fill={index === 2 ? "#7A8C6A" : "#C8923A"} rx={1} opacity={0.7} />
            ))}
            <line x1={0} y1={220} x2={44} y2={176} stroke={index === 2 ? "#7A8C6A" : "#C8923A"} strokeWidth={5} strokeLinecap="round" />
            <line x1={180} y1={0} x2={136} y2={44} stroke={index === 2 ? "#7A8C6A" : "#C8923A"} strokeWidth={5} strokeLinecap="round" />
          </svg>
        </div>
        {/* Overlay climbing vine suggestion */}
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, ${bg} 0%, transparent 60%)` }} />
      </div>

      {/* Content */}
      <div style={{ padding: "24px 28px 32px" }}>
        <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 8 }}>{col.subtitle}</span>
        <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 26, fontWeight: 500, color: "#F5EFE0", margin: "0 0 14px", lineHeight: 1.2 }}>{col.name}</h3>
        <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 14, color: "rgba(245,239,224,0.6)", lineHeight: 1.75, margin: "0 0 20px", fontWeight: 300 }}>{col.desc}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 20, borderTop: "1px solid rgba(200,146,58,0.15)" }}>
          <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 16, color: "#C8923A", fontStyle: "italic" }}>{col.detail}</span>
          <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, color: "rgba(245,239,224,0.4)", letterSpacing: "0.15em" }}>→</span>
        </div>
      </div>
    </div>
  );
}

// Why Redwood
function WhyRedwoodSection() {
  const reasons = [
    { icon: "🌲", title: "Naturally Rot Resistant", body: "California redwood contains tannins that resist decay, insects, and moisture — no chemical treatment required. It weathers beautifully." },
    { icon: "✦", title: "Lightweight & Durable", body: "Redwood is one of the lightest structural woods — easy to mount, easy to move, and strong enough to support vigorous climbing plants for decades." },
    { icon: "◌", title: "Ideal for Climbing Plants", body: "The open-grid construction lets air circulate and vines take hold naturally. Roses, jasmine, wisteria — every climber thrives on a redwood trellis." },
    { icon: "◈", title: "California Sourced", body: "We work with sustainable redwood from Humboldt County. The same forests that have defined California's landscape for centuries." },
  ];

  return (
    <section style={{ background: "#1C1A17", padding: "120px 0", position: "relative", overflow: "hidden" }}>
      {/* Atmospheric trellis pattern */}
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "40%", opacity: 0.04 }}>
        <svg width="100%" height="100%" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 30 }).map((_, i) => (
            <rect key={`v${i}`} x={`${i * 4.5}%`} y="0" width="1.2%" height="100%" fill="#C8923A" />
          ))}
          {Array.from({ length: 40 }).map((_, j) => (
            <rect key={`h${j}`} x="0" y={`${j * 3.5}%`} width="100%" height="0.7%" fill="#C8923A" />
          ))}
        </svg>
      </div>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem" }}>
        <RevealSection>
          <div style={{ textAlign: "center", marginBottom: 80 }}>
            <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 16 }}>The Material</span>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.4rem, 4vw, 3.6rem)", fontWeight: 400, color: "#F5EFE0", margin: 0, lineHeight: 1.1 }}>Why Redwood?</h2>
          </div>
        </RevealSection>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 2 }}>
          {reasons.map((r, i) => (
            <RevealSection key={r.title} delay={i * 0.1}>
              <div style={{ padding: "48px 40px", borderLeft: "1px solid rgba(200,146,58,0.12)", position: "relative" }}>
                <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, color: "#C8923A", marginBottom: 24, lineHeight: 1 }}>{r.icon}</div>
                <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 22, fontWeight: 500, color: "#F5EFE0", margin: "0 0 16px" }}>{r.title}</h3>
                <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 14, color: "rgba(245,239,224,0.55)", lineHeight: 1.8, margin: 0, fontWeight: 300 }}>{r.body}</p>
              </div>
            </RevealSection>
          ))}
        </div>

        {/* Large quote */}
        <RevealSection delay={0.3}>
          <div style={{ marginTop: 100, textAlign: "center", maxWidth: 800, margin: "100px auto 0" }}>
            <div style={{ width: 40, height: 1, background: "#C8923A", margin: "0 auto 32px" }} />
            <blockquote style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(1.5rem, 3vw, 2.2rem)", color: "#F5EFE0", fontStyle: "italic", fontWeight: 300, lineHeight: 1.5, margin: 0 }}>
              "The same wood that built California. Now built into your garden."
            </blockquote>
            <div style={{ width: 40, height: 1, background: "#C8923A", margin: "32px auto 0" }} />
          </div>
        </RevealSection>
      </div>
    </section>
  );
}

// Signature Construction
function ConstructionSection() {
  const details = [
    { num: "01", title: "Diagonal Anti-Rack Bracing", body: "Every trellis gets corner braces running diagonally inward from each corner. These prevent rack — the parallelogram distortion that destroys lesser trellises over time." },
    { num: "02", title: "Tight Open-Grid Geometry", body: "Vertical and horizontal slats spaced for maximum climbing plant support. No gaps so wide a vine loses its grip. No slats so tight a trellis becomes a wall." },
    { num: "03", title: "No Perimeter Framing", body: "Our trellises use no solid border boards. The open-grid construction stands alone — lightweight, unobstructed, and honest to the material." },
    { num: "04", title: "Handcrafted Joinery", body: "Every intersection is a decision made by hand. Cut by hand in our Humboldt County shop with the same methods we've used since the first trellis left the bench." },
  ];

  return (
    <section style={{ background: "#F5EFE0", padding: "120px 0", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "45%", background: "#EDE4D0" }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem", position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>

          {/* Left: Large trellis illustration */}
          <RevealSection>
            <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
              {/* Shadow trellis behind */}
              <div style={{ position: "absolute", top: 20, left: 20, opacity: 0.15 }}>
                <TrellisDetailSVG color="#8B3A2A" />
              </div>
              {/* Main trellis */}
              <TrellisDetailSVG color="#8B3A2A" />
              {/* Labels */}
              <div style={{ position: "absolute", right: -20, top: "15%", background: "#1C1A17", color: "#C8923A", fontFamily: "'Manrope', sans-serif", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", padding: "6px 12px", borderRadius: 2 }}>
                Anti-rack brace →
              </div>
              <div style={{ position: "absolute", left: -10, top: "45%", background: "#1C1A17", color: "#F5EFE0", fontFamily: "'Manrope', sans-serif", fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase", padding: "6px 12px", borderRadius: 2 }}>
                ← Open grid
              </div>
            </div>
          </RevealSection>

          {/* Right: Details */}
          <div>
            <RevealSection>
              <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 16 }}>How It's Made</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2rem, 3.5vw, 3rem)", fontWeight: 400, color: "#1C1A17", margin: "0 0 48px", lineHeight: 1.1 }}>Signature<br />Construction</h2>
            </RevealSection>

            {details.map((d, i) => (
              <RevealSection key={d.num} delay={i * 0.1}>
                <div style={{ display: "flex", gap: 24, marginBottom: 36, paddingBottom: 36, borderBottom: i < details.length - 1 ? "1px solid rgba(28,26,23,0.08)" : "none" }}>
                  <span style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 13, color: "#C8923A", letterSpacing: "0.15em", flexShrink: 0, paddingTop: 3 }}>{d.num}</span>
                  <div>
                    <h4 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 20, fontWeight: 500, color: "#1C1A17", margin: "0 0 8px" }}>{d.title}</h4>
                    <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 14, color: "#7A7060", lineHeight: 1.75, margin: 0, fontWeight: 300 }}>{d.body}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrellisDetailSVG({ color = "#8B3A2A" }) {
  return (
    <svg viewBox="0 0 280 360" width={280} height={360} aria-hidden="true">
      {/* Vertical slats */}
      {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(i => (
        <rect key={`v${i}`} x={i * 19} y={0} width={5} height={360} fill={color} rx={1} />
      ))}
      {/* Horizontal slats */}
      {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18].map(j => (
        <rect key={`h${j}`} x={0} y={j * 20} width={266} height={5} fill={color} rx={1} />
      ))}
      {/* Bottom-left anti-rack brace */}
      <line x1={0} y1={360} x2={70} y2={290} stroke={color} strokeWidth={7} strokeLinecap="round" />
      {/* Top-right anti-rack brace */}
      <line x1={266} y1={0} x2={196} y2={70} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
}

// Pricing / Products
function PricingSection() {
  const [activeTab, setActiveTab] = useState("standard");

  const products = activeTab === "standard" ? PRODUCTS_STANDARD : PRODUCTS_PREMIUM;
  const series = activeTab === "standard" ? '¾" Open Grid' : '1⅛" Premium';

  return (
    <section id="collection-pricing" style={{ background: "#1C1A17", padding: "120px 0", position: "relative" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem" }}>
        <RevealSection>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 16 }}>Pricing</span>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.4rem, 4vw, 3.6rem)", fontWeight: 400, color: "#F5EFE0", margin: "0 0 40px", lineHeight: 1.1 }}>The Full Collection</h2>

            {/* Tab switcher */}
            <div style={{ display: "inline-flex", background: "rgba(245,239,224,0.06)", borderRadius: 4, padding: 4, gap: 4 }}>
              {["standard", "premium"].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                  fontFamily: "'Manrope', sans-serif", fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase",
                  padding: "10px 28px", borderRadius: 2, border: "none", cursor: "pointer",
                  background: activeTab === tab ? "#C8923A" : "transparent",
                  color: activeTab === tab ? "#1C1A17" : "rgba(245,239,224,0.55)",
                  fontWeight: activeTab === tab ? 600 : 400,
                  transition: "all 0.3s",
                }}>
                  {tab === "standard" ? '¾" Series' : '1⅛" Series'}
                </button>
              ))}
            </div>
          </div>
        </RevealSection>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {products.map((p, i) => (
            <RevealSection key={p.dims} delay={i * 0.04}>
              <ProductCard product={p} series={series} />
            </RevealSection>
          ))}
        </div>

        <RevealSection delay={0.3}>
          <div style={{ textAlign: "center", marginTop: 56, padding: "40px", border: "1px solid rgba(200,146,58,0.2)", borderRadius: 4, maxWidth: 600, margin: "56px auto 0" }}>
            <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 24, color: "#F5EFE0", fontStyle: "italic", margin: "0 0 12px" }}>Need a different size?</h3>
            <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 14, color: "rgba(245,239,224,0.55)", margin: "0 0 24px", fontWeight: 300 }}>Every trellis can be built to custom dimensions. Same open-grid construction, your exact measurements.</p>
            <a href="#contact" style={{ fontFamily: "'Manrope', sans-serif", fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "#C8923A", textDecoration: "none", border: "1px solid rgba(200,146,58,0.4)", padding: "12px 28px", borderRadius: 2, display: "inline-block", transition: "all 0.3s" }}
              onMouseEnter={e => { e.target.style.background = "rgba(200,146,58,0.1)"; }}
              onMouseLeave={e => { e.target.style.background = "transparent"; }}>
              Request Custom Quote
            </a>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}

function ProductCard({ product, series }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(200,146,58,0.08)" : "rgba(245,239,224,0.04)",
        border: hovered ? "1px solid rgba(200,146,58,0.35)" : "1px solid rgba(245,239,224,0.08)",
        borderRadius: 4, padding: "28px 24px",
        transition: "all 0.4s ease", cursor: "default",
      }}>
      {/* Mini trellis icon */}
      <div style={{ marginBottom: 20 }}>
        <svg viewBox="0 0 48 60" width={48} height={60} aria-hidden="true">
          {[0,1,2,3,4].map(i => <rect key={`v${i}`} x={i * 10} y={0} width={3} height={60} fill="#C8923A" rx={0.5} />)}
          {[0,1,2,3,4,5,6].map(j => <rect key={`h${j}`} x={0} y={j * 10} width={43} height={3} fill="#C8923A" rx={0.5} />)}
          <line x1={0} y1={60} x2={14} y2={46} stroke="#C8923A" strokeWidth={2.5} strokeLinecap="round" />
          <line x1={43} y1={0} x2={29} y2={14} stroke="#C8923A" strokeWidth={2.5} strokeLinecap="round" />
        </svg>
      </div>

      <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 28, fontWeight: 500, color: "#F5EFE0", marginBottom: 4 }}>{product.dims}</div>
      <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, color: "rgba(245,239,224,0.35)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 20 }}>{series}</div>

      <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, color: "#C8923A", fontStyle: "italic" }}>
        ${product.price}
      </div>

      <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(245,239,224,0.07)" }}>
        <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 10, color: "rgba(245,239,224,0.3)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Handcrafted · Humboldt Co.</span>
      </div>
    </div>
  );
}

// Gallery
function GallerySection() {
  const items = [
    { type: "tall", label: "Open Grid — Garden Wall" },
    { type: "wide", label: "Workshop — Detail" },
    { type: "square", label: "Climbing Roses" },
    { type: "tall", label: "Premium Series — Gate" },
    { type: "square", label: "Redwood Grain Detail" },
    { type: "wide", label: "Humboldt County Garden" },
  ];

  return (
    <section id="gallery" style={{ background: "#F5EFE0", padding: "120px 0", position: "relative" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem" }}>
        <RevealSection>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 60, flexWrap: "wrap", gap: 24 }}>
            <div>
              <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 12 }}>The Work</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.4rem, 4vw, 3.6rem)", fontWeight: 400, color: "#1C1A17", margin: 0 }}>Gallery</h2>
            </div>
            <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 14, color: "#7A7060", maxWidth: 320, fontWeight: 300, lineHeight: 1.75, margin: 0 }}>
              From bench to garden. Every trellis photographed in the environments they were built for.
            </p>
          </div>
        </RevealSection>

        {/* Masonry-style grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "auto", gap: 16 }}>
          {items.map((item, i) => (
            <RevealSection key={i} delay={i * 0.08} style={{ gridRow: item.type === "tall" ? "span 2" : "span 1" }}>
              <GalleryItem item={item} index={i} />
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}

function GalleryItem({ item, index }) {
  const [hovered, setHovered] = useState(false);
  const heights = { tall: "100%", wide: 240, square: 280 };
  const bgPalette = [
    "#2C1A0A", "#3D2314", "#1C1A17", "#2C4A2E", "#1A1208", "#3D2A1A"
  ];
  const bg = bgPalette[index % bgPalette.length];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative", overflow: "hidden", borderRadius: 4,
        minHeight: item.type === "tall" ? 560 : item.type === "wide" ? 240 : 280,
        background: bg,
        cursor: "pointer",
      }}>
      {/* Background trellis illustration */}
      <div style={{
        position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
        transform: hovered ? "scale(1.06)" : "scale(1)",
        transition: "transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      }}>
        <svg viewBox="0 0 300 400" width="100%" height="100%" style={{ opacity: 0.3 }} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 18 }).map((_, i) => (
            <rect key={`v${i}`} x={i * 17} y={0} width={4} height={400} fill="#C8923A" rx={1} />
          ))}
          {Array.from({ length: 22 }).map((_, j) => (
            <rect key={`h${j}`} x={0} y={j * 19} width={300} height={4} fill="#C8923A" rx={1} />
          ))}
          <line x1={0} y1={400} x2={60} y2={340} stroke="#C8923A" strokeWidth={5} strokeLinecap="round" />
          <line x1={300} y1={0} x2={240} y2={60} stroke="#C8923A" strokeWidth={5} strokeLinecap="round" />
        </svg>
      </div>

      {/* Atmospheric overlay */}
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, rgba(0,0,0,0.2) 0%, transparent 60%, rgba(0,0,0,0.3) 100%)` }} />

      {/* Label */}
      <div style={{
        position: "absolute", bottom: 20, left: 20,
        opacity: hovered ? 1 : 0, transform: hovered ? "translateY(0)" : "translateY(8px)",
        transition: "all 0.4s ease",
      }}>
        <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "#F5EFE0", background: "rgba(28,26,23,0.7)", padding: "6px 14px", borderRadius: 2, backdropFilter: "blur(4px)" }}>
          {item.label}
        </span>
      </div>
    </div>
  );
}

// Custom Orders CTA
function CustomCTASection() {
  return (
    <section id="custom-orders" style={{ position: "relative", background: "#1C1007", padding: "120px 0", overflow: "hidden" }}>
      {/* Large decorative trellis */}
      <div style={{ position: "absolute", left: "5%", top: "50%", transform: "translateY(-50%)", opacity: 0.12 }}>
        <svg viewBox="0 0 400 500" width={400} height={500} aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <rect key={`v${i}`} x={i * 17} y={0} width={4} height={500} fill="#C8923A" rx={1} />
          ))}
          {Array.from({ length: 28 }).map((_, j) => (
            <rect key={`h${j}`} x={0} y={j * 18} width={408} height={4} fill="#C8923A" rx={1} />
          ))}
          <line x1={0} y1={500} x2={80} y2={420} stroke="#C8923A" strokeWidth={7} strokeLinecap="round" />
          <line x1={408} y1={0} x2={328} y2={80} stroke="#C8923A" strokeWidth={7} strokeLinecap="round" />
        </svg>
      </div>

      {/* Warm glow */}
      <div style={{ position: "absolute", right: "15%", top: "20%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(200,146,58,0.15) 0%, transparent 70%)", filter: "blur(60px)" }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem", textAlign: "center", position: "relative" }}>
        <RevealSection>
          <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 20 }}>Custom Orders</span>
          <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(3rem, 6vw, 5.5rem)", fontWeight: 300, color: "#F5EFE0", margin: "0 0 24px", lineHeight: 1.05, letterSpacing: "-0.01em" }}>
            Need a<br /><span style={{ fontStyle: "italic", color: "#C8923A" }}>Custom Size?</span>
          </h2>
          <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 17, color: "rgba(245,239,224,0.6)", maxWidth: 520, margin: "0 auto 48px", lineHeight: 1.75, fontWeight: 300 }}>
            Built by hand in Humboldt County. Tell us your dimensions and we'll build it — same open-grid construction, your exact measurements.
          </p>
          <a href="#contact" style={{ fontFamily: "'Manrope', sans-serif", fontSize: 13, letterSpacing: "0.15em", textTransform: "uppercase", background: "#C8923A", color: "#1C1A17", textDecoration: "none", padding: "18px 48px", borderRadius: 2, fontWeight: 600, display: "inline-block", transition: "all 0.3s" }}
            onMouseEnter={e => { e.target.style.background = "#D4A050"; e.target.style.transform = "translateY(-3px)"; e.target.style.boxShadow = "0 12px 40px rgba(200,146,58,0.3)"; }}
            onMouseLeave={e => { e.target.style.background = "#C8923A"; e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "none"; }}>
            Request a Quote
          </a>
        </RevealSection>
      </div>
    </section>
  );
}

// About Section
function AboutSection() {
  return (
    <section id="about" style={{ background: "#F5EFE0", padding: "120px 0", position: "relative" }}>
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "42%", background: "#EDE4D0" }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem", position: "relative" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center" }}>

          <div>
            <RevealSection>
              <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 16 }}>The Craftsman</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.4rem, 4vw, 3.4rem)", fontWeight: 400, color: "#1C1A17", margin: "0 0 32px", lineHeight: 1.1 }}>
                Rooted in<br />Humboldt County
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {[
                  "Dennis Ellis Trellis was born in the redwood forests of Humboldt County, California — a place where the land demands structures that belong to it.",
                  "Every trellis is cut, assembled, and braced by hand in our shop. The open-grid design isn't a style choice. It's how a trellis should work: lightweight, strong, honest to the material.",
                  "California redwood is what we build with because it's what lasts. No treatments, no compromise. The same wood that built the American West, now built into your garden.",
                  "We don't rush. We don't cut corners. If you want something cheap and fast, there are other options. If you want something that will outlast the garden, we'd like to build it for you.",
                ].map((para, i) => (
                  <RevealSection key={i} delay={i * 0.1}>
                    <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 15, color: "#4A4035", lineHeight: 1.85, margin: 0, fontWeight: 300 }}>{para}</p>
                  </RevealSection>
                ))}
              </div>

              <RevealSection delay={0.4}>
                <div style={{ marginTop: 48, display: "flex", gap: 48 }}>
                  {[["100%", "Redwood"], ["Hand", "Built"], ["Custom", "Sizes OK"]].map(([num, label]) => (
                    <div key={label}>
                      <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 32, color: "#C8923A", fontWeight: 500 }}>{num}</div>
                      <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, color: "#7A7060", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: 4 }}>{label}</div>
                    </div>
                  ))}
                </div>
              </RevealSection>
            </RevealSection>
          </div>

          {/* Right: Illustrative workshop scene */}
          <RevealSection delay={0.2}>
            <div style={{ position: "relative" }}>
              {/* Main visual block */}
              <div style={{ background: "#2C1A0A", borderRadius: 4, height: 520, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
                {/* Workshop trellis illustration */}
                <svg viewBox="0 0 300 400" width="85%" height="85%" aria-hidden="true" style={{ opacity: 0.55 }}>
                  {Array.from({ length: 17 }).map((_, i) => (
                    <rect key={`v${i}`} x={i * 18} y={0} width={5} height={400} fill="#C8923A" rx={1} />
                  ))}
                  {Array.from({ length: 21 }).map((_, j) => (
                    <rect key={`h${j}`} x={0} y={j * 19} width={288} height={5} fill="#C8923A" rx={1} />
                  ))}
                  <line x1={0} y1={400} x2={70} y2={330} stroke="#C8923A" strokeWidth={8} strokeLinecap="round" />
                  <line x1={288} y1={0} x2={218} y2={70} stroke="#C8923A" strokeWidth={8} strokeLinecap="round" />
                </svg>
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(44,26,10,0.4) 0%, transparent 50%, rgba(44,26,10,0.5) 100%)" }} />
                <div style={{ position: "absolute", bottom: 24, left: 24, right: 24 }}>
                  <p style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 16, fontStyle: "italic", color: "rgba(245,239,224,0.7)", margin: 0, lineHeight: 1.6 }}>
                    "Cut by hand. Braced by hand. Built to outlast the garden."
                  </p>
                </div>
              </div>

              {/* Floating badge */}
              <div style={{ position: "absolute", top: -20, right: -20, background: "#C8923A", padding: "16px 20px", borderRadius: 4 }}>
                <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 10, color: "#1C1A17", letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 700 }}>Humboldt Co.</div>
                <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 14, color: "#1C1A17", fontStyle: "italic", marginTop: 2 }}>California</div>
              </div>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}

// Contact Section
function ContactSection() {
  const [formData, setFormData] = useState({
    name: "", phone: "", email: "", style: "", dimensions: "", notes: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" style={{ background: "#1C1A17", padding: "120px 0", position: "relative", overflow: "hidden" }}>
      {/* Decorative trellis */}
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "35%", opacity: 0.05 }}>
        <svg width="100%" height="100%" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 25 }).map((_, i) => (
            <rect key={`v${i}`} x={`${i * 5}%`} y="0" width="1.5%" height="100%" fill="#C8923A" />
          ))}
          {Array.from({ length: 40 }).map((_, j) => (
            <rect key={`h${j}`} x="0" y={`${j * 3}%`} width="100%" height="0.6%" fill="#C8923A" />
          ))}
        </svg>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 2.5rem", position: "relative" }}>
        <RevealSection>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: "#C8923A", display: "block", marginBottom: 16 }}>Get in Touch</span>
            <h2 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: "clamp(2.4rem, 4vw, 3.6rem)", fontWeight: 400, color: "#F5EFE0", margin: "0 0 20px", lineHeight: 1.1 }}>Request a Quote</h2>
            <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 15, color: "rgba(245,239,224,0.5)", fontWeight: 300, maxWidth: 480, margin: "0 auto" }}>
              No automated pricing. Every quote is handled personally. Tell us what you're building and we'll get back to you.
            </p>
          </div>
        </RevealSection>

        {submitted ? (
          <RevealSection>
            <div style={{ textAlign: "center", padding: "60px 40px", border: "1px solid rgba(200,146,58,0.3)", borderRadius: 4 }}>
              <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 52, color: "#C8923A", marginBottom: 20 }}>✦</div>
              <h3 style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 28, color: "#F5EFE0", fontStyle: "italic", margin: "0 0 16px" }}>Thank you, {formData.name}.</h3>
              <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 15, color: "rgba(245,239,224,0.55)", fontWeight: 300 }}>We'll be in touch soon about your trellis.</p>
            </div>
          </RevealSection>
        ) : (
          <RevealSection delay={0.2}>
            <form onSubmit={handleSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {[
                { name: "name", label: "Full Name", type: "text", span: 1, required: true },
                { name: "phone", label: "Phone Number", type: "tel", span: 1 },
                { name: "email", label: "Email Address", type: "email", span: 2, required: true },
                { name: "style", label: "Trellis Style (¾\" or 1⅛\")", type: "text", span: 1 },
                { name: "dimensions", label: "Dimensions (W × H)", type: "text", span: 1 },
              ].map(field => (
                <div key={field.name} style={{ gridColumn: `span ${field.span}`, display: "flex", flexDirection: "column", gap: 8 }}>
                  <label style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,239,224,0.45)", fontWeight: 500 }}>{field.label}</label>
                  <input
                    type={field.type} name={field.name} value={formData[field.name]} onChange={handleChange}
                    required={field.required}
                    style={{
                      fontFamily: "'Manrope', sans-serif", fontSize: 15, color: "#F5EFE0",
                      background: "rgba(245,239,224,0.05)", border: "1px solid rgba(245,239,224,0.12)",
                      borderRadius: 2, padding: "14px 16px", outline: "none",
                      transition: "border-color 0.3s",
                    }}
                    onFocus={e => e.target.style.borderColor = "rgba(200,146,58,0.5)"}
                    onBlur={e => e.target.style.borderColor = "rgba(245,239,224,0.12)"}
                  />
                </div>
              ))}

              <div style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", gap: 8 }}>
                <label style={{ fontFamily: "'Manrope', sans-serif", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(245,239,224,0.45)", fontWeight: 500 }}>Notes / Project Details</label>
                <textarea
                  name="notes" value={formData.notes} onChange={handleChange} rows={5}
                  placeholder="Tell us about your garden, mounting location, plant varieties, any special requirements..."
                  style={{
                    fontFamily: "'Manrope', sans-serif", fontSize: 15, color: "#F5EFE0",
                    background: "rgba(245,239,224,0.05)", border: "1px solid rgba(245,239,224,0.12)",
                    borderRadius: 2, padding: "14px 16px", outline: "none", resize: "vertical",
                    transition: "border-color 0.3s",
                  }}
                  onFocus={e => e.target.style.borderColor = "rgba(200,146,58,0.5)"}
                  onBlur={e => e.target.style.borderColor = "rgba(245,239,224,0.12)"}
                />
              </div>

              <div style={{ gridColumn: "span 2", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
                <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 12, color: "rgba(245,239,224,0.3)", fontWeight: 300 }}>
                  Handcrafted in Humboldt County · All orders built by hand
                </span>
                <button type="submit" style={{
                  fontFamily: "'Manrope', sans-serif", fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase",
                  background: "#C8923A", color: "#1C1A17", border: "none", cursor: "pointer",
                  padding: "16px 40px", borderRadius: 2, fontWeight: 600, transition: "all 0.3s",
                }}
                  onMouseEnter={e => { e.target.style.background = "#D4A050"; e.target.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.target.style.background = "#C8923A"; e.target.style.transform = "translateY(0)"; }}>
                  Send Request
                </button>
              </div>
            </form>
          </RevealSection>
        )}
      </div>
    </section>
  );
}

// Footer
function Footer() {
  return (
    <footer style={{ background: "#0E0C09", padding: "60px 0 40px", borderTop: "1px solid rgba(200,146,58,0.1)" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 2.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 40, marginBottom: 60 }}>
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", fontSize: 28, color: "#F5EFE0", marginBottom: 8 }}>Dennis Ellis Trellis</div>
            <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 12, color: "#C8923A", letterSpacing: "0.2em", textTransform: "uppercase" }}>Humboldt County, California</div>
            <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 13, color: "rgba(245,239,224,0.35)", marginTop: 16, maxWidth: 280, lineHeight: 1.7, fontWeight: 300 }}>
              Handcrafted redwood trellises. Built for the California garden. Sustainably sourced. Built to last.
            </p>
          </div>

          <div>
            <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(245,239,224,0.3)", marginBottom: 20 }}>Navigation</div>
            {["Collection", "About", "Gallery", "Custom Orders", "Contact"].map(link => (
              <a key={link} href={`#${link.toLowerCase().replace(" ", "-")}`} style={{ display: "block", fontFamily: "'Manrope', sans-serif", fontSize: 14, color: "rgba(245,239,224,0.5)", textDecoration: "none", marginBottom: 10, transition: "color 0.3s" }}
                onMouseEnter={e => e.target.style.color = "#C8923A"}
                onMouseLeave={e => e.target.style.color = "rgba(245,239,224,0.5)"}>
                {link}
              </a>
            ))}
          </div>

          <div>
            <div style={{ fontFamily: "'Manrope', sans-serif", fontSize: 10, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(245,239,224,0.3)", marginBottom: 20 }}>Contact</div>
            <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: 13, color: "rgba(245,239,224,0.5)", lineHeight: 1.8, fontWeight: 300, margin: 0 }}>
              Humboldt County<br />California<br /><br />
              <span style={{ color: "#C8923A" }}>Request a Quote →</span>
            </p>
          </div>

          {/* Small trellis logo mark */}
          <div style={{ opacity: 0.25 }}>
            <svg viewBox="0 0 80 100" width={80} height={100} aria-hidden="true">
              {[0,1,2,3].map(i => <rect key={`v${i}`} x={i * 21} y={0} width={5} height={100} fill="#C8923A" rx={1} />)}
              {[0,1,2,3,4].map(j => <rect key={`h${j}`} x={0} y={j * 25} width={68} height={5} fill="#C8923A" rx={1} />)}
              <line x1={0} y1={100} x2={24} y2={76} stroke="#C8923A" strokeWidth={4} strokeLinecap="round" />
              <line x1={68} y1={0} x2={44} y2={24} stroke="#C8923A" strokeWidth={4} strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(245,239,224,0.06)", paddingTop: 24, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 12, color: "rgba(245,239,224,0.2)", fontWeight: 300 }}>
            © {new Date().getFullYear()} Dennis Ellis Trellis · Humboldt County, California
          </span>
          <span style={{ fontFamily: "'Manrope', sans-serif", fontSize: 12, color: "rgba(245,239,224,0.2)", fontWeight: 300 }}>
            Handcrafted Redwood Trellises · California Craftsmanship
          </span>
        </div>
      </div>
    </footer>
  );
}

// Main App
export default function DennisEllisTrellis() {
  return (
    <div style={{ fontFamily: "'Manrope', sans-serif", minHeight: "100vh", background: "#F5EFE0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Manrope:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; }
        @keyframes scrollPulse {
          0%, 100% { opacity: 0.5; transform: scaleY(1); }
          50% { opacity: 1; transform: scaleY(1.1); }
        }
        input::placeholder, textarea::placeholder { color: rgba(245,239,224,0.2); }
      `}</style>

      <Navbar />
      <HeroSection />
      <CollectionsSection />
      <WhyRedwoodSection />
      <ConstructionSection />
      <PricingSection />
      <GallerySection />
      <CustomCTASection />
      <AboutSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
