# Seraphim Landing Page Generator

An AI-powered landing page generator for creating SEO-optimized moving company pages for different suburbs.

## Features

- 📍 Generate location-specific landing pages for multiple suburbs
- 🤖 AI-powered content generation using Claude API
- 📝 Custom HTML template support
- 🎨 Logo upload and customization
- 📦 Batch generation of multiple pages
- 👀 Live preview of generated pages
- ⬇️ Download individual or all pages

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
npm install
```

### Running the Application

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## Usage

1. **Upload suburbs.json** (Required)
   - JSON file containing suburb names as keys and nearby areas as values
   - Example format:
   ```json
   {
     "Sandton": ["Morningside", "Bryanston", "Hyde Park"],
     "Rosebank": ["Parktown", "Saxonwold", "Melrose"]
   }
   ```

2. **Upload Logo** (Optional)
   - Upload your business logo image
   - Supported formats: PNG, JPG, SVG, WebP

3. **Upload HTML Template** (Optional)
   - Custom HTML template with placeholders
   - Supported placeholders:
     - `{{SUBURB}}` - Suburb name
     - `{{SUBURB_LOWER}}` - Suburb name in lowercase with dashes
     - `{{BUSINESS_NAME}}` - Business name
     - `{{PHONE}}` - Phone number
     - `{{EMAIL}}` - Email address
     - `{{HERO_HEADLINE}}` - AI-generated headline
     - `{{HERO_SUBHEADING}}` - AI-generated subheading
     - `{{META_DESCRIPTION}}` - SEO meta description
     - `{{ABOUT_SECTION}}` - About section paragraphs
     - `{{TESTIMONIAL_QUOTE}}` - Customer testimonial
     - `{{TESTIMONIAL_AUTHOR}}` - Testimonial author
     - `<!-- NEARBY_AREAS_START -->...<!-- NEARBY_AREAS_END -->` - Nearby areas list

4. **Select Number of Pages**
   - Choose how many pages to generate
   - Options: 5, 10, 20, 50, or all pages

5. **Generate**
   - Click "GENERATE PAGES" to start
   - Watch the progress bar
   - Preview or download generated pages

## API Configuration

**Important:** This app requires an Anthropic API key to generate content. You'll need to configure your API key before the generation will work.

The app uses Claude Sonnet 4 for content generation. Make sure you have:
- An Anthropic API account
- Sufficient API credits
- Proper CORS configuration if running locally

## Technologies Used

- React 18
- Vite
- Lucide React (icons)
- Anthropic Claude API

## License

MIT

## Support

For issues or questions, please open an issue on the GitHub repository.
