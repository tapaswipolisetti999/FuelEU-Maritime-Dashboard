# FuelEU Maritime Compliance Platform

A comprehensive full-stack application for managing **FuelEU Maritime Regulation** compliance, implementing Articles 20 (Banking) and 21 (Pooling) with complete route tracking, compliance balance calculations, and regulatory reporting.

## 🚢 What is FuelEU Maritime?

The **FuelEU Maritime Regulation** is an EU law requiring ships to reduce their greenhouse gas (GHG) intensity by using cleaner fuels. Ships must meet annual GHG intensity targets, and those that don't comply face penalties. This platform helps shipping companies:

- Track route-level fuel consumption and GHG emissions
- Calculate compliance balance (CB) for each route
- Bank surplus compliance credits for future use (Article 20)
- Pool compliance credits between multiple ships (Article 21)
- Generate regulatory reports and compliance documentation

## 🏗️ Architecture

Built using **Hexagonal Architecture** (Clean Architecture) for maximum maintainability and testability:

### Frontend Structure
```
src/
  core/
    domain/          # Domain entities (Route, ComplianceBalance, etc.)
    application/     # Business use cases
    ports/          # Repository interfaces (outbound ports)
  adapters/
    ui/             # React components and pages (inbound adapters)
    infrastructure/ # HTTP API clients (outbound adapters)
  components/       # Reusable UI components (KpiCard, StatusBadge)
```

### Backend Structure
```
src/
  core/
    domain/         # Domain entities and business rules
    application/    # Use cases and business logic
    ports/         # Repository interfaces
  adapters/
    web/           # Express REST API routes (inbound adapters)
    persistence/   # PostgreSQL database layer (outbound adapters)
  infrastructure/   # Database connection and utilities
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library with hooks
- **TypeScript** - Type-safe JavaScript with strict mode
- **TailwindCSS** - Utility-first CSS framework
- **Vite** - Fast build tool and dev server

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web application framework
- **TypeScript** - Type-safe server-side development
- **PostgreSQL** - Relational database for data persistence
- **pg** - PostgreSQL client for Node.js

### Development Tools
- **Hexagonal Architecture** - Clean separation of concerns
- **RESTful API** - Standard HTTP endpoints
- **Environment Variables** - Secure configuration management

## ✨ Features & Functionality

### 🗺️ Routes Management
**Purpose**: Track and manage shipping route data with fuel consumption and emissions.

**Features**:
- **Route Creation**: Add new routes with vessel type, fuel type, distance, and consumption
- **GHG Intensity Calculation**: Automatic calculation of grams CO₂e per MJ
- **Compliance Status**: Real-time compliance checking against FuelEU targets
- **Route Filtering**: Filter by year, vessel type, fuel type, and compliance status
- **Data Validation**: Ensures all route data meets regulatory requirements

**Key Metrics Displayed**:
- Total routes tracked
- Compliant vs non-compliant routes
- Average GHG intensity
- Total fuel consumption

### 📊 Compliance Comparison
**Purpose**: Compare routes side-by-side for compliance analysis and optimization.

**Features**:
- **Multi-Route Selection**: Compare up to multiple routes simultaneously
- **Compliance Metrics**: Shows target vs actual GHG intensity
- **Percentage Difference**: Calculates how far above/below target each route is
- **Visual Indicators**: Color-coded compliance status (green = compliant, red = non-compliant)
- **Optimization Insights**: Identify which routes need improvement

**Comparison Data**:
- GHG intensity comparison
- Fuel consumption analysis
- Compliance gap identification
- Regulatory target alignment

### 🏦 Banking System (Article 20)
**Purpose**: Implement FuelEU Maritime Article 20 banking provisions for compliance balance management.

**Banking Rules Implemented**:
- **Surplus Banking**: Can only bank surplus CB from current year
- **Credit Application**: Can only apply banked credits from previous years
- **No Future Banking**: Cannot bank deficits or future surpluses
- **Temporal Restrictions**: Strict year-based banking limitations

**Features**:
- **Transaction History**: Complete audit trail of all banking operations
- **Balance Tracking**: Real-time compliance balance before and after transactions
- **Validation**: Automatic validation of banking rules and restrictions
- **Year Management**: Separate banking pools for each compliance year

**Banking Operations**:
- **Bank Surplus**: Move current year surplus to banked credits
- **Apply Credits**: Use banked credits to offset current/future deficits
- **Transaction Logging**: Detailed records for regulatory reporting

### 🤝 Pooling System (Article 21)
**Purpose**: Implement FuelEU Maritime Article 21 pooling provisions for multi-ship compliance.

**Pooling Rules Implemented**:
- **Greedy Allocation**: Optimal distribution of surplus to cover deficits
- **No Worse Off**: Ships with deficits cannot end up worse than before pooling
- **No Negative Surplus**: Ships with surplus cannot go negative after pooling
- **Pool Validation**: Total pool CB must be ≥ 0 for valid pooling

**Features**:
- **Pool Creation**: Create pooling groups with multiple ships
- **Automatic Allocation**: Smart algorithm distributes credits optimally
- **Pool Visualization**: Clear display of before/after compliance balances
- **Validation Checks**: Ensures all pooling rules are followed
- **Saved Pools**: Store and retrieve previous pooling arrangements

**Pooling Process**:
1. **Ship Selection**: Choose ships to include in pool
2. **Validation**: Check if pooling is mathematically possible
3. **Allocation**: Distribute surplus to cover deficits optimally
4. **Verification**: Ensure no ship is worse off than before
5. **Storage**: Save pool configuration for regulatory records

### 🏠 Dashboard Overview
**Purpose**: Provide executive summary and navigation hub.

**Features**:
- **Regulation Overview**: Explanation of FuelEU Maritime requirements
- **Key Performance Indicators**: High-level compliance metrics
- **Quick Navigation**: Easy access to all platform features
- **Compliance Summary**: Overall fleet compliance status

## 🚀 Setup & Installation

### Prerequisites
- **Node.js 18+** - JavaScript runtime
- **PostgreSQL 12+** - Database server
- **npm or yarn** - Package manager

### Database Setup
1. **Install PostgreSQL** and create a database:
```sql
CREATE DATABASE fueleu_maritime;
```

2. **Create environment file** in Backend folder:
```bash
# Backend/.env
DATABASE_URL=postgresql://username:password@localhost:5432/fueleu_maritime
PORT=3001
```

### Backend Setup
```bash
cd Backend
npm install
npm run dev
```

The backend will:
- Start on `http://localhost:3001`
- Automatically create database tables
- Seed with sample FuelEU Maritime data
- Enable CORS for frontend communication

