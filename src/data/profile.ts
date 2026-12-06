import type { Profile } from "./types";

/**
 * Single source of truth.
 * The website, the chatbot and the CV (viewer and PDF) all read from this file.
 * Edit it, then rebuild (or just save it while `bun run dev` is running) and the CV updates itself.
 *
 * Only add facts you can stand behind: nothing here is invented, and anything unknown is left out
 * (for example the portfolio URL, paper authors and DOI).
 */
export const profile: Profile = {
  name: "Sujit Pangeni",
  fullName: "Er. Sujit Pangeni",
  title: "Jr. AI Engineer | Speech AI Researcher",
  headline: "Jr. AI Engineer",
  location: "Kathmandu, Nepal",
  hometown: "Butwal, Rupandehi, Nepal",
  photo: "/photo.jpg",
  email: "pSujit2022@gmail.com",
  github: "https://github.com/sujit293",
  linkedin: "https://www.linkedin.com/in/sujit-pangeni-a662a724a/",
  // website: "https://your-domain.example",   // add once the live URL is confirmed; it then appears on the CV

  summary:
    "AI engineer specializing in Speech AI, multilingual Automatic Speech Recognition (ASR), Natural Language Processing and deep learning. " +
    "Experienced in developing speech processing pipelines, experimenting with multilingual speech recognition models, fine-tuning large language models and building AI-powered applications. " +
    "Interested in advancing research in multilingual speech recognition, efficient AI architectures, model quantization, continual learning and emerging neural architectures.",

  focus: ["Speech AI", "Multilingual ASR", "TTS", "Continual Learning"],
  tools: ["PyTorch", "Hugging Face", "ASR / TTS", "Mamba"],
  researchInterests: [
    "Multilingual speech recognition",
    "Efficient neural networks and model optimization",
    "Quantization",
    "Continual learning",
    "Mamba architectures",
  ],

  experience: [
    {
      org: "WiseYak Solutions Pvt. Ltd.",
      location: "Kathmandu, Nepal",
      role: "Jr. AI Engineer",
      type: "Full-time",
      start: "2026-09",
      end: null,
      bullets: [
        "Research and development in Speech AI.",
        "Work on multilingual Automatic Speech Recognition systems.",
        "Develop and evaluate ASR models for low-resource languages.",
        "Research Nepali, Maithili and English code-switching speech recognition.",
        "Work with Whisper, Wav2Vec2, OmniASR and other speech recognition architectures.",
        "Develop speech processing and audio preprocessing pipelines.",
        "Work on speech dataset preparation, augmentation, evaluation and optimization.",
        "Experiment with model fine-tuning, LoRA, QLoRA and quantization.",
        "Research and experiment with large language models and AI integration.",
        "Build AI-powered applications and model deployment pipelines.",
      ],
    },
    {
      org: "WiseYak Solutions Pvt. Ltd.",
      location: "Kathmandu, Nepal",
      role: "AI Engineer Intern",
      type: "Internship",
      start: "2026-06",
      end: "2026-09",
      summary: "Joined as an intern and transitioned to Jr. AI Engineer in September 2026.",
    },
  ],

  education: [
    {
      school: "KIIT University",
      location: "Bhubaneswar, Odisha, India",
      degree: "Bachelor of Technology (B.Tech)",
      branch: "Computer Science and Engineering (CSE)",
      graduated: "2026-05",
      gpa: "9.25/10",
    },
  ],

  publications: [
    {
      title: "Mamba Meets U-Net",
      venue: "AIMLCPS 2026",
      domain: "Medical image segmentation",
      award: "Best Paper Award",
      note: "Published at an IEEE/ACM conference.",
      // authors: "", year: "", doi: "", url: ""   // fill in once verified; they are shown automatically
    },
  ],

  achievements: [
    "Best Paper Award, AIMLCPS 2026 (“Mamba Meets U-Net”).",
    "Published research paper at an IEEE/ACM conference (medical image segmentation).",
    "B.Tech in Computer Science and Engineering with a CGPA of 9.25/10.",
    "Progressed from AI Engineer Intern (June 2026) to Jr. AI Engineer (September 2026) at WiseYak Solutions.",
  ],

  certifications: [],

  skillGroups: [
    { group: "Programming Languages", items: ["Python", "C/C++", "JavaScript", "SQL"] },
    { group: "AI & Machine Learning", items: ["PyTorch", "TensorFlow", "Scikit-learn", "Deep Learning", "Neural Networks", "Transfer Learning", "Fine-Tuning"] },
    {
      group: "Speech AI & NLP",
      items: ["Automatic Speech Recognition (ASR)", "Multilingual ASR", "Speech Processing", "Whisper", "Wav2Vec2", "OmniASR", "Nemotron ASR", "Text-to-Speech (TTS)", "Voice Activity Detection (VAD)", "Language Modeling", "LoRA and QLoRA"],
    },
    {
      group: "Research & Advanced AI",
      items: ["Mamba Architectures", "Vision Mamba", "Model Quantization", "Quantization-Aware Training (QAT)", "Continual Learning", "Adapter-Based Fine-Tuning", "Transformer Architectures", "Large Language Models"],
    },
    { group: "Tools & Technologies", items: ["Git and GitHub", "Docker", "Linux", "Streamlit", "FastAPI", "Hugging Face", "Cloudflare", "Jupyter Notebook"] },
  ],

  aims: [
    { icon: "heart", title: "AI that heals", text: "I want to build reliable diagnostic tools, like fetal-brain ultrasound analysis, that help clinicians in places with too few specialists." },
    { icon: "speech", title: "Give Nepali a voice in AI", text: "Speech, text prediction and handwriting recognition for Nepali, so that millions of people can use technology in their own language." },
    { icon: "sprout", title: "Grow communities", text: "Use data and technology to support environmental and community work in Nepal, building with people rather than for them." },
    { icon: "bulb", title: "Keep learning, keep sharing", text: "I want to grow into a researcher who publishes openly, mentors younger students and helps the South Asian ML community grow." },
  ],

  projects: [
    {
      id: 10, cat: "speech", tag: "Multilingual ASR", featured: true,
      title: "Multilingual Nepali–Maithili–English ASR",
      text: "Develop a multilingual speech recognition system supporting Nepali, Maithili, English and code-switching.",
      stack: ["Whisper", "OmniASR", "LoRA"],
      bullets: [
        "Multilingual speech dataset preparation.",
        "Audio preprocessing and augmentation.",
        "Whisper and OmniASR experimentation.",
        "LoRA-based model fine-tuning.",
        "Word Error Rate (WER) and Character Error Rate (CER) evaluation.",
        "Code-switching recognition research.",
      ],
    },
    {
      id: 11, cat: "speech", tag: "Research", featured: true,
      title: "Continual Learning for Multilingual Speech Recognition",
      paper: "Uncertainty-Guided Selective Adapter Refinement and Dynamic Acoustic Subspace Adaptation for Continual Multilingual Speech Recognition",
      text: "Research on continual learning for multilingual speech recognition, built on a Whisper-based architecture.",
      stack: ["Whisper", "Adapters", "FLEURS"],
      bullets: [
        "Whisper-based architecture.",
        "Domain-incremental learning.",
        "Adapter-based continual learning.",
        "Uncertainty-guided refinement.",
        "Multilingual speech recognition.",
        "Evaluation on the FLEURS dataset.",
      ],
    },
    {
      id: 12, cat: "nlp", tag: "LLM fine-tuning", featured: true,
      title: "Gemma 4 12B Fine-Tuning",
      text: "Experiment with adapting large language models for speech-related AI applications.",
      stack: ["Gemma 4 12B", "LoRA", "BitsAndBytes"],
      bullets: [
        "Supervised Fine-Tuning (SFT) of Gemma 4 12B.",
        "LoRA adapters.",
        "8-bit quantization with BitsAndBytes.",
        "GPU-based model experimentation.",
        "Nepali speech and language applications.",
      ],
    },
    {
      id: 13, cat: "speech", tag: "Data tooling", featured: true,
      title: "Maithili ASR Annotation Platform",
      text: "Develop a collaborative annotation platform for Maithili speech recognition datasets.",
      stack: ["Python", "Streamlit", "FastAPI", "Docker", "Cloudflare Tunnel"],
      bullets: [
        "Collaborative speech annotation.",
        "Audio playback.",
        "Transcript management.",
        "Shared annotation workflow.",
      ],
    },
    {
      id: 14, cat: "nlp", tag: "RAG", featured: true,
      title: "Agricultural Knowledge Base and RAG",
      text: "Develop a Retrieval-Augmented Generation (RAG) knowledge base for an AI-powered Agricultural Advisory System in Nepal.",
      stack: ["RAG", "Semantic search"],
      bullets: [
        "Agricultural PDF processing.",
        "Knowledge extraction.",
        "Chunking and metadata.",
        "Semantic search.",
        "RAG pipeline.",
        "Agricultural knowledge organization.",
      ],
    },
    {
      id: 15, cat: "speech", tag: "Speech data · Mobile", featured: true, company: true, art: "voice-collection",
      title: "Maithili Voice-to-Voice AI – Ground-Level Speech Data Collection Platform",
      text: "A company project: a ground-level Maithili speech data collection platform built to support research on Maithili Voice-to-Voice AI.",
      categories: ["Speech AI", "Multilingual AI", "Data Engineering", "Mobile Application Development"],
      description: [
        "A ground-level Maithili speech data collection platform, built to support the development and research of Maithili Voice-to-Voice AI systems.",
        "The project included a Flutter mobile application for collecting real-world Maithili speech directly from native speakers. The app was integrated with a FastAPI backend and a PostgreSQL database to manage, process and store the collected speech data.",
        "After the collection phase, the team researched and analyzed the collected Maithili speech dataset to explore the development of a Maithili Voice-to-Voice system.",
      ],
      architecture: [
        { label: "Mobile application", value: "Flutter" },
        { label: "Backend", value: "FastAPI (Python)" },
        { label: "Database", value: "PostgreSQL" },
        { label: "Data collection", value: "Ground-level speech from native Maithili speakers" },
        { label: "Domain", value: "Speech AI, voice technology, multilingual AI" },
        { label: "Research focus", value: "Maithili Voice-to-Voice AI" },
      ],
      bullets: [
        "Contributed to a Flutter-based mobile application for collecting Maithili speech data from ground-level participants.",
        "Worked on backend integration with FastAPI, handling data collection and communication between the mobile app and the server.",
        "Used PostgreSQL for structured storage and management of the collected speech data.",
        "Worked on organizing and analyzing the collected Maithili speech dataset for further AI research.",
        "Contributed to research and exploration of Maithili Voice-to-Voice AI technology.",
      ],
      impact: "Aims to strengthen low-resource language technology by building a real-world Maithili speech data foundation, and to support future voice-based AI applications for the Maithili-speaking community.",
      stack: ["Flutter", "FastAPI", "PostgreSQL", "Python", "Speech AI"],
    },
    { id: 1, cat: "health", tag: "Medical imaging", title: "Fetal Brain Ultrasound", text: "Deep-learning analysis of fetal brain ultrasound scans to support prenatal screening.", stack: ["PyTorch", "CNNs", "OpenCV"] },
    { id: 2, cat: "speech", tag: "Speech", title: "Voice-to-Voice", text: "A speech-to-speech pipeline: recognition, transformation and synthesis, end to end.", stack: ["ASR", "TTS", "Transformers"] },
    { id: 3, cat: "speech", tag: "Research", title: "Audio Research", text: "Experiments in audio feature extraction, classification and dataset building.", stack: ["Librosa", "Spectrograms"] },
    { id: 4, cat: "nlp", tag: "NLP", title: "Nepali Next-Word Prediction", text: "A language model that suggests the next word for Nepali text input.", stack: ["LSTM", "Tokenization"] },
    { id: 5, cat: "nlp", tag: "Vision + NLP", title: "Handwriting Conversion", text: "Turns handwritten notes into editable digital text.", stack: ["OCR", "CRNN"] },
    { id: 6, cat: "nlp", tag: "NLP", title: "Sentiment Analysis", text: "Classifies the emotional tone of reviews and social text.", stack: ["NLP", "scikit-learn"] },
    { id: 7, cat: "health", tag: "Healthcare", title: "Diabetes Prediction", text: "A risk-prediction model built from clinical indicators.", stack: ["Pandas", "XGBoost"] },
    { id: 8, cat: "ml", tag: "RecSys", title: "Movie Recommendation", text: "Collaborative and content-based filtering to suggest what to watch next.", stack: ["Matrix factorization"] },
    { id: 9, cat: "ml", tag: "Regression", title: "Price Prediction", text: "Regression models for predicting prices from tabular features.", stack: ["scikit-learn", "Feature eng."] },
  ],

  journey: [
    { icon: "🏔️", title: "Roots in Butwal", text: "Grew up in Butwal, Nepal, with the hills close by, and by problems that technology could help solve." },
    { icon: "🎓", title: "KIIT University", text: "Completed a B.Tech in Computer Science and Engineering with a CGPA of 9.25/10, going deep into machine learning, data and systems." },
    { icon: "🔬", title: "Research projects", text: "Medical imaging, audio and Nepali NLP, learning by building." },
    { icon: "💼", title: "WiseYak Solutions", text: "Joined as an intern in June 2026 and became a Jr. AI Engineer in September 2026, working on speech AI and multilingual ASR." },
    { icon: "🌱", title: "Greenalaya Nepal", text: "Bringing tech skills to community and environmental work." },
    { icon: "✨", title: "What's next", text: "Graduate research in AI for health and low-resource languages. Let's build it together.", next: true },
  ],
};

export default profile;
