# Fresh AI - Capability Synthesis & Strategic Evolution Blueprinting

Fresh AI is a precision-engineered tool that empowers professionals to synchronize their existing expertise with sector-wide shifts. By auditing job architectures and career resumes, it delivers a high-fidelity competency synthesis and a custom evolution blueprint.

## 🚀 Key Modules

- **AI-Driven Competency Extraction**: High-fidelity identification of required skill architectures and current professional DNA.
- **Precision Audit**:
  - Strategic match-sync calculation.
  - Identification of critical pivot gaps.
  - Proficiency level analytics (Beginner to Advanced based on clear duration evidence).
- **Evolution Blueprint**:
  - Hyper-curated resources from elite knowledge platforms.
  - Estimated velocity metrics for each milestone.
  - Trajectory roadmap.

## 🛠️ Technical Stack

- **Frontend**: React 19, Tailwind CSS, Motion (for animations).
- **Backend**: Node.js, Express (v4).
- **AI**: Google Gemini 3 Flash API.
- **Tools**: Vite, TypeScript, Lucide Icons.

## 📦 Prerequisites

- Node.js (v18 or higher)
- Google Gemini API Key

## 🛠️ Step-by-Step Instructions to Run Locally

1. **Clone the project**
   ```bash
   git clone <repository-url>
   cd fresh-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open the app**
   Navigate to `http://localhost:3000` in your browser.

## 📝 Example Inputs & Outputs

### Example Input
**Job Description**: 
"We are looking for a Senior Frontend Engineer proficient in React, TypeScript, and Tailwind CSS. Experience with GraphQL and WebGL is a plus."

**Resume**:
"Experienced Developer with 5 years in React and JavaScript. Strong styling skills using CSS Modules and SASS. Familiar with REST APIs."

### Example Output
- **Match**: 65%
- **Missing Skills**: TypeScript, Tailwind CSS, GraphQL, WebGL.
- **Learning Plan**:
  - **TypeScript**: 2 weeks (Resource: "TS for Beginners" by NetNinja)
  - **GraphQL**: 1 week (Resource: "GraphQL Crash Course" on YouTube)

## 🏗️ System Architecture

1. **Client (React)**: Handles the UI/UX, user inputs, and step-based navigation.
2. **Server (Express)**: Securely manages communication with the AI model.
3. **AI Layer (Gemini)**: Processes raw text into structured JSON data using advanced NLP.

---
🔗 GitHub Repository

https://github.com/manju-matagar/Fresh-Ai

👤 GitHub Username

manju-matagar

🎥 Demo Video

https://drive.google.com/file/d/1PXRASPAxT5MJQ2tMe4_gvQmkPz8ImqK2/view?usp=drivesdk
