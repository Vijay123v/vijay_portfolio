# Boggula Vijay Simha Reddy — Interactive 3D Portfolio

A personal portfolio website for **Boggula Vijay Simha Reddy** (Computer Science Engineering Graduate, Developer & Data Analyst), featuring an **interactive 3D photogrammetric facial point cloud with 360-degree rotation and halftone face reveal**.

Designed specifically for **HR professionals, recruiters, and hiring managers**.

---

## 🌟 Key Highlights & Features

1. **Interactive 3D Face Reveal Hero**:
   - **Clickable 3D Starter Particle**: Visitors begin by clicking the pulsing 3D particle orb to trigger the fly-in assembly.
   - **Authentic 3D Head Model**: Reconstructed from authentic front-facing and 90-degree profile reference photographs using photogrammetry into a dense point cloud (`dots.bin`).
   - **360-Degree Mouse Drag & Touch Rotation**: Drag with the mouse or swipe on mobile to rotate the head freely around all 360 degrees.
   - **Studio 3-Point Lighting & Cursor Hover Glow**: Highlights the model as your cursor moves across the face; softly relaxes when moving away.
   - **Halftone Photorealistic Dissolve**: Click **"Reveal Real Face"** to trigger a smooth circle wipe revealing Vijay's real face cutout portrait (`photo-cutout.png`).
   - **Turntable Auto-Spin Mode**: One-click 360° continuous turntable rotation showcase.
   - **3D Asset & Calibration Inspector Modal**: Recruiter-accessible modal presenting the multi-angle surface mesh (`mesh_views.png`), 12-step reconstruction pipeline (`step12_sheet.png`), point cloud views (`dots_views.png`), and alignment overlay (`align_overlay.png`).

2. **Professional Introduction & Dynamic Titles**:
   - High-contrast typography with dynamic typewriter switching between **Developer**, **Data Analyst**, **Machine Learning Practitioner**, and **Full-Stack Web Engineer**.
   - Background typographic relief dynamically cycling between `"DEVELOPER"` and `"DATA ANALYST"`.
   - Prominent CTAs: *View My Projects*, *Download Official Resume*, and *Interactive Resume Preview*.

3. **About Me Section**:
   - Highlights Computer Science Engineering background from Malla Reddy Engineering College, Hyderabad (GPA: 7.13 / 10).
   - 4 Core Pillars: Data Analytics & BI, Machine Learning & AI, Full-Stack Web Development, and Database Management.

4. **Categorized Technical Skills**:
   - **Programming Languages**: Python (Advanced), JavaScript (Proficient)
   - **Web Development**: HTML5, CSS3, JavaScript
   - **Data Analytics & Machine Learning**: Machine Learning, Deep Learning, Pandas, NumPy, Scikit-learn, Data Visualization
   - **Database Management**: MySQL, SQL
   - **Business Intelligence & Tools**: Power BI, Microsoft Excel, Git, GitHub
   - *No fabricated proficiency percentages* — clean competence tags and glowing hover interactions.

5. **Work Experience**:
   - Modern timeline design showcasing internship as **Machine Learning Intern** (*Automated Detecting Spammers in Social Media*, May 2023 – June 2023).
   - Detailed accomplishments: ML spam detection pipeline, SQL data mining, pattern recognition, and reducing false-positive rates.

6. **Featured Projects with Live Interactive Simulators**:
   - **Project 1: Water Quality Prediction Using Machine Learning**:
     - Technologies: Python, Scikit-learn, Pandas, Flask, MySQL, HTML, CSS, JavaScript.
     - *Includes interactive in-page Potability Predictor Simulator* (tweak pH, Hardness, Chloramines, Turbidity sliders for real-time Random Forest predictions!).
   - **Project 2: Detection of Deepfake Videos Using Long Distance Attention**:
     - Technologies: Python, Deep Learning, Attention Mechanism, MySQL, HTML, CSS, JavaScript.
     - *Includes interactive Attention Heatmap Inspector* (toggle temporal frames and inspect attention heatmaps over facial manipulation regions).

7. **Education & Certifications**:
   - **B.Tech CSE (2021 – 2025)** at Malla Reddy Engineering College, Hyderabad (GPA: 7.13 / 10).
   - **MS SQL Server** – Intellipaat
   - **Data Analytics** – Accenture (Virtual Experience)
   - **Python Programming** – Tutors Campus

