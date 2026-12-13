// Fixed vocabularies used by the content schemas and the pages that filter on them.
export const RESEARCH_STATUS = ['exploring', 'experimenting', 'in-progress', 'preprint', 'under-review', 'published'] as const;
export const PROJECT_CATEGORIES = ['AI Safety', 'Machine Learning', 'Infrastructure', 'Robotics', 'NLP', 'Experimental'] as const;
export const PROJECT_STATUS = ['active', 'maintained', 'paused', 'archived'] as const;
export const WRITING_CATEGORIES = ['deep-dive', 'research-reflection', 'paper-explainer', 'engineering', 'essay'] as const;
export const NOTE_CATEGORIES = ['papers', 'research-questions', 'til', 'ml-experiments', 'ideas', 'engineering', 'tamil', 'reflections'] as const;
export const NOTE_MATURITY = ['seedling', 'growing', 'evergreen'] as const;
export const PR_TYPES = ['fix', 'feature', 'docs', 'performance', 'tests', 'refactor'] as const;
