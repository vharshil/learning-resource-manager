-- Sample data. Safe to run more than once: a URL that already exists is skipped.

INSERT INTO resources (title, description, domain, difficulty, resource_type, url) VALUES
  ('VisuAlgo', 'Animated walkthroughs of sorting, trees, graphs and other core data structures.', 'DSA', 'Beginner', 'Practice', 'https://visualgo.net/en'),
  ('MIT 6.006 Introduction to Algorithms', 'Full lecture series on algorithms, data structures and how to analyse their running time.', 'DSA', 'Intermediate', 'Course', 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/'),
  ('NeetCode Practice', 'Coding interview problems grouped by pattern, such as two pointers and sliding window.', 'DSA', 'Intermediate', 'Practice', 'https://neetcode.io/practice'),
  ('CP-Algorithms', 'Detailed explanations of advanced algorithms used in competitive programming.', 'DSA', 'Advanced', 'Article', 'https://cp-algorithms.com/'),
  ('MDN Learn Web Development', 'Structured introduction to HTML, CSS and JavaScript from the MDN team.', 'Web Development', 'Beginner', 'Documentation', 'https://developer.mozilla.org/en-US/docs/Learn_web_development'),
  ('React Official Tutorial', 'Learn components, props, state and effects from the official React documentation.', 'Web Development', 'Beginner', 'Documentation', 'https://react.dev/learn'),
  ('Full Stack Open', 'University of Helsinki course covering React, Node.js, databases and testing.', 'Web Development', 'Intermediate', 'Course', 'https://fullstackopen.com/en/'),
  ('Patterns.dev', 'Design, rendering and performance patterns for building larger web apps.', 'Web Development', 'Advanced', 'Book', 'https://www.patterns.dev/'),
  ('Google Machine Learning Crash Course', 'Short lessons and exercises on regression, classification and neural networks.', 'AI/ML', 'Beginner', 'Course', 'https://developers.google.com/machine-learning/crash-course'),
  ('Practical Deep Learning for Coders', 'Hands-on fast.ai course that trains working models from the first lesson.', 'AI/ML', 'Intermediate', 'Course', 'https://course.fast.ai/'),
  ('Neural Networks: Zero to Hero', 'Andrej Karpathy builds neural networks from scratch in code, up to a small GPT.', 'AI/ML', 'Intermediate', 'Video', 'https://karpathy.ai/zero-to-hero.html'),
  ('Attention Is All You Need', 'The research paper that introduced the Transformer architecture.', 'AI/ML', 'Advanced', 'Article', 'https://arxiv.org/abs/1706.03762')
ON CONFLICT (url) DO NOTHING;
