const BASE_URL = "http://localhost:5000/api";

// LOGIN
export const loginUser = async (data) => {
  return fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
};

// REGISTER
export const registerUser = async (data) => {
  return fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
};

// SUBMIT ASSESSMENT
export const submitAssessment = async (data) => {
  return fetch(`${BASE_URL}/assessment/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
};

// GET ASSESSMENT HISTORY
export const getAssessmentHistory = async (user_id) => {
  return fetch(`${BASE_URL}/assessment/history/${user_id}`);
};