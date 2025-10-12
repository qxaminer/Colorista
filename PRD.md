# Colorista MVP - Product Requirements Document

## Executive Summary

Colorista is a computer vision-powered mobile-first Progressive Web App (PWA) that helps artists match colors from artwork to their personal art material collections. The MVP focuses on colored pencil matching using AI-powered color analysis and an intuitive two-step workflow.

## Product Vision

**Mission**: Democratize color matching for artists by providing accurate, personalized color recommendations based on their actual art supplies.

**Vision**: To become the essential tool for artists who want to recreate colors accurately using the materials they already own.

## Target Users

### Primary Users
- **Hobby Artists** (Age 16-45): Weekend painters, sketch artists, adult coloring enthusiasts
- **Art Students** (Age 14-25): Learning color theory and technique
- **Professional Illustrators** (Age 25-45): Working artists needing efficient color matching

### User Personas

**"Sarah the Weekend Artist"**
- Age: 32, Marketing Professional
- Has a collection of Prismacolor pencils from art classes
- Wants to recreate Pinterest inspiration photos
- Frustrated by color matching guesswork
- Uses mobile device primarily, limited art knowledge

**"Jake the Art Student"**
- Age 19, Art School Student
- Learning color theory and realistic drawing
- Budget-conscious, wants to maximize existing supplies
- Tech-savvy, appreciates visual feedback and education

## Problem Statement

Artists struggle to accurately match colors from reference images to their personal art supply collections, leading to:
- Wasted time through trial and error
- Frustration with inaccurate color reproduction
- Inefficient use of existing art supplies
- Barriers to artistic confidence and progression

## Solution Overview

Colorista provides a simple two-step process:
1. **Catalog Materials**: Upload photo of colored pencils to build personal color database
2. **Match Artwork**: Upload reference image to receive ranked pencil recommendations with visual guidance

## Core Features (MVP)

### 1. Material Detection & Cataloging
**User Story**: As an artist, I want to quickly catalog my colored pencil collection so the app knows what materials I have available.

**Acceptance Criteria**:
- [TESTABLE] Upload photo of pencil collection via camera or file selector
  → Playwright: Verify file input accepts .jpg/.png, rejects invalid formats
  → Playwright: Test camera access permission flow on mobile
  
- [TESTABLE] Computer vision identifies individual pencil colors
  → Playwright: Upload test image, verify detection completes within 5s
  → Playwright: Screenshot results, compare to baseline
  → Playwright: Validate at least 85% of pencils detected correctly
  
- [TESTABLE] System matches detected colors to Prismacolor database
  → Playwright: Verify each detected color has a Prismacolor match
  → Playwright: Validate match confidence is displayed as percentage
  
- [TESTABLE] Displays confirmation of detected pencils with names/numbers
  → Playwright: Assert presence of pencil cards with correct data structure
  → Playwright: Screenshot confirmation screen for visual regression
  → Playwright: Verify pencil numbers/names are readable (accessibility)
  
- [TESTABLE] Allows manual editing of detected collection
  → Playwright: Test add/remove pencil functionality
  → Playwright: Verify changes persist in IndexedDB

**Technical Requirements**:
- CV color detection with 85%+ accuracy on well-lit photos
- Pre-built database of major pencil brands (Prismacolor priority)
- Handles 12-72 pencil collections
- Works in varied lighting conditions

### 2. Artwork Color Analysis
**User Story**: As an artist, I want to upload reference artwork and see which of MY pencils best match the colors.

**Acceptance Criteria**:
- [TESTABLE] Upload reference image via camera or file selector
  → Playwright: Verify multiple image formats supported (JPG, PNG, HEIC)
  → Playwright: Test file size validation (10MB limit)
  
- [TESTABLE] Extracts dominant colors from artwork
  → Playwright: Upload test artwork, verify color extraction completes
  → Playwright: Compare extracted colors to expected output (JSON baseline)
  
- [TESTABLE] Ranks user's pencils by color matching accuracy
  → Playwright: Verify ranking algorithm returns top 5 matches
  → Playwright: Validate matches are sorted by accuracy (highest first)
  
- [TESTABLE] Shows top 3-5 recommendations with confidence percentages
  → Playwright: Assert recommendation cards display correctly
  → Playwright: Verify percentages are between 60-100%
  → Playwright: Screenshot recommendation layout
  
