# 🔍 ScopeLens AI
### From Vague Requests to Clear Project Scopes.

**ScopeLens AI** is an AI-powered project discovery and scoping platform that transforms vague, incomplete, or informal project requests into clear, structured, and actionable project specifications.

Designed for freelancers, student development teams, independent developers, and small businesses, ScopeLens AI acts as an on-demand project scoping expert.

It uses Google Gemini AI to analyse natural-language project requests, extract requirements, identify ambiguities, detect potential risks, generate clarification questions, and produce structured project briefs.

Unlike conventional AI writing tools, ScopeLens AI focuses on distinguishing what the client explicitly stated from what remains uncertain or missing. AI-generated recommendations are clearly labelled as suggestions rather than confirmed requirements.





## 🚨 The Problem

Freelancers, student teams, and small businesses frequently receive project requests through emails, chat messages, and informal descriptions.

These requests often contain incomplete requirements, vague expectations, and missing technical details.

For example:

"I need a modern, user-friendly e-commerce website with fast performance and secure payment options."

But what does modern mean? Which payment gateway is required? What performance level is expected? What does the client consider user-friendly?

Clarifying these details requires project management and technical scoping expertise, which many independent developers and small teams cannot afford.

This leads to:

- Misunderstandings between clients and developers.
- Incomplete project requirements.
- Unclear deliverables and acceptance criteria.
- Unexpected changes during development.
- Scope creep, project delays, and additional costs.

## 💡 Our Solution

ScopeLens AI provides an AI-powered solution for professional project discovery and requirement analysis.

Users submit an informal project request, and the system transforms it into an organized project scope through requirement extraction, evidence-based classification, ambiguity detection, risk analysis, and clarification question generation.

It also provides project brief editing, deliverable tracking, scope version comparison, and PDF export.

**Our core principle: Separate confirmed requirements from uncertainty.**

ScopeLens AI ensures that AI-generated assumptions are never presented as confirmed client requirements.

---

## ⚙️ How It Works

The ScopeLens AI workflow consists of the following stages:

1. **Project Request Submission**

   Users paste an informal client message, email, or rough project description.

2. **Requirement Extraction**

   Gemini AI analyses the submitted request and extracts individual requirements into readable, organized items.

3. **Evidence-Based Classification**

   Each requirement is classified into one of three categories:
   - Confirmed
   - Unclear
   - Missing

   Source evidence is included wherever applicable.

4. **Ambiguity Detection**

   Identifies vague expressions such as "user-friendly", "modern", "fast", and "secure" when they lack measurable meaning.

5. **Risk Analysis**

   Identifies risks caused by incomplete, conflicting, dependent, or time-sensitive requirements and explains their potential impact.

6. **Clarification Question Generation**

   Generates prioritized questions that users can send to clients to resolve important uncertainties.

7. **Project Brief Generation**

   Converts the analysed information into a structured project specification.

8. **Deliverable Management**

   Converts the agreed scope into trackable deliverables and tasks with completion status.

9. **Scope Version Tracking**

   Maintains successive project scope versions and highlights what has been added, changed, or removed.

10. **Export and Sharing**

    Generates PDF project briefs for documentation, review, and sharing.

---

## ✨ Key Features

### 1. Intelligent Requirement Extraction
- Extracts individual requirements from natural-language project requests.
- Organizes unstructured information into readable items.
- Makes project expectations easier to understand.

### 2. Evidence-Based Requirement Classification

Classifies each requirement into three categories:

| Classification | Meaning |
| Confirmed | Explicitly stated by the client |
| Unclear | Mentioned but insufficiently defined |
| Missing | Important information not provided |

Source evidence is displayed where applicable to maintain transparency.

### 3. Ambiguity and Vague-Term Detection
- Detects expressions such as "modern", "fast", "secure", and "user-friendly".
- Identifies requirements without measurable definitions.
- Helps users understand where further clarification is needed.

### 4. Intelligent Risk Analysis
- Detects incomplete requirements.
- Identifies conflicting expectations.
- Highlights dependent requirements.
- Flags time-sensitive requirements.
- Explains the potential impact of identified risks.

### 5. AI-Powered Clarification Questions
- Generates focused follow-up questions.
- Prioritizes important uncertainties.
- Helps users collect missing information from clients.

### 6. Structured Project Brief Generation and Editing

Generates an organized project brief containing:

- Project overview.
- Project goals.
- Project scope.
- Requirements.
- Assumptions.
- Constraints.
- Acceptance criteria.

Users can edit the generated brief to refine the project scope.

### 7. Deliverables Checklist
- Converts the agreed scope into trackable deliverables and tasks.
- Provides completion status.
- Helps users monitor project progress.

