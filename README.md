# Private Messaging App

> A real-time, sleek, and secure private messaging application built with modern web technologies.

![Gatekeeper Login Recording](./assets/demo.webp)

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Local Development Setup](#local-development-setup)
- [Screenshots & Demos](#screenshots--demos)

## 🚀 Overview
The Private Messaging App is a lightweight, real-time chat application featuring anonymous authentication via a "Gatekeeper" challenge-response system. Only users with the secret answer can access the chat rooms.

## ✨ Features
- **Anonymous Authentication**: Secure access to the app through a challenge phrase (`PWA_LITE_2026`).
- **Real-Time Database Interaction**: Messages are synchronized instantly across all connected clients.
- **Modern UI/UX**: Built with Tailwind CSS and Framer Motion for smooth, glassmorphism-inspired design.
- **Stickers and Emojis**: Enrich conversations with built-in sticker support.

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Client [Frontend App]
        subgraph React [React Components]
            App[App Entry]
            Store[Zustand Store]
            Gate[Gatekeeper / ChallengeResponse]
            Chat[ChatWindow]
            Msg[MessageBubble]
            Input[InputBar]
            Sticker[StickerPicker]
        end
    end
    
    subgraph Backend [Supabase]
        Auth[Authentication]
        DB[(PostgreSQL Database)]
        Realtime[Real-time Subscriptions]
    end

    App -->|reads/writes state| Store
    App -->|if unauthenticated| Gate
    App -->|if authenticated| Chat
    
    Gate -->|signInAnonymously| Auth
    Chat -->|fetch/insert| DB
    Chat -->|subscribe| Realtime
    
    Chat --> Msg
    Chat --> Input
    Input --> Sticker
```

## 🛠️ Tech Stack
- **Frontend Framework**: React 19 + Vite
- **Styling**: Tailwind CSS (v4)
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Backend as a Service (BaaS)**: Supabase

## 💻 Local Development Setup

### 1. Clone & Install Dependencies
Ensure you have Node.js installed, then run:

```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root of the project with your Supabase credentials:

```env
VITE_SUPABASE_URL=YOUR_SUPABASE_URL
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_ANON_KEY
```

> **Note**: The current `.env` contains placeholders or invalid credentials. Ensure you have a valid Supabase project running to test features beyond the Gatekeeper page.

### 3. Run Development Server
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## 📸 Screenshots & Demos

### Gatekeeper Demo
The browser subagent documented the authentication flow. (See the included `.webp` rendering at the top of the readme).

### Diagnostic Screenshot
If the `.env` values are misconfigured, you might encase an error accessing the database:

![Authentication Error](./assets/gatekeeper_error.png)