- [TESTABLE] Displays color swatches with pencil names/numbers
  → Playwright: Verify swatch colors match extracted colors visually
  → Playwright: Check accessibility contrast ratios

**Technical Requirements**:
- Color extraction using HSL/LAB color space analysis
- Delta-E color distance calculations for accurate matching
- Handles various image formats (JPG, PNG, HEIC)
- Processes images up to 10MB efficiently

### 3. Visual Color Mapping
**User Story**: As an artist, I want visual guidance on where to use each recommended pencil in my artwork.

**Acceptance Criteria**:
- [TESTABLE] Interactive color wheel showing dominant hue analysis
  → Playwright: Verify color wheel renders within 2 seconds
  → Playwright: Test color wheel rotation to dominant hue
  → Playwright: Validate 60fps animation performance
  
- [TESTABLE] Overlay markers on artwork indicating color zones
  → Playwright: Screenshot overlay with markers
  → Playwright: Verify marker positions correspond to color regions
  
- [TESTABLE] Real-time needle pointing to dominant color on color wheel
  → Playwright: Verify needle rotates smoothly to correct hue angle
  → Playwright: Test multiple images, validate needle accuracy
  
- [TESTABLE] Visual representation of user's available pencils on wheel
  → Playwright: Verify user pencils appear as markers on wheel
  → Playwright: Screenshot complete color wheel state

**Technical Requirements**:
- p5.js integration for smooth color wheel animation
- Real-time rendering with 60fps performance
- Responsive design for mobile and desktop
- Accessible color contrast ratios

### 4. Progressive Web App Foundation
**User Story**: As a mobile user, I want to install and use the app offline like a native app.

**Acceptance Criteria**:
- [TESTABLE] Installable on mobile home screen
  → Playwright: Verify PWA manifest is valid
  → Playwright: Test install prompt appears (mobile only)
  → Playwright: Simulate PWA installation flow
  
- [TESTABLE] Works offline for previously analyzed images
  → Playwright: Test offline mode by disconnecting network
  → Playwright: Verify cached images load without network
  → Playwright: Test service worker serves cached assets
  
- [TESTABLE] Fast loading with service worker caching
  → Playwright: Measure initial load time (<3s target)
  → Playwright: Verify subsequent loads use cached assets
  
- [TESTABLE] Native app-like navigation and gestures
  → Playwright: Test swipe gestures on mobile
  → Playwright: Verify back button navigation works

**Technical Requirements**:
- PWA manifest with proper icons and metadata
- Service worker for offline functionality
- IndexedDB for local data storage
- Sub-3-second initial load time

## Technical Architecture

### Frontend Stack
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript for type safety
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: React Context + hooks
- **Data Visualization**: p5.js for color wheel
- **PWA**: next-pwa for service worker management

### Computer Vision
- **Color Detection**: Canvas API + Web Workers for performance
- **Color Space**: HSL/LAB for perceptual accuracy
- **Matching Algorithm**: Delta-E 2000 for human-perceived color differences
- **Image Processing**: Client-side for privacy and speed

### Data Storage
- **Local Database**: IndexedDB via Dexie.js
- **Schema**:
  - Projects (user sessions)
  - Colors (extracted color data)
  - UserPencils (personal collection)
  - CachedImages (offline support)

### Performance Requirements
- **Initial Load**: <3 seconds on 3G
- **Color Analysis**: <5 seconds for typical images
- **PWA Install**: One-tap installation flow
- **Offline Support**: Core functionality available without network

## Development Workflow with Playwright

### Daily Development Cycle
```bash
# Morning: Start work
npm run dev                    # Local server
claude chat                    # Claude CLI ready

# During development
> "Add color temperature analysis feature"
[Claude generates code]
# Copy to Cursor, integrate, test manually

# Before commit
> "Run Playwright tests for color analysis"
[Playwright executes, Claude reviews results]

# If tests pass
git commit -m "Add color temperature"
vercel --prod                  # Deploy

# If tests fail
> "Analyze failed test screenshots"
[Claude identifies issue, suggests fix]
```