### 8. Scope Version History and Comparison
- Stores successive project scope versions.
- Tracks changes between versions.
- Highlights requirements that were added, modified, or removed.
- Helps maintain transparency throughout project development.

### 9. PDF Export and Sharing
- Exports structured project briefs as PDF documents.
- Supports project documentation and sharing.
- Makes it easier to review finalized project requirements.

### 10. Project Dashboard
Provides an overview of project progress, including:

- Project analysis status.
- Unresolved clarification questions.
- Identified project risks.
- Deliverable progress.

---

## ⭐ What Makes ScopeLens AI Different?

Traditional AI tools primarily focus on generating content. ScopeLens AI focuses on analysing, validating, and organizing project requirements before development begins.

| Traditional AI tools | ScopeLens AI |

| Generate generic project descriptions | Extracts individual project requirements |
| May assume missing information | Classifies requirements as Confirmed, Unclear, or Missing |
| Generate general suggestions | Detects specific vague expressions |
| Provide generic responses | Identifies project-specific risks |
| Generate text in one step | Generates prioritized clarification questions |
| Limited scope tracking | Maintains scope versions and comparisons |
| Focus on content generation | Focuses on requirement clarity and scope management |

**Our key differentiator:** Evidence-based requirement classification and explicit separation of confirmed client statements from AI-generated suggestions.

---

## 🛠️ Technology Stack

ScopeLens AI uses a modern frontend architecture integrated with Google's AI ecosystem.

| Layer | Technologies |

| Frontend | React, TypeScript, Vite |
| UI and Styling | Tailwind CSS, Reusable UI Components |
| Icons | Lucide React |
| Animations | Framer Motion |
| Data Visualization | Recharts |
| Navigation | React Router |
| API Communication | Axios (where needed) |
| AI / LLM | Google Gemini API |
| AI Integration | Google Gen AI SDK |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| PDF Export | jsPDF / pdf-lib |
| Backend | Server-side runtime / API routes supported by deployment environment |
| Testing | TypeScript Checks, Build Validation, Automated Tests where supported |
| Deployment | Google Cloud Run / Google Cloud Platform |

---

## 🏗️ System Architecture

The application follows a frontend, server-side, AI, and cloud data architecture.

```text
                 USER
                   |
                   v
          React + TypeScript
                   |
                   v
          Project Request Input
                   |
                   v
          Server-side API Layer
                   |
                   v
             Gemini AI
                   |
          +--------+---------+
          |        |         |
          v        v         v
      Requirement  Risk   Clarification
      Extraction  Analysis  Questions
          |        |         |
          +--------+---------+
                   |
                   v
          Structured Project Brief
                   |
          +--------+---------+
          |                  |
          v                  v
     Cloud Firestore    PDF Export
          |
          v
     Project Dashboard
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- Google Gemini API key
- Firebase project and configuration

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd ScopeLens-AI
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root and configure the required credentials.

Example configuration:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id

GEMINI_API_KEY=your_gemini_api_key
```

Use the exact environment variable names expected by your implementation.

**Security Note:** Never expose private API keys in frontend code or commit `.env` files to GitHub. Keep Gemini API calls on the server side and use appropriate secret management for deployment.

### 5. Run the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access ScopeLens AI.

### 6. Build for Production

```bash
npm run build
```

---



## 🔮 Future Enhancements

Potential improvements include:

- Multi-agent AI architecture for independent requirement review and validation.
- Interactive AI clarification conversations.
- Automatic project effort and timeline estimation.
- Client approval and collaboration workflows.
- Integration with GitHub and project management platforms.
- Advanced requirement dependency visualization.
- Scope change notifications.
- AI-powered project completeness scoring.

---

## 🎯 Target Audience

- Freelancers and independent developers.
- Student project teams.
- Software development teams.
- Small businesses.
- Startup founders.
- Project coordinators.
- Early-stage product teams.

---

## 🌍 Real-World Impact

ScopeLens AI aims to make professional project-scoping expertise accessible to everyone.

By identifying missing information, detecting ambiguity, analysing risks, and organizing project requirements, it helps users establish clearer expectations before development begins.

It reduces the gap between what a client requests and what a developer actually understands.

**Less ambiguity. Better requirements. Clearer project scopes.**

---

## 👥 Project Information

**Project Name:** ScopeLens AI

**Track:** C1 – The $15-an-hour expert

**Category:** Artificial Intelligence | Productivity | Project Management

**Core Technologies:** React, TypeScript, Gemini AI, Firebase, Cloud Firestore.

**Project Goal:** Make professional project discovery and scoping accessible to freelancers, developers, and small teams.

---

