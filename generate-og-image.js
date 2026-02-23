// Generate Open Graph image for social media embeds
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function generateOGImage() {
  try {
    // Create a simple gradient background with SVG
    const svg = `
      <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect width="1200" height="630" fill="url(#grad)"/>
        
        <!-- Title -->
        <text x="600" y="200" font-size="80" font-weight="bold" text-anchor="middle" fill="white" font-family="Arial, sans-serif">
          🏙️ Name Places
        </text>
        
        <!-- Subtitle -->
        <text x="600" y="280" font-size="60" text-anchor="middle" fill="white" font-family="Arial, sans-serif">
          Until Failure
        </text>
        
        <!-- Description -->
        <text x="600" y="380" font-size="32" text-anchor="middle" fill="rgba(255,255,255,0.9)" font-family="Arial, sans-serif">
          Name US places under time pressure
        </text>
        
        <!-- CTA -->
        <text x="600" y="480" font-size="28" text-anchor="middle" fill="rgba(255,255,255,0.8)" font-family="Arial, sans-serif">
          Play now and see your score!
        </text>
      </svg>
    `;

    const outputPath = path.join(__dirname, 'public', 'og-image-static.png');
    
    // Convert SVG to PNG
    await sharp(Buffer.from(svg))
      .png()
      .toFile(outputPath);
    
    console.log(`✓ Generated og-image-static.png (${outputPath})`);
  } catch (error) {
    console.error('Error generating OG image:', error);
    process.exit(1);
  }
}

generateOGImage();
