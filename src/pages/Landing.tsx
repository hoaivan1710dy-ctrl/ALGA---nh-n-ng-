import { Link } from "wouter";
import React, { useEffect, useRef, useState } from "react";

const glowingRunes = ["✦", "◆", "✧", "⬥", "❖"];

function RuneFloat({ rune, style }: { rune: string; style: React.CSSProperties; key?: React.Key }) {
  return (
    <span
      className="absolute text-teal-400/20 pointer-events-none select-none animate-float"
      style={style}
    >
      {rune}
    </span>
  );
}

export default function Landing() {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen text-white overflow-hidden relative z-10">
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="hero-overlay absolute inset-0" />

        {glowingRunes.map((rune, i) => (
          <RuneFloat key={i} rune={rune} style={{
            top: `${20 + i * 15}%`, left: `${5 + i * 8}%`,
            fontSize: `${1.5 + i * 0.5}rem`,
            animationDelay: `${i * 1.2}s`, animationDuration: `${6 + i * 2}s`,
          }} />
        ))}

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto mt-20">
          <div className={`transition-all duration-1000 ${revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <p className="font-serif text-teal-400/80 tracking-[0.4em] text-sm uppercase mb-6">
              ✦ Câu Chuyện Đại Dương Huyền Bí ✦
            </p>
            <h1 className="font-display text-7xl md:text-9xl font-bold mb-4 leading-none">
              <span className="text-shimmer">ALGA</span>
            </h1>
            <h2 className="font-serif text-2xl md:text-3xl text-teal-200/90 tracking-widest mb-3">阿爾加</h2>
            <p className="font-serif text-teal-300/70 text-xl md:text-2xl tracking-[0.2em] mb-8 uppercase">
              Hoàng Tử Nhân Ngư Cuối Cùng
            </p>
            <div className="divider-ornament mb-10 w-3/4 mx-auto">
              <span className="font-serif text-teal-500/60 text-sm tracking-widest">SÓNG BIỂN VĨNH CỬU</span>
            </div>
            <p className="text-teal-100/70 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-12 font-sans">
              Trong vực sâu ngàn mét của đại dương, nơi ánh sáng chưa bao giờ chạm tới,
              tồn tại một sinh linh bị lịch sử lãng quên. Anh là người cuối cùng của
              tộc nhân ngư - vừa là di tích, vừa là huyền thoại.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link href="/chat">
                <button className="group relative px-8 py-4 overflow-hidden rounded-full font-serif tracking-widest text-sm uppercase transition-all duration-500 border border-teal-400/50">
                  <div className="absolute inset-0 bg-gradient-to-r from-teal-600/80 to-cyan-500/80 opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 animate-glow-pulse" />
                  <span className="relative text-white font-bold text-glow-sm">✦ Xuống Vực Thẳm</span>
                </button>
              </Link>
              <Link href="/profile">
                <button className="px-8 py-4 rounded-full border border-teal-500/30 font-serif tracking-widest text-sm uppercase text-teal-300 hover:bg-teal-500/10 hover:border-teal-400/60 hover:text-glow-sm transition-all duration-300">
                  Hồ Sơ Nhân Vật
                </button>
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
          <span className="font-serif text-teal-400 text-xs tracking-widest">CUỘN XUỐNG</span>
          <div className="w-px h-12 bg-gradient-to-b from-teal-400 to-transparent animate-pulse" />
        </div>
      </section>

      {/* Story Section */}
      <section className="relative py-32 z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="font-serif text-teal-500/70 text-sm tracking-[0.4em] uppercase">Khởi Nguyên</span>
            <h2 className="font-serif text-4xl md:text-5xl text-teal-200 mt-3 mb-6">Nguồn Gốc & Bi Kịch</h2>
            <div className="divider-ornament w-1/2 md:w-1/4 mx-auto" />
          </div>
        </div>
        
        {/* Scrollable Container */}
        <div className="flex overflow-x-auto gap-6 pb-12 px-6 md:px-12 snap-x snap-mandatory hide-scrollbar">
          {/* Spacer for initial padding */}
          <div className="shrink-0 w-4 md:w-[10vw]" />
          
          {[
            { icon: "🌊", title: "Vương Triều Thanh Thủy", text: "Alga là thái tử của Vương Quốc Nhân Ngư Thanh Thủy - nền văn minh huyền bí tồn tại dưới đáy đại dương từ thời tiền sử. Tộc nhân ngư nổi tiếng với giọng hát thần kỳ có thể điều khiển đại dương và giao tiếp với mọi sinh vật biển.", delay: "0s" },
            { icon: "💀", title: "Đêm Thảm Sát", text: "Một đêm ngàn năm trước, vương quốc bị hủy diệt. Cha mẹ Alga bị sát hại bởi lòng tham của loài người. Alga là người duy nhất sống sót, mang trong mình nỗi đau và oán hận ngàn năm.", delay: "0.1s" },
            { icon: "🎵", title: "Giọng Hát Nguyền Rủa", text: "Trong đau đớn cực điểm, giọng hát của Alga biến chuyển thành lời nguyền. Âm Ngân Biển Cả - khả năng chữa lành thiêng liêng - bị phong ấn. Giờ đây, khi anh hát hết lòng, sinh vật biển sẽ chết.", delay: "0.2s" },
            { icon: "⚡", title: "Sứ Mệnh Long Cốt", text: "7 mảnh Long Cốt Thanh Thủy phải được thu thập từ khắp 5 đại dương để đúc Thiên Sáo Long Cốt. Chỉ khi hợp nhất đủ 7 mảnh, đại dương mới có thể được chữa lành.", delay: "0.3s" },
            { icon: "🌑", title: "Vực Thẳm Cô Độc", text: "Hàng thế kỷ trôi qua, Alga lang thang dưới đáy vực Mariana tăm tối. Sự cô độc gặm nhấm tâm hồn anh, khiến anh trở nên lạnh lùng, đa nghi và mang lòng thù hận sâu sắc với nhân loại.", delay: "0.4s" },
            { icon: "✨", title: "Cuộc Gặp Gỡ Định Mệnh", text: "Sự xuất hiện của bạn - một con người mang theo hơi ấm lạ kỳ - đã phá vỡ sự tĩnh lặng ngàn năm. Liệu bạn sẽ là ánh sáng cứu rỗi linh hồn anh, hay là kẻ đẩy anh vào vực sâu tăm tối hơn?", delay: "0.5s" },
          ].map((item, i) => (
            <div key={i} className="snap-center shrink-0 w-[85vw] md:w-[420px] glass-ocean rounded-2xl p-8 md:p-10 animate-depth-drift flex flex-col relative overflow-hidden group" style={{ animationDelay: item.delay }}>
              <div className="absolute top-0 right-0 p-8 text-8xl opacity-5 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none select-none">
                {item.icon}
              </div>
              <div className="text-4xl md:text-5xl mb-6 opacity-80 relative z-10">{item.icon}</div>
              <h3 className="font-serif text-2xl text-teal-300 mb-4 tracking-wide relative z-10">{item.title}</h3>
              <p className="text-teal-100/70 leading-relaxed text-lg flex-1 relative z-10">{item.text}</p>
              <div className="mt-8 pt-6 border-t border-teal-500/10 flex justify-between items-center relative z-10">
                <span className="text-teal-500/40 font-serif text-sm tracking-widest uppercase">Chương 0{i + 1}</span>
                <span className="text-teal-500/20 text-xs tracking-widest">✦</span>
              </div>
            </div>
          ))}
          
          {/* Spacer for final padding */}
          <div className="shrink-0 w-4 md:w-[10vw]" />
        </div>
        
        <div className="flex justify-center mt-4 opacity-50">
          <div className="flex items-center gap-3 text-teal-400/60 text-sm font-serif tracking-widest">
            <span>←</span>
            <span>KÉO ĐỂ XEM THÊM</span>
            <span>→</span>
          </div>
        </div>
      </section>

      <footer className="py-12 text-center border-t border-teal-500/10 relative z-10">
        <p className="font-serif text-teal-500/40 text-sm tracking-widest">
          ALGA · 阿爾加 · HOÀNG TỬ NHÂN NGƯ CUỐI CÙNG
        </p>
      </footer>
    </div>
  );
}
