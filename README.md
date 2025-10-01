# Colorista - Art Color Matching App

A mobile-first Progressive Web App for matching and analyzing art colors. Built with Next.js 14, TypeScript, Tailwind CSS, and modern web technologies.

## 🎨 Features

### Core Functionality
- **Camera Integration**: Capture photos directly in the app with front/back camera switching
- **Color Analysis**: Extract dominant colors from images using advanced algorithms
- **Color Picker**: Interactive color picker with hex, RGB, and HSL support
- **Palette Generation**: Automatically generate harmonious color palettes
- **Project Management**: Save, organize, and manage your color projects
- **Offline Support**: Full offline functionality with IndexedDB storage

### Progressive Web App
- **Mobile-First Design**: Optimized for phones and tablets
- **PWA Features**: Install to home screen, works offline, push notifications
- **Touch-Optimized**: Gesture support and touch-friendly interface
- **Dark/Light Mode**: System-aware theme switching
- **Safe Areas**: iOS notch and safe area support

### Technical Features
- **Modern Stack**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Offline Storage**: IndexedDB with Dexie.js for complex data management
- **Image Processing**: Client-side image compression and analysis
- **Service Worker**: Automatic caching and offline functionality
- **Responsive Design**: Breakpoints optimized for all devices

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (recommended: 20+)
- npm or yarn
- Modern web browser with camera access

### Installation

1. **Fix npm permissions (if needed):**
   ```bash
   sudo chown -R $(whoami) ~/.npm
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Visit [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
npm run start
```

## 📱 PWA Installation

The app can be installed on mobile devices and desktops:

1. **Mobile (iOS/Android)**: Use the "Add to Home Screen" option in your browser
2. **Desktop**: Click the install button in the address bar
3. **Manual**: Use the install prompt that appears in the app

## 🗂️ Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── layout.tsx      # Root layout with PWA config
│   ├── page.tsx        # Main homepage
│   └── globals.css     # Global styles
├── components/         # React components
│   ├── ui/            # Reusable UI components
│   ├── camera/        # Camera-related components
│   ├── color/         # Color picker and analysis
│   ├── projects/      # Project management
│   ├── providers/     # Context providers
│   └── pwa/           # PWA-specific components
├── hooks/             # Custom React hooks
│   ├── use-camera.ts  # Camera functionality
│   ├── use-database.ts # Database operations
│   └── use-color-analysis.ts # Color analysis
├── lib/               # Utility libraries
│   ├── database.ts    # IndexedDB with Dexie
│   └── utils.ts       # Helper functions
└── types/             # TypeScript type definitions
```

## 🎯 Core Components

### Database Schema (IndexedDB)
- **Projects**: Store user projects with metadata
- **Colors**: Individual color data with analysis
- **ColorDatabase**: Predefined color library
- **CachedImages**: Offline image storage
- **Settings**: User preferences and app settings

### Key Hooks
- `useCamera()`: Camera access and photo capture
- `useColorAnalysis()`: Image color extraction
- `useDatabase()`: Database operations
- `useOnline()`: Network status detection

### UI Components
- Mobile-first responsive design
- Touch-optimized interactions
- Accessibility-compliant
- Dark/light mode support

## 📐 Design System

### Colors
- **Primary**: Purple-based palette for main actions
- **Secondary**: Green-based palette for success states
- **Accent**: Orange-based palette for highlights

### Typography
- **Font**: Inter (system fallback)
- **Scales**: Mobile-optimized text sizes
- **Line Height**: Optimized for readability

### Spacing
- **Touch Targets**: Minimum 44px for accessibility
- **Safe Areas**: iOS notch and safe area support
- **Responsive**: Fluid spacing scales

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file:
```bash
NEXT_PUBLIC_APP_NAME=Colorista
NEXT_PUBLIC_APP_URL=https://yourapp.com
```

### PWA Configuration
Customize `public/manifest.json` for your deployment:
- Update URLs and domains
- Add your app icons
- Configure splash screens

## 📱 Mobile Optimization

### iOS Specific
- Safe area insets for notch support
- Apple Web App meta tags
- Touch callout disabled for better UX

### Android Specific
- Theme color configuration
- Splash screen support
- Navigation bar styling

### Performance
- Image compression and optimization
- Lazy loading for components
- Service worker caching strategies

## 🎨 Color Analysis Features

### Analysis Capabilities
- **Dominant Colors**: Extract most prominent colors
- **Color Temperature**: Warm/cool/neutral detection
- **Brightness & Saturation**: Average image metrics
- **Contrast Analysis**: Color contrast calculations

### Color Harmony
- Complementary colors
- Triadic color schemes
- Analogous colors
- Split-complementary

## 🔄 Offline Support

### Data Synchronization
- Offline-first architecture
- Automatic sync when online
- Conflict resolution strategies
- Queue management for failed requests

### Storage Management
- Automatic cleanup of old data
- Storage quota monitoring
- Image compression for space efficiency

## 🔒 Privacy & Security

### Data Storage
- All data stored locally (IndexedDB)
- No server-side data collection
- User-controlled data export/import
- Automatic data cleanup options

### Permissions
- Camera access only when needed
- No location or personal data collection
- Transparent permission requests

## 🚢 Deployment

### Recommended Platforms
- **Vercel**: Optimized for Next.js apps
- **Netlify**: Great for static deployments
- **GitHub Pages**: Free hosting option

### Build Optimization
- Automatic code splitting
- Image optimization
- PWA asset generation
- Service worker registration

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🔗 Links

- [GitHub Repository](https://github.com/qxaminer/Colorista)
- [Live Demo](https://colorista-app.vercel.app) _(when deployed)_
- [Documentation](./docs/) _(coming soon)_

---

Built with ❤️ using modern web technologies for the best mobile experience.

