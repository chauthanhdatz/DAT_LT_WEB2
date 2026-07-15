import React from 'react';
import { Helmet } from 'react-helmet-async';

export default function SEO({ title, description, type = 'website', image, url }) {
  const siteTitle = title ? `${title} | PawFund` : 'PawFund - Nền tảng Nhận Nuôi & Cứu Hộ Động Vật';
  const siteDescription = description || 'PawFund kết nối các trạm cứu hộ động vật với những người yêu thương thú cưng. Cùng chung tay mang lại mái ấm mới cho các bé chó mèo.';
  const siteUrl = url || window.location.href;
  const siteImage = image || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1200'; // Default OG Image

  return (
    <Helmet>
      <title>{siteTitle}</title>
      <meta name="description" content={siteDescription} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={siteUrl} />
      <meta property="og:title" content={siteTitle} />
      <meta property="og:description" content={siteDescription} />
      <meta property="og:image" content={siteImage} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={siteUrl} />
      <meta property="twitter:title" content={siteTitle} />
      <meta property="twitter:description" content={siteDescription} />
      <meta property="twitter:image" content={siteImage} />
    </Helmet>
  );
}
