import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  drift: number;
  phase: number;
}

interface Fish {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  tailPhase: number;
  yPhase: number;
  direction: number; // 1 for right, -1 for left
}

interface Jellyfish {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  pulsePhase: number;
  drift: number;
}

interface Turtle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  flipperPhase: number;
  direction: number;
}

interface Algae {
  x: number;
  height: number;
  segments: number;
  swayPhase: number;
  swaySpeed: number;
}

export type OceanMood = 'calm' | 'stormy' | 'romantic' | 'abyss';

export default function OceanCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [mood, setMood] = useState<OceanMood>('calm');

  const particlesRef = useRef<Particle[]>([]);
  const fishesRef = useRef<Fish[]>([]);
  const jellyfishesRef = useRef<Jellyfish[]>([]);
  const turtlesRef = useRef<Turtle[]>([]);
  const algaeRef = useRef<Algae[]>([]);
  
  // For smooth color transitions
  const bgRef = useRef({ r: 7, g: 11, b: 20 }); // #070B14

  useEffect(() => {
    const handleMoodChange = (e: any) => {
      if (e.detail && e.detail.mood) {
        setMood(e.detail.mood);
      }
    };
    window.addEventListener('oceanMoodChange', handleMoodChange);
    return () => window.removeEventListener('oceanMoodChange', handleMoodChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initEntities();
    };

    const initEntities = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Bubbles
      const bubbleCount = Math.min(60, Math.floor(w / 20));
      particlesRef.current = Array.from({ length: bubbleCount }, () => ({
        x: Math.random() * w,
        y: h + Math.random() * 200,
        size: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.5 + 0.2,
        opacity: Math.random() * 0.4 + 0.1,
        drift: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2,
      }));

      // Fishes
      const fishCount = Math.min(15, Math.floor(w / 100));
      fishesRef.current = Array.from({ length: fishCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * (h - 100),
        size: Math.random() * 4 + 2,
        speed: Math.random() * 0.8 + 0.3,
        opacity: Math.random() * 0.3 + 0.1,
        tailPhase: Math.random() * Math.PI * 2,
        yPhase: Math.random() * Math.PI * 2,
        direction: Math.random() > 0.5 ? 1 : -1,
      }));

      // Jellyfishes
      const jellyCount = Math.min(8, Math.floor(w / 150));
      jellyfishesRef.current = Array.from({ length: jellyCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 8 + 5,
        speed: Math.random() * 0.3 + 0.1,
        opacity: Math.random() * 0.4 + 0.1,
        pulsePhase: Math.random() * Math.PI * 2,
        drift: (Math.random() - 0.5) * 0.2,
      }));

      // Turtles (Rare)
      const turtleCount = Math.min(2, Math.floor(w / 400));
      turtlesRef.current = Array.from({ length: turtleCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * (h - 200) + 100,
        size: Math.random() * 10 + 8,
        speedX: (Math.random() * 0.2 + 0.1) * (Math.random() > 0.5 ? 1 : -1),
        speedY: (Math.random() - 0.5) * 0.1,
        opacity: Math.random() * 0.2 + 0.1,
        flipperPhase: Math.random() * Math.PI * 2,
        direction: 1, // Will be set in loop
      }));

      // Algae (Bottom)
      const algaeCount = Math.floor(w / 30);
      algaeRef.current = Array.from({ length: algaeCount }, (_, i) => ({
        x: i * 30 + (Math.random() * 10 - 5),
        height: Math.random() * 150 + 50,
        segments: Math.floor(Math.random() * 3) + 4,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.001 + 0.0005,
      }));
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = (t: number) => {
      // Mood settings
      let targetBg = { r: 7, g: 11, b: 20 }; // calm
      let speedMult = 1;
      let bubbleColor = "0, 212, 170"; // teal
      let fishColor = "56, 189, 248"; // light blue
      let algaeColor = "0, 150, 100"; // green
      let jellyColor = "124, 58, 237"; // purple

      if (mood === 'stormy') {
        targetBg = { r: 30, g: 5, b: 10 };
        speedMult = 3;
        bubbleColor = "239, 68, 68"; // red
        fishColor = "248, 113, 113";
        algaeColor = "153, 27, 27";
        jellyColor = "220, 38, 38";
      } else if (mood === 'romantic') {
        targetBg = { r: 20, g: 5, b: 15 };
        speedMult = 0.5;
        bubbleColor = "244, 114, 182"; // pink
        fishColor = "251, 113, 133";
        algaeColor = "190, 24, 93";
        jellyColor = "219, 39, 119";
      } else if (mood === 'abyss') {
        targetBg = { r: 2, g: 2, b: 5 };
        speedMult = 0.2;
        bubbleColor = "56, 189, 248";
        fishColor = "14, 165, 233";
        algaeColor = "15, 23, 42";
        jellyColor = "30, 58, 138";
      }

      // Smooth background transition
      bgRef.current.r += (targetBg.r - bgRef.current.r) * 0.01;
      bgRef.current.g += (targetBg.g - bgRef.current.g) * 0.01;
      bgRef.current.b += (targetBg.b - bgRef.current.b) * 0.01;

      // Draw background
      ctx.fillStyle = `rgb(${Math.round(bgRef.current.r)}, ${Math.round(bgRef.current.g)}, ${Math.round(bgRef.current.b)})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Algae
      algaeRef.current.forEach((algae) => {
        ctx.beginPath();
        ctx.moveTo(algae.x, canvas.height);
        let currentX = algae.x;
        let currentY = canvas.height;
        const segmentHeight = algae.height / algae.segments;

        for (let i = 1; i <= algae.segments; i++) {
          const sway = Math.sin(t * algae.swaySpeed * speedMult + algae.swayPhase + i * 0.5) * 10 * (i / algae.segments);
          currentX = algae.x + sway;
          currentY = canvas.height - i * segmentHeight;
          ctx.lineTo(currentX, currentY);
        }
        ctx.strokeStyle = `rgba(${algaeColor}, 0.15)`;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      });

      // Draw Bubbles
      particlesRef.current.forEach((p) => {
        p.y -= p.speed * speedMult;
        p.x += Math.sin(t * 0.001 * speedMult + p.phase) * p.drift * speedMult;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        const alpha = p.y < 100 ? (p.y / 100) * p.opacity : p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${bubbleColor}, ${alpha})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${bubbleColor}, ${alpha * 0.15})`;
        ctx.fill();
      });

      // Draw Fishes
      fishesRef.current.forEach((f) => {
        f.x += f.speed * f.direction * speedMult;
        f.y += Math.sin(t * 0.002 * speedMult + f.yPhase) * 0.2 * speedMult;
        
        if (f.x > canvas.width + 50) f.x = -50;
        if (f.x < -50) f.x = canvas.width + 50;

        ctx.save();
        ctx.translate(f.x, f.y);
        if (f.direction === -1) ctx.scale(-1, 1);

        ctx.fillStyle = `rgba(${fishColor}, ${f.opacity})`;
        // Body
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size * 2, f.size, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tail
        const tailWiggle = Math.sin(t * 0.01 * speedMult + f.tailPhase) * f.size * 0.5;
        ctx.beginPath();
        ctx.moveTo(-f.size * 1.5, 0);
        ctx.lineTo(-f.size * 3, -f.size + tailWiggle);
        ctx.lineTo(-f.size * 3, f.size + tailWiggle);
        ctx.fill();
        
        ctx.restore();
      });

      // Draw Jellyfishes
      jellyfishesRef.current.forEach((j) => {
        j.y -= j.speed * speedMult;
        j.x += Math.sin(t * 0.001 * speedMult + j.pulsePhase) * j.drift * speedMult;
        if (j.y < -50) {
          j.y = canvas.height + 50;
          j.x = Math.random() * canvas.width;
        }

        const pulse = Math.sin(t * 0.003 * speedMult + j.pulsePhase);
        const bellWidth = j.size * 2 + pulse * j.size * 0.3;
        const bellHeight = j.size * 1.5 - pulse * j.size * 0.2;

        ctx.save();
        ctx.translate(j.x, j.y);
        
        // Bell
        ctx.fillStyle = `rgba(${jellyColor}, ${j.opacity})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, bellWidth, bellHeight, 0, Math.PI, 0);
        ctx.bezierCurveTo(bellWidth, bellHeight*0.2, -bellWidth, bellHeight*0.2, -bellWidth, 0);
        ctx.fill();

        // Tentacles
        ctx.strokeStyle = `rgba(${jellyColor}, ${j.opacity * 0.5})`;
        ctx.lineWidth = 1;
        for(let i=-1; i<=1; i+=0.5) {
            ctx.beginPath();
            ctx.moveTo(i * j.size, 0);
            const tLength = j.size * 3;
            const tWiggle = Math.sin(t * 0.002 * speedMult + j.pulsePhase + i) * j.size;
            ctx.quadraticCurveTo(i * j.size + tWiggle, tLength/2, i * j.size - tWiggle, tLength);
            ctx.stroke();
        }

        ctx.restore();
      });

      // Draw Turtles
      turtlesRef.current.forEach((tr) => {
        tr.x += tr.speedX * speedMult;
        tr.y += tr.speedY * speedMult;
        tr.direction = tr.speedX > 0 ? 1 : -1;

        if (tr.x > canvas.width + 100) tr.x = -100;
        if (tr.x < -100) tr.x = canvas.width + 100;
        if (tr.y < 50 || tr.y > canvas.height - 50) tr.speedY *= -1;

        ctx.save();
        ctx.translate(tr.x, tr.y);
        if (tr.direction === -1) ctx.scale(-1, 1);

        const flipperAngle = Math.sin(t * 0.002 * speedMult + tr.flipperPhase) * 0.5;

        ctx.fillStyle = `rgba(${algaeColor}, ${tr.opacity})`;
        // Shell
        ctx.beginPath();
        ctx.ellipse(0, 0, tr.size * 2, tr.size * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Head
        ctx.beginPath();
        ctx.ellipse(tr.size * 2, 0, tr.size * 0.6, tr.size * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Flippers
        ctx.save();
        ctx.rotate(flipperAngle);
        ctx.beginPath();
        ctx.ellipse(0, tr.size, tr.size * 0.8, tr.size * 0.3, Math.PI/4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.rotate(-flipperAngle);
        ctx.beginPath();
        ctx.ellipse(0, -tr.size, tr.size * 0.8, tr.size * 0.3, -Math.PI/4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();
      });

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [mood]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      style={{ opacity: 1 }}
    />
  );
}