### Feature Development with Testing
1. **Design** (Claude CLI): "Create PRD for new feature"
2. **Build** (Cursor): Implement feature locally
3. **Test Manually**: Verify in browser
4. **Automate Test** (Claude CLI + Playwright MCP):
   ```
   > "Create Playwright test for [feature]"
   ```
5. **Refine** (Claude CLI): Debug based on test results
6. **Deploy** (Vercel): Ship when tests pass

### Pre-Deployment Checklist
- [ ] All Playwright tests passing
- [ ] No visual regressions detected
- [ ] Performance metrics within targets
- [ ] Cross-browser tests complete
- [ ] Lighthouse score >90
- [ ] Manual QA on real devices (iOS + Android)

## Quality Assurance & Testing Strategy

### Automated Testing Approach
- **Framework**: Playwright for end-to-end testing
- **Coverage Target**: 80% of critical user flows
- **Execution**: Local development + pre-deployment validation
- **Integration**: Claude CLI with Playwright MCP for AI-assisted testing

### Test Pyramid
1. **Unit Tests** (Jest): Color algorithms, utility functions
2. **Integration Tests** (Playwright): User workflows, component interactions
3. **Visual Regression** (Playwright): UI consistency across browsers
4. **Performance Tests** (Lighthouse + Playwright): Load times, responsiveness

### Critical Test Scenarios

#### Material Detection Flow
**Test ID**: TC-001
```typescript
test('Material detection flow', async ({ page }) => {
  // Navigate to pencil upload
  await page.goto('/upload-pencils');
  
  // Upload test image
  await page.setInputFiles('input[type="file"]', 'test-data/colored-pencils-12.jpg');
  
  // Verify CV detects pencils within 5 seconds
  await expect(page.locator('.detection-results')).toBeVisible({ timeout: 5000 });
  
  // Confirm Prismacolor matches display correctly
  const pencilCards = page.locator('.pencil-card');
  await expect(pencilCards).toHaveCount(12, { timeout: 10000 });
  
  // Screenshot results for visual regression
  await page.screenshot({ path: 'test-results/material-detection.png' });
});
```

#### Artwork Analysis Flow
**Test ID**: TC-002
```typescript
test('Artwork analysis flow', async ({ page }) => {
  // Navigate to artwork upload
  await page.goto('/analyze-artwork');
  
  // Upload reference image
  await page.setInputFiles('input[type="file"]', 'test-data/artwork-landscape.jpg');
  
  // Verify color wheel animates to dominant hue
  await expect(page.locator('.color-wheel')).toBeVisible();
  await page.waitForTimeout(2000); // Wait for animation
  
  // Confirm top 3 pencil recommendations appear
  const recommendations = page.locator('.recommendation-card');
  await expect(recommendations).toHaveCount(3);
  
  // Validate match percentages are between 60-100%
  const percentages = await recommendations.allTextContents();
  percentages.forEach(text => {
    const match = text.match(/(\d+)%/);
    if (match) {
      const percentage = parseInt(match[1]);
      expect(percentage).toBeGreaterThanOrEqual(60);
      expect(percentage).toBeLessThanOrEqual(100);
    }
  });
  
  // Screenshot color wheel state
  await page.screenshot({ path: 'test-results/artwork-analysis.png' });
});
```

#### Cross-Browser Compatibility
**Test ID**: TC-003
```typescript
// Run TC-001 and TC-002 across multiple browsers
projects: [
  { name: 'chrome', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'safari', use: { ...devices['Desktop Safari'] } },
  { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
  { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
]
```

#### PWA Installation
**Test ID**: TC-004
```typescript
test('PWA installation flow', async ({ page, context }) => {
  // Navigate to app
  await page.goto('/');
  
  // Verify service worker registers
  const swStatus = await page.evaluate(() => 
    navigator.serviceWorker.ready.then(reg => reg.active?.state)
  );
  expect(swStatus).toBe('activated');
  
  // Test offline functionality
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('body')).toBeVisible(); // App still loads
  
  // Verify service worker caches correctly
  const cachedAssets = await page.evaluate(() => 
    caches.keys().then(keys => keys.length)
  );
  expect(cachedAssets).toBeGreaterThan(0);
});
```

