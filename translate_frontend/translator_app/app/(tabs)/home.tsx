import React, { useEffect } from "react";
import { useRouter } from "expo-router";

const HomePage = () => {
  const router = useRouter();

  useEffect(() => {
    /* STARS */
    const stars = document.getElementById("stars");
    if (stars) {
      stars.innerHTML = "";
      for (let i = 0; i < 120; i++) {
        const s = document.createElement("div");
        s.className = "star";
        const size = Math.random() * 2 + 0.5;

        s.style.cssText = `
          width:${size}px;
          height:${size}px;
          left:${Math.random() * 100}%;
          top:${Math.random() * 70}%;
          opacity:${0.4 + Math.random()};
          animation: twinkle ${2 + Math.random() * 4}s infinite;
        `;
        stars.appendChild(s);
      }
    }

    /* FLAGS */
    const colors = ["#FF7A3C", "#FFD27A", "#ffffff", "#2ECC71", "#3498DB"];
    const fc = document.getElementById("flagsC");

    if (fc) {
      fc.innerHTML = "";
      for (let i = 0; i < 26; i++) {
        const f = document.createElement("div");
        f.className = "flag";
        f.style.left = `${(i / 26) * 110 - 5}%`;
        f.style.background = colors[i % colors.length];
        f.style.animation = `wave ${1 + Math.random()}s ease-in-out infinite alternate`;
        fc.appendChild(f);
      }
    }
  }, []);

  return (
    <div>
      <style>{`
        *{margin:0;padding:0;box-sizing:border-box}

        body {
          background:#4A1C0D;
          color:#FFF6E3;
          font-family: 'Playfair Display', serif;
        }

        nav {
          position:fixed;
          width:100%;
          display:flex;
          justify-content:space-between;
          padding:20px 60px;
          background:linear-gradient(180deg,rgba(74,28,13,0.95),transparent);
          z-index:100;
        }

        .logo {
          color:#FFD27A;
          letter-spacing:4px;
        }

        .nav-links {
          display:flex;
          gap:30px;
          color:#FFE6A7;
        }

        .nav-cta {
          border:1px solid #FFD27A;
          padding:6px 16px;
          cursor:pointer;
        }

        .sky {
          position:absolute;
          inset:0;
          background:
            radial-gradient(circle at top,
              rgba(255,140,80,0.6),
              transparent 60%),
            radial-gradient(circle at bottom,
              rgba(255,200,120,0.3),
              transparent 70%),
            #4A1C0D;
        }

        #stars {
          position:absolute;
          inset:0;
        }

        .star {
          position:absolute;
          background:white;
          border-radius:50%;
        }

        @keyframes twinkle {
          0%,100%{opacity:1}
          50%{opacity:0.2}
        }

        .flags-wrap {
          position:absolute;
          top:80px;
          width:100%;
          height:100px;
        }

        .flag {
          position:absolute;
          width:24px;
          height:34px;
          opacity:0.7;
        }

        @keyframes wave {
          from { transform: skewX(-5deg) rotate(-4deg); }
          to { transform: skewX(5deg) rotate(4deg); }
        }

        .sun {
          position:absolute;
          bottom:40%;
          left:50%;
          transform:translateX(-50%);
          width:600px;
          height:300px;
          background:radial-gradient(circle at center,
            rgba(255,120,60,0.6),
            rgba(255,200,120,0.4),
            transparent 70%);
        }

        .hero {
          height:100vh;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          text-align:center;
          position:relative;
          z-index:10;
        }

        .title-np {
          font-size:clamp(60px,10vw,140px);
        }

        .title-en {
          font-size:clamp(30px,5vw,70px);
          color:#FFD27A;
          font-style:italic;
        }

        .subtitle {
          margin-top:20px;
          max-width:600px;
          color:#fff0d6;
        }

        .btn {
          margin-top:30px;
          padding:16px 50px;
          background:linear-gradient(135deg,#FF5E3A,#C81D25);
          border:1px solid #FFD27A;
          color:white;
          cursor:pointer;
          box-shadow:0 10px 40px rgba(255,120,60,0.8);
          transition:0.3s;
        }

        .btn:hover {
          transform:translateY(-3px);
        }

        .mountains {
          position:absolute;
          bottom:0;
          width:100%;
        }

        .stats {
          position:absolute;
          right:60px;
          bottom:120px;
          color:#FFD27A;
        }
      `}</style>

      {/* NAV */}
      <nav>
        <div className="logo">नमस्ते • HELLO NEPAL</div>

        <div className="nav-links">
          <span>Home</span>
          <span>Profile</span>
          <span>Dictionary</span>
          <span>About</span>
          <span className="nav-cta">TRY FREE</span>
        </div>
      </nav>

      <div className="sky"></div>
      <div id="stars"></div>

      <div className="flags-wrap">
        <div id="flagsC"></div>
      </div>

      <div className="sun"></div>

      {/* HERO */}
      <div className="hero">
        <div style={{ letterSpacing: "5px", color: "#FFB07C" }}>
          BRIDGE TWO WORLDS
        </div>

        <div className="title-np">नेपाली</div>
        <div className="title-en">English</div>

        <p className="subtitle">
          Where the language of the Himalayas meets the world —
          translate with the soul of Nepal.
        </p>

        <button
          className="btn"
          onClick={() => router.push("/Register")}
        >
          START TRANSLATING →
        </button>
      </div>

      {/* MOUNTAINS */}
      <div className="mountains">
        <svg viewBox="0 0 1440 320">
          <path
            fill="rgba(60,20,10,0.8)"
            d="M0,320L0,200L120,120L240,160L360,80L480,140L600,60L720,100L840,50L960,110L1080,70L1200,130L1320,90L1440,140L1440,320Z"
          />
        </svg>
      </div>

      {/* STATS */}
      <div className="stats">
        <div>50k+ Words</div>
        <div>99% Accuracy</div>
        <div>2M+ Users</div>
      </div>
    </div>
  );
};

export default HomePage;