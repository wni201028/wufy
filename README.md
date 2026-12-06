# COUV

**A little cloud, a safe little world.**

A playable, local-first cozy companion built with React 19, TypeScript, Vite, Three.js, and React Three Fiber. No account, API key, external art download, or backend is needed to play.

## Run

```sh
npm ci
npm run dev
```

Open the Vite server on port **5173**. It binds to `0.0.0.0` and accepts the Arena preview host. For production, run `npm run build` and serve `dist/` over HTTPS. HTTPS (or localhost) is required for microphone access and `crypto.randomUUID()`.

## Android APK

An Android Capacitor project, original launcher/splash assets, native Back handling, optional microphone permissions, and native JSON export are included. Run `npm run android:apk` with JDK 21 + Android SDK 36, or use the **Build COUV Android APK** GitHub Actions workflow. See [ANDROID.md](ANDROID.md) for installation, privacy, debug signing, and build details.

## What you can do

- Meet an original, animated 3D cloud in a pastel forest diorama with a pond, flowing waterfall, mushrooms, flowers, drifting sparkles, and emotion-responsive rain/twilight.
- Pet Couv directly or with **P**, offer three little snacks, rest, or share a cloud hug.
- Choose from twelve feelings. Add an optional journal entry or optional voice recording, or share only a feeling.
- Receive a locally composed, feeling- and story-theme-aware letter. Open it, favorite it, and fold it into one of five SVG paper keepsakes.
- Revisit letters and dated journal entries in a monthly mood calendar. Summaries count check-ins, never score feelings.
- Play **Star Catcher, Cloud Puzzle, Flower Garden, Memory Garden, Bubble Pop, Rain Melody, Little Maze, and Breathing Clouds**. Activities award 15 Dewdrops on completion, once per round, without failure states or competitive timers.
- Collect a daily 20-Dewdrop gift, without streaks or penalties.
- Plant and water persistent flowers; preview and equip accessories and a twilight theme using earned Dewdrops.
- Rename Couv, independently adjust music/ambience/effects, choose reduced motion or lower rendering quality, switch to an illustrated 2D sanctuary, export keepsakes, or delete local data.

## Architecture

```text
src/
  App.tsx                          Screen composition and state transitions
  game/
    logic.ts                       Typed save schema, validation, moods, letters
    voice.ts                       Local IndexedDB audio storage
    logic.test.ts                  Pure game/persistence unit tests
  components/
    ForestWorld.tsx                 Lazy-loaded 3D world, character, weather, 2D fallback
    EmotionSystem.tsx               Check-in, optional recording, mood calendar
    AffirmationLetter.tsx          Letter journey and origami collection
    MiniGames.tsx                  Eight independent little activities
    Garden.tsx                     Persistent planting and cosmetic shop/preview
    Profile.tsx                    Name, audio/accessibility, privacy, export/delete
    AudioManager.ts                Gesture-gated procedural Web Audio
    useDialogFocus.ts              Focus management, Escape, modal keyboard trap
  styles.css                       Responsive cozy UI and motion preferences
```

All meshes, paper illustrations, and synthesized audio are made in code. Fonts are bundled locally through Fontsource (DM Sans and DM Serif Display, SIL Open Font License). Icons are Lucide (ISC). There are no runtime CDN, analytics, or AI-service calls.

The 3D bundle loads separately. DPR is capped, low-quality mode reduces shadow resolution and rendering cost, and reduced motion disables world animation. The canvas has an error boundary with an illustrated fallback. UI interactions continue to work without WebGL.

## Save model

A versioned `couv-save` object in `localStorage` holds:

- Name, active feeling, Dewdrops, and the local-calendar date of the last gift.
- Dated `Entry` records: ID, feeling, optional note, and optional local audio ID.
- `Letter` records: ID, date, feeling, message, favorite/folded flags, paper style.
- Planted flowers, owned cosmetics, equipped accessory/theme.
- Audio, motion, 2D, and rendering preferences.

Audio blobs are stored separately in the `couv-voice` IndexedDB database, `notes` object store. Input lengths, save records, balances, cosmetic IDs, dates, and preference ranges are validated when loading. Invalid/unknown save versions start fresh rather than breaking the world. Save failures appear in the header and profile.

### Privacy and limitations

- Stories and recordings never leave the device. Letters are composed from authored mood passages and broad, local story themes (work, learning, relationships, exhaustion). This is **not a remote AI or medical service**, and recordings are **not transcribed**.
- Local saves are **not encrypted**. Someone with access to the same browser profile can potentially read them. Clearing browser data, changing browsers, private browsing, or device loss can remove access to them.
- Export includes journal text, letters, preferences, and game state, **not voice blobs**. There is currently no import/restore UI.
- Voice recording requires browser support, microphone permission, and a secure context. It is capped at two minutes. Text and feeling-only sharing always remain available.
- The 2D fallback is intentionally simpler than the 3D world.
- Real-device frame rates, iOS microphone behavior, and production deployment security still need device/deployment-specific validation.

## Development phases

### Phase 1 — Playable companion: implemented

Original procedural forest/character, emotional check-in, visual mood responses, contextual local letters, opening/folding/favoriting, paper collection, audio, guest persistence, accessibility controls, responsive layout.

### Phase 2 — Gentle daily world: implemented

Monthly history and optional journals/recordings, eight playable activities, daily gifts, earned Dewdrops, persistent flowers, accessories, and theme previews.

### Phase 3 — Service-backed features: deliberately not enabled

This repository does **not** pretend to provide email authentication, account deletion, cross-device synchronization, subscriptions, payment checkout, or real-money purchases. The in-game shop only spends locally earned Dewdrops. The profile explains the local-only boundary.

A production implementation should add:

1. A configured authentication service (e.g. Supabase Auth), verified emails, recovery flows, and optional explicit guest-to-account migration.
2. Per-user journal/letter/progress tables with row-level policies enforcing `auth.uid() = user_id`. A private audio bucket with equivalent storage policies; signed URLs only. Never public journal buckets.
3. Explicit consent before uploading stories or audio, a documented retention policy, conflict-aware sync, export including audio, and a server-side data/account deletion flow.
4. A server-owned catalog and checkout-session endpoint using a payment provider. Authenticate the caller, allowlist product IDs, determine price on the server, verify webhook signatures, and grant entitlements idempotently only from verified payment events. Keep service-role and payment secrets server-side.
5. CSP/security headers suited to the deployment, rate limiting, abuse protection, and deployment/device security review.

Emotional support, existing letters, feelings, and journal access must never depend on payment.

## Verification

```sh
npm test             # 16 Node unit tests
npm run build        # strict TypeScript + production Vite build
```

With the dev server running:

```sh
npm run test:e2e      # headless browser flows
npm run screenshots  # desktop/mobile screenshots in ignored .screenshots/
```

The browser scripts use Playwright with an npm-packaged headless Chromium; the Linux helper extracts its bundled runtime libraries into the system temporary directory. It does not download browsers from external CDNs. Tests exercise daily gift idempotency, complete check-in/letter/favorite/origami flow, calendar history, flower and cosmetic persistence, completion of all eight activities (including solving generated puzzles), microphone recording and local audio deletion, rename/reload, mobile overflow, and browser runtime errors. Generated artifacts and browser binaries are ignored by Git.

```sh
npm run format
```
