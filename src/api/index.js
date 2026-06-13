import client from './client';

// Auth
export const register = (data) => client.post('/auth/register/', data);
export const login = (data) => client.post('/auth/login/', data);
export const logout = (data) => client.post('/auth/logout/', data);
export const getMe = () => client.get('/auth/me/');

// Children
export const getChildren = () => client.get('/children/');
export const createChild = (data) => client.post('/children/', data);
export const updateChild = (id, data) => client.patch(`/children/${id}/`, data);
export const deleteChild = (id) => client.delete(`/children/${id}/`);

// Missions
export const getMissions = (params) => client.get('/missions/', { params });
export const getCategories = () => client.get('/categories/');
export const getRecommended = (childId) => client.get(`/missions/recommended/${childId}/`);

// Submissions
export const getSubmissions = (params) => client.get('/submissions/', { params });
export const createSubmission = (data) => client.post('/submissions/', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const approveSubmission = (id) => client.post(`/submissions/${id}/approve/`);
export const rejectSubmission = (id, reason) => client.post(`/submissions/${id}/reject/`, { reason });

// Achievements
export const getAchievements = () => client.get('/achievements/');

// Dashboard
export const getDashboard = () => client.get('/dashboard/');

// AI Chat
export const getChatHistory = (childId) => client.get('/ai-chat/', { params: childId ? { child_id: childId } : {} });
export const sendChatMessage = (message, childId, mode) => client.post('/ai-chat/', {
  message,
  ...(childId && { child_id: childId }),
  ...(mode && { mode })
});
export const sendVoiceMessage = (transcript, childId, mode) => client.post('/ai/voice-chat/', {
  transcript,
  ...(childId && { child_id: childId }),
  ...(mode && { mode })
});

// Stats
export const getChildStats = (childId) => client.get(`/stats/child/${childId}/`);
export const getFamilyStats = () => client.get('/stats/family/');

// Rewards (магазин GreenPoints)
export const getRewards = () => client.get('/rewards/');
export const redeemReward = (rewardId, childId) => client.post(`/rewards/${rewardId}/redeem/`, { child_id: childId });
export const getRedemptions = (childId) => client.get('/redemptions/', { params: childId ? { child_id: childId } : {} });

// Voice diary
export const getDiaryEntries = (childId) => client.get('/diary/', { params: childId ? { child_id: childId } : {} });
export const createDiaryEntry = (childId, text) => client.post('/diary/', { child_id: childId, text });

// Eco Passport
export const getEcoPassport = (childId) => client.get(`/passport/${childId}/`);
export const downloadCertificatePdf = (certId) => client.get(`/certificates/${certId}/pdf/`, { responseType: 'blob' });
