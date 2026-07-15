import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import heroVideo from '../../../assets/hero-video.mp4';

export default function Home() {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.error("Video autoplay failed:", error);
      });
    }
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-black relative">
      <video
        ref={videoRef}
        src={heroVideo}
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          filter: 'contrast(1.15) saturate(1.2) brightness(0.7)',
          willChange: 'transform',
          transform: 'translateZ(0)'
        }}
        autoPlay
        loop
        muted
        playsInline
      />

      {/* Modern gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-zinc-950/90 pointer-events-none z-0"></div>

      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-4">
        
        <div className="animate-fadeInUp" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white mb-8">
            <Heart size={16} className="text-orange-400 animate-pulse" fill="currentColor" />
            <span className="text-sm font-semibold tracking-wide uppercase">Cứu hộ & Nhận nuôi thú cưng</span>
          </div>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/70 tracking-tight drop-shadow-xl uppercase mx-4 mb-6 animate-fadeInUp" style={{ animationDelay: '0.4s', animationFillMode: 'both' }}>
          PawFund
        </h1>

        <div className="w-24 h-1.5 bg-gradient-to-r from-green-500 to-orange-400 rounded-full mb-8 animate-fadeInUp shadow-[0_0_15px_rgba(34,197,94,0.5)]" style={{ animationDelay: '0.6s', animationFillMode: 'both' }}></div>

        <p className="text-lg md:text-xl font-medium text-gray-200 max-w-2xl leading-relaxed mb-10 animate-fadeInUp" style={{ animationDelay: '0.8s', animationFillMode: 'both' }}>
          Hành động thực tế vì quyền lợi động vật. Cứu trợ y tế khẩn cấp và tìm kiếm mái ấm vĩnh cửu cho những sinh mệnh nhỏ bé bị bỏ rơi.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 animate-fadeInUp" style={{ animationDelay: '1s', animationFillMode: 'both' }}>
          <Link to="/animals" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white rounded-full font-bold text-lg shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transform hover:-translate-y-1 transition-all">
            Tìm thú cưng <ArrowRight size={20} />
          </Link>
          <Link to="/donations" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white rounded-full font-bold text-lg transform hover:-translate-y-1 transition-all">
            Đóng góp quỹ
          </Link>
        </div>
      </div>
    </div>
  );
}