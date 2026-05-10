export interface AnalysisData {
  metadata: {
    title: string;
    lang: string | undefined;
    description: string | undefined;
  };
  images: Array<{
    src: string | undefined;
    alt: string | undefined;
    title: string | undefined;
  }>;
  headers: Array<{
    tag: string;
    text: string;
  }>;
  links: Array<{
    text: string;
    href: string | undefined;
    ariaLabel: string | undefined;
  }>;
  buttons: Array<{
    text: string;
    ariaLabel: string | undefined;
  }>;
  sampleTexts: Array<{
    tag: string;
    text: string;
    style: string;
  }>;
}

export interface AccessibilityIssue {
  type: 'contrast' | 'font' | 'alt' | 'structure' | 'interactive';
  severity: 'low' | 'medium' | 'high';
  description: string;
  recommendation: string;
}

export interface AccessibilityReport {
  score: number;
  summary: string;
  issues: AccessibilityIssue[];
  positivePoints: string[];
}
