// Free local summarizer - no API needed!
export function analyzePolicy(content) {
  const text = content.toLowerCase();
  const wordCount = content.split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / 200);
  
  // Detect document type
  let documentType = "Legal Document";
  if (text.includes("privacy") || text.includes("personal data")) {
    documentType = "Privacy Policy";
  } else if (text.includes("terms") || text.includes("agreement")) {
    documentType = "Terms of Service";
  }
  
  // Calculate score based on keywords
  let score = 70;
  const concerns = [];
  const summary = [];
  const rights = [];
  
  // Check for concerning phrases
  const redFlags = [
    { phrase: "sell your data", impact: -15, concern: "May sell your personal data to third parties", level: "high" },
    { phrase: "share with third parties", impact: -10, concern: "Shares data with third-party companies", level: "high" },
    { phrase: "advertising partners", impact: -8, concern: "Shares data with advertising partners", level: "medium" },
    { phrase: "track", impact: -5, concern: "Tracks your activity", level: "medium" },
    { phrase: "retain indefinitely", impact: -10, concern: "May retain your data indefinitely", level: "high" },
    { phrase: "without notice", impact: -8, concern: "Can change terms without notice", level: "medium" },
    { phrase: "waive your right", impact: -12, concern: "Requires you to waive certain rights", level: "high" },
    { phrase: "arbitration", impact: -5, concern: "Disputes handled through arbitration, not courts", level: "medium" },
    { phrase: "class action waiver", impact: -8, concern: "Cannot participate in class action lawsuits", level: "high" },
  ];
  
  const greenFlags = [
    { phrase: "encrypt", impact: 5, type: "security", title: "Encryption", desc: "Uses encryption to protect your data" },
    { phrase: "do not sell", impact: 10, type: "share", title: "No Data Sales", desc: "States they do not sell your data" },
    { phrase: "delete your", impact: 5, type: "data", title: "Data Deletion", desc: "Allows you to delete your data" },
    { phrase: "opt out", impact: 5, type: "data", title: "Opt-Out Options", desc: "Provides opt-out mechanisms" },
    { phrase: "gdpr", impact: 5, type: "security", title: "GDPR Compliant", desc: "Complies with GDPR regulations" },
    { phrase: "ccpa", impact: 5, type: "security", title: "CCPA Compliant", desc: "Complies with CCPA regulations" },
  ];
  
  // Analyze red flags
  redFlags.forEach(flag => {
    if (text.includes(flag.phrase)) {
      score += flag.impact;
      concerns.push({ level: flag.level, text: flag.concern });
    }
  });
  
  // Analyze green flags
  greenFlags.forEach(flag => {
    if (text.includes(flag.phrase)) {
      score += flag.impact;
      summary.push({ type: flag.type, title: flag.title, description: flag.desc });
    }
  });
  
  // Default summaries if none found
  if (summary.length === 0) {
    summary.push(
      { type: "data", title: "Data Collection", description: "Collects standard user information for service operation" },
      { type: "cookies", title: "Cookies", description: "Uses cookies for functionality and analytics" }
    );
  }
  
  // Add default concerns if none found
  if (concerns.length === 0) {
    concerns.push({ level: "low", text: "Standard data collection practices" });
  }
  
  // Check for rights
  const rightsChecks = [
    { phrase: "access your data", text: "Right to access your data" },
    { phrase: "delete your account", text: "Right to delete your account" },
    { phrase: "opt out", text: "Right to opt-out of marketing" },
    { phrase: "data portability", text: "Right to data portability" },
    { phrase: "withdraw consent", text: "Right to withdraw consent" },
  ];
  
  rightsChecks.forEach(check => {
    rights.push({
      available: text.includes(check.phrase),
      text: check.text
    });
  });
  
  // Clamp score
  score = Math.max(0, Math.min(100, score));
  
  // Calculate grade
  let grade;
  if (score >= 90) grade = "A+";
  else if (score >= 80) grade = "A";
  else if (score >= 70) grade = "B+";
  else if (score >= 60) grade = "B";
  else if (score >= 50) grade = "C";
  else if (score >= 40) grade = "D";
  else grade = "F";
  
  // Score description
  let scoreDescription;
  if (score >= 70) scoreDescription = "Good privacy practices";
  else if (score >= 50) scoreDescription = "Moderate concerns found";
  else scoreDescription = "Significant privacy concerns";
  
  return {
    documentType,
    readingTime,
    wordCount,
    score,
    grade,
    scoreDescription,
    summary,
    concerns,
    rights
  };
}