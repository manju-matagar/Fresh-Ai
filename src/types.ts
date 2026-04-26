/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SkillItem {
  skill: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Not Specified";
}

export interface AssessmentResult {
  matchPercentage: number;
  summary: string;
  requiredSkills: string[];
  candidateSkills: SkillItem[];
  missingSkills: string[];
}

export interface Resource {
  name: string;
  platform: string;
  url?: string;
}

export interface LearningStep {
  skill: string;
  estimatedTime: string;
  resources: Resource[];
}
