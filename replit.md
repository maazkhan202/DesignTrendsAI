# Medical Clinic Appointment Dashboard

## Overview

This is a full-stack web application for managing and analyzing medical clinic appointment data. The application fetches appointment data from Google Sheets, processes it, and displays comprehensive analytics including call statistics, appointment confirmations, and trend analysis. Built with React, Express, and TypeScript, it provides a modern dashboard interface for visualizing appointment metrics and patterns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript using Vite as the build tool

**UI Component System**: shadcn/ui components built on Radix UI primitives
- Provides accessible, customizable component library
- Tailwind CSS for styling with CSS variables for theming
- Supports both light and dark modes
- Mobile-responsive design patterns

**State Management**: TanStack Query (React Query) v5
- Server state management and caching
- Automatic background refetching disabled (staleTime: Infinity)
- Centralized API request handling through custom `apiRequest` function
- Type-safe query keys and response handling

**Routing**: Wouter for lightweight client-side routing
- Minimal routing needs (dashboard and 404 page)
- Chosen over React Router for smaller bundle size

**Charts and Visualization**: Recharts library
- Bar charts, line charts, and pie charts for appointment analytics
- Responsive container components for mobile and desktop views

**Design System**:
- Custom color palette with primary (purple), secondary (cyan), and accent (orange) colors
- CSS variables for dynamic theming
- Typography using Inter for sans-serif and JetBrains Mono for monospace

### Backend Architecture

**Server Framework**: Express.js with TypeScript
- ESM module system (type: "module" in package.json)
- Custom middleware for request logging and JSON response capture
- Development and production modes with environment-based configuration

**Data Flow**:
1. External data source: Google Apps Script endpoint serving appointment data
2. Server fetches and processes data from Google Sheets
3. Statistical analysis performed server-side
4. Processed data sent to frontend via REST API

**In-Memory Storage**: MemStorage class implementing IStorage interface
- Runtime storage for datasets, insights, and trends
- UUID-based identifiers
- No persistent database in current implementation (data fetched from Google Sheets on demand)

**Data Processing Pipeline**:
- CSV parsing using PapaParse library
- Type detection for columns (number, string, date, boolean)
- Statistical analysis including trend detection, anomaly detection, and distribution analysis
- Conversion rate and time-based metric calculations

**API Endpoints**:
- `/api/appointments` - Fetches and processes appointment data from Google Sheets
- Data transformation includes Excel time format conversion
- Calculates statistics like total calls, confirmed/cancelled counts, average duration, peak times

### Build and Development

**Development Setup**:
- `tsx` for running TypeScript in development mode
- Vite dev server with HMR (Hot Module Replacement)
- Custom Vite middleware integration with Express server
- Replit-specific plugins for error overlays and development banners

**Production Build**:
- Vite builds frontend to `dist/public`
- esbuild bundles server code to `dist/index.js`
- Platform: Node.js, packages marked as external
- ESM output format for server bundle

**Database Schema Management**:
- Drizzle ORM configured for PostgreSQL
- Schema defined in `shared/schema.ts`
- Migrations output to `./migrations` directory
- Database URL required from environment variable

### Type System and Code Sharing

**Shared Types**: `shared/schema.ts` contains Zod schemas and TypeScript types
- `Appointment` type with caller info, client details, appointment status
- `AppointmentStats` interface for analytics metrics
- Type safety between frontend and backend through shared definitions

**Path Aliases**:
- `@/` maps to `client/src/`
- `@shared/` maps to `shared/`
- `@assets/` maps to `attached_assets/`

### Error Handling and Logging

**Custom Logging**:
- Timestamp-based logging for API requests
- Request method, path, status code, and duration tracking
- JSON response preview in logs (truncated at 80 characters)

**Error Boundaries**:
- Vite runtime error modal plugin for development
- Custom error pages (404 Not Found)

## External Dependencies

**Google Sheets Integration**:
- Google Apps Script endpoint: `https://script.google.com/macros/s/AKfycbx7eeoLFVNPZRwmB2Awnb4nBRuHFrJiDPsuExguF8CHPxXlnFGC3OqgeceLky6ki8Gx/exec`
- Serves as primary data source for appointment records
- No authentication required for endpoint access

**Database**: PostgreSQL via Neon serverless driver
- Connection via `@neondatabase/serverless` package
- Configured but not actively used in current implementation
- Schema management through Drizzle ORM ready for future use

**UI Component Libraries**:
- Radix UI primitives for 30+ accessible component patterns
- shadcn/ui configuration with "new-york" style preset
- Tailwind CSS with custom configuration

**Development Tools**:
- Replit-specific Vite plugins for enhanced developer experience
- TypeScript compiler for type checking
- PostCSS with Tailwind and Autoprefixer

**Data Processing**:
- PapaParse for CSV parsing and data transformation
- date-fns for date/time manipulation
- Statistical analysis utilities for trend and anomaly detection