#### Performance Validation
**Test ID**: TC-005
```typescript
test('Performance metrics', async ({ page }) => {
  // Measure initial page load time
  const startTime = Date.now();
  await page.goto('/');
  const loadTime = Date.now() - startTime;
  expect(loadTime).toBeLessThan(3000); // <3s on 3G
  
  // Track color analysis processing time
  await page.setInputFiles('input[type="file"]', 'test-data/artwork-landscape.jpg');
  const analysisStart = Date.now();
  await expect(page.locator('.color-wheel')).toBeVisible();
  const analysisTime = Date.now() - analysisStart;
  expect(analysisTime).toBeLessThan(5000); // <5s analysis
  
  // Validate 60fps during color wheel animation
  const fps = await page.evaluate(() => {
    let frameCount = 0;
    const checkFPS = () => {
      frameCount++;
      requestAnimationFrame(checkFPS);
    };
    checkFPS();
    return new Promise(resolve => {
      setTimeout(() => resolve(frameCount), 1000);
    });
  });
  expect(fps).toBeGreaterThanOrEqual(55); // Allow 5fps variance
});
```

### Automated Testing Workflow

```
Code Change
    ↓
Local Testing (npm run dev)
    ↓
Playwright Test Suite (Claude CLI + MCP)
    ↓
  Pass? → Deploy to Vercel
    ↓
  Fail? → Claude analyzes screenshots + logs
    ↓
Fix Issues → Re-run tests
```

### Test Data Management
- **Sample Images**: `/test-data/images/`
  - `colored-pencils-12.jpg` (ideal lighting)
  - `colored-pencils-72.jpg` (full set)
  - `colored-pencils-dark.jpg` (low light edge case)
  - `artwork-landscape.jpg` (reference photo)
  - `artwork-portrait.jpg` (portrait reference)
- **Expected Outputs**: `/test-data/expected/`
  - JSON files with expected color matches
  - Baseline screenshots for visual regression

