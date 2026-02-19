# 🎬 YouTube Clone

A pixel-perfect YouTube clone built with React and Tailwind CSS, powered by the YouTube Data API v3.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)

## ✨ Features

- **🏠 Homepage** — Category filters, infinite scroll, trending video cards with channel avatars
- **🔍 Search** — Functional search bar with YouTube-style horizontal result cards
- **▶️ Video Player** — Embedded player with like/dislike, share, subscribe, expandable description & related videos
- **📜 Watch History** — Stored in localStorage, grouped by date, with search & clear functionality
- **📌 Sidebar** — Expandable/collapsible with subscriptions, explore, and more from YouTube sections
- **📱 Responsive** — Fully responsive layout across all screen sizes

## 🛠️ Tech Stack

| Technology              | Purpose                 |
| ----------------------- | ----------------------- |
| **React 19**            | UI library              |
| **Tailwind CSS 4**      | Utility-first styling   |
| **Vite 7**              | Build tool & dev server |
| **React Router DOM 7**  | Client-side routing     |
| **React Icons**         | Icon library            |
| **YouTube Data API v3** | Video data fetching     |

## 📁 Project Structure

```
src/
├── components/
│   ├── Header.jsx        # Top navigation bar with search
│   └── Sidebar.jsx       # Collapsible sidebar navigation
├── pages/
│   ├── HomePage.jsx      # Homepage with category filters & infinite scroll
│   ├── SearchPage.jsx    # Search results page
│   ├── WatchPage.jsx     # Video player with details & related videos
│   └── HistoryPage.jsx   # Watch history from localStorage
├── App.jsx               # Root component with routing
├── main.jsx              # Entry point
└── index.css             # Global styles & Tailwind import
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- YouTube Data API v3 key ([Get one here](https://console.cloud.google.com/apis/library/youtube.googleapis.com))

### Installation

```bash
# Clone the repository
git clone https://github.com/ghushitkumarchutia/YouTube.git
cd YouTube

# Install dependencies
npm install

# Create .env file and add your API key
echo "VITE_RAPID_API_KEY=your_youtube_api_key" > .env

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

## 📸 Pages Overview

| Page              | Description                                        |
| ----------------- | -------------------------------------------------- |
| `/`               | Homepage with trending videos & category filters   |
| `/search?q=query` | Search results with horizontal video cards         |
| `/watch/:videoId` | Video player with details & related videos sidebar |
| `/history`        | Watch history stored in localStorage               |

## 📄 License

This project is for educational purposes only. YouTube is a trademark of Google LLC.
