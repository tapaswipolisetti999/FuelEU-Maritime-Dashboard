# My Journey Building FuelEU Maritime with AI Agents

## My Background Before This Project

I came into this project with limited experience in some key technologies:
- **PostgreSQL**: Had never worked with it before - only knew basic SQL concepts
- **TypeScript**: Understood JavaScript but TypeScript's type system was new to me
- **Hexagonal Architecture**: Had heard the term but never implemented it
- **AI Coding Tools**: Only used Amazon Q briefly and Cursor on one previous project

Despite these gaps, I was able to build a complete full-stack application thanks to AI agents like Amazon Q, Cursor, and ChatGPT.

## What Amazed Me About AI-Assisted Development

### Learning While Building
The most surprising thing was how I learned PostgreSQL and TypeScript **while building**, not before. When I asked Amazon Q to "create a PostgreSQL schema for FuelEU Maritime compliance," it didn't just give me code - it explained why certain data types were chosen and how foreign keys work. I was learning database design through practical application.

### From Zero to Complex Architecture
I went from not knowing hexagonal architecture to implementing it properly. Amazon Q explained the concept through code:
- "Put your business logic in `core/domain`"
- "API calls go in `adapters/infrastructure`"
- "React components go in `adapters/ui`"

Seeing the folder structure made the abstract concept click instantly.

### TypeScript Made Sense
Instead of reading TypeScript documentation, I learned by asking: "Why is this `Promise<Route[]>` instead of just `Route[]`?" The AI explained async operations and type safety in context, making it stick better than any tutorial.

## Real Examples of AI Helping Me

### When I Got Stuck with Banking Logic
**My Problem**: "The compliance balance calculations are wrong - getting millions instead of hundreds"

**What Amazon Q Did**: 
- Identified the missing division by 1,000,000 in the CB formula
- Explained the FuelEU Maritime regulation behind it
- Fixed the calculation and showed me the correct formula

I learned both the technical fix AND the business context.

### When PostgreSQL Confused Me
**My Problem**: "How do I make sure each route only appears once per year?"

**What the AI Taught Me**:
- `UNIQUE(route_id, year)` constraint concept
- Why this prevents duplicate data
- How to handle conflicts when inserting

I went from not knowing constraints exist to understanding database integrity.

### When React Components Got Messy
**My Problem**: "My components are all over the place and styling is inconsistent"

**What AI Helped With**:
- Created reusable `KpiCard` and `StatusBadge` components
- Showed me how to use TypeScript interfaces for props
- Applied consistent TailwindCSS patterns

I learned component design principles through refactoring.

## The Learning Curve Reality

### What Was Easy
- **Boilerplate Code**: Setting up Express servers, React components, TypeScript configs
- **Following Patterns**: Once AI showed me a pattern, I could replicate it
- **Quick Fixes**: Syntax errors, import issues, simple bugs

### What Was Challenging
- **Understanding WHY**: AI gives you working code, but understanding the reasoning took time
- **Debugging Complex Issues**: When multiple things went wrong, I needed to break problems down
- **Business Logic**: FuelEU Maritime regulations required careful reading and validation

### What I Had to Learn the Hard Way
- **Asking Better Questions**: "Fix this" vs "Why is my CB calculation returning millions instead of hundreds?"
- **Iterative Development**: Making small changes and testing, not big rewrites
- **Reading Error Messages**: AI helps, but I still needed to understand what went wrong

## My Biggest Realizations

### 1. AI Agents Are Like Having a Senior Developer Pair Programming
They don't just write code - they explain decisions, suggest improvements, and catch mistakes I wouldn't notice. But like any pair programming session, I still needed to understand and validate the solutions.

### 2. Learning Happens Faster in Context
Instead of spending weeks learning PostgreSQL theory, I learned what I needed when I needed it. The knowledge stuck because it solved real problems in my project.

### 3. The Technology Stack Matters Less Than I Thought
I was worried about not knowing PostgreSQL or TypeScript, but the AI agents made these tools accessible. The bigger challenge was understanding the business requirements (FuelEU Maritime regulations).

## What I'd Do Differently Next Time

### Start with Better Prompts
**Instead of**: "Create a banking system"
**I'd ask**: "Create a FuelEU Maritime Article 20 banking system that allows ships to bank surplus compliance balance from current year and apply banked credits to future deficits"

Specific prompts get better results.

### Plan the Database Schema First
I spent time refactoring from in-memory arrays to PostgreSQL. Next time, I'd design the database schema upfront and let AI generate the rest around it.

### Ask for Tests Earlier
I focused on features first, tests later. But AI can generate comprehensive test suites - I should have asked for them from the beginning.

### Document as I Go
The AI agents helped me create good documentation after the fact, but it would have been easier to document decisions while making them.

## The Bottom Line

This project proved that AI agents can help you build complex applications even when you're missing key technical knowledge. But they're tools, not magic - you still need to:
- Understand the problem you're solving
- Ask good questions
- Validate the solutions
- Learn from the code they generate

I went from knowing basic web development to building a full-stack TypeScript application with PostgreSQL, proper architecture, and modern UI. That's the power of AI-assisted development when combined with curiosity and persistence.

The future of coding isn't about knowing every syntax detail - it's about knowing how to solve problems and communicate with AI tools effectively.