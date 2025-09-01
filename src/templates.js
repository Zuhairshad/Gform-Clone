
import { uid } from './utils/id'

const base = (title, description, sections) => ({
  title,
  description,
  logo: '',
  theme: { accent: '#4f46e5' },
  settings: {
    isQuiz: false, quota: 0, captcha: false,
    shuffleQuestions: false, shuffleOptions: false,
    openAt: '', closeAt: '', thankYou: 'Thanks for your response!',
    allowPrefill: true
  },
  sections: sections.map(section => ({
    id: uid(),
    title: section.title || '',
    description: section.description || '',
    questions: section.questions.map(q => ({ id: uid(), ...q }))
  }))
})

// --- Templates ---
export const TEMPLATES = [
  {
    key: 'event_feedback',
    name: 'Event Feedback',
    description: 'Post-event satisfaction with ratings & comments',
    form: base('Event Feedback', 'We value your thoughts about the event.', [
      { title: 'Basics', questions: [
        { type: 'shortText', title: 'Your name', required: false, prefillKey: 'name' },
        { type: 'linear', title: 'Rate the event', minLabel: 'Poor', maxLabel: 'Excellent', scale: 5, required: true },
        { type: 'multipleChoice', title: 'How did you hear about it?', options: ['Email','Social media','Friend','Website'], required: false },
        { type: 'paragraph', title: 'What did you like most?', required: false },
        { type: 'paragraph', title: 'What can we improve?', required: false },
      ]}
    ])
  },
  {
    key: 'job_application',
    name: 'Job Application',
    description: 'Collect candidate info & resume upload',
    form: base('Job Application', 'Submit your details to apply.', [
      { title: 'Applicant Info', questions: [
        { type: 'shortText', title: 'Full name', required: true, prefillKey: 'name' },
        { type: 'shortText', title: 'Email', inputType: 'email', required: true, prefillKey: 'email' },
        { type: 'shortText', title: 'Phone', inputType: 'text', required: true },
        { type: 'dropdown', title: 'Role you are applying for', options: ['Frontend Engineer','Backend Engineer','Designer','PM'], required: true },
        { type: 'file', title: 'Resume (PDF)', required: true },
        { type: 'paragraph', title: 'Why do you want to work here?', required: false },
      ]}
    ])
  },
  {
    key: 'customer_satisfaction',
    name: 'Customer Satisfaction (CSAT + NPS)',
    description: 'NPS, usage questions & comments',
    form: base('Customer Satisfaction Survey', 'Help us improve our product.', [
      { title: 'Experience', questions: [
        { type: 'linear', title: 'Overall satisfaction', minLabel: 'Bad', maxLabel: 'Great', scale: 5, required: true },
        { type: 'multipleChoice', title: 'How often do you use the product?', options: ['Daily','Weekly','Monthly','Rarely'], required: true },
        { type: 'shortText', title: 'How likely are you to recommend us? (0-10)', inputType: 'number', required: true },
        { type: 'paragraph', title: 'What do you like most?', required: false },
        { type: 'paragraph', title: 'What can we improve?', required: false },
      ]}
    ])
  },
  {
    key: 'course_evaluation',
    name: 'Course Evaluation',
    description: 'Education-focused feedback for instructors',
    form: base('Course Evaluation', 'Your feedback helps improve the course.', [
      { title: 'Feedback', questions: [
        { type: 'linear', title: 'Rate the instructor', minLabel: 'Poor', maxLabel: 'Excellent', scale: 5, required: true },
        { type: 'linear', title: 'Rate the course content', minLabel: 'Weak', maxLabel: 'Strong', scale: 5, required: true },
        { type: 'paragraph', title: 'Most valuable part of the course?', required: false },
        { type: 'paragraph', title: 'Suggestions for improvement', required: false },
      ]}
    ])
  },
  {
    key: 'registration',
    name: 'Event Registration',
    description: 'Basic registration form with date & time',
    form: base('Event Registration', 'Please register to attend.', [
      { title: 'Registration', questions: [
        { type: 'shortText', title: 'Full name', required: true, prefillKey: 'name' },
        { type: 'shortText', title: 'Email', inputType: 'email', required: true, prefillKey: 'email' },
        { type: 'date', title: 'Preferred date', required: true },
        { type: 'time', title: 'Preferred time', required: true },
        { type: 'checkboxes', title: 'Topics of interest', options: ['AI','Web Dev','Design','Marketing'], required: false },
      ]}
    ])
  },
  {
    key: 'rsvp',
    name: 'RSVP',
    description: 'Yes/No RSVP with meal preference',
    form: base('RSVP', 'Let us know if you can make it.', [
      { title: 'Attendance', questions: [
        { type: 'multipleChoice', title: 'Will you attend?', options: ['Yes','No','Maybe'], required: true },
        { type: 'dropdown', title: 'Meal preference', options: ['Veg','Non-veg','Vegan','Halal','Kosher'], required: false },
        { type: 'shortText', title: 'Allergies (if any)', required: false },
      ]}
    ])
  },
  {
    key: 'bug_report',
    name: 'Bug Report',
    description: 'Repro steps + file upload screenshot',
    form: base('Bug Report', 'Help us squash bugs.', [
      { title: 'Details', questions: [
        { type: 'shortText', title: 'Summary', required: true },
        { type: 'paragraph', title: 'Steps to reproduce', required: true },
        { type: 'multipleChoice', title: 'Severity', options: ['Blocker','Critical','Major','Minor'], required: true },
        { type: 'file', title: 'Screenshot / recording', required: false },
      ]}
    ])
  },
  {
    key: 'employee_feedback',
    name: 'Employee Feedback',
    description: 'Internal company pulse survey',
    form: base('Employee Feedback', 'Your responses are anonymous.', [
      { title: 'Pulse', questions: [
        { type: 'linear', title: 'Work-life balance', minLabel: 'Poor', maxLabel: 'Excellent', scale: 5, required: false },
        { type: 'linear', title: 'Manager support', minLabel: 'Low', maxLabel: 'High', scale: 5, required: false },
        { type: 'paragraph', title: 'Anything else to share?', required: false }
      ]}
    ])
  },
  {
    key: 'lead_capture',
    name: 'Lead Capture',
    description: 'Simple marketing lead form',
    form: base('Lead Capture', 'We will not spam you.', [
      { title: 'Contact', questions: [
        { type: 'shortText', title: 'Name', required: true, prefillKey: 'name' },
        { type: 'shortText', title: 'Email', inputType: 'email', required: true, prefillKey: 'email' },
        { type: 'shortText', title: 'Company', required: false },
        { type: 'paragraph', title: 'What are you looking for?', required: false }
      ]}
    ])
  },
  {
    key: 'quiz_template',
    name: 'Quiz (Multiple Choice)',
    description: 'Preconfigured quiz mode with scoring',
    form: (() => {
      const f = base('General Knowledge Quiz', 'Answer all questions.', [
        { title: 'Quiz', questions: [
          { type: 'multipleChoice', title: 'Capital of France?', required: true, options: ['Paris','Lyon','Nice'], correct: [0] },
          { type: 'multipleChoice', title: '2 + 2 = ?', required: true, options: ['3','4','5'], correct: [1] },
          { type: 'multipleChoice', title: 'Largest planet?', required: true, options: ['Earth','Jupiter','Mars'], correct: [1] },
        ]}
      ])
      f.settings.isQuiz = true
      f.settings.thankYou = 'Quiz submitted!'
      return f
    })()
  }
]

export function templateByKey(key) {
  return TEMPLATES.find(t => t.key === key)
}
