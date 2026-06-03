import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api'

export const parseText = (text) =>
  axios.post(`${BASE}/parse`, { text })

export const parseFile = (file) => {
  const form = new FormData()
  form.append('file', file)
  return axios.post(`${BASE}/parse`, form)
}

export const analyseGaps = (text) =>
  axios.post(`${BASE}/analyse`, { text })

export const sendChat = (topic, description, history, message) =>
  axios.post(`${BASE}/chat`, { topic, description, history, message })

export const generateDiagnostic = (summary, topic = '') =>
  axios.post(`${BASE}/diagnostic`, { summary, topic })

export const evaluateDiagnostic = (questions, answers) =>
  axios.post(`${BASE}/evaluate`, { questions, answers })

export const generateQuiz = (topic, level, extractedText = '') =>
  axios.post(`${BASE}/quiz`, { topic, level, extractedText })

export const generateFlashcards = (topic, level, extractedText = '') =>
  axios.post(`${BASE}/quiz/flashcards`, { topic, level, extractedText })

export const generateFreewriteQuestions = (topic, level, extractedText = '') =>
  axios.post(`${BASE}/quiz/freewrite`, { topic, level, extractedText })

export const gradeFreewrite = (topic, question, answer) =>
  axios.post(`${BASE}/grade`, { topic, question, answer })

export const summariseText = (text) =>
  axios.post(`${BASE}/summarise`, { text })