8. **Recruiter-Friendly Resume Center**:
   - Direct download button for `Boggula_Vijay_Simha_Reddy_Resume.pdf`.
   - In-app interactive preview modal featuring ATS structured sheet and PDF embed.

9. **Working Contact Section**:
   - Direct contact links: Email (`vijaysimhareddy.121@gmail.com`), Calling (`+91 83415 82935`), LinkedIn, GitHub.
   - Working contact form with validation, Formspree submission handling, and automated mailto client fallback.

---

## 📁 Project Structure

```text
├── index.html                           # Main portfolio landing page
├── Boggula_Vijay_Simha_Reddy_Resume.pdf # Authentic PDF Resume
├── dots.bin                             # 3D binary point cloud geometry (DOT1)
├── photo-cutout.png                     # High-res authentic reference portrait
├── Anton.woff2                          # Typographic display font
├── step12_sheet.png                     # 12-step 3D reconstruction pipeline
├── mesh_views.png                       # Multi-angle 3D polygonal mesh
├── dots_views.png                       # Front, 45°, 90° point cloud views
├── align_overlay.png                    # 2D-to-3D facial alignment overlay
├── css/
│   └── styles.css                       # Design system, glassmorphism, responsive styles
├── js/
│   ├── three-core.min.js                # Three.js r187 WebGL rendering engine
│   ├── assets-fallback.js               # Resilient base64 fallback for offline file:// loading
│   ├── portrait3d.js                    # 3D head model controller (360° drag, reveal, shaders)
│   └── main.js                          # Typewriter, interactive simulators, modals, contact form
├── vercel.json                          # Vercel deployment configuration & cache headers
├── netlify.toml                         # Netlify deployment configuration
├── package.json                         # Node scripts for local development
└── README.md                            # Documentation
```

---

## 🚀 Local Development & Preview

### Option A: Using Node.js (Recommended)
```bash
# Run local dev server with npx serve
npm start
# OR
npx serve . -l 3000
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Option B: Using Python
```bash
python -m http.server 8000
```
Open [http://localhost:8000](http://localhost:8000) in your browser.

### Option C: Direct File Explorer Opening
Double-click `index.html`. The built-in `assets-fallback.js` automatically detects `file://` protocol and falls back to embedded assets so the 3D model loads without CORS restrictions.

---

## ☁️ Deployment Instructions

### Deploy to Vercel (Recommended)
1. Install Vercel CLI (optional) or push to GitHub:
   ```bash
   npm i -g vercel
   vercel
   ```
2. Or import the repository into the **Vercel Dashboard**:
   - Framework Preset: **Other**
   - Root Directory: `./`
   - Build Command: *(Leave blank)*
   - Output Directory: `./`
   - Click **Deploy**.

The included `vercel.json` automatically sets long-term immutable caching for `dots.bin`, `photo-cutout.png`, `Anton.woff2`, and `Boggula_Vijay_Simha_Reddy_Resume.pdf`.

---

### Deploy to Netlify
1. Drag and drop the folder into **Netlify Drop** ([app.netlify.com/drop](https://app.netlify.com/drop)).
2. Or deploy via Netlify CLI:
   ```bash
   npm i -g netlify-cli
   netlify deploy --prod --dir=.
   ```
The included `netlify.toml` handles all MIME types and security headers.

---

### Deploy to GitHub Pages
1. Push this repository to GitHub.
2. In your repository, go to **Settings** > **Pages**.
3. Under **Build and deployment** > **Branch**, select `main` (or `master`) and `/ (root)`.
4. Click **Save**. Your site will be live within 1 minute!

---

## 👤 Candidate Contact & Socials

- **Candidate**: Boggula Vijay Simha Reddy
- **Email**: [vijaysimhareddy.121@gmail.com](mailto:vijaysimhareddy.121@gmail.com)
- **Phone**: [+91 83415 82935](tel:+918341582935)
- **LinkedIn**: [linkedin.com/in/boggula-vijay-simha-reddy-1895b91a7](https://linkedin.com/in/boggula-vijay-simha-reddy-1895b91a7)
- **GitHub**: [github.com/Vijay123v](https://github.com/Vijay123v)
