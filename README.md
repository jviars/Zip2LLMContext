<div align="center">
  <img src="public/logo.png" alt="Zip2LLMContext Logo" width="200"/>
  
  # Zip2LLMContext
  
  **Transform your projects into AI-ready context in seconds**
  
  [![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
  [![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  
</div>
<img width="1783" height="976" alt="Screenshot 2025-12-17 at 9 56 59 PM" src="https://github.com/user-attachments/assets/c1470937-eb99-4e28-8ea2-cea7c2da0521" />

<img width="1785" height="973" alt="image" src="https://github.com/user-attachments/assets/f203da3c-e4ef-4935-9e1e-44377b6621a7" />

DEMO (May take a while, if no one has recently opened it.): https://zip2llmcontext.onrender.com
---

## 🎯 What is Zip2LLMContext?

Zip2LLMContext is a powerful web application that converts your project files into optimized context formats for Large Language Models (LLMs). Whether you're working with ZIP archives, GitHub repositories, or web content, this tool intelligently processes and formats your data for seamless AI integration.

### ✨ Key Features

- **📦 Multiple Import Methods**
  - Upload ZIP files directly
  - Import from GitHub repositories (with private repo support)
  - Scrape website content
  
- **🤖 AI Model Integration**
  - Real-time pricing from 500+ models via OpenRouter API
  - Dynamic cost estimation based on token count
  - Context budget tracking for model limits
  
- **🎨 Smart Processing**
  - Automatic filtering of node_modules, binaries, and common excludes
  - File type recognition with visual icons
  - Intelligent content extraction and formatting
  
- **📄 Multiple Export Formats**
  - Markdown (GPT, DeepSeek compatible)
  - XML (Claude, Anthropic compatible)
  - One-click copy to clipboard or download
  
- **💻 Modern UI**
  - Dark theme optimized for developers
  - Responsive design
  - Real-time statistics and progress tracking

---

## 🚀 Quick Start

### Docker Deployment (Recommended)

The easiest way to run Zip2LLMContext is using Docker. No need to install dependencies or configure anything!

#### Prerequisites
- [Docker](https://www.docker.com/get-started) installed on your system
- [Docker Compose](https://docs.docker.com/compose/install/) (usually included with Docker Desktop)

#### Run with Docker Compose

```bash
# Clone the repository
git clone https://github.com/yourusername/zip2llmcontext.git
cd zip2llmcontext

# Start the application
docker compose up

# Or run in detached mode
docker compose up -d
```

The application will be available at **http://localhost:5700**

#### Build and Run Manually

```bash
# Build the Docker image
docker build -t zip2llmcontext .

# Run the container
docker run -p 5700:3000 zip2llmcontext
```

#### Stop the Application

```bash
# If running with docker compose
docker compose down

# If running manually
docker stop <container-id>
```

---

### Local Development Setup

If you prefer to run the application locally without Docker:

#### Prerequisites
- [Node.js](https://nodejs.org/) 18.x or higher
- npm or yarn package manager

#### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/zip2llmcontext.git
cd zip2llmcontext

# Install dependencies
npm install

# Run the development server
npm run dev
```

The application will be available at **http://localhost:3000**

#### Build for Production

```bash
# Create an optimized production build
npm run build

# Start the production server
npm start
```

---

## 📖 How to Use

### 1. Import Your Content

**Option A: Upload ZIP File**
- Click the "Upload ZIP" tab
- Drag and drop your project ZIP file or click to browse
- The app automatically filters out unnecessary files

**Option B: Import from GitHub**
- Click the "GitHub" tab
- Enter the repository URL (e.g., `owner/repo` or full URL)
- Optionally add a GitHub token for private repositories
- Click "Import Repository"

**Option C: Scrape Website**
- Click the "Website" tab
- Enter the URL of the webpage
- Click "Scrape Website" to extract clean text content

### 2. Review and Select Files

- Browse the file explorer on the left side
- Check/uncheck files you want to include
- Use "Select All" or "Deselect All" for bulk actions
- View file sizes and token estimates in real-time

### 3. Configure Settings

**AI Model Selection**
- Search for your target AI model
- View pricing information (input/output costs per 1M tokens)
- See accurate cost estimates based on your content

**Output Format**
- Choose between Markdown or XML format
- Markdown: Best for GPT models, DeepSeek
- XML: Optimized for Claude and Anthropic models

**Context Budget**
- Monitor token usage vs. model limits
- Color-coded status indicators (Safe/Warning/Critical)
- Real-time usage percentage

### 4. Export Your Context

- Click **"Copy to Clipboard"** for quick paste into AI chats
- Click **"Download Megafile"** to save as a file
- The output includes all selected files with proper formatting

---

## 🛠️ Technology Stack

- **Framework:** Next.js 15 with React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **UI Components:** shadcn/ui
- **File Processing:** JSZip
- **API Integration:** OpenRouter
- **Containerization:** Docker

---

## 📁 Project Structure

```
zip2llmcontext/
├── app/
│   ├── api/              # API routes for scraping and processing
│   ├── layout.tsx        # Root layout with metadata
│   ├── page.tsx          # Main application page
│   └── globals.css       # Global styles and design tokens
├── components/
│   ├── drop-zone.tsx     # File upload interface
│   ├── file-explorer.tsx # File tree and selection
│   ├── github-import.tsx # GitHub repository importer
│   ├── website-scraper.tsx # Web scraping interface
│   ├── model-selector.tsx  # AI model selection
│   ├── stats-panel.tsx     # Statistics and budget display
│   └── export-panel.tsx    # Export controls
├── lib/
│   ├── zip-processor.ts    # ZIP file processing logic
│   ├── output-generator.tsx # Format generation
│   └── file-icons.ts       # File type icon mapping
├── public/
│   └── logo.png           # Application logo
├── Dockerfile             # Docker configuration
├── compose.yaml           # Docker Compose setup
└── DOCKER.md             # Detailed Docker documentation
```

---

## 🔒 Privacy & Security

- **100% Client-Side Processing:** All ZIP and GitHub file processing happens in your browser
- **No Data Storage:** Files are never uploaded to external servers
- **Secure API Calls:** Website scraping and model pricing use server-side routes to handle CORS
- **Optional GitHub Token:** Only required for private repositories, stored locally in your session

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Made with ❤️ by Joshua Viars**

---

## 🐛 Troubleshooting

### Docker Issues

**Port already in use:**
```bash
# Change the port in compose.yaml or use:
docker compose down
```

**Build fails:**
```bash
# Clear Docker cache and rebuild
docker compose build --no-cache
```

### Local Development Issues

**Module not found:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Port 3000 in use:**
```bash
# Change the port
PORT=3001 npm run dev
```

For more detailed Docker troubleshooting, see [DOCKER.md](DOCKER.md).

---

## 🗺️ Roadmap

- [ ] Support for additional file formats (tar.gz, rar)
- [ ] Batch processing of multiple repositories
- [ ] Custom filtering rules and templates
- [ ] Integration with more AI platforms
- [ ] CLI version for automation
- [ ] Browser extension

---

<div align="center">
  
  **⭐ If you find this project useful, please consider giving it a star!**
  
</div>
