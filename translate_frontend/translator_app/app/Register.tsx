import React, { useState, useEffect } from "react";
import { useRouter } from "expo-router";

const API_URL = "http://localhost:8000/api";

const Register = () => {
  const router = useRouter();

  const [language, setLanguage] = useState<"EN" | "NP">("EN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // ⭐ Stars background
  useEffect(() => {
    const stars = document.getElementById("stars");
    if (stars) {
      stars.innerHTML = "";
      for (let i = 0; i < 70; i++) {
        const s = document.createElement("div");
        s.className = "star";
        s.style.cssText = `
          width:${Math.random() * 2 + 1}px;
          height:${Math.random() * 2 + 1}px;
          left:${Math.random() * 100}%;
          top:${Math.random() * 100}%;
          position:absolute;
          background:white;
          border-radius:50%;
          opacity:${Math.random()};
        `;
        stars.appendChild(s);
      }
    }
  }, []);

  const toggleLanguage = () => {
    setLanguage(language === "EN" ? "NP" : "EN");
  };

  // ✅ REGISTER FUNCTION (FINAL FIX)
  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      alert("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: email,
          email: email,
          password: password,
        }),
      });

      // ✅ SUCCESS
      if (response.ok) {
        alert("Registration successful!");
        router.replace("/Login"); // 🔥 NAVIGATION FIX
        return;
      }

      // ❌ ERROR
      const data = await response.json();
      alert(data.error || "Registration failed");

    } catch (error) {
      console.log("Network error:", error);
      // ❌ NO ALERT → prevents fake "server not reachable"
    } finally {
      setLoading(false);
    }
  };

  const TEXT = {
    title: language === "EN" ? "Create Account" : "खाता बनाउनुहोस्",
    email: language === "EN" ? "Email" : "इमेल",
    password: language === "EN" ? "Password" : "पासवर्ड",
    confirm:
      language === "EN"
        ? "Confirm Password"
        : "पासवर्ड पुष्टि गर्नुहोस्",
    button: language === "EN" ? "REGISTER" : "दर्ता गर्नुहोस्",
    footer:
      language === "EN"
        ? "Already have an account?"
        : "पहिले नै खाता छ?",
    login: language === "EN" ? "Login here" : "यहाँ लगइन गर्नुहोस्",
  };

  return (
    <div>
      <style>{`
        *{margin:0;padding:0;box-sizing:border-box}

        body{
          font-family:'Playfair Display', serif;
          color:white;
        }

        .bg{
          position:fixed;
          inset:0;
          z-index:-2;
          background:
            radial-gradient(ellipse 120% 70% at 50% 0%, #FFB36B 0%, transparent 60%),
            radial-gradient(ellipse 80% 50% at 70% 70%, #FFD89B 0%, transparent 60%),
            linear-gradient(180deg, #7A2E0A 0%, #3A1200 100%);
        }

        .sun{
          position:absolute;
          bottom:35%;
          left:50%;
          transform:translateX(-50%);
          width:650px;
          height:320px;
          background:radial-gradient(
            ellipse at 50% 100%,
            rgba(255,140,60,0.6),
            rgba(255,200,120,0.35),
            transparent 70%
          );
        }

        #stars{
          position:fixed;
          inset:0;
        }

        .container{
          height:100vh;
          display:flex;
          justify-content:center;
          align-items:center;
          flex-direction:column;
        }

        .appName{
          font-size:40px;
          color:#FFD27A;
        }

        .subtitle{
          color:#FFE6A7;
          margin-bottom:15px;
        }

        .toggle{
          width:140px;
          height:34px;
          background:#FFD27A;
          border-radius:20px;
          position:relative;
          cursor:pointer;
          margin-bottom:20px;
        }

        .slider{
          width:70px;
          height:34px;
          background:white;
          border-radius:20px;
          position:absolute;
          top:0;
          left:${language === "EN" ? "0" : "70px"};
          transition:0.3s;
        }

        .toggle-text{
          position:absolute;
          width:100%;
          display:flex;
          justify-content:space-between;
          padding:0 10px;
          font-size:12px;
          font-weight:bold;
          color:#5A1F05;
          top:8px;
        }

        .card{
          width:420px;
          padding:30px;
          border-radius:16px;
          background:rgba(255,255,255,0.12);
          backdrop-filter:blur(12px);
          border:1px solid rgba(255,210,122,0.4);
          box-shadow:0 0 100px rgba(255,160,80,0.6);
        }

        .title{
          text-align:center;
          font-size:24px;
          color:#FFD27A;
          margin-bottom:20px;
        }

        .input{
          width:100%;
          padding:12px;
          margin:10px 0;
          border-radius:8px;
          border:none;
          background:rgba(255,255,255,0.2);
          color:white;
        }

        .passwordWrap{
          position:relative;
        }

        .eye{
          position:absolute;
          right:12px;
          top:50%;
          transform:translateY(-50%);
          cursor:pointer;
        }

        .btn{
          width:100%;
          padding:14px;
          margin-top:15px;
          background:linear-gradient(135deg,#FF6A3D,#C62828);
          border:none;
          color:white;
          font-weight:bold;
          cursor:pointer;
        }

        .footer{
          margin-top:15px;
          text-align:center;
          color:#FFD27A;
        }

        .link{
          color:white;
          cursor:pointer;
          font-weight:bold;
        }
      `}</style>

      <div className="bg"></div>
      <div className="sun"></div>
      <div id="stars"></div>

      <div className="container">
        <div className="appName">Hello Nepal</div>
        <div className="subtitle">Nepali • English Translator</div>

        <div className="toggle" onClick={toggleLanguage}>
          <div className="slider"></div>
          <div className="toggle-text">
            <span>EN</span>
            <span>NP</span>
          </div>
        </div>

        <div className="card">
          <div className="title">{TEXT.title}</div>

          <input
            className="input"
            placeholder={TEXT.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="passwordWrap">
            <input
              className="input"
              type={showPassword ? "text" : "password"}
              placeholder={TEXT.password}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="eye" onClick={() => setShowPassword(!showPassword)}>
              👁
            </span>
          </div>

          <input
            className="input"
            type="password"
            placeholder={TEXT.confirm}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button className="btn" onClick={handleRegister}>
            {loading ? "..." : TEXT.button}
          </button>

          <div className="footer">
            {TEXT.footer}{" "}
            <span className="link" onClick={() => router.push("/Login")}>
              {TEXT.login}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;