### Playwright Configuration
```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'safari', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### CI/CD Integration (Future)
- Pre-deployment test gate on Vercel
- Automated testing on every git push
- Visual regression alerts on UI changes
- Performance regression detection

## User Experience Flow

### Onboarding (First Time User)
1. Welcome screen explaining two-step process
2. Sample data demonstration
3. Install PWA prompt
4. First pencil collection upload

### Core Workflow
1. **Upload Pencils** → Camera/file → CV analysis → Confirmation screen
2. **Upload Artwork** → Camera/file → Color analysis → Results with recommendations
3. **Review Results** → Interactive color wheel + pencil recommendations → Save project

### Success Metrics
- **Technical**: 85% color detection accuracy, <5s analysis time
- **User Engagement**: 70% completion rate for two-step flow
- **Retention**: 40% weekly active users return within 7 days

## Test Coverage Requirements

### Must-Have (MVP Launch Blockers)
- ✅ Happy path: Pencil upload → Artwork analysis → Results display
- ✅ Error handling: Invalid image formats, oversized files
- ✅ Mobile responsiveness: Touch interactions, swipe gestures
- ✅ PWA functionality: Install, offline mode, service worker
- ✅ Cross-browser: Chrome, Safari (iOS), Samsung Internet

### Should-Have (High Priority)
- ⚠️ Edge cases: Extreme lighting, partial pencil visibility
- ⚠️ Performance: Load time under 3G, analysis time validation
- ⚠️ Accessibility: Keyboard navigation, screen reader compatibility
- ⚠️ Visual regression: UI consistency across screen sizes

### Nice-to-Have (Lower Priority)
- 🔵 Load testing: Concurrent users, heavy image processing
- 🔵 Security: XSS prevention, content security policy
- 🔵 Analytics validation: Event tracking accuracy

## Success Criteria

### User Metrics
- **Completion Rate**: 70% users complete full two-step flow
- **Accuracy Satisfaction**: 80% users report "helpful" recommendations
- **Retention**: 40% users return within 7 days
- **Install Rate**: 25% visitors install PWA

### Technical Metrics
- **Performance**: 3s initial load, 5s analysis time
- **Accuracy**: 85% correct pencil detection in good lighting
- **Reliability**: 99.5% uptime, <1% error rate
- **Compatibility**: Works on iOS Safari 14+, Chrome 90+

### Testing & Quality Metrics
- **Test Coverage**: 80% of critical paths covered by Playwright
- **Test Execution Time**: Full suite completes in <5 minutes
- **Flakiness Rate**: <5% test failure rate due to timing issues
- **Visual Regression**: Zero unintended UI changes between releases
- **Cross-Browser Pass Rate**: 95% tests pass across all target browsers

## UI/UX Requirements

### Design System
- **Color Palette**: Blue primary (#3b82f6), green success states, slate neutrals
- **Typography**: Inter font, mobile-optimized sizing
- **Components**: shadcn/ui component library for consistency
- **Responsiveness**: Mobile-first with tablet/desktop optimization

### Accessibility
- **WCAG 2.1 AA** compliance
- **Touch Targets**: Minimum 44px for mobile interaction
- **Screen Readers**: Proper ARIA labels and semantic HTML
- **Color Contrast**: 4.5:1 ratio minimum for text

### Key Screens
1. **Home/Dashboard**: Project overview + quick actions
2. **Pencil Upload**: Camera interface + confirmation
3. **Artwork Analysis**: Upload + real-time progress
4. **Results**: Color wheel + ranked recommendations
5. **Settings**: Collection management + app preferences

## Technical Constraints

### Browser Support (Testing Strategy)

**Primary Support** (Automated Testing Required):
- **iOS**: Safari 14+ 
  → Playwright: Full test suite on iPhone 13 simulator
  → Manual QA: Real device testing for PWA install
  
- **Android**: Chrome 90+
  → Playwright: Full test suite on Pixel 5 simulator
  → Visual regression on Samsung Internet 13+

**Secondary Support** (Smoke Testing):
- **Desktop**: Chrome 90+, Firefox 88+
  → Playwright: Core flows only, screenshot comparison

**Known Limitations** (Documented, Not Tested):
- IE11: Not supported
- Safari <14: Degraded PWA functionality

### Performance Limits
- **Image Size**: 10MB maximum upload
- **Processing Time**: 30-second timeout for analysis
- **Storage**: 50MB IndexedDB quota management
- **Offline**: 7-day cache retention policy

### Privacy & Security
- **No Server Storage**: All processing client-side
- **No Analytics**: Privacy-first approach
- **Camera Permissions**: Explicit user consent required
- **Data Export**: User can export/delete all data

## Risk Mitigation

### Technical Risks
- **Color Accuracy**: Extensive testing with real pencil sets + Playwright validation
- **Performance**: Web Workers for CPU-intensive tasks + automated performance testing
- **Browser Compatibility**: Progressive enhancement strategy + cross-browser Playwright tests

### User Adoption Risks
- **Learning Curve**: Comprehensive onboarding with samples
- **Value Demonstration**: Clear before/after comparisons
- **Mobile Optimization**: Touch-first interface design

### Market Risks
- **Competition**: Focus on personal collection advantage
- **Artist Workflow**: Integration with existing art practices
- **Platform Changes**: PWA provides platform independence

## Dependencies

### External Services
- **CDN**: p5.js for color wheel (fallback available)
- **Fonts**: Google Fonts (with local fallbacks)
- **Icons**: Lucide React (bundled)

### Browser APIs
- **Camera**: MediaDevices.getUserMedia()
- **Storage**: IndexedDB via Dexie
- **Install**: PWA installation APIs
- **Offline**: Service Worker API

## Success Timeline

### Week 1-2: Foundation
- Next.js setup with PWA configuration
- shadcn/ui component integration
- Basic camera capture functionality
- **Playwright setup and initial test scaffolding**

### Week 3-4: Core CV
- Color detection algorithm implementation
- Prismacolor database integration
- Color matching engine (Delta-E)
- **Automated tests for CV accuracy**

### Week 5-6: UI Polish
- Interactive color wheel with p5.js
- Results visualization
- Mobile responsiveness
- **Visual regression testing setup**

### Week 7-8: Testing & Launch
- User testing with real artists
- Performance optimization
- **Full Playwright test suite execution**
- **Cross-browser validation**
- Production deployment

---

*This PRD serves as the foundation for Colorista MVP development, prioritizing core color matching functionality with comprehensive automated testing while establishing a scalable architecture for future enhancements.*
