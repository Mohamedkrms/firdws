<div align="center">

<img src="https://ik.imagekit.io/ajr/firdaws_header_1772121064513.png" width="300" alt="Home Page Preview">
<img src="https://ik.imagekit.io/ajr/Codemin%20(1).png" width="300" alt="Home Page Preview">

 <br>

# Firdaws - فردوس
### A Comprehensive Islamic Platform for Quran, Sunnah, and Beyond

[![Donate](https://img.shields.io/badge/Donate-Ko--fi-F16061?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/firdws)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Mohamedkrms/firdws)

---

**Firdaws** is a professional, open-source web application designed to serve the global Muslim community. It provides a seamless experience for reading and listening to the Noble Quran, exploring the Sunnah, and accessing a wealth of Islamic knowledge.

[✨ Live Demo](#) | [📖 Wiki](#) | [🤝 Contribute](#)

</div>

## 🌟 Key Features

- **📖 Noble Quran**: Read the full Quran with Uthmani script, translations, and tafsir.
- **🎧 Audio Library**: Listen to over 100 world-renowned reciters in high quality.
- **📜 Sunnah & Hadith**: Browse the Six Books of Hadith (Kutub al-Sittah) with detailed explanations.
- **📚 Islamic Library**: Access classical and modern books on Aqeedah, Fiqh, and Seerah.
- **🎙️ Scholar Lectures**: Thousands of lectures and lessons from senior scholars.
- **📻 24/7 Live Radio**: Continuous broadcasts of Quranic recitations and religious programs.
- **💬 Community Forum**: A space for questions, answers, and knowledge sharing.

## 📸 UI Previews

<div align="center">
  <img src="https://ik.imagekit.io/ajr/2026-02-26%2017.00.34%20localhost%20b1c1e67c599a.jpg" width="800" alt="Home Page Preview">
  <p><i>Home Page: Access all features from a beautiful, intuitive dashboard.</i></p>
  
  <br>

  <img src="https://ik.imagekit.io/ajr/2026-02-26%2017.04.23%20localhost%205e9e91447975.jpg" width="800" alt="Quran Section Preview">
  <p><i>Quran Section: Immersive reading and listening experience with Uthmani script.</i></p>
</div>

## 🚀 How to Use Like a Pro

### 🔍 1. Master the Unified Search
Don't waste time clicking through menus. Use the global search bar to find specific **Ayahs**, **Hadiths**, or **Scholar names** instantly across the entire platform. It supports both Arabic and English queries.

### 🎵 2. Leverage the Global Audio Player
Experience uninterrupted spirituality. Start a recitation or a lecture and continue browsing other sections. The persistent audio player allows you to listen while you read or learn in other parts of the app.

### ⚙️ 3. Personalize Your View
Click on the settings icon to customize your experience. You can switch between light and dark modes, adjust font sizes for comfortable reading, and choose your preferred reciter for the global player.

### 🎓 4. Follow Your Favorite Scholars
Deep dive into Islamic sciences by following specific teachers in the "Scholars" section. You'll find organized series and complete lecture libraries, making it easy to track your progress in a course.

## 🛠️ Environment Setup

Firdaws is a single full-stack **Next.js** app. Copy the environment template and fill in your values:

```bash
cp .env.example .env.local
```

- `MONGO_URI` — MongoDB Atlas connection string (required for persistence).
- `ADMIN_EMAIL` + `NEXT_PUBLIC_ADMIN_EMAIL` — admin access.
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` — optional, enables sign-in.
- `IMAGEKIT_PRIVATE_KEY`, `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`, `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` — optional, enables media upload.
- Leave `NEXT_PUBLIC_API_URL` empty so `/api/*` uses the same domain.

See **[SERVERLESS.md](./SERVERLESS.md)** for the full Vercel + MongoDB Atlas deployment guide.

## 🛠️ Tech Stack

- **Framework**: Next.js (App Router), React 19
- **Frontend**: Tailwind CSS 4, Radix UI, Lucide Icons
- **API**: Next.js Route Handlers (`/api/*`) reusing `backend/app.mjs`
- **Database**: MongoDB Atlas via Mongoose
- **Auth**: Clerk (optional)
- **Deployment**: Vercel (one project, one domain)

## 💻 Local Development

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Mohamedkrms/firdws.git
   cd firdws
   ```

2. **Install and configure**:
   ```bash
   npm install
   cp .env.example .env.local
   ```

3. **Run the app**:
   ```bash
   npm run dev
   ```

4. **Access the app**:
   Open your browser and navigate to `http://localhost:3000`.

## 🤝 Contributing

We welcome contributions from developers, designers, and content creators. Whether it's fixing a bug, adding a new feature, or improving translations, your help is appreciated!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">
  <p>May Allah reward everyone who contributes to or uses this project. 🤲</p>
  <b>Built with ❤️ by <a href="https://github.com/Mohamedkrms">KarmsDev</a></b>
</div>