### Frontend Setup
```bash
cd Frontend
npm install
npm run dev
```

The frontend will:
- Start on `http://localhost:5173`
- Connect to backend API automatically
- Load with sample route and compliance data

## 🔌 API Endpoints

### Routes API
- `GET /api/routes` - Retrieve all routes with compliance data
- `POST /api/routes` - Create new route (auto-calculates GHG intensity)

### Compliance API
- `GET /api/compliance/compare?routeIds=R001,R002` - Compare multiple routes
- `GET /api/compliance/cb/:routeId` - Get compliance balance for specific route

### Banking API (Article 20)
- `GET /api/banking/transactions` - Get all banking transaction history
- `POST /api/banking/bank` - Bank surplus compliance balance
- `POST /api/banking/apply` - Apply banked credits to deficit

### Pooling API (Article 21)
- `GET /api/pooling/groups` - Get all saved pooling groups
- `POST /api/pooling/create` - Create new pooling group with validation

## 📊 Sample Data

The application includes realistic FuelEU Maritime sample data:

### Routes (2024-2025)
- **R001**: Container ship using MGO (compliant in 2024, deficit in 2025)
- **R002**: Bulk carrier using VLSFO (compliant both years)
- **R003**: Tanker using Methanol (highly compliant)
- **R004**: RoRo ferry using MGO (deficit in 2025)
- **R005**: Container ship using Ammonia (surplus in 2025)

### Compliance Targets
- **2024**: 91.16 gCO₂e/MJ (2% reduction from baseline)
- **2025**: 89.18 gCO₂e/MJ (4% reduction from baseline)

## 🧪 Testing

### Backend Testing
```bash
cd Backend
npm test
```

### Frontend Testing
```bash
cd Frontend
npm test
```

### Manual Testing Scenarios
1. **Banking Test**: Try banking R002's surplus and applying to R001's deficit
2. **Pooling Test**: Create pool with R001 (deficit) and R002 (surplus)
3. **Compliance Test**: Compare routes to see which need improvement

## 🔒 Security & Compliance

- **Environment Variables**: Sensitive data stored securely
- **Input Validation**: All API inputs validated for data integrity
- **CORS Protection**: Configured for frontend-backend communication
- **SQL Injection Prevention**: Parameterized queries used throughout
- **Regulatory Compliance**: Implements actual FuelEU Maritime rules

## 🚀 Production Deployment

For production deployment, consider:

1. **Authentication**: Add user authentication and authorization
2. **HTTPS**: Enable SSL/TLS encryption
3. **Database**: Use managed PostgreSQL service (AWS RDS, etc.)
4. **Monitoring**: Add logging and performance monitoring
5. **Backup**: Implement database backup strategy
6. **Scaling**: Consider containerization with Docker

## 📚 FuelEU Maritime Regulation References

- **Article 20**: Banking provisions for compliance balance management
- **Article 21**: Pooling provisions for multi-ship compliance
- **GHG Intensity Targets**: Progressive reduction requirements (2024: 2%, 2025: 4%)
- **Compliance Balance Formula**: `(target - actual) × fuel_consumption × 41000 / 1000000`

## 🤝 Contributing

This project demonstrates modern full-stack development with AI assistance. Key learning areas:
- Hexagonal Architecture implementation
- TypeScript for type-safe development
- PostgreSQL database design
- React with modern hooks
- RESTful API design
- Regulatory compliance software

## 📄 License

This project is for educational and demonstration purposes, showcasing FuelEU Maritime compliance management capabilities.