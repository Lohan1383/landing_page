import React, { useState } from 'react';
import { MapPin, Upload, Download, FileText, AlertCircle, Rocket, X } from 'lucide-react';

const SeraphimPageGenerator = () => {
  const [suburbsData, setSuburbsData] = useState(null);
  const [htmlTemplate, setHtmlTemplate] = useState(null);
  const [logoImage, setLogoImage] = useState(null);
  const [numberOfPages, setNumberOfPages] = useState(5);
  const [generatingPages, setGeneratingPages] = useState(false);
  const [generatedPages, setGeneratedPages] = useState([]);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0, suburb: '' });
  const [previewPage, setPreviewPage] = useState(null);

  const config = {
    businessName: 'Seraphim',
    businessType: 'Moving Company',
    phone: '+27 XX XXX XXXX',
    email: 'info@seraphim.co.za'
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        setSuburbsData(data);
        setError(null);
      } catch (err) {
        setError('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleTemplateUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setHtmlTemplate(event.target.result);
      setError(null);
    };
    reader.readAsText(file);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setLogoImage(event.target.result);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const generatePages = async () => {
    if (!suburbsData) {
      setError('Upload suburbs.json first');
      return;
    }

    setGeneratingPages(true);
    setError(null);
    const pages = [];
    const suburbs = Object.keys(suburbsData).filter(s => s !== 'Default');
    const total = Math.min(suburbs.length, numberOfPages);

    setProgress({ current: 0, total, suburb: '' });

    for (let i = 0; i < total; i++) {
      const suburb = suburbs[i];
      const nearbyAreas = suburbsData[suburb];
      setProgress({ current: i + 1, total, suburb });

      try {
        const prompt = `Create SEO landing page content for Seraphim movers in ${suburb}, Gauteng.
Nearby areas: ${nearbyAreas.join(', ')}

Generate JSON with:
- heroHeadline (under 10 words, suburb-specific)
- heroSubheading (one sentence)
- aboutSection (2-3 paragraphs mentioning ${suburb} and nearby areas)
- services (6-7 moving services as array)
- whyChooseUs (4-5 reasons as array)
- testimonial (object with quote and author from ${suburb})
- metaDescription (150-160 chars)

Only mention ${suburb} and its actual nearby areas: ${nearbyAreas.join(', ')}`;

        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 2000,
            messages: [{ role: "user", content: prompt }]
          })
        });

        if (response.ok) {
          const data = await response.json();
          let text = data.content[0].text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
          const content = JSON.parse(text);
          const html = generateHTML(suburb, nearbyAreas, content);

          pages.push({
            suburb,
            filename: `${suburb.toLowerCase().replace(/\s+/g, '-')}-movers.html`,
            html,
            content
          });
        }
      } catch (err) {
        console.error(`Error generating ${suburb}:`, err);
      }
    }

    setGeneratedPages(pages);
    setGeneratingPages(false);
    setProgress({ current: 0, total: 0, suburb: '' });
  };

  const generateHTML = (suburb, nearbyAreas, content) => {
    const suburbLower = suburb.toLowerCase().replace(/\s+/g, '-');

    if (htmlTemplate) {
      let html = htmlTemplate;

      if (logoImage) {
        html = html.replace(/{{LOGO}}/gi, logoImage);
        html = html.replace(/<img[^>]*src=["']logo\.webp["'][^>]*>/gi, `<img src="${logoImage}" alt="Logo" />`);
      }

      const replacements = {
        '{{SUBURB}}': suburb,
        '{{SUBURB_LOWER}}': suburbLower,
        '{{BUSINESS_NAME}}': config.businessName,
        '{{PHONE}}': config.phone,
        '{{EMAIL}}': config.email,
        '{{HERO_HEADLINE}}': content.heroHeadline,
        '{{HERO_SUBHEADING}}': content.heroSubheading,
        '{{META_DESCRIPTION}}': content.metaDescription,
        '{{ABOUT_SECTION}}': content.aboutSection.split('\n\n').map(p => `<p>${p}</p>`).join('\n'),
        '{{TESTIMONIAL_QUOTE}}': content.testimonial?.quote || `Great service!`,
        '{{TESTIMONIAL_AUTHOR}}': content.testimonial?.author || `Customer`
      };

      Object.entries(replacements).forEach(([key, val]) => {
        const regex = new RegExp(key.replace(/[{}]/g, '\\$&'), 'gi');
        html = html.replace(regex, val || '');
      });

      const areasHTML = nearbyAreas.map(a => `<li>${a}</li>`).join('\n');
      html = html.replace(/<!-- NEARBY_AREAS_START -->[\s\S]*?<!-- NEARBY_AREAS_END -->/gi, `<!-- NEARBY_AREAS_START -->\n${areasHTML}\n<!-- NEARBY_AREAS_END -->`);
      html = html.replace(/<ul class="text-\[#333333\]">[\s\S]*?<\/ul>/gi, `<ul class="text-[#333333]">\n${areasHTML}\n</ul>`);
      html = html.replace(/<li>Placeholder Suburb \d+<\/li>/gi, '');
      html = html.replace(/Placeholder Suburb/gi, '');

      return html;
    }

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="${content.metaDescription}">
<title>${content.heroHeadline} | Seraphim</title>
</head>
<body>
<h1>Seraphim Movers - ${suburb}</h1>
<h2>${content.heroHeadline}</h2>
<p>${content.heroSubheading}</p>
${content.aboutSection}
<h3>Nearby Areas:</h3>
<ul>${nearbyAreas.map(a => `<li>${a}</li>`).join('')}</ul>
<h3>Services:</h3>
<ul>${content.services.map(s => `<li>${s}</li>`).join('')}</ul>
<blockquote>"${content.testimonial.quote}" - ${content.testimonial.author}</blockquote>
</body>
</html>`;
  };

  const downloadAll = () => {
    generatedPages.forEach(page => {
      const blob = new Blob([page.html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = page.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  };

  const downloadOne = (page) => {
    const blob = new Blob([page.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = page.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #1F2937 0%, #111827 100%)', fontFamily: 'Roboto, sans-serif', color: '#F9FAFB', padding: '2rem' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>

        {previewPage && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div style={{ background: '#1F2937', borderRadius: '12px', width: '100%', maxWidth: '1400px', height: '90vh', display: 'flex', flexDirection: 'column', border: '1px solid rgba(30,161,219,0.15)' }}>
              <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(30,161,219,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#4AB8E6' }}>{previewPage.suburb}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.65)' }}>{previewPage.filename}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => downloadOne(previewPage)} style={{ background: '#1787B8', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '4px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                    Download
                  </button>
                  <button onClick={() => setPreviewPage(null)} style={{ background: 'transparent', color: '#4AB8E6', padding: '0.75rem 1.5rem', borderRadius: '4px', border: '1.5px solid #4AB8E6', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                    Close
                  </button>
                </div>
              </div>
              <iframe srcDoc={previewPage.html} style={{ flex: 1, width: '100%', border: 'none' }} title="Preview" />
            </div>
          </div>
        )}

        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div style={{ display: 'inline-block', background: 'linear-gradient(135deg, #4AB8E6, #1787B8)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
            <MapPin size={48} color="white" />
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: 700, marginBottom: '1rem', background: 'linear-gradient(135deg, #F9FAFB, #4AB8E6)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            Seraphim Movers
          </h1>
          <h2 style={{ fontSize: '1.5rem', color: '#4AB8E6', fontWeight: 600, marginBottom: '1rem' }}>
            Landing Page Generator
          </h2>
          <p style={{ fontSize: '1.1rem', color: 'rgba(255,255,255,0.65)', maxWidth: '800px', margin: '0 auto' }}>
            Generate SEO-optimized pages with AI
          </p>
        </div>

        {generatedPages.length === 0 ? (
          <div style={{ background: '#1F2937', border: '1px solid rgba(30,161,219,0.08)', borderRadius: '12px', padding: '3rem' }}>
            <h3 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem', color: '#F9FAFB' }}>
              Generate Your Pages
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.75rem' }}>
                  suburbs.json *
                </label>
                <div style={{ border: '2px dashed rgba(30,161,219,0.3)', borderRadius: '8px', padding: '2rem', textAlign: 'center', cursor: 'pointer' }}>
                  <input type="file" accept=".json" onChange={handleFileUpload} style={{ display: 'none' }} id="suburbs" />
                  <label htmlFor="suburbs" style={{ cursor: 'pointer' }}>
                    <Upload size={40} style={{ color: '#4AB8E6', margin: '0 auto 1rem', display: 'block' }} />
                    <p style={{ color: 'rgba(255,255,255,0.65)' }}>Upload JSON</p>
                    {suburbsData && <p style={{ color: '#10B981', marginTop: '1rem', fontWeight: 600 }}>✓ {Object.keys(suburbsData).length} suburbs</p>}
                  </label>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.75rem' }}>
                  Logo (Optional)
                </label>
                <div style={{ border: '2px dashed rgba(30,161,219,0.3)', borderRadius: '8px', padding: '2rem', textAlign: 'center', cursor: 'pointer' }}>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} id="logo" />
                  <label htmlFor="logo" style={{ cursor: 'pointer' }}>
                    <Upload size={40} style={{ color: '#4AB8E6', margin: '0 auto 1rem', display: 'block' }} />
                    <p style={{ color: 'rgba(255,255,255,0.65)' }}>Upload Logo</p>
                    {logoImage && <p style={{ color: '#10B981', marginTop: '1rem', fontWeight: 600 }}>✓ Loaded</p>}
                  </label>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.75rem' }}>
                  Template (Optional)
                </label>
                <div style={{ border: '2px dashed rgba(30,161,219,0.3)', borderRadius: '8px', padding: '2rem', textAlign: 'center', cursor: 'pointer' }}>
                  <input type="file" accept=".html" onChange={handleTemplateUpload} style={{ display: 'none' }} id="template" />
                  <label htmlFor="template" style={{ cursor: 'pointer' }}>
                    <FileText size={40} style={{ color: '#4AB8E6', margin: '0 auto 1rem', display: 'block' }} />
                    <p style={{ color: 'rgba(255,255,255,0.65)' }}>Upload HTML</p>
                    {htmlTemplate && <p style={{ color: '#10B981', marginTop: '1rem', fontWeight: 600 }}>✓ Loaded</p>}
                  </label>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.75rem' }}>
                Number of Pages
              </label>
              <select value={numberOfPages} onChange={(e) => setNumberOfPages(parseInt(e.target.value))} style={{ width: '100%', padding: '1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(30,161,219,0.15)', borderRadius: '4px', color: '#F9FAFB', fontSize: '1rem', cursor: 'pointer' }}>
                <option value={5}>5 pages (~30 sec)</option>
                <option value={10}>10 pages (~1 min)</option>
                <option value={20}>20 pages (~2 min)</option>
                <option value={50}>50 pages (~5 min)</option>
                <option value={95}>All 95 pages (~10 min)</option>
              </select>
            </div>

            {error && (
              <div style={{ padding: '1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <AlertCircle size={20} color="#EF4444" />
                <p style={{ color: '#EF4444' }}>{error}</p>
              </div>
            )}

            {generatingPages && (
              <div style={{ padding: '2rem', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '12px', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                  <div>
                    <h4 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#10B981' }}>Generating...</h4>
                    <p style={{ color: 'rgba(255,255,255,0.65)', marginTop: '0.5rem' }}>
                      Page {progress.current} of {progress.total} - {progress.suburb}
                    </p>
                  </div>
                  <div style={{ fontSize: '2.5rem' }}>🚚</div>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(16,185,129,0.2)', borderRadius: '4px' }}>
                  <div style={{ width: `${(progress.current / progress.total) * 100}%`, height: '100%', background: '#10B981', borderRadius: '4px', transition: 'width 0.3s' }}></div>
                </div>
              </div>
            )}

            <div style={{ textAlign: 'center' }}>
              <button onClick={generatePages} disabled={!suburbsData || generatingPages} style={{ padding: '1rem 3rem', background: !suburbsData || generatingPages ? 'rgba(23,135,184,0.5)' : '#1787B8', border: 'none', color: 'white', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', borderRadius: '4px', cursor: !suburbsData || generatingPages ? 'not-allowed' : 'pointer' }}>
                <Rocket size={20} style={{ display: 'inline', marginRight: '0.75rem', verticalAlign: 'middle' }} />
                {generatingPages ? 'GENERATING...' : 'GENERATE PAGES'}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ background: '#1F2937', border: '1px solid rgba(30,161,219,0.15)', borderRadius: '12px', padding: '2.5rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    ✓ Generated {generatedPages.length} Pages
                  </h3>
                  <p style={{ color: 'rgba(255,255,255,0.65)' }}>Ready to download</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button onClick={downloadAll} style={{ padding: '1rem 2rem', background: '#1787B8', border: 'none', color: 'white', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', borderRadius: '4px', cursor: 'pointer' }}>
                    <Download size={18} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
                    DOWNLOAD ALL
                  </button>
                  <button onClick={() => { setGeneratedPages([]); setSuburbsData(null); setHtmlTemplate(null); setLogoImage(null); }} style={{ padding: '1rem 2rem', background: 'transparent', border: '1.5px solid #4AB8E6', color: '#4AB8E6', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', borderRadius: '4px', cursor: 'pointer' }}>
                    START OVER
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
              {generatedPages.map((page, i) => (
                <div key={i} style={{ background: '#1F2937', border: '1px solid rgba(30,161,219,0.08)', borderRadius: '12px', overflow: 'hidden' }}>
                  <div style={{ background: 'linear-gradient(135deg, #4AB8E6, #1787B8)', padding: '1.5rem' }}>
                    <h4 style={{ color: 'white', fontWeight: 700, fontSize: '1.35rem' }}>{page.suburb}</h4>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.8rem', marginTop: '0.25rem' }}>{page.filename}</p>
                  </div>
                  <div style={{ padding: '2rem' }}>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4AB8E6', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Headline</p>
                      <p style={{ color: 'rgba(255,255,255,0.85)' }}>{page.content.heroHeadline}</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <button onClick={() => setPreviewPage(page)} style={{ width: '100%', background: 'transparent', border: '1.5px solid #4AB8E6', color: '#4AB8E6', padding: '0.75rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', cursor: 'pointer' }}>
                        PREVIEW
                      </button>
                      <button onClick={() => downloadOne(page)} style={{ width: '100%', background: '#1787B8', border: 'none', color: 'white', padding: '0.75rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', cursor: 'pointer' }}>
                        DOWNLOAD
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeraphimPageGenerator;
